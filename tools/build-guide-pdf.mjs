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
    sectionsHtml,
    fingerprint
} from "./guide-source.mjs";

// guide-source.mjs muss vorher geladen sein (Ersatz für den Browser-Speicher)
const { buildGuide } = await import("../js/guide-content.js");
const { translatorFor } = await import("../js/t.js");

// Eine PDF-Datei je Sprache; die Texte kommen aus den Sprachdateien der Website.
const LANGUAGES = [
    { lang: "de", file: "HEFF-Bedienungsanleitung.pdf", locale: "de-DE" },
    { lang: "en", file: "HEFF-User-Guide.pdf", locale: "en-GB" },
    { lang: "es", file: "HEFF-Manual-de-uso.pdf", locale: "es-ES" }
];

const css = await fs.readFile(path.join(ROOT, "tools", "guide-pdf.css"), "utf8");

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

try {

    for (const L of LANGUAGES) {

        const t = translatorFor(L.lang);
        const GUIDE = buildGuide(t);
        const model = t("common.appName");

const today = new Intl.DateTimeFormat(L.locale, {
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(new Date());

const html = `<!DOCTYPE html>
<html lang="${L.lang}">
<head>
<meta charset="utf-8">
<title>${model} – ${GUIDE.title}</title>
<style>${css}</style>
</head>
<body>
<header class="doc-title">
    <p class="doc-kicker">${model}</p>
    <h1>${GUIDE.title}</h1>
    <p class="doc-sub">${GUIDE.subtitle}</p>
    <p class="doc-date">${t("guidePdf.date")}: ${today}</p>
</header>
${sectionsHtml(GUIDE)}
</body>
</html>`;

const footer = `
<div style="width:100%; padding:0 20mm; font-family:Arial,sans-serif; font-size:8pt; color:#5b6879; display:flex; justify-content:space-between;">
    <span>${model} – ${GUIDE.title}</span>
    <span>${t("guidePdf.page")} <span class="pageNumber"></span> ${t("guidePdf.of")} <span class="totalPages"></span></span>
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

        await page.close();
    }

} finally {
    await browser.close();
}

await fs.writeFile(HASH_PATH, fingerprint() + "\n");

console.log("PDF erzeugt:", LANGUAGES.map(L => L.file).join(", "));
