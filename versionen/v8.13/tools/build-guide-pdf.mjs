// Erzeugt downloads/HEFF-Bedienungsanleitung.pdf aus js/guide-content.js.
//
//   npm install            (einmalig)
//   npx playwright install chromium   (einmalig)
//   npm run build:guide
//
// Der Text wird nicht kopiert: Webseite (anleitung.html) und PDF lesen dieselbe Quelle
// und benutzen denselben Renderer (js/guide-render.js).

import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import {
    ROOT,
    PDF_PATH,
    HASH_PATH,
    GUIDE,
    sectionsHtml,
    fingerprint
} from "./guide-source.mjs";
import { WORDS } from "../js/i18n-words.js";
import { setTranslator } from "../js/pdf-writer.js";

// Eine PDF-Datei je Sprache; die Texte kommen aus dem Wörterbuch der Website.
const LANGUAGES = [
    { lang: "de", file: "HEFF-Bedienungsanleitung.pdf", locale: "de-DE", model: "HEFF-Modell", date: "Stand", page: "Seite", of: "von" },
    { lang: "en", column: 1, file: "HEFF-User-Guide.pdf", locale: "en-GB", model: "HEFF model", date: "Last updated", page: "Page", of: "of" },
    { lang: "es", column: 2, file: "HEFF-Manual-de-uso.pdf", locale: "es-ES", model: "Modelo HEFF", date: "Actualizado el", page: "Página", of: "de" }
];

const css = await fs.readFile(path.join(ROOT, "tools", "guide-pdf.css"), "utf8");

const table = new Map(WORDS.map(row => [row[0], row]));

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

try {

    for (const L of LANGUAGES) {

        const t = text => (L.column && table.get(text)?.[L.column]) || text;
        const missing = new Set();
        setTranslator(text => {
            if (L.column && !table.has(text)) missing.add(text);
            return t(text);
        });

const today = new Intl.DateTimeFormat(L.locale, {
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(new Date());

const html = `<!DOCTYPE html>
<html lang="${L.lang}">
<head>
<meta charset="utf-8">
<title>${L.model} – ${t(GUIDE.title)}</title>
<style>${css}</style>
</head>
<body>
<header class="doc-title">
    <p class="doc-kicker">${L.model}</p>
    <h1>${t(GUIDE.title)}</h1>
    <p class="doc-sub">${t(GUIDE.subtitle)}</p>
    <p class="doc-date">${L.date}: ${today}</p>
</header>
${sectionsHtml()}
</body>
</html>`;

const footer = `
<div style="width:100%; padding:0 20mm; font-family:Arial,sans-serif; font-size:8pt; color:#5b6879; display:flex; justify-content:space-between;">
    <span>${L.model} – ${t(GUIDE.title)}</span>
    <span>${L.page} <span class="pageNumber"></span> ${L.of} <span class="totalPages"></span></span>
</div>`;



    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    await fs.mkdir(path.dirname(PDF_PATH), { recursive: true });

    await page.pdf({
        path: path.join(path.dirname(PDF_PATH), L.file),
        format: "A4",
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: footer,
        margin: { top: "20mm", bottom: "20mm", left: "20mm", right: "20mm" }
    });

        if (missing.size) console.warn(L.lang, "ohne Übersetzung:", [...missing]);
        await page.close();
    }

} finally {
    await browser.close();
}

await fs.writeFile(HASH_PATH, fingerprint() + "\n");

console.log("PDF erzeugt:", LANGUAGES.map(L => L.file).join(", "));
