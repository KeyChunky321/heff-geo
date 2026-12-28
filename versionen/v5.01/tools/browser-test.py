#!/usr/bin/env python3
"""Browser-Tests für das HEFF-Modell (Funktionen, Export, Barrierefreiheit, Fehlerfälle).

    pip install playwright && playwright install chromium
    python3 tools/browser-test.py

Startet einen lokalen Server im Projektordner, öffnet die Seiten in Chromium und prüft:
Seiten ohne Konsolenfehler (Desktop, Tablet, Smartphone), Individualmodell nicht erreichbar,
Bewertungshilfe für alle Kriterien, gebündeltes Speichern, Ausfall des Browser-Speichers,
Projekt-Import (auch ungültig und bösartig), eigene Netzdiagramme (Geometrie, Sektoren,
mehrere Diagramme, Ansichten), alle Exporte (PNG, SVG, ZIP, PDF) und einfache Barrierefreiheit.
Der Rückgabewert ist 0, wenn alle Prüfungen bestehen.
"""

import functools, http.server, io, json, math, os, random, re, socketserver, sys, tempfile, threading, zipfile
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index", "diagramm", "anleitung", "ueber-das-modell", "methodik", "kriterien", "grenzen", "support", "impressum", "datenschutz"]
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

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

def serve():
    socketserver.TCPServer.allow_reuse_address = True
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_address[1]}"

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

def context(browser, viewport="desktop", filled=True, **options):
    width, height = VIEWPORTS[viewport]
    touch = viewport != "desktop"
    ctx = browser.new_context(viewport={"width": width, "height": height}, has_touch=touch, is_mobile=viewport == "phone",
                              accept_downloads=True, **options)
    if filled:
        ctx.add_init_script("localStorage.getItem('heff-project-v1')||localStorage.setItem('heff-project-v1',%s)" % json.dumps(json.dumps(PROJECT)))
    page = ctx.new_page()
    page.errors = []
    page.on("pageerror", lambda e: page.errors.append("pageerror: " + str(e)))
    page.on("console", lambda m: page.errors.append(m.text) if m.type in ("error", "warning") else None)
    page.on("dialog", lambda d: d.accept())
    return ctx, page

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
    check("Quellcode des Individualmodells erhalten", all((ROOT / f).exists() for f in ("individual.html", "js/individual-app.js", "js/individual-storage.js")))

def test_standard(browser, base):
    ctx, page = context(browser)
    page.goto(f"{base}/index.html"); page.wait_for_selector("#radar circle")
    # Bewertungshilfe für jedes Kriterium
    for key in IDS:
        page.select_option("#criterion-select", key); page.wait_for_timeout(120)
        check(f"Bewertungshilfe {key}", page.evaluate("document.querySelector('#assessment-method-guide')?.dataset.criterionId") == key)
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
    check("Projektdatei trotz Speicherfehler", json.loads(path.read_text())["destination"] == PROJECT["destination"])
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
    # Exporte
    out = Path(tempfile.mkdtemp())
    with page.expect_download() as d: page.click("#png")
    d.value.save_as(str(out / "a.png")); check("PNG gültig", (out / "a.png").read_bytes()[:8] == b"\x89PNG\r\n\x1a\n")
    with page.expect_download() as d: page.click("#svgb")
    d.value.save_as(str(out / "a.svg")); check("SVG gültig", b"<svg" in (out / "a.svg").read_bytes())
    page.click("#zipb"); page.wait_for_timeout(200)
    with page.expect_download(timeout=60000) as d: page.click("#zip-go")
    d.value.save_as(str(out / "a.zip")); z = zipfile.ZipFile(out / "a.zip")
    check("ZIP: alle Grafiken einzeln", z.testzip() is None and len(z.namelist()) == 4, str(z.namelist()))
    with page.expect_download(timeout=60000) as d: page.click("#pdfb")
    d.value.save_as(str(out / "a.pdf")); raw = (out / "a.pdf").read_bytes()
    check("PDF gültig", raw[:5] == b"%PDF-" and raw.rstrip().endswith(b"%%EOF"))
    try:
        import pypdf
        check("PDF: eine Seite je Diagramm", len(pypdf.PdfReader(str(out / "a.pdf")).pages) >= 2)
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

def main():
    server, base = serve()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for test in (test_pages, test_individual_hidden, test_standard, test_import, test_generator, test_standard_exports, test_accessibility):
            test(browser, base)
        browser.close()
    server.shutdown()
    if failed:
        print(f"\n{len(failed)} Prüfung(en) fehlgeschlagen, {passed} bestanden.")
        sys.exit(1)
    print(f"OK: {passed} Browser-Prüfungen bestanden.")

if __name__ == "__main__":
    main()
