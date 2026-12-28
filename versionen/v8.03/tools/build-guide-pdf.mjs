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

const css = await fs.readFile(path.join(ROOT, "tools", "guide-pdf.css"), "utf8");

const today = new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(new Date());

const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>HEFF-Modell – ${GUIDE.title}</title>
<style>${css}</style>
</head>
<body>
<header class="doc-title">
    <p class="doc-kicker">HEFF-Modell</p>
    <h1>${GUIDE.title}</h1>
    <p class="doc-sub">${GUIDE.subtitle}</p>
    <p class="doc-date">Stand: ${today}</p>
</header>
${sectionsHtml()}
</body>
</html>`;

const footer = `
<div style="width:100%; padding:0 20mm; font-family:Arial,sans-serif; font-size:8pt; color:#5b6879; display:flex; justify-content:space-between;">
    <span>HEFF-Modell – ${GUIDE.title}</span>
    <span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span>
</div>`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

try {

    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    await fs.mkdir(path.dirname(PDF_PATH), { recursive: true });

    await page.pdf({
        path: PDF_PATH,
        format: "A4",
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: footer,
        margin: { top: "20mm", bottom: "20mm", left: "20mm", right: "20mm" }
    });

} finally {
    await browser.close();
}

await fs.writeFile(HASH_PATH, fingerprint() + "\n");

console.log("PDF erzeugt:", path.relative(ROOT, PDF_PATH));
