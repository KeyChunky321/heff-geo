// Prüft die Website auf typische Fehler, ohne Browser (nur Node):
//   npm run check            Struktur, Links, Skripte, PDF-Stand
//   npm run check:release    zusätzlich: Fehler, wenn noch offene Platzhalter vorhanden sind
//
// Geprüft wird:
//   1. Jede .html-Seite hat lang, charset, viewport, title und description (außer Rechtsseiten).
//   2. Alle lokalen Links, Skripte und Stylesheets zeigen auf vorhandene Dateien.
//   3. Alle import-Anweisungen in den JavaScript-Dateien finden ihr Ziel.
//   4. Die Liste in js/startup-check.js stimmt mit den vorhandenen Dateien überein.
//   5. Jede Seite aus js/site-map.js existiert.
//   6. Im Code stehen keine externen Adressen (Datenschutz: nichts wird von Dritten geladen).
//   7. Offene Platzhalter (<mark>, „wird ergänzt“) werden aufgelistet.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const strict = process.argv.includes("--strict");

let errors = 0;
let warnings = 0;

const fail = text => { errors++; console.error("FEHLER  " + text); };
const warn = text => { warnings++; console.warn("OFFEN   " + text); };

const read = file => fs.readFileSync(path.join(ROOT, file), "utf8");
const exists = file => fs.existsSync(path.join(ROOT, file));

const htmlFiles = fs.readdirSync(ROOT).filter(name => name.endsWith(".html")).sort();
const jsFiles = [
    "script.js",
    ...fs.readdirSync(path.join(ROOT, "js")).filter(n => n.endsWith(".js")).map(n => "js/" + n),
    ...fs.readdirSync(path.join(ROOT, "js", "individual")).filter(n => n.endsWith(".js")).map(n => "js/individual/" + n)
];

const LEGAL = new Set(["impressum.html", "datenschutz.html"]);

// 1 + 2: Seiten
for (const file of htmlFiles) {

    const html = read(file);

    if (/^google[0-9a-f]+\.html$/.test(file) && html.trim() === "google-site-verification: " + file) continue;

    if (!/<html[^>]*\slang="de"/.test(html)) fail(`${file}: lang="de" fehlt`);
    if (!/<meta charset="UTF-8">/i.test(html)) fail(`${file}: meta charset fehlt`);
    if (!/<meta name="viewport"/.test(html)) fail(`${file}: meta viewport fehlt`);
    if (!/<title[^>]*>[^<]+ – HEFF-Modell<\/title>/.test(html)) fail(`${file}: Titel „… – HEFF-Modell“ fehlt`);
    if (!LEGAL.has(file) && !/<meta name="description"/.test(html)) fail(`${file}: meta description fehlt`);

    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {

        const target = match[1].split("#")[0].split("?")[0];

        if (!target || /^(https?:|mailto:|data:)/.test(target)) continue;

        if (!exists(target)) fail(`${file}: Verweis auf fehlende Datei „${match[1]}“`);
    }

    // Inline-Module: import-Ziele
    for (const match of html.matchAll(/import\s+"(\.\/[^"]+)"/g)) {
        if (!exists(match[1].replace("./", ""))) fail(`${file}: Import fehlt „${match[1]}“`);
    }
}

// 3: Importe in JavaScript
for (const file of jsFiles) {

    const dir = path.dirname(file);
    const code = read(file);

    for (const match of code.matchAll(/(?:from\s+|import\s+)"(\.[^"]+)"/g)) {

        const target = path.normalize(path.join(dir, match[1]));

        if (!exists(target)) fail(`${file}: Import fehlt „${match[1]}“`);
    }
}

// 4: Startdiagnose
const startup = read("js/startup-check.js");
const listed = new Set([...startup.matchAll(/"((?:js\/(?:individual\/)?)?[\w.-]+\.(?:js|css))"/g)].map(m => m[1]));
const actual = new Set([...jsFiles, "style.css"].filter(f => f !== "js/startup-check.js"));

for (const file of actual) if (!listed.has(file)) fail(`js/startup-check.js: „${file}“ fehlt in REQUIRED_FILES`);
for (const file of listed) if (!actual.has(file)) fail(`js/startup-check.js: „${file}“ gibt es nicht`);

// 5: Seitenliste
const map = await import("../js/site-map.js");
const pages = [...map.TOOLS, map.GUIDE_PAGE, ...map.BACKGROUND, ...map.FOOTER_LINKS];

for (const page of pages) if (!exists(page.file)) fail(`js/site-map.js: Seite „${page.file}“ fehlt`);

// 6: Externe Adressen
const cssFiles = fs.readdirSync(ROOT).filter(file => file.endsWith(".css"));

for (const file of cssFiles) {
    for (const [, target] of read(file).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/url\(["']?(?!data:|#)([^"')]+)["']?\)/g)) {
        if (!exists(target)) fail(`${file}: Datei „${target}“ fehlt`);
    }
}

for (const file of [...htmlFiles, ...jsFiles, ...cssFiles]) {

    for (const match of read(file).matchAll(/https?:\/\/[\w-][^\s"'<>)]*/g)) {

        if (/^https?:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)/.test(match[0])) continue;

        fail(`${file}: externe Adresse „${match[0]}“ (nichts darf von Dritten geladen werden)`);
    }
}

// 7: Offene Angaben
for (const file of htmlFiles) {

    read(file).split("\n").forEach((line, index) => {
        if (/<mark>/.test(line)) warn(`${file}:${index + 1}  Platzhalter: ${line.replace(/<[^>]+>/g, "").trim().slice(0, 70)}`);
    });
}

for (const file of [...htmlFiles, "js/info-pages.js", "readme.md"]) {

    read(file).split("\n").forEach((line, index) => {
        if (/wird (vor|noch|später)[^.]*(ergänzt|ausgearbeitet)|Platzhalter bitte|TODO/i.test(line)) {
            warn(`${file}:${index + 1}  ${line.replace(/<[^>]+>/g, "").trim().slice(0, 80)}`);
        }
    });
}

console.log(`\n${htmlFiles.length} Seiten, ${jsFiles.length} Skripte geprüft: ${errors} Fehler, ${warnings} offene Angaben.`);

if (errors || (strict && warnings)) process.exit(1);
