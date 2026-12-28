#!/usr/bin/env python3
"""Browser-Tests für das HEFF-Modell (Funktionen, Export, Barrierefreiheit, Fehlerfälle).

    pip install playwright pypdf && playwright install chromium
    python3 tools/browser-test.py

Startet den HEFF-Server (node server/server.mjs) mit leerem Datenordner, öffnet die Seiten in Chromium und prüft:
Seiten ohne Konsolenfehler (Desktop, Tablet, Smartphone), Individualmodell nicht erreichbar,
Bewertungshilfe für alle Kriterien, gebündeltes Speichern, Ausfall des Browser-Speichers,
Projekt-Import (auch ungültig und bösartig), eigene Netzdiagramme (Geometrie, Sektoren,
mehrere Diagramme, Ansichten), alle Exporte (PNG, SVG, ZIP, PDF) und einfache Barrierefreiheit.
Der Rückgabewert ist 0, wenn alle Prüfungen bestehen.
"""

import io, json, math, os, random, re, subprocess, sys, tempfile, zipfile
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
try:
    from pypdf import PdfReader
    from playwright.sync_api import sync_playwright
except ImportError as missing:
    sys.exit(f"Fehlendes Python-Paket ({missing.name}). Bitte installieren:  pip install playwright pypdf  und  playwright install chromium")

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index", "diagramm", "anleitung", "ueber-das-modell", "methodik", "kriterien", "grenzen", "lehrkraefte", "support", "impressum", "datenschutz"]
IDS = ["E1", "E2", "E3", "E4", "E5", "O1", "O2", "O3", "O4", "O5", "S1", "S2", "S3", "S4", "S5"]
VIEWPORTS = {"desktop": (1400, 900), "tablet": (820, 1180), "phone": (390, 844)}

passed, failed = 0, []

def check(name, condition, detail=""):
    global passed
    if condition:
        passed += 1
    else:
        failed.append(f"{name} {detail}")
        print(f"FEHLER  {name} {detail}")

ADMIN_PASSWORD = "Test-Passwort-2027"

def serve():
    """Startet den HEFF-Server auf einem freien Port; er liefert die Seiten mit der echten Sicherheitsrichtlinie aus."""
    env = {**os.environ, "HEFF_PORT": "0", "HEFF_HOST": "127.0.0.1", "HEFF_DATA_DIR": tempfile.mkdtemp(), "HEFF_ADMIN_PASSWORD": ADMIN_PASSWORD}
    process = subprocess.Popen(["node", str(ROOT / "server" / "server.mjs")], env=env, stdout=subprocess.PIPE, text=True, cwd=str(ROOT))
    line = process.stdout.readline()
    match = re.search(r":(\d+)", line)
    if not match:
        process.kill(); raise RuntimeError("Server konnte nicht starten: " + line)
    return process, f"http://127.0.0.1:{match.group(1)}"

def make_project():
    random.seed(7)
    def timepoint(year, number, partial=False):
        assessments = {}
        for key in IDS:
            missing = partial and random.random() < .3
            assessments[key] = {"value": None if missing else random.randint(-5, 5),
                                "situation": f"Situation {key} im Jahr {year}.", "justification": f"Begründung {key}.",
                                "sources": ["Quelle A"] if random.random() < .5 else []}
        return {"id": f"t{number}", "year": year, "title": f"Zeitpunkt {year}", "assessments": assessments}
    return {"version": 1, "id": "p1", "mode": "relative", "destination": "Testdestination äöü", "description": "Beschreibung",
            "baselineYear": 1980, "baselineNotes": {key: f"Ausgang {key}" for key in IDS},
            "timepoints": [timepoint(1995, 1), timepoint(2010, 2, True), timepoint(2025, 3)],
            "activeTimepointId": "t3", "createdAt": "2026-01-01T00:00:00.000Z", "updatedAt": "2026-01-01T00:00:00.000Z"}

PROJECT = make_project()

def context(browser, viewport="desktop", filled=True, tour_done=True, project=None, **options):
    width, height = VIEWPORTS[viewport]
    touch = viewport != "desktop"
    ctx = browser.new_context(viewport={"width": width, "height": height}, has_touch=touch, is_mobile=viewport == "phone",
                              accept_downloads=True, **options)
    if tour_done:
        ctx.add_init_script("localStorage.setItem('heff-tour-index','done');localStorage.setItem('heff-tour-generator','done')")
    if filled:
        ctx.add_init_script("localStorage.getItem('heff-project-v1')||localStorage.setItem('heff-project-v1',%s)" % json.dumps(json.dumps(project or PROJECT)))
    return ctx, watch(ctx.new_page(), [])

def watch(page, errors):
    """Sammelt Fehler der Seite und bestätigt Rückfragen."""
    page.errors = errors
    page.on("pageerror", lambda e: page.errors.append("pageerror: " + str(e)))
    page.on("console", lambda m: page.errors.append(m.text) if m.type in ("error", "warning") else None)
    page.on("dialog", lambda d: d.accept())
    return page

def wait_until(page, expression, timeout=20000, interval=250):
    """Wartet, bis ein JavaScript-Ausdruck wahr ist.

    Playwrights wait_for_function wertet den Ausdruck per eval in der Seite aus. Das blockiert die strenge
    Sicherheitsrichtlinie (script-src 'self', ohne unsafe-eval), deshalb bricht der Test dort ab. page.evaluate
    läuft über das Debug-Protokoll und ist von der Richtlinie nicht betroffen. Die Richtlinie bleibt unverändert."""
    waited = 0
    while True:
        if page.evaluate(expression):
            return True
        if waited >= timeout:
            raise TimeoutError(f"Bedingung nicht erfüllt nach {timeout} ms: {expression[:120]}")
        page.wait_for_timeout(interval)
        waited += interval

def soon(page, expression, timeout=5000):
    """Wie wait_until, meldet aber False statt abzubrechen: für Prüfungen, die auf einem ausgelasteten Rechner länger brauchen."""
    try:
        return wait_until(page, expression, timeout, 60)
    except TimeoutError:
        return False

def setk(page, key, value):
    page.evaluate("([k,v])=>{const el=document.querySelector('[data-k=\"'+k+'\"]');if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));}", [key, value])

def one_decimal(value):
    """Wie JavaScript toFixed(1): Halbwerte werden vom Nullpunkt weg gerundet; Vorzeichen immer sichtbar."""
    rounded = Decimal(str(abs(value))).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
    sign = "" if rounded == 0 else ("+" if value > 0 else "-")
    return (sign + str(rounded)).replace(".", ",")

def test_pages(browser, base):
    for viewport in VIEWPORTS:
        ctx, page = context(browser, viewport)
        for name in PAGES:
            page.errors.clear()
            page.goto(f"{base}/{name}.html"); page.wait_for_timeout(400)
            check(f"{viewport}/{name}: keine Konsolenfehler", not page.errors, str(page.errors[:2]))
            overflow = page.evaluate("document.documentElement.scrollWidth-window.innerWidth")
            check(f"{viewport}/{name}: kein seitliches Überlaufen", overflow <= 1, str(overflow))
        ctx.close()

def test_individual_hidden(browser, base):
    ctx, page = context(browser)
    page.goto(f"{base}/individual.html"); page.wait_for_timeout(800)
    check("Individualmodell leitet um", page.url.endswith("/index.html"), page.url)
    for name in PAGES:
        page.goto(f"{base}/{name}.html"); page.wait_for_timeout(250)
        text = page.evaluate("document.body.innerText")
        check(f"{name}: kein Verweis auf das Individualmodell", "ndividual" not in text and "Variante" not in text)
    ctx.close()
    check("Quellcode des Individualmodells erhalten", all((ROOT / f).exists() for f in ("individual.html", "js/individual/individual-app.js", "js/individual/individual-storage.js")))

def test_standard(browser, base):
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    # Bewertungshilfe für jedes Kriterium
    for key in IDS:
        page.select_option("#criterion-select", key)
        check(f"Bewertungshilfe {key}", soon(page, f"document.querySelector('#assessment-method-guide')?.dataset.criterionId === '{key}'"))
    page.click(".heff-guide-button"); page.wait_for_timeout(200)
    check("Bewertungshilfe öffnet Fenster mit Name", page.evaluate("document.getElementById(document.querySelector('dialog[open]')?.getAttribute('aria-labelledby'))?.textContent") == "Bewertungshilfe")
    page.keyboard.press("Escape")
    # Punkte im Netzdiagramm entsprechen den Werten
    data = [c for c in page.evaluate("[...document.querySelectorAll('#radar circle')].map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy'),c.getAttribute('fill')])") if c[2] in ("#111", "#111111", "rgb(17, 17, 17)")]
    values = [PROJECT["timepoints"][2]["assessments"][k]["value"] for k in IDS]
    check("Netzdiagramm: 15 Punkte", len(data) == 15)
    if len(data) == 15:
        check("Netzdiagramm: Lage entspricht Bewertung", all(abs(math.hypot(x - 400, y - 400) - (220 + 30 * v)) < 1.5 for (x, y, _), v in zip(data, values)))
    # gebündeltes Speichern: sofortiges Neuladen verliert nichts
    page.click("#situation"); page.keyboard.type("SOFORT-TEST"); page.reload(); page.wait_for_selector("#radar circle")
    check("Speichern beim Verlassen der Seite", "SOFORT-TEST" in page.evaluate("localStorage.getItem('heff-project-v1')"))
    # Ausfall des Browser-Speichers
    page.evaluate("(()=>{Storage.prototype.setItem=function(){throw new DOMException('q','QuotaExceededError')};return 1})()")
    page.click("#situation"); page.keyboard.type("x"); page.wait_for_timeout(600)
    check("Speicherfehler wird gemeldet", "save-error" in page.evaluate("document.getElementById('save-status').className"))
    with page.expect_download() as d: page.get_by_role("button", name="Projekt speichern").click()
    path = Path(tempfile.mkdtemp()) / "p.json"; d.value.save_as(str(path))
    check("Projektdatei trotz Speicherfehler", json.loads(path.read_text(encoding="utf-8"))["destination"] == PROJECT["destination"])
    check("Konsole ohne Fehler (Standardmodell)", not [e for e in page.errors if "Speichern fehlgeschlagen" not in e], str(page.errors[:2]))
    ctx.close()

def test_import(browser, base):
    cases = {
        "gut.json": (json.dumps(PROJECT), True),
        "kaputt.json": ("{nicht json", False),
        "leer.json": ("", False),
        "liste.json": ("[1,2,3]", False),
        "wert.json": (json.dumps({**PROJECT, "timepoints": [{**PROJECT["timepoints"][0], "assessments": {**PROJECT["timepoints"][0]["assessments"], "E1": {"value": 99, "situation": "", "justification": "", "sources": []}}}]}), False),
        "doppelt.json": (json.dumps({**PROJECT, "timepoints": [PROJECT["timepoints"][0], {**PROJECT["timepoints"][1], "year": PROJECT["timepoints"][0]["year"]}]}), False),
        "xss.json": (json.dumps({**PROJECT, "destination": "<img src=x onerror=window.__xss=1>"}), True),
    }
    ctx, page = context(browser, filled=False)
    for name, (content, valid) in cases.items():
        page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(500)
        before = page.evaluate("localStorage.getItem('heff-project-v1')")
        path = Path(tempfile.mkdtemp()) / name; path.write_text(content, encoding="utf-8")
        page.set_input_files("input[type=file]", str(path)); page.wait_for_timeout(1000)
        stored = page.evaluate("localStorage.getItem('heff-project-v1')")
        text = page.evaluate("document.body.innerText")
        if valid:
            check(f"Import {name}: übernommen", json.loads(stored)["destination"] == json.loads(content)["destination"])
        else:
            check(f"Import {name}: abgelehnt mit Meldung", "Import fehlgeschlagen" in text and json.loads(stored)["destination"] == json.loads(before)["destination"])
    check("Import: eingeschleuster Code wird nicht ausgeführt", page.evaluate("window.__xss") is None and not page.evaluate("!!document.querySelector('img[src=x]')"))
    ctx.close()

def test_generator(browser, base):
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(500)
    check("Ausgangslage standardmäßig hervorgehoben", page.evaluate("document.querySelector('[data-baseline]')?.getAttribute('stroke-width')") == "4.5")
    # Geometrie: alle Werte maximal -> Linie liegt auf dem Außenkreis
    for n in (3, 6, 12, 24):
        setk(page, "n", n)
        for i in range(n): page.evaluate("(i)=>{const e=document.querySelector('[data-vi=\"'+i+'\"]');e.value=10;e.dispatchEvent(new Event('input',{bubbles:true}))}", i)
        r = page.evaluate("""()=>{const p=document.querySelector('[data-outline]');const L=p.getTotalLength();let lo=1e9,hi=0;for(let k=0;k<=1440;k++){const q=p.getPointAtLength(L*k/1440);const r=Math.hypot(q.x-400,q.y-420);lo=Math.min(lo,r);hi=Math.max(hi,r)}return [lo,hi,L]}""")
        check(f"Geometrie n={n}: Linie auf dem Außenkreis", abs(r[0] - 230) < .05 and abs(r[1] - 230) < .05 and abs(r[2] - 2 * math.pi * 230) < .5, str(r))
    setk(page, "n", 6)
    # mehrere Diagramme sind unabhängig
    for _ in range(2): page.evaluate("document.getElementById('add').click()")
    setk(page, "lc", "#ff0000"); setk(page, "name", "Szenario")
    colours = page.evaluate("[...document.querySelectorAll('.gen-card')].map(c=>c.querySelector('[data-outline]').getAttribute('stroke'))")
    check("Diagramme unabhängig", colours.count("#ff0000") == 1 and len(colours) == 3, str(colours))
    page.select_option('[data-g="view"]', "single"); page.wait_for_timeout(200)
    check("Ansicht: ein Diagramm mit Auswahl", page.locator(".gen-card").count() == 1 and page.evaluate("document.querySelectorAll('#pick option').length") == 3)
    page.select_option('[data-g="view"]', "stack")
    # Sektoren
    setk(page, "secOn", True); setk(page, "secCount", 3)
    check("Sektoren: Summe = Kategorien", sum(int(i.get_attribute("value")) for i in page.locator("[data-sk]").all()) == 6)
    # Löschen
    page.evaluate("document.getElementById('del').click()")
    check("Diagramm löschen", page.locator(".gen-card").count() == 2)
    # Exporte: ein Dialog für alles
    out = Path(tempfile.mkdtemp())
    def export(scope, fmt, name):
        page.click("#exportb"); page.wait_for_timeout(200)
        page.select_option("#export-scope", scope); page.select_option("#export-format", fmt)
        with page.expect_download(timeout=90000) as d: page.click("#export-go")
        path = out / (name + os.path.splitext(d.value.suggested_filename)[1]); d.value.save_as(str(path)); return path
    check("Export: nur ein Exportieren-Knopf in der Kopfzeile", page.evaluate("[...document.querySelectorAll('.header button')].map(b=>b.textContent.trim())") == ["Als Datei speichern", "Datei öffnen", "Exportieren", "Standard wiederherstellen"])
    png = export("this", "png", "a"); check("PNG gültig", png.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n")
    svg = export("this", "svg", "a"); check("SVG gültig", b"<svg" in svg.read_bytes())
    z = zipfile.ZipFile(export("all", "both", "a")); check("ZIP: alle Grafiken einzeln", z.testzip() is None and len(z.namelist()) == 4, str(z.namelist()))
    pdf = export("all", "pdf", "a"); raw = pdf.read_bytes()
    check("PDF gültig", raw[:5] == b"%PDF-" and raw.rstrip().endswith(b"%%EOF"))
    try:
        import pypdf
        check("PDF: eine Seite je Diagramm", len(pypdf.PdfReader(str(pdf)).pages) >= 2)
    except ImportError:
        pass
    check("Konsole ohne Fehler (Netzdiagramme)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_standard_exports(browser, base):
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    out = Path(tempfile.mkdtemp())
    page.get_by_role("button", name="Grafik exportieren", exact=True).click(); page.wait_for_timeout(300)
    with page.expect_download(timeout=60000) as d: page.get_by_role("button", name="Alle Grafiken als ZIP").click()
    d.value.save_as(str(out / "all.zip")); names = zipfile.ZipFile(out / "all.zip").namelist()
    check("Sammel-Export: Netzdiagramm, Dreieck je Jahr und Verlauf", len([n for n in names if n.endswith(".png")]) == 7 and any("Verlaufsdiagramm" in n for n in names), str(names))
    page.keyboard.press("Escape")
    page.get_by_role("button", name="Analyse exportieren").click(); page.wait_for_timeout(300)
    with page.expect_download(timeout=120000) as d: page.click(".heff-pdf-confirm")
    d.value.save_as(str(out / "r.pdf"))
    try:
        import pypdf
        text = "\n".join(p.extract_text() for p in pypdf.PdfReader(str(out / "r.pdf")).pages)
        good = True
        for tp in PROJECT["timepoints"]:
            for key in IDS:
                v = tp["assessments"][key]["value"]
                if v is not None and ("Entwicklung: " + (f"{v:+d}" if v else "0")) not in text: good = False
        check("PDF-Bericht enthält alle Bewertungen korrekt", good)
        for tp in PROJECT["timepoints"]:
            section = text.split(f"Untersuchungsjahr · {tp['year']}")[1].split("Untersuchungsjahr ·")[0]
            for dim, pre in (("Ökonomie", "E"), ("Ökologie", "O"), ("Soziales", "S")):
                rated = [tp["assessments"][f"{pre}{i}"]["value"] for i in range(1, 6) if tp["assessments"][f"{pre}{i}"]["value"] is not None]
                if rated:
                    avg = one_decimal(sum(rated) / len(rated))
                    check(f"PDF: Mittelwert {dim} {tp['year']}", re.search(dim + r"\s+" + re.escape(avg) + r"\s", section) is not None, avg)
    except ImportError:
        pass
    check("Konsole ohne Fehler (Exporte)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_accessibility(browser, base):
    audit = """()=>{const q=s=>[...document.querySelectorAll(s)];const name=e=>(e.getAttribute('aria-label')||(e.labels&&[...e.labels].map(l=>l.textContent).join(' '))||e.textContent||e.getAttribute('title')||e.getAttribute('placeholder')||'').trim();
      const hs=q('h1,h2,h3,h4,h5,h6').filter(h=>h.offsetParent).map(h=>+h.tagName[1]);const skips=[];for(let i=1;i<hs.length;i++)if(hs[i]-hs[i-1]>1)skips.push(hs[i-1]+'>'+hs[i]);
      const ids={};q('[id]').forEach(e=>ids[e.id]=(ids[e.id]||0)+1);
      return {unlabeled:q('button,input:not([type=hidden]),select,textarea,a[href]').filter(e=>!e.hidden&&e.offsetParent&&!name(e)).length,
        h1:hs.filter(l=>l===1).length,skips,dup:Object.keys(ids).filter(k=>ids[k]>1),
        svg:q('svg').filter(s=>s.offsetParent&&!s.closest('button,a')&&!s.getAttribute('aria-label')&&!s.getAttribute('aria-hidden')&&!s.querySelector(':scope>title')).length}}"""
    ctx, page = context(browser)
    for name in PAGES:
        page.goto(f"{base}/{name}.html"); page.wait_for_timeout(500)
        r = page.evaluate(audit)
        check(f"Barrierefreiheit {name}: Bedienelemente beschriftet", r["unlabeled"] == 0, str(r["unlabeled"]))
        check(f"Barrierefreiheit {name}: genau eine Hauptüberschrift", r["h1"] == 1, str(r["h1"]))
        check(f"Barrierefreiheit {name}: keine übersprungenen Überschriftenebenen", not r["skips"], str(r["skips"]))
        check(f"Barrierefreiheit {name}: keine doppelten IDs", not r["dup"], str(r["dup"]))
        check(f"Barrierefreiheit {name}: Grafiken benannt", r["svg"] == 0, str(r["svg"]))
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    page.keyboard.press("Tab")
    check("Sprunglink als erstes Tab-Ziel", page.evaluate("document.activeElement.textContent.trim()") == "Zum Inhalt springen")
    bad = 0
    for _ in range(60):
        page.keyboard.press("Tab")
        if not page.evaluate("(()=>{const e=document.activeElement;if(!e||e===document.body)return true;const c=getComputedStyle(e);return (c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0)||c.boxShadow!=='none'})()"): bad += 1
    check("Sichtbarer Fokus bei den ersten 60 Tab-Zielen", bad == 0, str(bad))
    ctx.close()


def stored(page, expression):
    return page.evaluate("(()=>{const p=JSON.parse(localStorage.getItem('heff-project-v1'));return " + expression + "})()")

def set_score(page, criterion, value):
    page.select_option("#criterion-select", criterion)
    page.evaluate("(v)=>{const s=document.querySelector('#score');s.value=String(v);s.dispatchEvent(new Event('change',{bubbles:true}))}", value)

def test_new_standard_features(browser, base):
    # --- geringe Datenabdeckung
    low = json.loads(json.dumps(PROJECT))
    for tp in low["timepoints"]:
        for key in ("E3", "E4", "E5", "S2", "S3", "S4", "S5"): tp["assessments"][key]["value"] = None
    ctx, page = context(browser, project=low)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    note = page.inner_text("#coverage-note")
    check("Datenabdeckung: Hinweis unter dem Dreieck", "Geringe Datenabdeckung bei Ökonomie und Soziales" in note, note)
    check("Datenabdeckung: Warnzeichen am Dreieck", page.evaluate("[...document.querySelectorAll('#triangle text')].some(t=>t.textContent.startsWith('⚠'))"))
    check("Fortschritt je Dimension: drei Balken", page.locator("#progress-dimensions li").count() == 3)
    check("Fortschritt je Dimension: geringe Abdeckung benannt", "geringe Datenabdeckung" in page.inner_text("#progress-dimensions"))
    page.get_by_role("button", name="Analyse exportieren").click(); page.wait_for_timeout(300)
    check("Prüfliste im Export-Dialog", "Prüfliste vor dem Export" in page.inner_text("#heff-pdf-dialog"))
    with page.expect_download(timeout=90000) as d: page.click(".heff-pdf-confirm")
    pdf = Path(tempfile.mkdtemp()) / "low.pdf"; d.value.save_as(str(pdf))
    try:
        import pypdf
        text = "\n".join(p_.extract_text() for p_ in pypdf.PdfReader(str(pdf)).pages)
        check("Datenabdeckung: Hinweis im PDF-Bericht", "Geringe Datenabdeckung bei" in text)
    except ImportError:
        pass
    ctx.close()

    # --- Prüfliste, Foliensatz mit vollständigem Projekt
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    # Prüfliste stimmt mit den Daten überein
    page.get_by_role("button", name="Analyse exportieren").click(); page.wait_for_timeout(300)
    listing = page.inner_text(".heff-pdf-checklist")
    for tp in PROJECT["timepoints"]:
        rated = sum(1 for k in IDS if tp["assessments"][k]["value"] is not None)
        check(f"Prüfliste {tp['year']}: {rated}/15 bewertet", f"{tp['year']} – {rated}/15 bewertet" in listing)
    page.keyboard.press("Escape")
    # Foliensatz
    page.get_by_role("button", name="Präsentation").click(); page.wait_for_timeout(400)
    with page.expect_download(timeout=90000) as d: page.click("#presentation-pdf")
    slides = Path(tempfile.mkdtemp()) / "slides.pdf"; d.value.save_as(str(slides))
    try:
        import pypdf
        reader = pypdf.PdfReader(str(slides))
        check("Foliensatz: Querformat 16:9 mit mehreren Folien", len(reader.pages) >= 5 and round(float(reader.pages[0].mediabox.width)) == 960 and round(float(reader.pages[0].mediabox.height)) == 540)
        text = "\n".join(p_.extract_text() for p_ in reader.pages)
        check("Foliensatz: Titel, Diagramm- und Dimensionsfolien", "Netzdiagramm" in text and "Nachhaltigkeitsdreieck" in text and "Ökonomie" in text and PROJECT["destination"].split()[0] in text)
    except ImportError:
        check("Foliensatz: PDF gültig", slides.read_bytes()[:5] == b"%PDF-")
    check("Konsole ohne Fehler (neue Funktionen Standardmodell)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_tour(browser, base):
    ctx, page = context(browser, tour_done=False)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(2500)
    check("Rundgang startet beim ersten Besuch", page.locator(".tour-card").count() == 1)
    steps = 0
    while page.locator(".tour-card").count() and steps < 20:
        if steps % 2: page.mouse.click(5, 5)
        else: page.click(".tour-next")
        page.wait_for_timeout(350); steps += 1
    check("Rundgang: fünf Schritte zum Einstieg", steps == 5, str(steps))
    check("Rundgang: danach als gesehen gemerkt", page.evaluate("localStorage.getItem('heff-tour-index')") == "done")
    page.reload(); page.wait_for_timeout(2500)
    check("Rundgang startet nicht erneut", page.locator(".tour-card").count() == 0)
    page.click("[data-tour-start]"); page.wait_for_timeout(500)
    check("Rundgang lässt sich wiederholen", page.locator(".tour-card").count() == 1)
    for _ in range(4):
        page.click(".tour-next"); page.wait_for_timeout(200)
    page.click(".tour-more"); page.wait_for_timeout(300)
    steps = 0
    while page.locator(".tour-card").count() and steps < 20:
        page.click(".tour-next"); page.wait_for_timeout(200); steps += 1
    check("Rundgang: „Weitere Funktionen zeigen“ setzt ihn fort", 4 <= steps <= 8, str(steps))
    page.click("[data-tour-start]"); page.wait_for_timeout(500)
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Rundgang: Escape beendet ihn", page.locator(".tour-root").count() == 0)
    check("Konsole ohne Fehler (Rundgang)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_generator_new(browser, base):
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(500)
    for _ in range(2): page.evaluate("document.getElementById('add').click()")
    page.click(".gen-card:nth-child(1) svg", position={"x": 5, "y": 5})
    for key, value in (("lw", "9"), ("vals", True), ("snap", False), ("ring", "8"), ("n", "8"), ("max", "12"), ("secOn", True), ("secCount", "2")): setk(page, key, value)
    page.click("#spread"); page.wait_for_timeout(900)
    rows = page.evaluate("JSON.parse(localStorage.getItem('heff-netzdiagramm-v3')).charts.map(c=>[c.lw,c.vals,c.snap,c.ring,c.n,c.max,c.secOn,c.sectors.length,c.name])")
    check("Einstellungen auf alle Diagramme übertragen (alle Einstellungen)", all(r[:8] == [9, True, False, 8, 8, 12, True, 2] for r in rows), str(rows))
    check("Übertragen lässt Bezeichnungen unverändert", [r[8] for r in rows] == ["Diagramm 1", "Diagramm 2", "Diagramm 3"])
    # Tastatur
    setk(page, "snap", True)
    page.locator(".gen-card.is-active svg [data-i='0']").focus()
    start = float(page.locator(".gen-card.is-active svg [data-i='0']").get_attribute("aria-valuenow"))
    page.keyboard.press("ArrowRight"); page.keyboard.press("ArrowRight")
    now = float(page.locator(".gen-card.is-active svg [data-i='0']").get_attribute("aria-valuenow"))
    check("Tastatur: Pfeiltasten ändern den Wert", now == start + 2, f"{start}->{now}")
    check("Tastatur: Fokus bleibt auf dem Punkt", page.evaluate("document.activeElement.dataset.i") == "0")
    page.keyboard.press("Home"); check("Tastatur: Pos1 setzt auf 0", page.locator(".gen-card.is-active svg [data-i='0']").get_attribute("aria-valuenow") == "0")
    page.keyboard.press("End"); check("Tastatur: Ende setzt auf Maximum", page.locator(".gen-card.is-active svg [data-i='0']").get_attribute("aria-valuenow") == "12")
    # Überlagerung
    page.select_option('[data-g="view"]', "overlay"); page.wait_for_timeout(300)
    check("Überlagerung: zweites Diagramm gestrichelt darübergelegt", page.evaluate("!!document.querySelector('.gen-card svg [data-overlay]')") and page.locator(".gen-card").count() == 1)
    out = Path(tempfile.mkdtemp())
    page.click("#exportb"); page.wait_for_timeout(200)
    check("Export bietet die Überlagerung an", "Überlagerung" in page.inner_text("#export-scope"))
    page.select_option("#export-scope", "overlay"); page.select_option("#export-format", "svg")
    with page.expect_download() as d: page.click("#export-go")
    d.value.save_as(str(out / "o.svg")); check("Überlagerung als SVG enthält beide Diagramme", (out / "o.svg").read_text(encoding="utf-8").count("stroke-dasharray") >= 1 and "Diagramm 1" in (out / "o.svg").read_text(encoding="utf-8"))
    page.click(".header #reset") if page.locator(".header #reset").count() else None
    check("Konsole ohne Fehler (Netzdiagramme neu)", not page.errors, str(page.errors[:2]))
    ctx.close()

def set_input(page, selector, value):
    page.evaluate("([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", [selector, value])

def test_generator_layout(browser, base):
    """v8.36: Umbruch, Ausschnitt, Kompaktansicht, Skala und Sektor-Regler der eigenen Netzdiagramme."""
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(500)
    names = ["Wirtschaftliche Entwicklung der Region", "Umweltqualität", "Soziale Gerechtigkeit und Teilhabe",
             "Infrastruktur", "Kulturelles Erbe und Identität", "Arbeitsmarkt"]
    for i, name in enumerate(names): set_input(page, f'[data-nm="{i}"]', name)
    set_input(page, '[data-sb="1"]', "Luft, Wasser und Boden im Vergleich zum Ausgangsjahr")
    setk(page, "R", "270"); setk(page, "ld", "70"); setk(page, "secOn", True)
    setk(page, "title", "Ein sehr langer Titel, der umbrechen muss, weil er nicht in eine Zeile passt")
    outside = page.evaluate("""()=>{const s=document.querySelector('.gen-card svg');const v=s.viewBox.baseVal;
        return [...s.querySelectorAll('text')].filter(t=>{const b=t.getBBox();return b.x<v.x-1||b.y<v.y-1||b.x+b.width>v.x+v.width+1||b.y+b.height>v.y+v.height+1}).map(t=>t.textContent)}""")
    check("Netzdiagramme: kein Text ragt aus dem Bild", not outside, str(outside))
    check("Netzdiagramme: lange Namen werden umgebrochen", page.locator('.gen-card svg [data-e="n2"] tspan').count() >= 2)
    overlap = page.evaluate("""()=>{const s=document.querySelector('.gen-card svg');const a=s.querySelector('[data-e="t"]').getBBox();const b=s.querySelector('[data-e="n0"]').getBBox();return a.y+a.height>b.y}""")
    check("Netzdiagramme: Titel überdeckt die oberste Beschriftung nicht", not overlap)
    page.locator('.gen-card svg [data-e="n2"] tspan').first.dblclick(); page.wait_for_timeout(200)
    check("Netzdiagramme: mehrzeilige Beschriftung per Doppelklick bearbeitbar", page.evaluate("document.querySelector('input.ed')?.value") == names[2])
    page.keyboard.press("Escape")
    # Skala: Zahlenwerte bleiben, Zwischenstände schneiden nichts ab
    set_input(page, '[data-vi="0"]', "7")
    values = []
    for scale in ("4", "10", "12"):
        setk(page, "max", scale); values.append(page.evaluate("document.querySelector('[data-vi=\"0\"]').value"))
    check("Netzdiagramme: neue Skala behält die Zahlenwerte (7 → 4 → 7 → 7)", values == ["4", "7", "7"], str(values))
    # Sektor-Regler höchstens so viele Sektoren wie Kategorien
    setk(page, "secCount", "12")
    slider = page.evaluate("[document.querySelector('[data-k=secCount]').value, document.getElementById('o_secCount').textContent]")
    check("Netzdiagramme: Sektor-Regler zeigt höchstens die Kategorienzahl", slider == ["6", "6"], str(slider))
    # Smartphone: Nummern im Diagramm, Namen in der Liste darunter
    page.set_viewport_size({"width": 390, "height": 844}); page.wait_for_timeout(600)
    check("Netzdiagramme (Smartphone): Nummern statt Namen", page.evaluate("document.querySelector('.gen-card svg [data-e=\"n0\"]').textContent") == "1")
    check("Netzdiagramme (Smartphone): Namen in der Liste unter dem Diagramm", page.locator(".gc-key:visible li").count() == 6 and names[0] in page.inner_text(".gc-key"))
    page.set_viewport_size({"width": 1400, "height": 900}); page.wait_for_timeout(600)
    check("Netzdiagramme: auf breitem Bildschirm wieder mit Namen", page.locator(".gc-key:visible").count() == 0)
    check("Konsole ohne Fehler (Netzdiagramme, Aufteilung)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_generator_features(browser, base):
    """v8.38: Rückgängig, Datei speichern/öffnen, Tabelle einfügen, CSV, Bild kopieren, Skalenwerte an den Ringen."""
    ctx, page = context(browser, filled=False, permissions=["clipboard-read", "clipboard-write"])
    page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(500)
    out = Path(tempfile.mkdtemp())
    stored = lambda: page.evaluate("JSON.parse(localStorage.getItem('heff-netzdiagramm-v3')).charts")
    # Skalenwerte an den Ringen (Standard: 5 Ringe, Skala bis 10)
    rings = page.evaluate("[...document.querySelectorAll('.gen-card svg [data-ring]')].map(t=>t.textContent)")
    check("Netzdiagramme: Skalenwerte an den Ringen", rings == ["2", "4", "6", "8", "10"], str(rings))
    setk(page, "rv", False)
    check("Netzdiagramme: Skalenwerte abschaltbar", page.locator(".gen-card svg [data-ring]").count() == 0)
    # Rückgängig / Wiederholen (Knöpfe und Tastatur)
    check("Rückgängig: anfangs nichts zurückzunehmen", page.is_disabled("#undo") and page.is_disabled("#redo"))
    set_input(page, '[data-vi="0"]', "9"); page.wait_for_timeout(600)
    set_input(page, '[data-nm="1"]', "Umwelt"); page.wait_for_timeout(600)
    page.click("#undo"); page.wait_for_timeout(200)
    check("Rückgängig: Name zurückgenommen, Wert bleibt", page.input_value('[data-nm="1"]') == "Kategorie 2" and page.input_value('[data-vi="0"]') == "9")
    page.click("#redo"); page.wait_for_timeout(200)
    check("Wiederholen: Name wieder da", page.input_value('[data-nm="1"]') == "Umwelt")
    page.evaluate("document.activeElement.blur()"); page.keyboard.press("Control+z"); page.keyboard.press("Control+z"); page.wait_for_timeout(200)
    check("Strg+Z: zwei Schritte zurück", page.input_value('[data-vi="0"]') == "5", page.input_value('[data-vi="0"]'))
    page.keyboard.press("Control+y"); page.wait_for_timeout(200)
    check("Strg+Y: einen Schritt vor", page.input_value('[data-vi="0"]') == "9")
    page.evaluate("document.getElementById('add').click()"); page.wait_for_timeout(600)
    page.locator(".gen-card").nth(1).locator('[data-act="del"]').click(); page.wait_for_timeout(600)
    check("Löschen", page.locator(".gen-card").count() == 1)
    page.click("#undo"); page.wait_for_timeout(300)
    check("Rückgängig: gelöschtes Diagramm ist zurück", page.locator(".gen-card").count() == 2)
    # Standard wiederherstellen ohne Neuladen, mit Rückgängig
    page.click("#reset"); page.wait_for_timeout(600)
    check("Zurücksetzen: ein Standarddiagramm", page.locator(".gen-card").count() == 1 and page.input_value('[data-nm="1"]') == "Kategorie 2")
    page.click("#undo"); page.wait_for_timeout(300)
    # Nach 2 × Strg+Z und 1 × Strg+Y ist nur der Wert 9 wiederhergestellt, der Name „Umwelt“ bleibt zurückgenommen
    check("Rückgängig nach Zurücksetzen: Diagramme zurück", page.locator(".gen-card").count() == 2 and page.input_value('[data-vi="0"]') == "9")
    # Als Datei speichern und wieder öffnen
    with page.expect_download() as d: page.click("#save-file")
    saved = out / d.value.suggested_filename; d.value.save_as(str(saved))
    data = json.loads(saved.read_text(encoding="utf-8"))
    check("Datei speichern: JSON mit allen Diagrammen", data.get("format") == "heff-netzdiagramme" and len(data["charts"]) == 2 and saved.name.endswith(".json"), saved.name)
    page.click("#reset"); page.wait_for_timeout(600)
    page.set_input_files("#open-input", str(saved)); page.wait_for_timeout(800)
    check("Datei öffnen: Diagramme wiederhergestellt", page.locator(".gen-card").count() == 2 and any(abs(c["v"][0] - .9) < 1e-9 for c in stored()))
    bad = out / "kaputt.json"; bad.write_text("{kein json", encoding="utf-8")
    page.set_input_files("#open-input", str(bad)); page.wait_for_timeout(500)
    check("Datei öffnen: unlesbare Datei wird gemeldet, nichts geht verloren", "save-error" in page.get_attribute("#gen-status", "class") and page.locator(".gen-card").count() == 2)
    other = out / "projekt.json"; other.write_text(json.dumps(PROJECT), encoding="utf-8")
    page.set_input_files("#open-input", str(other)); page.wait_for_timeout(500)
    check("Datei öffnen: Projektdatei des Standardmodells wird abgelehnt", page.locator(".gen-card").count() == 2 and "Netzdiagramme" in page.inner_text("#gen-status"), page.inner_text("#gen-status"))
    # Tabelle einfügen (wie aus Excel kopiert: Tabulator, Dezimalkomma, Kopfzeile)
    page.click("#paste-table"); page.wait_for_selector("#paste-dialog[open]")
    page.fill("#paste-text", "Kategorie\tWert\tHinweis\nUmwelt\t7,5\tLuft und Wasser\nWirtschaft\t12\nSoziales\t3\nKultur\t4")
    check("Tabelle: Vorschau zählt die Zeilen", "4 Zeilen" in page.inner_text("#paste-preview"), page.inner_text("#paste-preview"))
    page.click("#paste-go"); page.wait_for_timeout(600)
    chart = next(c for c in stored() if c["id"] == page.evaluate("JSON.parse(localStorage.getItem('heff-netzdiagramm-v3')).activeId"))
    # „Soziales“ lautet wie eine Vorgabe und wird deshalb mit unsichtbarem Kennzeichen (U+2060) gespeichert
    names = [n.replace("\u2060", "") for n in chart["names"][:4]]
    check("Tabelle: Kategorien, Werte und Unterüberschrift übernommen", chart["n"] == 4 and names == ["Umwelt", "Wirtschaft", "Soziales", "Kultur"] and abs(chart["v"][0] - .75) < 1e-9 and chart["v"][1] == 1 and chart["subs"][0] == "Luft und Wasser", str(chart["names"][:4]) + str(chart["v"][:4]))
    check("Tabelle: Hinweis auf begrenzten Wert", "begrenzt" in page.inner_text("#gen-status"), page.inner_text("#gen-status"))
    page.click("#undo"); page.wait_for_timeout(300)
    check("Tabelle: mit Rückgängig zurücknehmbar", page.locator("[data-nm]").count() == 6)
    page.click("#redo"); page.wait_for_timeout(300)
    # CSV-Export
    page.click(".gen-card.is-active [data-act='export']"); page.wait_for_timeout(200)
    page.select_option("#export-format", "csv")
    with page.expect_download() as d: page.click("#export-go")
    csv = out / d.value.suggested_filename; d.value.save_as(str(csv))
    lines = csv.read_text(encoding="utf-8-sig").splitlines()
    check("CSV: Kopfzeile und eine Zeile je Kategorie", len(lines) == 5 and lines[0].startswith('"Diagramm";"Nr."') and '"Umwelt";"Luft und Wasser"' in lines[1] and '"7,5"' in lines[1], str(lines[:2]))
    # Bild kopieren
    page.locator(".gen-card.is-active [data-act='copy']").click(); page.wait_for_timeout(1500)
    types = page.evaluate("navigator.clipboard.read().then(items => items.flatMap(i => i.types)).catch(e => String(e))")
    check("Bild kopieren: PNG in der Zwischenablage", "image/png" in types, str(types))
    check("Konsole ohne Fehler (Netzdiagramme, neue Funktionen)", not page.errors, str(page.errors[:2]))
    ctx.close()

def admin_login(page, base, try_wrong=False):
    """Meldet sich im Lehrkräfte-Bereich an. Der Server erlaubt 8 Anmeldeversuche je 10 Minuten und Adresse;
    deshalb nur einmal (try_wrong=True) zusätzlich mit falschem Passwort, sonst bricht ein späterer Test ab."""
    page.goto(f"{base}/admin.html"); page.wait_for_selector("#admin-login:not([hidden])")
    wrong = ""
    if try_wrong:
        page.fill("#admin-password", "falsch"); page.click("#admin-login-button"); page.wait_for_timeout(900)
        wrong = page.inner_text("#admin-message")
    page.fill("#admin-password", ADMIN_PASSWORD); page.click("#admin-login-button"); page.wait_for_selector("#admin-panel:not([hidden])")
    return wrong

def test_admin_and_classes(browser, base):
    ctx, page = context(browser, filled=False)
    wrong = admin_login(page, base, try_wrong=True)
    check("Lehrer-Bereich: falsches Passwort wird abgelehnt", "falsch" in wrong, wrong)
    check("Lehrer-Bereich: Seite ist nicht für Suchmaschinen", page.evaluate("document.querySelector('meta[name=robots]').content").startswith("noindex"))
    page.fill("#admin-class-name", "Klasse 7a (Test)")
    check("Lehrer-Bereich: Adresse wird aus dem Namen gebildet", page.inner_text("#admin-slug-preview").endswith("/k/klasse-7a-test"))
    page.click("#admin-create"); page.wait_for_selector("#admin-classes article")
    card = page.locator("#admin-classes article").first
    card.get_by_role("button", name="Einsteiger").click()
    card.locator("textarea[id^=banner]").fill("Heute nur das Standardmodell.")
    template = Path(tempfile.mkdtemp()) / "vorlage.json"
    template.write_text(json.dumps({**PROJECT, "destination": "Vorlagen-Destination"}), encoding="utf-8")
    card.locator("input[type=file]").set_input_files(str(template)); page.wait_for_timeout(400)
    card.get_by_role("button", name="Einstellungen speichern", exact=True).click(); page.wait_for_timeout(800)
    check("Lehrer-Bereich: Einstellungen gespeichert", "gespeichert" in page.inner_text("#admin-message"), page.inner_text("#admin-message"))
    check("Lehrer-Bereich: Link zum Teilen angezeigt", page.locator("#admin-classes article input[readonly]").first.input_value().endswith("/k/klasse-7a-test"))
    ctx.close()

    # Schülersicht über den Klassen-Link (leeres Projekt → Vorlage wird geladen)
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/k/klasse-7a-test"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(2500)
    check("Klassen-Link leitet zur Startseite mit Klasse weiter", "index.html?klasse=klasse-7a-test" in page.url, page.url)
    check("Klasse: Mitteilung der Lehrkraft sichtbar", "Heute nur das Standardmodell." in page.inner_text("#class-banner"))
    visible = lambda text: page.get_by_role("button", name=text, exact=True).count() and page.get_by_role("button", name=text, exact=True).first.is_visible()
    check("Klasse: ausgeblendete Reiter sind weg", not visible("Animationsmodus") and not visible("Verlaufsanalyse") and not visible("Präsentation"))
    check("Klasse: freigegebene Bereiche bleiben sichtbar", visible("Bearbeitungsmodus") and page.locator("#triangle-panel").is_visible())
    check("Klasse: Werkzeuge ausgeblendet", not visible("Meine Destinationen") and not visible("Kategorien") and not visible("Grafik exportieren"))
    check("Klasse: Vorlage der Lehrkraft geladen", page.input_value("#destination-name") == "Vorlagen-Destination" if page.locator("#destination-name").count() else "Vorlagen-Destination" in page.evaluate("localStorage.getItem('heff-project-v1')"))
    page.goto(f"{base}/methodik.html"); page.wait_for_timeout(600)
    check("Klasse bleibt beim Seitenwechsel erhalten", page.locator("#class-banner").count() == 1 and page.evaluate("document.documentElement.dataset.hide.includes('tab-animation')"))
    check("Klasse: ausgeblendete Seiten fehlen in der Navigation", page.evaluate("!document.querySelector('li[data-page=\"diagramm.html\"]')?.offsetParent"))
    page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(600)
    check("Klasse: ausgeblendete Seite zeigt freundlichen Hinweis", "nicht freigegeben" in page.inner_text("main"))
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    page.get_by_role("button", name="Klasse verlassen").click(); page.wait_for_timeout(800)
    check("Klasse verlassen: alles wieder sichtbar", page.locator("#class-banner").count() == 0 and visible("Animationsmodus"))
    check("Konsole ohne Fehler (Klassen)", not [e for e in page.errors if "404" not in e], str(page.errors[:2]))
    ctx.close()

    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/index.html?klasse=gibt-es-nicht"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(1500)
    check("Unbekannte Klasse: Seite bleibt vollständig nutzbar", page.locator("#class-banner").count() == 0 and page.get_by_role("button", name="Animationsmodus", exact=True).is_visible())
    ctx.close()

def test_timeline_button(browser, base):
    """Der Button „Zeitpunkt hinzufügen“ zeigt genau ein Plus (das Symbol), nicht zwei."""
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    button = page.get_by_role("button", name="Zeitpunkt hinzufügen")
    check("Zeitachse: Button „Zeitpunkt hinzufügen“ vorhanden", button.count() == 1)
    check("Zeitachse: kein Plus im Text", "+" not in button.inner_text(), repr(button.inner_text()))
    check("Zeitachse: genau ein Plus-Symbol", button.locator("svg.heff-icon").count() == 1)
    check("Konsole ohne Fehler (Zeitachse)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_teacher_area(browser, base):
    """Lehrkräfte-Bereich: Seiten ausblenden, pausieren, duplizieren, Freigaben, Abmelden (mit Widerruf des Tokens)."""
    ctx, page = context(browser, filled=False)
    admin_login(page, base)
    check("Lehrer-Bereich: Zustand des Servers wird angezeigt", "Klassen" in page.text_content("#admin-status"))
    page.fill("#admin-class-name", "Seiten-Test"); page.select_option("#admin-class-preset", "Alles anzeigen"); page.click("#admin-create"); page.wait_for_selector("#admin-classes article")
    card = page.locator("#admin-classes article").filter(has_text="Seiten-Test").first
    open_features(card)
    for label in ("Seite „Methodik“", "Eigene Netzdiagramme (Seite)"):
        card.get_by_label(label, exact=True).uncheck()
    card.get_by_role("button", name="Einstellungen speichern", exact=True).click(); page.wait_for_timeout(800)
    check("Lehrer-Bereich: Seiten-Schalter gespeichert", "gespeichert" in page.inner_text("#admin-message"), page.inner_text("#admin-message"))
    check("Lehrer-Bereich: Klasse zeigt Status „aktiv“", "aktiv" in page.locator("#admin-classes article").filter(has_text="Seiten-Test").first.inner_text())

    # Schülersicht: ausgeblendete Seiten fehlen in der Navigation, Aufruf zeigt Hinweis, keine Konsolenfehler
    s_ctx, student = context(browser, filled=False)
    student.goto(f"{base}/k/seiten-test"); student.wait_for_selector("#radar circle"); student.wait_for_timeout(1200)
    visible_nav = lambda file: student.evaluate("(f)=>{const li=document.querySelector('li[data-page=\"'+f+'\"]');return !!li&&!!li.offsetParent}", file)
    student.goto(f"{base}/kriterien.html"); student.wait_for_timeout(1000)
    check("Klasse: ausgeblendete Seite „Methodik“ fehlt in der Navigation", not visible_nav("methodik.html"))
    check("Klasse: ausgeblendete Seite „Netzdiagramme“ fehlt in der Navigation", not visible_nav("diagramm.html"))
    student.click(".site-nav-dropdown-toggle")
    check("Klasse: andere Hintergrundseiten bleiben im Menü", visible_nav("kriterien.html") and visible_nav("grenzen.html"))
    check("Klasse: Impressum und Datenschutz bleiben erreichbar", student.locator(".site-footer a[href$='impressum.html']").is_visible() and student.locator(".site-footer a[href$='datenschutz.html']").is_visible())
    student.goto(f"{base}/methodik.html"); student.wait_for_timeout(1000)
    check("Klasse: direkter Aufruf einer ausgeblendeten Seite zeigt Hinweis", "nicht freigegeben" in student.inner_text("main"))
    check("Klasse: Seiteninhalt hinter dem Hinweis ist versteckt", student.evaluate("[...document.querySelectorAll('main > *')].filter(e=>e.offsetParent&&e.id!=='class-banner'&&e.id!=='class-blocked').length")==0)
    student.goto(f"{base}/diagramm.html"); student.wait_for_timeout(1000)
    check("Klasse: Netzdiagramm-Seite ohne Konsolenfehler und mit Hinweis", "nicht freigegeben" in student.inner_text("main") and not [e for e in student.errors if "404" not in e], str(student.errors[:2]))
    s_ctx.close()

    # Duplizieren
    card = page.locator("#admin-classes article").filter(has_text="Seiten-Test").first
    card.get_by_role("button", name="Klasse duplizieren").click(); page.wait_for_timeout(900)
    check("Lehrer-Bereich: Klasse dupliziert", page.locator("#admin-classes article").filter(has_text="Seiten-Test (Kopie)").count() == 1)
    copy_card = page.locator("#admin-classes article").filter(has_text="Seiten-Test (Kopie)").first
    check("Lehrer-Bereich: Kopie übernimmt die ausgeblendete Seite", not copy_card.get_by_label("Seite „Methodik“", exact=True).is_checked())

    # Pausieren: Schüler arbeiten normal weiter und sehen einen Hinweis
    card = page.locator("#admin-classes article").filter(has_text="Seiten-Test").first
    card.get_by_label("Link ist aktiv", exact=False).uncheck()
    card.get_by_role("button", name="Einstellungen speichern", exact=True).click(); page.wait_for_timeout(800)
    check("Lehrer-Bereich: pausierte Klasse ist gekennzeichnet", "pausiert" in page.locator("#admin-classes article").filter(has_text="Seiten-Test").first.inner_text())
    p_ctx, paused = context(browser, filled=False)
    paused.goto(f"{base}/index.html?klasse=seiten-test"); paused.wait_for_selector("#radar circle"); paused.wait_for_timeout(1200)
    check("Pausierte Klasse: Hinweis, keine Einstellungen, Seite voll nutzbar", paused.locator("#class-ended").count() == 1 and paused.locator("#class-banner").count() == 0
          and paused.get_by_role("button", name="Animationsmodus", exact=True).is_visible())
    check("Pausierte Klasse: es gelten keine Ausblendungen mehr", paused.evaluate("!document.documentElement.dataset.hide") and paused.evaluate("localStorage.getItem('heff-class')===null"))
    p_ctx.close()

    # Freigaben-Übersicht
    c_ctx, owner = context(browser)
    owner.goto(f"{base}/index.html"); owner.wait_for_selector("#radar circle")
    owner.click("#collab-button"); owner.wait_for_selector("#collab-dialog")
    owner.get_by_role("button", name="Freigabelink erstellen").click(); owner.wait_for_selector(".collab-link input")
    page.reload(); page.wait_for_selector("#admin-panel:not([hidden])"); page.wait_for_timeout(500)
    check("Lehrer-Bereich: Freigabe erscheint in der Übersicht (ohne Link)", PROJECT["destination"] in page.inner_text("#admin-rooms") and "#raum=" not in page.inner_text("#admin-rooms"))
    page.get_by_role("button", name="Freigabe löschen").first.click(); page.wait_for_timeout(900)
    check("Lehrer-Bereich: Freigabe lässt sich löschen", page.locator("#admin-rooms li").count() == 0)
    c_ctx.close()

    # Abmelden macht das Token auf dem Server ungültig
    token = page.evaluate("sessionStorage.getItem('heff-admin-token')")
    page.click("#admin-logout"); page.wait_for_selector("#admin-login:not([hidden])")
    status = page.evaluate("(t)=>fetch('/api/admin/classes',{headers:{Authorization:'Bearer '+t}}).then(r=>r.status)", token)
    check("Lehrer-Bereich: nach dem Abmelden ist das alte Token ungültig", status == 401, str(status))
    check("Konsole ohne Fehler (Lehrer-Bereich)", not [e for e in page.errors if "401" not in e and "404" not in e and "410" not in e], str(page.errors[:3]))
    ctx.close()

def test_collaboration(browser, base):
    a_ctx, a = context(browser)
    a.goto(f"{base}/index.html"); a.wait_for_selector("#radar circle")
    a.click("#collab-button"); a.wait_for_selector("#collab-dialog")
    check("Zusammenarbeit: Datenschutzhinweis vor dem Erstellen", "Datenschutz" in a.inner_text("#collab-dialog"))
    a.get_by_role("button", name="Freigabelink erstellen").click(); a.wait_for_selector(".collab-link input")
    links = [i.input_value() for i in a.locator(".collab-link input").all()]
    check("Zusammenarbeit: Bearbeiten- und Ansehen-Link", len(links) == 2 and "#raum=" in links[0] and links[0] != links[1], str(links))
    edit_link, view_link = links
    a.keyboard.press("Escape")

    # B tritt mit Bearbeiten-Link bei
    b_ctx, b = context(browser, filled=False)
    b.goto(edit_link); b.wait_for_selector("#collab-invite button.button-primary:not([disabled])")
    check("Einladung nennt die Destination", PROJECT["destination"] in b.inner_text("#collab-invite"))
    b.get_by_role("button", name="Beitreten", exact=True).click(); b.wait_for_selector("#radar circle"); b.wait_for_timeout(1500)
    check("Beigetreten: Projekt der Gruppe übernommen", stored(b, "p.destination") == PROJECT["destination"])
    check("Beigetreten: Sicherungskopie des bisherigen Projekts", b.evaluate("!!localStorage.getItem('heff-project-backup-before-room')"))

    # A ändert einen Wert, B sieht ihn; B schreibt eine Begründung, A sieht sie
    current = stored(a, "p.timepoints.find(t=>t.id==='t3').assessments.E1.value")
    new_value = 4 if current != 4 else 3
    set_score(a, "E1", new_value)
    wait_until(b, f"JSON.parse(localStorage.getItem('heff-project-v1')).timepoints.find(t=>t.id==='t3').assessments.E1.value=={new_value}")
    check("Zusammenarbeit: Änderung von A erscheint bei B", True)
    b.select_option("#criterion-select", "E1"); b.wait_for_timeout(300)
    check("Zusammenarbeit: Anzeige bei B wurde aktualisiert", b.evaluate("document.querySelector('#score').value") == str(new_value))
    b.select_option("#criterion-select", "E2"); b.fill("#justification", "Begründung von B")
    wait_until(a, "JSON.parse(localStorage.getItem('heff-project-v1')).timepoints.find(t=>t.id==='t3').assessments.E2.justification==='Begründung von B'")
    check("Zusammenarbeit: Änderung von B erscheint bei A", True)
    a.wait_for_timeout(2500)
    check("Zusammenarbeit: Anzahl aktiver Personen wird angezeigt", "online" in a.inner_text("#collab-button"), a.inner_text("#collab-button"))

    # gleichzeitig am selben Feld: am Ende bei beiden derselbe Wert
    set_score(a, "E3", 1); set_score(b, "E3", -2)
    a.wait_for_timeout(7000)
    va = stored(a, "p.timepoints.find(t=>t.id==='t3').assessments.E3.value"); vb = stored(b, "p.timepoints.find(t=>t.id==='t3').assessments.E3.value")
    check("Gleichzeitige Änderung am selben Feld: beide Geräte einig", va == vb and va in (1, -2), f"{va} / {vb}")

    # C: nur Ansehen
    c_ctx, c = context(browser, filled=False)
    c.goto(view_link); c.wait_for_selector("#collab-invite button.button-primary:not([disabled])")
    check("Ansehen-Einladung weist auf Leserechte hin", "nur Ansehen" in c.inner_text("#collab-invite"))
    c.get_by_role("button", name="Beitreten", exact=True).click(); c.wait_for_selector("#radar circle"); c.wait_for_timeout(1500)
    server_value = stored(a, "p.timepoints.find(t=>t.id==='t3').assessments.E4.value")
    set_score(c, "E4", 5 if server_value != 5 else 4)
    c.wait_for_timeout(6000)
    check("Nur Ansehen: eigene Änderung wird verworfen", stored(c, "p.timepoints.find(t=>t.id==='t3').assessments.E4.value") == server_value)
    check("Nur Ansehen: Änderungen der anderen sind sichtbar", stored(c, "p.timepoints.find(t=>t.id==='t3').assessments.E2.justification") == "Begründung von B")
    c_ctx.close()

    # Freigabe löschen: B verliert die Verbindung, behält aber sein Projekt
    a.click("#collab-button"); a.wait_for_selector("#collab-dialog")
    a.get_by_role("button", name="Freigabe auf dem Server löschen").click(); a.wait_for_timeout(1500)
    wait_until(b, "localStorage.getItem('heff-room')===null")
    check("Freigabe gelöscht: B getrennt, Projekt bleibt erhalten", stored(b, "p.destination") == PROJECT["destination"])
    check("Konsole ohne Fehler (Zusammenarbeit)", not [e for e in a.errors + b.errors if "403" not in e and "404" not in e], str((a.errors + b.errors)[:3]))
    a_ctx.close(); b_ctx.close()

def test_symptom_set(browser, base):
    every = [f"E{i:02}" for i in range(1, 10)] + [f"O{i:02}" for i in range(1, 19)] + [f"S{i:02}" for i in range(1, 11)]
    # 3 Symptome nur aus Ökonomie (zwei Dimensionen leer), eine gemischte Auswahl und alle 37
    for ids in (every[:3], ["E01", "E05", "O03", "O17", "S02", "S10"], every):
        n = len(ids)
        project = json.loads(json.dumps(PROJECT))
        project.update(criteriaSet="symptoms", symptomSelection=ids, baselineNotes={k: "Ausgang" for k in ids})
        for number, tp in enumerate(project["timepoints"]):
            tp["assessments"] = {k: {"value": (i + number) % 11 - 5, "situation": "Lage", "justification": "Grund", "sources": []} for i, k in enumerate(ids)}
        ctx, page = context(browser, project=project)
        clean = lambda text: not any(w in text for w in ("NaN", "undefined", "KI-Unterst"))
        page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
        check(f"Symptom-Set {n}: Analyse ohne fehlende Werte", clean(page.inner_text("body")))
        for name in ("Verlaufsanalyse", "Präsentation", "Bearbeitungsmodus"):
            page.get_by_role("button", name=name).first.click(); page.wait_for_timeout(500)
            body = page.inner_text("body")
            check(f"Symptom-Set {n}: {name} ohne fehlende Werte", clean(body))
            if name == "Präsentation":
                check(f"Symptom-Set {n}: Präsentation nennt das Set", "Symptome des globalen Wandels" in body)
        out = Path(tempfile.mkdtemp())
        page.get_by_role("button", name="Analyse exportieren").click(); page.wait_for_timeout(300)
        with page.expect_download(timeout=120000) as d: page.click(".heff-pdf-confirm")
        d.value.save_as(str(out / "s.pdf"))
        import pypdf
        text = " ".join(" ".join(pg.extract_text() for pg in pypdf.PdfReader(str(out / "s.pdf")).pages).split())
        check(f"Symptom-Set {n}: PDF nennt das Set", "Symptome des globalen Wandels" in text and clean(text))
        check(f"Symptom-Set {n}: keine Konsolenfehler", not page.errors, str(page.errors[:3]))
        ctx.close()
    ctx, page = context(browser)
    page.goto(f"{base}/kriterien.html"); page.wait_for_timeout(800)
    guides = page.evaluate("[...document.querySelectorAll('details')].filter(d=>d.textContent.includes('Mögliche Indikatoren')).length")
    check("Kriterienseite: Bewertungshilfen im Standardaufbau auch für Symptome", guides == 65, str(guides))
    ctx.close()

def test_student_view(browser, base):
    """Kopfzeile mit Menü „Mehr“, Kriterien-Set-Panel bei neuem Projekt, Beschriftung im Bewertungsfeld."""
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_selector("#header-more-button"); page.wait_for_selector("#collab-button"); page.wait_for_timeout(300)
    names = page.evaluate("[...document.querySelectorAll('.header > button, .header > .header-more > button')].map(b => b.textContent.trim())")
    check("Kopfzeile: drei Hauptaktionen und „Mehr“", names == ["Projekt speichern", "Analyse exportieren", "Zusammenarbeit", "Mehr"], str(names))
    check("Kopfzeile: Menü zunächst geschlossen", page.locator("#header-more-menu").is_hidden() and page.locator("#header-more-button").get_attribute("aria-expanded") == "false")
    page.click("#header-more-button"); page.wait_for_selector("#header-more-menu:not([hidden])")
    items = page.evaluate("[...document.querySelectorAll('#header-more-menu button')].map(b => b.textContent.trim())")
    check("Kopfzeile: Menü enthält Projekt öffnen, Meine Destinationen, Projekt zurücksetzen (in dieser Reihenfolge)", items == ["Projekt öffnen", "Meine Destinationen", "Projekt zurücksetzen"], str(items))
    page.keyboard.press("Escape"); page.wait_for_timeout(150)
    check("Kopfzeile: Escape schließt das Menü und setzt den Fokus zurück", page.locator("#header-more-menu").is_hidden() and page.evaluate("document.activeElement.id") == "header-more-button")
    page.click("#header-more-button"); page.click("h1"); page.wait_for_timeout(150)
    check("Kopfzeile: Klick daneben schließt das Menü", page.locator("#header-more-menu").is_hidden())
    page.click("#header-more-button"); page.get_by_role("button", name="Meine Destinationen").click(); page.wait_for_selector("dialog[open]")
    check("Kopfzeile: Eintrag im Menü öffnet „Meine Destinationen“ und schließt das Menü", page.locator("#header-more-menu").is_hidden())
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Bewertungsfeld: Untersuchungsjahr und Vergleich mit dem Ausgangsjahr", "Untersuchungsjahr 2025" in page.inner_text(".assessment-context") and "gegenüber dem Ausgangsjahr 1980" in page.inner_text(".assessment-context"), page.inner_text(".assessment-context"))
    check("Bewertungsfeld: Hinweis zum Format der Quellen", "Eine Quelle pro Zeile" in (page.get_attribute("#sources", "placeholder") or ""))
    check("Standard-Set: Überschrift unverändert", page.inner_text(".intro h1") == "Tourismusfolgen analysieren")
    page.click("#header-more-button"); page.get_by_role("button", name="Projekt zurücksetzen").click(); page.wait_for_timeout(1200)
    check("Kopfzeile: „Projekt zurücksetzen“ im Menü setzt das Projekt zurück", page.evaluate("(()=>{const r=localStorage.getItem('heff-project-v1');return !r||!JSON.parse(r).destination})()"))
    check("Kopfzeile: keine Konsolenfehler", not page.errors, str(page.errors[:3]))
    ctx.close()

    # Funktionsschalter: sind alle Menüeinträge ausgeblendet, entfällt auch „Mehr“
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#header-more-button")
    page.evaluate("""(() => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync('[data-feature~="project-files"], [data-feature~="library"], #reset-project { display: none !important; }');
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        document.documentElement.dataset.hide = "project-files library";
    })()""")
    page.wait_for_timeout(400)
    check("Kopfzeile: ohne sichtbare Menüeinträge verschwindet „Mehr“", page.locator("#header-more-button").is_hidden())
    ctx.close()

    # Neues Projekt: Auswahl des Sets ist aufgeklappt; Standard-Set zeigt die bekannte Überschrift
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    check("Neues Projekt: Kriterien-Set ist aufgeklappt", page.locator("#criteria-set-details").is_visible() and page.locator("#criteria-set-panel input[type=radio]").first.is_visible())
    page.locator("#criteria-set-panel input[type=radio][value=symptoms]").check(); page.wait_for_selector("#symptom-picker:not([hidden])")
    for sid in ("E01", "E02", "O01"):
        page.locator(f"#symptom-picker input[type=checkbox][value={sid}]").check()
    page.click("#symptom-apply"); page.wait_for_timeout(900)
    check("Symptom-Set: Überschrift und Einleitung passen zum Set", page.inner_text(".intro h1") == "Symptome des globalen Wandels analysieren" and "Symptome" in page.inner_text(".intro h1 + p"), page.inner_text(".intro h1"))
    check("Symptom-Set: Hinweis nach dem Übernehmen sichtbar, Auswahl wieder eingeklappt", "Auswahl übernommen" in page.inner_text("#criteria-set-panel") and page.locator("#criteria-set-details").is_hidden())
    ctx.close()

    # Smartphone: Kennungsliste bei vielen Symptomen standardmäßig offen
    ids = [f"E{i:02}" for i in range(1, 10)] + [f"O{i:02}" for i in range(1, 19)]
    project = json.loads(json.dumps(PROJECT)); project.update(criteriaSet="symptoms", symptomSelection=ids)
    for number, tp in enumerate(project["timepoints"]):
        tp["assessments"] = {k: {"value": (i + number) % 11 - 5, "situation": "", "justification": "", "sources": []} for i, k in enumerate(ids)}
    ctx, page = context(browser, project=project, viewport="phone")
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(500)
    check("Smartphone: Kennungen und Namen sind bei vielen Symptomen aufgeklappt", page.evaluate("[...document.querySelectorAll('details')].some(d => /Kennungen und Namen/.test(d.textContent) && d.open)"))
    ctx.close()

def open_features(card):
    """Klappt „Einzelne Funktionen anpassen“ in einer Klassenkarte auf (die Schalter sind sonst eingeklappt)."""
    summary = card.locator("summary", has_text="Einzelne Funktionen anpassen")
    summary.wait_for(state="attached")
    if not card.locator(".admin-features").evaluate("node => node.open"): summary.click()

def test_teacher_setup(browser, base):
    """Lehrer-Bereich: Anlegen in drei Schritten, Set und Voreinstellung zuerst, Schalter eingeklappt, Vorauswahl mit Zähler."""
    ctx, page = context(browser, filled=False)
    admin_login(page, base)
    check("Lehrer-Bereich: „Einsteiger“ ist beim Anlegen vorgewählt", page.locator("#admin-class-preset").input_value() == "Einsteiger")
    check("Lehrer-Bereich: Anlegen in drei Schritten sichtbar", all(text in page.inner_text("#admin-new-title + p + h3, #admin-panel") for text in ("1. Name und Adresse", "2. Kriterien-Set", "3. Sichtbare Funktionen")))
    check("Lehrer-Bereich: Passwort-Hinweis nennt den Weg zum Hash", "hash-password" in page.text_content("#admin-status"), page.text_content("#admin-status")[:300])

    # Standard: Schüler wählen, Einsteiger
    page.fill("#admin-class-name", "Standard-Anlage"); page.click("#admin-create"); page.wait_for_selector("#admin-classes article")
    card = page.locator("#admin-classes article").filter(has_text="Standard-Anlage").first
    head = card.locator(".admin-class-head").inner_text()
    check("Neue Klasse: Voreinstellung Einsteiger und Set „Schüler wählen“", "Einsteiger:" in head and "Schüler wählen" in head, head)
    check("Neue Klasse: „Vorschau als Schüler“ ist als Schaltfläche gestaltet", card.locator("a.admin-preview").is_visible())
    order = card.evaluate("""node => {
        const set = node.querySelector('.admin-set'), features = node.querySelector('.admin-features'), name = node.querySelector('input[id^=name-]');
        return [set.compareDocumentPosition(features) & Node.DOCUMENT_POSITION_FOLLOWING, features.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING];
    }""")
    check("Klassenkarte: Kriterien-Set steht vor den Funktionen, diese vor Name und Zugang", bool(order[0]) and bool(order[1]), str(order))
    check("Klassenkarte: Einstellungen sind nach dem Anlegen aufgeklappt", card.locator(".admin-settings").evaluate("node => node.open"))
    check("Klassenkarte: einzelne Funktionen sind zunächst eingeklappt", card.get_by_label("Animationsmodus", exact=True).is_hidden())
    check("Klassenkarte: Zusammenfassung nennt die Zahl sichtbarer Funktionen", "Einzelne Funktionen anpassen (" in card.locator(".admin-features > summary").inner_text() and "sichtbar)" in card.locator(".admin-features > summary").inner_text())
    open_features(card)
    check("Klassenkarte: aufgeklappt sind die Schalter erreichbar, Einsteiger blendet Animation aus", card.get_by_label("Animationsmodus", exact=True).is_visible() and not card.get_by_label("Animationsmodus", exact=True).is_checked())
    before = card.locator(".admin-features > summary").inner_text()
    card.get_by_label("Animationsmodus", exact=True).check()
    check("Klassenkarte: Zähler der Funktionen folgt den Schaltern", card.locator(".admin-features > summary").inner_text() != before)
    check("Klassenkarte: Hinweis zum leeren Ablaufdatum", "Leer lassen" in card.inner_text())

    # Symptom-Set und „Alles anzeigen“ schon beim Anlegen
    page.fill("#admin-class-name", "Symptom-Anlage")
    page.locator("input[name=admin-new-set][value=symptoms]").check()
    page.select_option("#admin-class-preset", "Alles anzeigen")
    page.click("#admin-create"); page.wait_for_timeout(900)
    card = page.locator("#admin-classes article").filter(has_text="Symptom-Anlage").first
    head = card.locator(".admin-class-head").inner_text()
    check("Neue Klasse mit Symptom-Set und „Alles anzeigen“", "Symptome des globalen Wandels" in head and "Alles anzeigen:" in head, head)
    check("Neue Klasse: Hinweis auf die Vorauswahl der Symptome", "Vorauswahl der Symptome" in page.inner_text("#admin-message"), page.inner_text("#admin-message"))

    # Vorauswahl: Zähler je Dimension
    group = card.locator(".admin-preselect-group").first
    check("Vorauswahl: Gruppen zeigen die Zahl der gewählten Symptome", "0 von 14 ausgewählt" in group.locator("summary").inner_text(), group.locator("summary").inner_text())
    card.locator("input[type=checkbox][value=E01]").check(); card.locator("input[type=checkbox][value=E02]").check()
    check("Vorauswahl: Zähler der Gruppe aktualisiert sich", "2 von 14 ausgewählt" in group.locator("summary").inner_text(), group.locator("summary").inner_text())
    group.get_by_role("button", name="Alle").click()
    check("Vorauswahl: „Alle“ wählt die ganze Gruppe", "14 von 14 ausgewählt" in group.locator("summary").inner_text())
    group.locator("summary").click(); page.wait_for_timeout(150)
    check("Vorauswahl: Gruppe lässt sich einklappen", card.locator("input[type=checkbox][value=E01]").is_hidden())
    check("Lehrer-Bereich Einrichtung: keine Konsolenfehler (außer dem 401 des absichtlich falschen Passworts)", not [e for e in page.errors if "401" not in e], str(page.errors[:3]))
    ctx.close()

def test_symptom_workflow(browser, base):
    """Panel und Auswahl, Hinweis und Bewertungshilfe, Radar, Altprojekt, Lehrkraft legt das Set fest, Zusammenarbeit."""
    # Panel: vom Standard-Set zu den Symptomen und zurück, Bewertungen bleiben erhalten
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    check("Symptom-Panel: bei vorhandenen Daten eingeklappt, Zusammenfassung in einer Zeile", page.locator("#criteria-set-details").is_hidden() and page.locator("#criteria-set-toggle").get_attribute("aria-expanded") == "false")
    page.click("#criteria-set-toggle"); page.wait_for_selector("#criteria-set-details:not([hidden])")
    check("Symptom-Panel: „Ändern“ klappt die Auswahl auf, „Schließen“ wieder zu", page.locator("#criteria-set-toggle").inner_text().strip() == "Schließen")
    check("Symptom-Panel: sichtbar, Standard-Set aktiv", page.locator("#criteria-set-panel").is_visible() and "Standard-Set" in page.inner_text("#criteria-set-summary"), page.inner_text("#criteria-set-summary"))
    before = stored(page, "p.timepoints.find(t=>t.id==='t3').assessments.E1.value")
    page.locator("#criteria-set-panel input[type=radio][value=symptoms]").check(); page.wait_for_selector("#symptom-picker:not([hidden])")
    check("Symptom-Panel: Auswahl öffnet sich, Übernehmen erst ab 3 Symptomen", page.locator("#symptom-apply").is_disabled() or "mindestens 3" in page.inner_text("#symptom-picker"))
    for sid in ("E01", "E02", "O01", "O05", "S01"):
        page.locator(f"#symptom-picker input[type=checkbox][value={sid}]").check()
    page.click("#symptom-apply"); page.wait_for_timeout(800); page.wait_for_load_state(); page.wait_for_selector("#radar circle")
    check("Symptom-Panel: Auswahl übernommen, Projekt nutzt das Symptom-Set", stored(page, "p.criteriaSet") == "symptoms" and stored(page, "p.symptomSelection.length") >= 5)
    options = page.evaluate("document.querySelectorAll('#criterion-select option').length")
    check("Symptom-Panel: Bewertungsliste zeigt genau die Auswahl", options == stored(page, "p.symptomSelection.length"), str(options))
    check("Symptom-Panel: Radar wird gezeichnet", page.locator("#radar circle").count() > 0)

    # Hinweis, Beschreibung und Bewertungshilfe eines normalen und eines zweideutigen Symptoms
    page.select_option("#criterion-select", "E01"); page.wait_for_timeout(300)
    check("Bewertung: Hinweis „Zählt als Verbesserung“ sichtbar", "Zählt als Verbesserung" in page.inner_text("#criterion-hint"), page.inner_text("#criterion-hint"))
    page.click(".heff-guide-button"); page.wait_for_selector("dialog[open]"); page.wait_for_timeout(300)
    guide = page.inner_text("dialog[open]"); page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Bewertungshilfe: Symptom mit Hinweis „Zählt als Verbesserung“, Indikatoren und Beispielen", "Zählt als Verbesserung" in guide and "Mögliche Indikatoren" in guide and "Bewertungsbeispiele" in guide, guide[:300])
    open_ids = page.evaluate("(()=>{const o=[...document.querySelectorAll('#criterion-select option')].map(x=>x.value);return o})()")
    ambiguous = page.evaluate("import('/js/symptoms.js').then(m=>m.SYMPTOMS.filter(s=>s.ambiguous).map(s=>s.id))")
    pick = next((i for i in ambiguous if i in open_ids), None)
    if pick is None:
        pick = ambiguous[0]
        page.click("#criteria-set-toggle"); page.locator(f"#criteria-set-panel button:has-text('Symptome auswählen')").first.click(); page.wait_for_selector("#symptom-picker:not([hidden])")
        page.locator(f"#symptom-picker input[type=checkbox][value={pick}]").check(); page.click("#symptom-apply"); page.wait_for_timeout(600)
    page.select_option("#criterion-select", pick); page.wait_for_timeout(300)
    page.click(".heff-guide-button"); page.wait_for_selector("dialog[open]"); page.wait_for_timeout(300)
    open_guide = page.inner_text("dialog[open]"); page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Zweideutiges Symptom: Bewertungshilfe verlangt ebenfalls eine Begründung", "Zweideutig" in open_guide and "begründe" in open_guide, open_guide[:200])
    check("Zweideutiges Symptom: Hinweis verlangt ausdrücklich eine Begründung", "begründe" in page.inner_text("#criterion-hint") and page.locator("#criterion-hint.ambiguous").count() == 1, page.inner_text("#criterion-hint"))

    # zurück zum Standard-Set: nichts ist verloren
    page.click("#criteria-set-toggle"); page.wait_for_selector("#criteria-set-details:not([hidden])")
    page.locator("#criteria-set-panel input[type=radio][value=standard]").check(); page.wait_for_timeout(800)
    check("Set-Wechsel: Standard-Set wieder aktiv, Bewertung unverändert", stored(page, "p.criteriaSet") == "standard" and stored(page, "p.timepoints.find(t=>t.id==='t3').assessments.E1.value") == before)
    check("Set-Wechsel: Symptom-Auswahl bleibt im Projekt gespeichert", stored(page, "p.symptomSelection.length") >= 5)
    check("Symptom-Panel: keine Konsolenfehler", not page.errors, str(page.errors[:3]))
    ctx.close()

    # Altprojekt ohne Set-Angabe = Standard-Set, keine Konsolenfehler
    old = json.loads(json.dumps(PROJECT)); old.pop("criteriaSet", None); old.pop("symptomSelection", None)
    ctx, page = context(browser, project=old)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    check("Altprojekt: wird als Standard-Set geöffnet (15 Kriterien)", page.evaluate("document.querySelectorAll('#criterion-select option').length") == 15 and "Standard-Set" in page.inner_text("#criteria-set-summary"))
    check("Altprojekt: Texte des Standard-Sets unverändert (n/5)", "/5" in page.inner_text("body") or "von 5" in page.inner_text("body"))
    ctx.close()

    # Lehrkraft legt Symptom-Set mit Vorauswahl fest, Schüler sieht es
    a_ctx, admin = context(browser, filled=False)
    admin_login(admin, base)
    admin.fill("#admin-class-name", "Set-Klasse"); admin.click("#admin-create"); admin.wait_for_selector("#admin-classes article")
    card = admin.locator("#admin-classes article").filter(has_text="Set-Klasse").first
    card.get_by_label("Symptome des globalen Wandels", exact=False).first.check()
    for sid in ("E01", "E02", "O01", "S01"):
        card.locator(f"input[type=checkbox][value={sid}]").check()
    card.get_by_role("button", name="Einstellungen speichern", exact=True).click(); admin.wait_for_timeout(900)
    check("Lehrer-Bereich: Symptom-Set und Vorauswahl gespeichert", "gespeichert" in admin.inner_text("#admin-message") and "Symptome" in admin.locator("#admin-classes article").filter(has_text="Set-Klasse").first.inner_text(), admin.inner_text("#admin-message"))
    card = admin.locator("#admin-classes article").filter(has_text="Set-Klasse").first
    card.get_by_role("button", name="Klasse duplizieren").click(); admin.wait_for_timeout(900)
    copy = admin.locator("#admin-classes article").filter(has_text="Set-Klasse (Kopie)").first
    check("Lehrer-Bereich: Kopie übernimmt Set und Vorauswahl", copy.locator("input[type=checkbox][value=E01]").is_checked() and copy.locator("input[type=checkbox][value=S01]").is_checked() and "Symptome" in copy.inner_text())

    s_ctx, student = context(browser, filled=False)
    student.goto(f"{base}/k/set-klasse"); student.wait_for_selector("#radar circle"); student.wait_for_timeout(2000)
    check("Schüler: Klasse legt das Symptom-Set fest (Vorauswahl geladen)", student.evaluate("document.querySelectorAll('#criterion-select option').length") == 4 and stored(student, "p.criteriaSet") == "symptoms", str(stored(student, "p.symptomSelection")))
    check("Schüler: Hinweis der Lehrkraft statt Set-Auswahl", "Lehrkraft" in student.inner_text("#criteria-set-summary") and not student.locator("#criteria-set-panel input[type=radio]").first.is_visible())
    check("Schüler: Überschrift passt zum Symptom-Set", "Symptome des globalen Wandels analysieren" in student.inner_text(".intro h1"), student.inner_text(".intro h1"))
    student.get_by_role("button", name="Analyse exportieren").click(); student.wait_for_timeout(300)
    out = Path(tempfile.mkdtemp())
    with student.expect_download(timeout=120000) as d: student.click(".heff-pdf-confirm")
    d.value.save_as(str(out / "k.pdf"))
    import pypdf
    text = " ".join(" ".join(pg.extract_text() for pg in pypdf.PdfReader(str(out / "k.pdf")).pages).split())
    check("Schüler: PDF nennt das Symptom-Set der Klasse", "Symptome des globalen Wandels" in text)
    check("Schüler: keine Konsolenfehler im Klassenmodus", not [e for e in student.errors if "404" not in e], str(student.errors[:3]))
    s_ctx.close()

    # Zusammenarbeit mit Symptom-Set: B übernimmt Set und Auswahl von A
    project = json.loads(json.dumps(PROJECT)); ids = ["E01", "E02", "E03", "O01", "S01"]
    project.update(criteriaSet="symptoms", symptomSelection=ids)
    for number, tp in enumerate(project["timepoints"]):
        tp["assessments"] = {k: {"value": (i + number) % 11 - 5, "situation": "", "justification": "", "sources": []} for i, k in enumerate(ids)}
    p_ctx, a = context(browser, project=project)
    a.goto(f"{base}/index.html"); a.wait_for_selector("#radar circle")
    a.click("#collab-button"); a.wait_for_selector("#collab-dialog")
    a.get_by_role("button", name="Freigabelink erstellen").click(); a.wait_for_selector(".collab-link input")
    edit_link = a.locator(".collab-link input").first.input_value(); a.keyboard.press("Escape")
    b_ctx, b = context(browser, filled=False)
    b.goto(edit_link); b.wait_for_selector("#collab-invite button.button-primary:not([disabled])")
    b.get_by_role("button", name="Beitreten", exact=True).click(); b.wait_for_selector("#radar circle"); b.wait_for_timeout(1500)
    check("Zusammenarbeit: Symptom-Set und Auswahl kommen bei B an", stored(b, "p.criteriaSet") == "symptoms" and stored(b, "p.symptomSelection") == ids, str(stored(b, "p.symptomSelection")))
    set_score(a, "E01", 4); wait_until(b, "JSON.parse(localStorage.getItem('heff-project-v1')).timepoints.find(t=>t.id==='t3').assessments.E01.value==4")
    check("Zusammenarbeit (Symptome): Änderung von A erscheint bei B", True)
    check("Zusammenarbeit (Symptome): keine Konsolenfehler", not [e for e in a.errors + b.errors if "403" not in e and "404" not in e], str((a.errors + b.errors)[:3]))
    a_ctx.close(); p_ctx.close(); b_ctx.close()

def test_button_details(browser, base):
    """Kleine Bedienfehler, die Schülern aufgefallen sind: doppelte Symbole und ein Knopf ohne sichtbare Wirkung."""
    # Animationsmodus: Abspielen/Pause zeigt genau ein Symbol, Anfang/Ende haben einen Namen
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    page.click("#animation-mode-button"); page.wait_for_selector("#animation-play")
    play = page.locator("#animation-play")
    check("Animation: Abspielen zeigt genau ein Symbol", play.locator(".heff-icon").count() == 1 and "▶" not in play.inner_text(), play.inner_text())
    play.click(); page.wait_for_timeout(250)
    check("Animation: Pause zeigt genau ein Symbol", play.locator(".heff-icon").count() == 1 and play.inner_text().strip() == "Pause" and "Ⅱ" not in play.inner_text(), play.inner_text())
    play.click(); page.wait_for_timeout(250)
    check("Animation: nach Pause wieder „Abspielen“ mit einem Symbol", play.locator(".heff-icon").count() == 1 and play.inner_text().strip() == "Abspielen")
    check("Animation: Knöpfe für Anfang und Ende haben einen Namen",
          page.get_by_role("button", name="Zum ersten Jahr").count() == 1 and page.get_by_role("button", name="Zum letzten Jahr").count() == 1)
    ctx.close()

    # Eigene Netzdiagramme: „Zu den Einstellungen“ nur dort sichtbar, wo es etwas bewirkt (Menü unter den Diagrammen)
    for viewport, visible in (("desktop", False), ("phone", True)):
        ctx, page = context(browser, viewport, filled=False)
        page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(400)
        page.evaluate("document.getElementById('add').click()"); page.select_option('[data-g="view"]', "stack"); page.wait_for_timeout(200)
        shown = page.locator(".gc-settings").first.is_visible()
        check(f"Diagramme ({viewport}): Einstellungen-Knopf {'sichtbar' if visible else 'ausgeblendet'}", shown == visible, str(shown))
        if visible:
            page.locator(".gc-settings").nth(1).click(); page.wait_for_timeout(700)
            top = page.evaluate("document.getElementById('side').getBoundingClientRect().top")
            check("Diagramme (Smartphone): Knopf bringt das Menü ins Bild", 0 <= top < 400, str(top))
            check("Diagramme (Smartphone): Knopf wählt das Diagramm aus", page.locator(".gen-card").nth(1).evaluate("n => n.classList.contains('is-active')"))
        ctx.close()

def test_student_helpers(browser, base):
    """Hilfen für Schüler: Beispielprojekt, Satzanfänge, Quellenhilfe, Vollbild, Linienarten, Kriterien-Set nur beim Bearbeiten."""
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    page.click("#example-project-button")
    page.wait_for_load_state("load"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(500)
    check("Beispielprojekt: Destination und Jahre sind gesetzt",
          "Sonnenhorn" in page.input_value("#destination") and page.input_value("#baseline-year") == "1990" and page.input_value("#comparison-year") == "2025")
    check("Beispielprojekt: alle 15 Kriterien bewertet", "15/15 bewertet" in page.locator("body").inner_text())
    check("Beispielprojekt: zwei Untersuchungsjahre in der Zeitleiste", page.locator("#timeline button", has_text="2005").count() >= 1 and page.locator("#timeline button", has_text="2025").count() >= 1)

    # Liniearten: Verschlechterung gestrichelt (mit durchlaufendem Muster), Verbesserung durchgezogen
    page.evaluate("localStorage.setItem('heff-diagram-style-v2', JSON.stringify({linePatterns: false}))")
    page.reload(); page.wait_for_selector("#radar circle"); page.wait_for_timeout(500)
    check("Netzdiagramm: ausgeschaltete Linienarten bleiben aus", page.locator("#radar line[stroke-dasharray]").count() == 0)
    page.evaluate("localStorage.removeItem('heff-diagram-style-v2')")
    page.reload(); page.wait_for_selector("#radar circle"); page.wait_for_timeout(500)
    check("Beispielprojekt: vorheriger Stand nur bei eigenem Inhalt", page.get_by_text("Vorherigen Stand wiederherstellen").count() == 0)
    dashed = page.locator("#radar line[stroke-dasharray]").count()
    check("Netzdiagramm: Verschlechterungen sind gestrichelt", dashed > 20, str(dashed))
    check("Netzdiagramm: Verbesserungen bleiben durchgezogen", page.locator("#radar line:not([stroke-dasharray])").count() > 20)

    # Satzanfänge
    page.locator("#criterion-select").select_option("O3")
    page.fill("#justification", "Das Wasser ist knapp.")
    page.locator(".phrase-help summary").click()
    page.locator('[data-phrase^="Als Beleg"]').click()
    check("Satzanfang: wird hinter den vorhandenen Text gesetzt", page.input_value("#justification") == "Das Wasser ist knapp. Als Beleg dient …", page.input_value("#justification"))

    # Quellenhilfe
    page.locator(".source-helper summary").click()
    page.fill("#source-title", "Wasserbericht"); page.fill("#source-url", "www.beispiel.de")
    page.click("#source-add")
    check("Quellenhilfe: Link ohne http wird abgelehnt", "http" in page.locator("#source-message").inner_text() and "Wasserbericht" not in page.input_value("#sources"))
    page.fill("#source-url", "https://www.beispiel.de/wasser"); page.fill("#source-author", "Amt"); page.fill("#source-year", "2024")
    page.click("#source-add")
    line = page.input_value("#sources").splitlines()[-1]
    check("Quellenhilfe: trägt eine fertige Zeile mit Abrufdatum ein", line.startswith("Amt, Wasserbericht, 2024, https://www.beispiel.de/wasser (abgerufen am "), line)
    page.fill("#source-year", "24"); page.fill("#source-title", "Nochmal"); page.click("#source-add")
    check("Quellenhilfe: falsches Jahr wird abgelehnt", "vier Ziffern" in page.locator("#source-message").inner_text())
    page.reload(); page.wait_for_selector("#radar circle"); page.locator("#criterion-select").select_option("O3")
    check("Satzanfang und Quelle bleiben nach dem Neuladen gespeichert", "Als Beleg" in page.input_value("#justification") and "Wasserbericht" in page.input_value("#sources"))

    # Vollbild
    page.locator(".fs-row button").first.click(); page.wait_for_timeout(300)
    check("Vollbild: Dialog mit Diagramm und Titel", page.locator("dialog.heff-fs-dialog[open] > svg").count() == 1 and "Sonnenhorn" in page.locator(".heff-fs-bar h2").inner_text())
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Vollbild: Esc beendet die Ansicht", page.locator("dialog.heff-fs-dialog").count() == 0)

    # Kriterien-Set-Kasten nur im Bearbeitungsmodus
    page.click("#animation-mode-button"); page.wait_for_timeout(300)
    check("Animationsmodus: Kasten „Kriterien-Set“ ist ausgeblendet", not page.locator("#criteria-set-panel").is_visible())
    page.click("#chart-mode-button"); page.wait_for_timeout(300)
    check("Verlaufsanalyse: Kasten „Kriterien-Set“ ist ausgeblendet", not page.locator("#criteria-set-panel").is_visible())
    page.click("#edit-mode-button"); page.wait_for_timeout(300)
    check("Bearbeitungsmodus: Kasten „Kriterien-Set“ ist da", page.locator("#criteria-set-panel").is_visible())
    check("Hilfen: keine Fehlermeldungen in der Konsole", not page.errors, "; ".join(page.errors)[:200])
    ctx.close()

    # Eigene Netzdiagramme: Vollbild je Diagramm
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(400)
    page.locator('[data-act="full"]').first.click(); page.wait_for_timeout(300)
    check("Diagramme: Vollbild zeigt das Diagramm", page.locator("dialog.heff-fs-dialog[open] > svg").count() == 1)
    page.click(".heff-fs-bar button"); page.wait_for_timeout(200)
    check("Diagramme: „Vollbild beenden“ schließt die Ansicht", page.locator("dialog.heff-fs-dialog").count() == 0)
    ctx.close()

def test_review_students(browser, base):
    """v8.39: Sprachmenü, Blättern durch die Kriterien, Smartphone-Ansicht, Vortrag."""
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(400)
    page.click(".language-toggle")
    options = page.locator("#language-list button")
    check("Sprachmenü: drei Sprachen mit geladener Flagge", options.count() == 3 and page.evaluate("[...document.querySelectorAll('#language-list img')].every(i=>i.naturalWidth>0)"))
    page.keyboard.press("Escape")
    check("Sprachmenü: Escape schließt", not page.locator("#language-list").is_visible())
    page.click(".language-toggle"); options.nth(1).click(); page.wait_for_load_state("load"); page.wait_for_selector("#radar circle")
    check("Sprachmenü: Englisch gewählt", page.evaluate("document.documentElement.lang") == "en")
    page.click(".language-toggle"); page.locator("#language-list button").first.click(); page.wait_for_load_state("load"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(400)

    top, bottom = ".criterion-steps[data-position=top]", ".criterion-steps[data-position=bottom]"
    page.locator("#criterion-select").select_option("E1")
    check("Blättern: am Anfang kein Zurück", page.locator(f"{top} button").first.is_disabled() and "1 von 15" in page.inner_text(top))
    page.fill("#justification", "Geblättert"); page.locator(f"{bottom} button").last.click(); page.wait_for_timeout(200)
    check("Blättern: Weiter zeigt das nächste Kriterium", page.input_value("#criterion-select") == "E2" and "2 von 15" in page.inner_text(top))
    page.locator(f"{top} button").first.click(); page.wait_for_timeout(200)
    check("Blättern: Eingaben bleiben erhalten", page.input_value("#justification") == "Geblättert")
    page.locator("#criterion-select").select_option("S5")
    check("Blättern: am Ende kein Weiter", page.locator(f"{bottom} button").last.is_disabled())

    page.get_by_role("button", name="Präsentation", exact=True).click(); page.wait_for_timeout(300); page.click("#presentation-start"); page.wait_for_timeout(400)
    show = page.locator("dialog.heff-show[open]")
    check("Vortrag: beginnt mit dem Netzdiagramm", show.locator(".heff-show-stage > svg").count() == 1 and "1 von" in show.locator(".heff-show-controls span").inner_text())
    page.keyboard.press("ArrowRight"); page.wait_for_timeout(100)
    check("Vortrag: Pfeiltaste zeigt das erste Kriterium", "Beschäftigung" in show.locator("h3").inner_text() and "Geblättert" in show.inner_text())
    page.keyboard.press("End"); page.wait_for_timeout(100)
    check("Vortrag: letzte Ansicht hat kein Weiter", show.locator(".heff-show-controls button").last.is_disabled())
    show.get_by_role("button", name="Vortrag beenden").click(); page.wait_for_timeout(300)
    check("Vortrag: lässt sich beenden", page.locator("dialog.heff-show").count() == 0)
    check("Konsole ohne Fehler (Blättern, Vortrag)", not page.errors, str(page.errors[:2]))
    ctx.close()

    ctx, page = context(browser, "phone")
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(600)
    check("Smartphone: Diagramm mit Nummern und Liste", page.evaluate("radar.dataset.labels") == "numbers" and page.locator("#radar-key li").count() == 15)
    size = page.evaluate("(()=>{const l=[...radar.querySelectorAll('text')].find(e=>e.firstChild?.nodeValue==='8');return l?l.getBoundingClientRect().height:0})()")
    check("Smartphone: Nummern sind lesbar groß", size >= 11, str(size))
    check("Smartphone: ausgefüllte Angaben sind eingeklappt", not page.locator("#destination").is_visible() and "1980 → 2025" in page.inner_text(".settings-summary"))
    page.locator("#radar-key button").nth(6).click(); page.wait_for_timeout(500)
    check("Smartphone: Tippen in der Liste führt zur Bewertung", page.input_value("#criterion-select") == "O2" and page.evaluate("(()=>{const r=document.querySelector('.assessment-panel').getBoundingClientRect();return r.top>=0&&r.top<200})()"))
    page.click(".settings-summary button")
    check("Smartphone: Angaben lassen sich wieder öffnen", page.locator("#destination").is_visible())
    page.click(".settings-collapse"); page.wait_for_timeout(200)
    check("Smartphone: Angaben lassen sich einklappen", not page.locator("#destination").is_visible())
    page.locator(".fs-row button").first.click(); page.wait_for_timeout(300)
    check("Smartphone: Vollbild zeigt die Namen", "Biodiversität" in page.locator("dialog.heff-fs-dialog > svg").text_content())
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    page.click(".site-nav-toggle"); page.click(".language-toggle")
    check("Smartphone: Sprachwahl im Menü", page.locator("#language-list button").count() == 3 and page.locator("#language-list button").nth(2).is_visible())
    check("Konsole ohne Fehler (Smartphone)", not page.errors, str(page.errors[:2]))
    ctx.close()

    # Ein neues Projekt beginnt mit offenen Feldern
    ctx, page = context(browser, "phone", filled=False)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(400)
    check("Smartphone: leere Angaben bleiben offen", page.locator("#destination").is_visible())
    ctx.close()

def test_review_teachers(browser, base):
    """v8.39: Material-Seite, Abgaben ansehen, ein Speichern-Knopf, Warnung bei ungespeicherten Änderungen."""
    ctx, page = context(browser, filled=False)
    page.goto(f"{base}/lehrkraefte.html"); page.wait_for_timeout(400)
    href = page.locator("main a[href$='.pdf']").first.get_attribute("href")
    status = page.evaluate("(u)=>fetch(u).then(r=>[r.status,r.headers.get('content-type')])", href)
    check("Für Lehrkräfte: Material-PDF ist abrufbar", status == [200, "application/pdf"], str(status))
    check("Für Lehrkräfte: Link in der Fußzeile", page.locator(".site-footer a[href$='lehrkraefte.html']").count() == 1)

    admin_login(page, base)
    page.fill("#admin-class-name", "Review-Klasse"); page.click("#admin-create"); page.wait_for_selector("#admin-classes article")

    s_ctx, student = context(browser)
    s_ctx.add_init_script("window.prompt = () => 'Team Koralle'")
    student.goto(f"{base}/k/review-klasse"); student.wait_for_selector("#radar circle"); student.wait_for_timeout(1200)
    student.click(".class-submit"); student.wait_for_timeout(800)
    check("Abgabe: Bestätigung mit Uhrzeit", "Abgegeben um" in student.inner_text("#class-banner"), student.inner_text("#class-banner"))
    s_ctx.close()

    page.reload(); page.wait_for_selector("#admin-classes article")
    card = page.locator("#admin-classes article").filter(has_text="Review-Klasse").first
    check("Abgaben: Anzahl steht an der Klasse", "Abgaben (1)" in card.locator(".admin-submissions > summary").inner_text())
    card.locator(".admin-submissions > summary").click(); page.wait_for_timeout(500)
    card.get_by_role("button", name="Ansehen").click(); page.wait_for_timeout(400)
    dialog = page.locator("dialog.submission-dialog[open]")
    check("Abgabe ansehen: Diagramm, Werte und Begründungen", dialog.locator("svg").count() == 1 and dialog.locator("tbody tr").count() == 15 and "Begründung E1." in dialog.inner_text())
    dialog.locator("select").select_option("0")
    check("Abgabe ansehen: anderes Untersuchungsjahr", "im Jahr 1995" in dialog.inner_text())
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Abgabe ansehen: eigenes Projekt bleibt unberührt", page.evaluate("localStorage.getItem('heff-project-v1')") is None)

    card.locator("textarea[aria-label^=Rückmeldung]").fill("Angefangen")
    if not card.locator("[id^=material]").is_visible():
        card.locator(".admin-settings > summary").click()
    state = card.locator(".admin-save-state")
    card.locator("[id^=material]").fill("Link: https://example.org"); page.wait_for_timeout(150)
    check("Einstellungen: Hinweis auf ungespeicherte Änderungen", "Nicht gespeicherte" in state.inner_text())
    blocked = "(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented})()"
    check("Einstellungen: Warnung beim Verlassen", page.evaluate(blocked))
    card.get_by_role("button", name="Einstellungen speichern").click(); page.wait_for_timeout(800)
    check("Einstellungen: Material mitgespeichert", "gespeichert" in state.inner_text() and "Nicht" not in state.inner_text() and card.locator("[id^=material]").input_value() == "Link: https://example.org")
    check("Einstellungen: begonnene Rückmeldung bleibt stehen", card.locator("textarea[aria-label^=Rückmeldung]").input_value() == "Angefangen")
    check("Konsole ohne Fehler (Abgaben)", not page.errors, str(page.errors[:2]))
    ctx.close()

def test_designs(browser, base):
    """v8.41 bis v8.43: fünf Designs, Startdesign, Speichern, alle Seiten, gleiche Exporte und gleicher Druck in jedem Design."""
    design = "document.documentElement.dataset.design"
    font = "getComputedStyle(document.body).fontFamily"
    ctx, page = context(browser)
    foreign = []
    page.on("request", lambda r: None if r.url.startswith((base, "data:", "blob:")) else foreign.append(r.url))
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    check("Design: Start mit Atlas", page.evaluate(design) == "atlas" and "Overpass" in page.evaluate(font), page.evaluate(font))
    check("Design: ohne Wahl wird nichts gespeichert", page.evaluate("localStorage.getItem('heff-design')") is None)

    def graphics():
        out = Path(tempfile.mkdtemp()) / "all.zip"
        page.get_by_role("button", name="Grafik exportieren", exact=True).click(); page.wait_for_timeout(200)
        with page.expect_download(timeout=60000) as d: page.get_by_role("button", name="Alle Grafiken als ZIP").click()
        d.value.save_as(str(out)); page.keyboard.press("Escape")
        archive = zipfile.ZipFile(out)
        return {name: archive.read(name) for name in archive.namelist()}

    def choose(name):
        page.click(".design-toggle"); page.locator("#design-list button", has_text=name).click(); page.wait_for_timeout(400)

    wide = "[...document.querySelectorAll('.workspace,#triangle-panel,#timeline-panel')].map(n=>{const r=n.getBoundingClientRect();return [Math.round(r.left),Math.round(r.width)].join()})"
    check("Atlas: Dreieck und Zeitleiste gehen über die ganze Breite", len(set(page.evaluate(wide))) == 1, str(page.evaluate(wide)))
    top = "(()=>{const s=document.getElementById('triangle');const label=Math.max(...[...s.querySelectorAll('text')].slice(0,3).map(n=>{const b=n.getBBox();return b.y+b.height}));const tip=Math.min(...[...s.querySelectorAll('polygon')].flatMap(p=>[...p.points].map(q=>q.y)));return [label,tip]})()"
    label, tip = page.evaluate(top)
    check("Dreieck: Spitze liegt unter der Beschriftung", label <= tip, f"{label} {tip}")

    reference = graphics()
    page.fill("#justification", "Noch nicht gespeicherter Text")
    for name, key, family in (("Wegweiser", "wegweiser", "Overpass"), ("Tafel", "tafel", "Atkinson"), ("Klassisch", "klassisch", "Outfit"), ("Minimal", "minimal", "Helvetica")):
        choose(name)
        check(f"Design {name}: sofort sichtbar und gespeichert", page.evaluate(design) == key and page.evaluate("localStorage.getItem('heff-design')") == key and family in page.evaluate(font), page.evaluate(font))
        check(f"Design {name}: Eingaben bleiben beim Umschalten", page.locator("#justification").input_value() == "Noch nicht gespeicherter Text")
        check(f"Design {name}: Kriterienliste nur bei Tafel", page.locator("#criteria-list button").count() == (15 if key == "tafel" else 0) and page.locator("#criterion-select").is_visible() == (key != "tafel"))
        blank = page.evaluate("[...document.querySelectorAll('button')].filter(b=>b.checkVisibility()&&!b.innerText.trim()&&!b.closest('.heff-timeline-scroll')&&![...b.querySelectorAll('svg,img')].some(n=>n.checkVisibility())).map(b=>b.outerHTML.slice(0,80))")
        check(f"Design {name}: kein Knopf ohne sichtbaren Inhalt", not blank, str(blank[:3]))
        page.click(".site-nav-dropdown-toggle"); lefts = page.evaluate("[...document.querySelectorAll('.site-nav-dropdown li a')].map(a=>Math.round(a.getBoundingClientRect().left))"); page.keyboard.press("Escape")
        check(f"Design {name}: Untermenü linksbündig", len(lefts) >= 4 and len(set(lefts)) == 1, str(lefts))
        files = graphics()
        different = [n for n in reference if files.get(n) != reference[n]]
        check(f"Design {name}: exportierte Grafiken unverändert", len(reference) >= 14 and files.keys() == reference.keys() and not different, str(different[:3]))
    page.emulate_media(media="print")
    papers = set()
    for key in ("atlas", "wegweiser", "klassisch", "tafel", "minimal"):
        page.evaluate(f"document.documentElement.dataset.design='{key}'")
        papers.add(page.evaluate("[document.body,document.querySelector('.assessment-panel')].map(n=>{const c=getComputedStyle(n);return c.backgroundColor+c.color+c.fontFamily}).join()"))
    check("Design: Druck ist in allen Designs gleich", len(papers) == 1, str(papers))
    page.emulate_media(media="screen")
    page.evaluate("localStorage.setItem('heff-design','tafel')")
    for name in PAGES:
        page.goto(f"{base}/{name}.html"); page.wait_for_timeout(150)
        check(f"Design auf {name}: gewähltes Design und Menü", page.evaluate(design) == "tafel" and page.locator(".design-toggle").count() == 1 and page.evaluate("getComputedStyle(document.body).backgroundColor") != "rgb(255, 255, 255)")
    page.evaluate("localStorage.setItem('heff-design','unsinn')"); page.reload()
    check("Design: unbekannter Wert führt zum Startdesign", page.evaluate(design) == "atlas")
    check("Design: nichts wird von fremden Servern geladen", not foreign, str(foreign[:3]))
    check("Konsole ohne Fehler (Designs)", not page.errors, str(page.errors[:2]))
    ctx.close()

    for width in (1001, 1024, 1150, 1320):
        ctx, page = context(browser); page.set_viewport_size({"width": width, "height": 800})
        page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
        for key in ("atlas", "wegweiser", "klassisch", "tafel", "minimal"):
            page.evaluate(f"document.documentElement.dataset.design='{key}'"); page.wait_for_timeout(120); page.evaluate("document.fonts.ready.then(()=>true)")
            check(f"Design {key} bei {width}px: Kopfzeile passt", page.evaluate("document.documentElement.scrollWidth<=innerWidth && document.querySelector('.header-menus').getBoundingClientRect().right<=innerWidth"))
        ctx.close()

def test_old_default_names(browser, base):
    """Vorgabenamen, die bis v8.34 übersetzt gespeichert wurden, erscheinen wieder in der gewählten Sprache."""
    for version, expected in ((3, "Diagramm 1"), (4, "Chart 1")):
        ctx, page = context(browser, filled=False)
        stored = json.dumps({"version": version, "charts": [{"id": "a", "name": "Chart 1", "title": "Chart 1", "names": ["Category 1", "Own name"]}]})
        ctx.add_init_script(f"localStorage.getItem('heff-netzdiagramm-v3')||localStorage.setItem('heff-netzdiagramm-v3',{json.dumps(stored)})")
        page.goto(f"{base}/diagramm.html"); page.wait_for_timeout(900)
        values = page.evaluate("[...document.querySelectorAll('input')].map(i => i.value)")
        check(f"Alte Diagrammnamen, Speicherstand {version}: {expected}", expected in values and "Own name" in values, str(values[:6]))
        ctx.close()

# ---------- Sprachtests: Englisch und Spanisch ----------
# Ohne „ü“: Das gibt es auch im Spanischen (lingüístico)
GERMAN = re.compile(r"[äöÄÖÜß]|\b(über|Übersicht|zurück|Zurück|Schüler|Prüfen|und|der|die|das|nicht|mit|für|oder|ist|werden|Kriterien|Symptome|Diagramm|Kategorie|Jahr|Jahre|Seite|Bereich|Speichern|Abbrechen|Datei|Klasse|Modell)\b")
GERMAN_OK = ("Deutsch", "Sprache / Language / Idioma")
COLLECT = """()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(w.nextNode()){const e=w.currentNode.parentElement;if(e&&!['SCRIPT','STYLE'].includes(e.tagName))out.push(w.currentNode.nodeValue)}
for(const a of ['title','aria-label','placeholder','data-phrase','alt','aria-valuetext'])document.querySelectorAll('['+a+']').forEach(e=>out.push(e.getAttribute(a)));
out.push(document.title);return out}"""
PAGES = ["index", "diagramm", "anleitung", "methodik", "kriterien", "ueber-das-modell", "grenzen", "lehrkraefte", "support", "datenschutz", "impressum", "admin"]
OUT = Path(os.environ.get("HEFF_TEST_OUT") or tempfile.mkdtemp())

def neutral_project(symptoms=False):
    """Projekt ohne deutsche Wörter in den Eingaben: Alles Deutsche, das auffällt, stammt dann aus der App."""
    ids = ["E01", "E05", "O03", "O17", "S02", "S10"] if symptoms else IDS
    def timepoint(year, number):
        return {"id": f"t{number}", "year": year, "title": f"T{number}", "assessments": {k: {"value": (i + number) % 11 - 5, "situation": f"xs{number}", "justification": f"xj{number}", "sources": ["xq"]} for i, k in enumerate(ids)}}
    project = {**PROJECT, "destination": "Xanadu", "description": "xd", "baselineNotes": {k: "xb" for k in ids},
               "timepoints": [timepoint(1995, 1), timepoint(2025, 2)], "activeTimepointId": "t2"}
    if symptoms:
        project.update(criteriaSet="symptoms", symptomSelection=ids)
    return project

def german_in(texts):
    found = []
    for text in texts:
        # Verweis auf eine Überschrift der deutschen README
        line = " ".join(str(text).split()).replace("Rechtliches für den Einsatz an Schulen", "")
        if line not in GERMAN_OK and GERMAN.search(line):
            found.append(line[:100])
    return list(dict.fromkeys(found))

def file_texts(path, name):
    """Sichtbarer Text eines Exports, samt Dateinamen (auch innerhalb eines ZIP)."""
    texts = [name]
    if name.endswith(".pdf"):
        for p in PdfReader(str(path)).pages:
            texts += (p.extract_text() or "").split("\n")
    elif name.endswith((".csv", ".svg")):
        raw = Path(path).read_text(encoding="utf-8-sig", errors="replace")
        texts += re.findall(r">([^<>]+)<", raw) if name.endswith(".svg") else raw.splitlines()
    elif name.endswith(".zip"):
        folder = Path(tempfile.mkdtemp())
        with zipfile.ZipFile(path) as z:
            z.extractall(folder)
            for entry in z.namelist():
                texts += file_texts(folder / entry, entry)
    return texts

def crawl(page, url, lang, where, leftovers, limit=60):
    """Drückt jede Schaltfläche der Seite und jede eines dabei geöffneten Dialogs; liest Texte und Exporte mit."""
    def grab(label):
        page.wait_for_load_state()     # „Beispielprojekt laden“ lädt neu; vor dem Ende steht noch der deutsche Ausgangstext da
        for text in german_in(page.evaluate(COLLECT)):
            leftovers.setdefault(text, f"{lang} {where} {label}")
    loads = 0
    def load():
        # Alle 25 Aufrufe ein neuer Tab: Nach sehr vielen Aufrufen im selben Tab stürzt das Test-Chromium manchmal ab.
        nonlocal page, loads
        loads += 1
        if loads % 25 == 0:
            old, page = page, watch(page.context.new_page(), page.errors)
            listen(); old.close()
        page.goto(url); page.wait_for_timeout(350)
    def press(locator):
        try:
            locator.click(timeout=800); page.wait_for_timeout(250); return True
        except Exception:
            return False
    downloads = []
    def listen():
        page.on("download", lambda d: downloads.append(d))
        page.on("dialog", lambda d: [leftovers.setdefault(text, f"{lang} {where} Rückfrage") for text in german_in([d.message])])
    listen()
    def collect_downloads():
        while downloads:
            d = downloads.pop()
            target = OUT / f"{lang}-{d.suggested_filename}"
            d.save_as(str(target))
            for text in german_in(file_texts(target, d.suggested_filename)):
                leftovers.setdefault(text, f"{lang} Export {d.suggested_filename}")
    load(); grab("Start")
    buttons = "button:visible:not(dialog button), summary:visible"
    done = set()
    for i in range(min(page.locator(buttons).count(), limit)):
        load()
        menu = page.locator("#header-more-button")
        item = page.locator(buttons).nth(i)
        try:
            key = item.inner_text(timeout=800).strip() or item.get_attribute("aria-label", timeout=800)
        except Exception:
            continue
        if key in done or not press(item):
            continue
        done.add(key)
        page.wait_for_timeout(300); grab(key); collect_downloads()
        inside = "dialog[open] button:visible, #header-more-menu button:visible"
        for j in range(min(page.locator(inside).count(), 14)):
            load()
            if not press(page.locator(buttons).nth(i)) or not press(page.locator(inside).nth(j)):
                continue
            page.wait_for_timeout(900); grab(f"{key} > {j}")
            confirm = page.locator("dialog[open] .heff-pdf-confirm, dialog[open] #presentation-pdf")
            if confirm.count() and press(confirm.first):
                page.wait_for_timeout(6000)
            collect_downloads()
        collect_downloads()
    return page      # nach einem Tabwechsel ein anderer als beim Aufruf

def test_languages(browser, base):
    # optional nur ein Teil, damit ein Lauf kurz bleibt:  HEFF_TEST_LANG=en HEFF_TEST_SET=standard
    for lang in os.environ.get("HEFF_TEST_LANG", "en es").split():
        for symptoms in [s == "symptoms" for s in os.environ.get("HEFF_TEST_SET", "standard symptoms").split()]:
            where = "Symptom-Set" if symptoms else "Standard-Set"
            leftovers, errors = {}, []
            ctx, page = context(browser, project=neutral_project(symptoms))
            ctx.add_init_script(f"localStorage.setItem('heff-lang','{lang}')")
            page.on("dialog", lambda d: [leftovers.setdefault(t, f"{lang} {where} Rückfrage") for t in german_in([d.message])])
            for name in PAGES if not symptoms else ["index", "kriterien"]:
                page.goto(f"{base}/{name}.html"); page.wait_for_timeout(700)
                for text in german_in(page.evaluate(COLLECT)):
                    leftovers.setdefault(text, f"{lang} {where} {name}")
                check(f"Sprache {lang}: {name} hat das passende lang-Attribut", page.evaluate("document.documentElement.lang") == lang)
            page = crawl(page, f"{base}/index.html", lang, where, leftovers, 24 if symptoms else 60)
            if not symptoms:
                page = crawl(page, f"{base}/diagramm.html", lang, where, leftovers, 30)
            errors = [e for e in page.errors if e.startswith("pageerror")]
            check(f"Sprache {lang}, {where}: keine Skriptfehler", not errors, str(errors[:3]))
            check(f"Sprache {lang}, {where}: keine deutschen Reste", not leftovers, "".join(f"\n    {v}: {k}" for k, v in list(leftovers.items())[:25]))
            ctx.close()
        # Lehrkräfte-Bereich mit einer Klasse
        ctx, page = context(browser, filled=False)
        ctx.add_init_script(f"localStorage.setItem('heff-lang','{lang}')")
        admin_login(page, base)
        page.fill("#admin-class-name", f"Xy-{lang}"); page.click("#admin-create"); page.wait_for_selector("#admin-classes article")
        for summary in page.locator("#admin-classes summary").all()[:6]:
            try:
                summary.click(timeout=800)
            except Exception:
                pass
        page.wait_for_timeout(500)
        # Namen von Klassen und Abgaben, die frühere Tests auf Deutsch angelegt haben, sind Eingaben, keine App-Texte
        test_data = ("Seiten-Test", "Klasse 7a", "Set-Klasse", "Testdestination")
        texts = [t for t in german_in(page.evaluate(COLLECT)) if not any(name in t for name in test_data)]
        check(f"Sprache {lang}: Lehrkräfte-Bereich ohne deutsche Reste", not texts, str(texts[:15]))
        ctx.close()
    # Eingaben bleiben unverändert, auch wenn sie wie Texte oder Vorgaben der App lauten
    own = neutral_project()
    own.update(destination="Ökonomie Kategorie 1")
    ctx, page = context(browser, project=own)
    ctx.add_init_script("localStorage.setItem('heff-lang','en')")
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle"); page.wait_for_timeout(500)
    values = page.evaluate("[...document.querySelectorAll('input')].map(i => i.value)")
    check("Eingaben: Destination bleibt in Englisch unverändert", "Ökonomie Kategorie 1" in values, str(values[:4]))
    ctx.close()

def main():
    server, base = serve()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        tests = (test_pages, test_individual_hidden, test_standard, test_import, test_generator, test_standard_exports, test_new_standard_features, test_tour, test_generator_new, test_generator_layout, test_generator_features, test_admin_and_classes, test_timeline_button, test_teacher_area, test_collaboration, test_symptom_set, test_symptom_workflow, test_student_view, test_teacher_setup, test_button_details, test_student_helpers, test_review_students, test_review_teachers, test_accessibility, test_old_default_names, test_designs, test_languages)
        wanted = sys.argv[1:]     # optional: nur diese Tests, z. B.  python3 tools/browser-test.py test_collaboration
        unknown = [name for name in wanted if name not in [t.__name__ for t in tests]]
        if unknown:
            print("Unbekannte Tests:", ", ".join(unknown)); sys.exit(2)
        for test in tests:
            if not wanted or test.__name__ in wanted:
                print(f"… {test.__name__}", flush=True)
                test(browser, base)
        browser.close()
    server.terminate()
    if failed:
        print(f"\n{len(failed)} Prüfung(en) fehlgeschlagen, {passed} bestanden.")
        sys.exit(1)
    print(f"OK: {passed} Browser-Prüfungen bestanden.")

if __name__ == "__main__":
    main()
