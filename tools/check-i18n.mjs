// Prüft die Übersetzung. Exit 1 bei:
//   fehlenden oder unbenutzten Schlüsseln, abweichenden Platzhaltern, unvollständigen Mehrzahlformen,
//   fest eingebauten deutschen Texten in Skripten und HTML-Seiten.
// Eine Zeile mit dem Kommentar „i18n-ok“ ist eine begründete Ausnahme.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));

// Nicht geprüft: Sprachdateien, Bibliothek und das ausgeschaltete Individualmodell
const SKIP = /^(i18next|lang-\w+)\.js$/;    // js/individual/ wird nicht durchsucht
const SKIP_HTML = /^individual\.html$/;
// Eigennamen der Sprachen in der Sprachwahl
const ALLOWED = new Set(["Deutsch", "English", "Español", "Sprache / Language / Idioma"]);

const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => typeof v === "object" ? flat(v, p + k + ".") : [[p + k, v]]);
const load = async l => new Map(flat((await import(`../js/lang-${l}.js`)).default));
const [de, en, es] = await Promise.all(["de", "en", "es"].map(load));
const errors = [];

// ---------- Sprachdateien untereinander ----------
const slots = s => [...new Set(String(s).match(/\{\{.*?\}\}|\{\w+\}|<\/?\w+/g) ?? [])].sort().join(" ");
for (const [name, other] of [["en", en], ["es", es]]) {
    for (const [k, v] of de) {
        if (!other.has(k)) errors.push(`${name}: fehlt ${k}`);
        else if (slots(v) !== slots(other.get(k))) errors.push(`${name}: Platzhalter weichen ab ${k}`);
    }
    for (const k of other.keys()) if (!de.has(k)) errors.push(`${name}: zusätzlich ${k}`);
}
// i18next trennt Schlüssel am Punkt: Ein Punkt im Namen selbst wäre zur Laufzeit nicht auffindbar.
const dotted = (o, p = "") => Object.entries(o).flatMap(([k, v]) => [...(k.includes(".") ? [p + k] : []), ...(typeof v === "object" ? dotted(v, p + k + ".") : [])]);
for (const l of ["de", "en", "es"]) for (const k of dotted((await import(`../js/lang-${l}.js`)).default)) errors.push(`${l}: Punkt im Schlüsselnamen „${k}“`);
for (const k of de.keys()) {
    const m = k.match(/^(.*)_(one|other)$/);
    if (m && !(de.has(m[1] + "_one") && de.has(m[1] + "_other"))) errors.push(`Mehrzahlform unvollständig ${k}`);
}

// ---------- Zeichenketten eines Skripts (ohne Kommentare und reguläre Ausdrücke) ----------
function literals(source) {
    const found = [];
    let i = 0, line = 1, last = "";
    const braces = [];   // offene ${…} in Vorlagen
    const push = (text, at, from) => found.push({ text, line: at, before: source.slice(Math.max(0, from - 80), from) });
    const template = () => {
        let text = "";
        const at = line, from = i - 1;
        while (i < source.length) {
            const c = source[i];
            if (c === "\\") { text += source.slice(i, i + 2); i += 2; continue; }
            if (c === "`") { i++; push(text, at, from); last = "x"; return; }
            if (c === "$" && source[i + 1] === "{") { i += 2; push(text, at, from); braces.push(0); last = "("; return; }
            if (c === "\n") line++;
            text += c; i++;
        }
    };
    while (i < source.length) {
        const c = source[i], next = source[i + 1];
        if (c === "\n") { line++; i++; }
        else if (c === "/" && next === "/") { while (i < source.length && source[i] !== "\n") i++; }
        else if (c === "/" && next === "*") {
            const end = source.indexOf("*/", i + 2) + 2;
            line += source.slice(i, end).split("\n").length - 1; i = end;
        } else if (c === "/" && (!last || /[(,=:[!&|?{};+\-*%<>~^]/.test(last))) {
            let set = false;
            for (i++; i < source.length && (set || source[i] !== "/"); i++) {
                if (source[i] === "\\") i++; else if (source[i] === "[") set = true; else if (source[i] === "]") set = false;
            }
            i++; last = "x";
        } else if (c === '"' || c === "'") {
            let text = "";
            const from = i;
            for (i++; i < source.length && source[i] !== c; i++) {
                if (source[i] === "\\") text += source[i++];
                text += source[i];
            }
            i++; push(text, line, from); last = "x";
        } else if (c === "`") { i++; template(); }
        else if (c === "{") { if (braces.length) braces[braces.length - 1]++; last = c; i++; }
        else if (c === "}") {
            i++;
            if (braces.length && braces[braces.length - 1] === 0) { braces.pop(); template(); }
            else { if (braces.length) braces[braces.length - 1]--; last = c; }
        } else { if (!/\s/.test(c)) last = c; i++; }
    }
    return found;
}

// ---------- Woran ein deutscher Text erkannt wird ----------
const wordsOf = s => String(s).replace(/\{\{.*?\}\}|<[^>]*>/g, " ").match(/[A-Za-zÄÖÜäöüß]{3,}/g) ?? [];
const foreign = new Set([...en.values(), ...es.values()].flatMap(wordsOf).map(w => w.toLowerCase()));
const german = new Set([...de.values()].flatMap(wordsOf).filter(w => !foreign.has(w.toLowerCase())));
function looksGerman(raw) {
    if (ALLOWED.has(raw.trim())) return false;
    if (raw === "HEFF-Modell") return true;   // Name der Anwendung: in en/es anders (common.appName)
    // Markup, Stilregeln und technische Kennungen zählen nicht
    const text = raw.replace(/[\w:-]+="[^"]*"?/g, " ").replace(/<[^>]*>?/g, " ").trim();
    if (/^[\w./#:-]+$/.test(raw) && !/^[A-ZÄÖÜ][a-zäöüß]+$/.test(text)) return false;
    if (/\{[^}]*:[^}]*[;}]/.test(text)) return false;
    return /[äöüÄÖÜß]/.test(text) || wordsOf(text).some(w => german.has(w));
}

// Unabhängig von der Sprache: feste Zeichenkette an einer Stelle, die Text anzeigt.
// So fallen auch Wörter auf, die es in allen drei Sprachen gibt („Name“, „Set“, „Symptom“).
const SINK = /(?:\.(?:textContent|innerText|title|placeholder|alt|ariaLabel)\s*\+?=|\b(?:alert|confirm|prompt)\(|\bnew (?:Option|Error)\(|setAttribute\(\s*["'](?:title|aria-label|placeholder|alt|aria-valuetext)["'],|\b(?:textContent|title|placeholder):)\s*$/;
// Dateiendungen, Formate und der Eigenname des Modells sind überall gleich
const SAME = /^(PNG|SVG|PDF|ZIP|CSV|JSON|WebM|MP4|HEFF|QR|OK)$/;
const isWord = w => !SAME.test(w);
function fixedText({ text, before }) {
    // Stilregeln und PDF-Anweisungen sind kein Anzeigetext
    if (ALLOWED.has(text.trim()) || /\{[^}]*:|<<|>>/.test(text)) return false;
    if (SINK.test(before) && (text.match(/[A-Za-zÄÖÜäöüß]{2,}/g) ?? []).filter(isWord).length && !/^[\w-]*[-_.][\w.-]*$/.test(text)) return true;
    // Markup in Vorlagen: Text zwischen Tags und in sichtbaren Attributen
    const inner = [...text.matchAll(/>([^<>]+)</g), ...text.matchAll(/(?:title|aria-label|placeholder|alt)="([^"]+)"/g)];
    return inner.some(m => (m[1].match(/[A-Za-zÄÖÜäöüß]{3,}/g) ?? []).filter(isWord).length);
}

function hardcoded(entry, lineText) {
    if (/i18n-ok/.test(lineText)) return false;
    // Kennwörter der Vorgabenamen (js/default-names.js) sind Speicherwerte, keine Anzeigetexte
    if (/^(Kategorie|Bereich|Diagramm)$/.test(entry.text) && /defaultName|germanDefault|NUMBERED|\\d/.test(lineText)) return false;
    return looksGerman(entry.text) || fixedText(entry);
}

// ---------- Selbstprüfung: absichtlich eingebaute Fehler müssen auffallen ----------
const MUST_FIND = [
    'x.textContent = "Name";', 'x.title = "Set";', 'confirm("Delete?");', 'x.setAttribute("aria-label", "Symptom");',
    'const h = `<b>Symptom</b>`;', 'const h = `<input placeholder="Name">`;', 'const s = "Bitte wählen";', 'el("p", { textContent: "Start" });',
    'const s = `${n} Seiten insgesamt für dich`;'
];
const MUST_PASS = [
    'x.textContent = t("common.appName");', 'x.title = "";', 'x.className = "panel";', 'const h = `<b>${t("a.b")}</b> · PNG`;',
    'x.textContent = "–";', 'x.textContent = "PDF"; // Format'
];
const flagged = code => literals(code).some(entry => hardcoded(entry, code));
for (const code of MUST_FIND) if (!flagged(code)) errors.push(`Selbstprüfung: nicht erkannt: ${code}`);
for (const code of MUST_PASS) if (flagged(code)) errors.push(`Selbstprüfung: Fehlalarm: ${code}`);

// ---------- Skripte ----------
const scripts = ["script.js", ...fs.readdirSync("js").filter(f => f.endsWith(".js") && !SKIP.test(f)).map(f => "js/" + f)];
const used = new Set(), patterns = [];
for (const file of scripts) {
    const source = fs.readFileSync(file, "utf8");
    const lines = source.split("\n");
    const found = literals(source);
    for (const entry of found) {
        const { text, line } = entry;
        if (de.has(text) || de.has(text + "_other")) used.add(text);
        else if (hardcoded(entry, lines[line - 1])) errors.push(`${file}:${line}: fest eingebaut „${text.trim().slice(0, 80)}“`);
    }
    // direkte Aufrufe mit Schlüssel, die es nicht gibt
    for (const m of source.matchAll(/(?<![\w.])(?:t|tr)\(\s*["']([\w.-]+)["']/g)) used.add(m[1]);
    // zusammengesetzte Schlüssel wie `criteria.${id}.name`
    for (const m of source.matchAll(/`((?:criteria|symptoms|errors|methodology|guide)\.[^`]*\$\{[^`]*)`/g))
        patterns.push(new RegExp("^" + m[1].split(/\$\{[^}]*\}/).map(p => p.replace(/\./g, "\\.")).join("[\\w-]+") + "$"));
}

// Schlüssel, die nur beim Erzeugen der Anleitungs-PDF gebraucht werden
for (const { text } of literals(fs.readFileSync("tools/build-guide-pdf.mjs", "utf8"))) if (de.has(text)) used.add(text);
for (const m of fs.readFileSync("tools/build-guide-pdf.mjs", "utf8").matchAll(/\bt\("([\w.]+)"\)/g)) used.add(m[1]);

// ---------- HTML-Seiten ----------
const squeeze = text => String(text).replace(/\s+/g, " ").trim();
const visible = html => squeeze(String(html).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "\u00a0").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
for (const file of fs.readdirSync(".").filter(f => f.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8").replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ""));
    for (const m of html.matchAll(/data-i18n(?:-[\w-]+)?="([\w.-]+)"/g)) used.add(m[1]);
    if (SKIP_HTML.test(file)) continue;
    // Der Text in der Seite muss dem deutschen Eintrag gleichen, sonst übersetzt ihn js/apply-i18n.js nicht.
    for (const [, tag, name, key, inner] of html.matchAll(/<([a-z][\w-]*)\b[^>]*\bdata-i18n(-html)?="([\w.-]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
        const same = name ? visible(inner) === visible(de.get(key)) : visible(inner) === squeeze(de.get(key));
        if (de.has(key) && !same) errors.push(`${file}: Text in <${tag}> weicht von ${key} ab`);
    }
    const stack = [];
    let line = 1;
    for (const [token, closing, tag, attributes = ""] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^>"])*)>|<![^>]*>|[^<]+/g)) {
        if (!tag) {
            if (!token.startsWith("<!") && !stack.some(e => e.covered) && !ALLOWED.has(token.trim()) && /[A-Za-zÄÖÜäöü]{3}/.test(token.replace(/&\w+;/g, "")) && looksGerman(token))
                errors.push(`${file}:${line}: Text ohne data-i18n „${token.trim().slice(0, 80)}“`);
        } else if (closing) {
            while (stack.length && stack.pop().tag !== tag);
        } else {
            for (const [, name, value] of attributes.matchAll(/(?<![\w-])(title|aria-label|placeholder|alt|content)="([^"]*)"/g)) {
                if (name === "content" && !/name="description"/.test(attributes)) continue;
                if (!attributes.includes(`data-i18n-${name}=`) && looksGerman(value))
                    errors.push(`${file}:${line}: Attribut ${name} ohne data-i18n-${name}`);
            }
            if (!VOID.test(tag) && !attributes.endsWith("/")) stack.push({ tag, covered: /data-i18n(-html)?="/.test(attributes) });
        }
        line += token.split("\n").length - 1;
    }
}

// ---------- fehlende und unbenutzte Schlüssel ----------
const has = k => de.has(k) || de.has(k + "_other");
for (const k of used) if (!has(k)) errors.push(`benutzt, aber nicht vorhanden: ${k}`);
for (const k of de.keys()) {
    const base = k.replace(/_(one|other)$/, "").replace(/_symptoms$/, "");
    // Fehlercodes kommen vom Server; criteria und symptoms werden über ihre Kennung zusammengesetzt
    if (/^(errors|criteria|symptoms)\./.test(k) || used.has(base) || patterns.some(p => p.test(base))) continue;
    errors.push(`unbenutzt: ${k}`);
}

errors.forEach(e => console.error(e));
console.log(`${de.size} Schlüssel, ${errors.length} Fehler.`);
process.exit(errors.length ? 1 : 0);
