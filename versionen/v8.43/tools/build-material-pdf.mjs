// Erzeugt das Unterrichtsmaterial (Arbeitsauftrag, Zeitplan, Bewertungsraster) als PDF in drei Sprachen.
//
//   npm install && npx playwright install chromium   (einmalig)
//   npm run build:material
//
// Die Texte stehen in tools/material-texts.json. Die Seite lehrkraefte.html verlinkt die fertigen Dateien in downloads/.
// Jeder Teil muss auf genau eine Seite passen (zum Kopieren); sonst bricht das Skript mit einer Meldung ab.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEXTS = JSON.parse(await fs.readFile(path.join(ROOT, "tools", "material-texts.json"), "utf8"));

const esc = text => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
const list = (items, tag = "ul") => `<${tag}>${items.map(item => `<li>${esc(item)}</li>`).join("")}</${tag}>`;
const fields = names => `<div class="fields">${names.map(name => `<p><span>${esc(name)}:</span><i></i></p>`).join("")}</div>`;
const table = (head, rows, name) => `<table class="${name}"><thead><tr>${head.map(cell => `<th>${esc(cell)}</th>`).join("")}</tr></thead><tbody>${
    rows.map(row => `<tr>${row.map((cell, index) => index ? `<td>${esc(cell)}</td>` : `<th>${esc(cell)}</th>`).join("")}</tr>`).join("")}</tbody></table>`;

const css = `
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #1d2a3b; font: 10.5pt/1.45 "Outfit", "Segoe UI", Arial, sans-serif; }
    section { position: relative; width: 210mm; height: 297mm; padding: 16mm 18mm 18mm; break-after: page; overflow: hidden; }
    section:last-child { break-after: auto; }
    .kicker { margin: 0 0 1mm; color: #2f5e99; font-size: 9.5pt; font-weight: 600; }
    h1 { margin: 0 0 5mm; font-size: 21pt; line-height: 1.15; }
    h2 { margin: 5mm 0 1.5mm; color: #2f5e99; font-size: 13pt; }
    p { margin: 0 0 2mm; }
    ul, ol { margin: 0; padding-left: 6mm; }
    li { margin-bottom: 1.8mm; }
    .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 8mm; margin-bottom: 4mm; }
    .fields p { display: flex; align-items: flex-end; gap: 2mm; margin: 0; height: 8mm; }
    .fields i { flex: 1; border-bottom: 0.5pt solid #6b7a8d; }
    .note { margin-top: 5mm; padding: 3mm 4mm; border-left: 2pt solid #3869a5; background: #f1f5fa; }
    table { width: 100%; border-collapse: collapse; font-size: 9.5pt; line-height: 1.35; }
    th, td { padding: 2mm 2.2mm; border: 0.5pt solid #b9c4d2; text-align: left; vertical-align: top; }
    thead th { background: #dce7f4; }
    .schedule th:first-child { width: 15mm; text-align: center; }
    .schedule td:nth-child(2) { width: 34mm; font-weight: 600; }
    .schedule td:nth-child(4) { width: 36mm; }
    .grid tbody th { width: 30mm; }
    .grid td { height: 27mm; }
    .sum { display: flex; gap: 8mm; margin-top: 5mm; }
    .sum div { flex: 1; min-height: 34mm; padding: 2mm 3mm; border: 0.5pt solid #b9c4d2; }
    .sum div:first-child { flex: 0 0 40mm; }
    .sum span { display: block; margin-top: 12mm; text-align: right; }
    footer { position: absolute; right: 18mm; bottom: 8mm; left: 18mm; display: flex; justify-content: space-between; color: #5b6879; font-size: 8pt; }`;

function pages(text) {

    const { assignment: a, schedule: s, grid: g } = text;

    return [
        `<p class="kicker">${esc(a.kicker)}</p><h1>${esc(a.title)}</h1>${fields(a.fields)}
         <h2>${esc(a.goalTitle)}</h2><p>${esc(a.goal)}</p><h2>${esc(a.stepsTitle)}</h2>${list(a.steps, "ol")}
         <h2>${esc(a.resultsTitle)}</h2>${list(a.results)}<p class="note">${esc(a.note)}</p>`,
        `<p class="kicker">${esc(s.kicker)}</p><h1>${esc(s.title)}</h1><h2>${esc(s.goalsTitle)}</h2>${list(s.goals)}
         <h2></h2>${table(s.head, s.rows, "schedule")}<h2>${esc(s.tipsTitle)}</h2>${list(s.tips)}`,
        `<p class="kicker">${esc(g.kicker)}</p><h1>${esc(g.title)}</h1>${fields(g.fields)}${table(g.head, g.rows, "grid")}
         <div class="sum"><div><strong>${esc(g.sumTitle)}</strong><span>${esc(g.sum)}</span></div><div><strong>${esc(g.feedbackTitle)}</strong></div></div>
         <p class="note">${esc(g.note)}</p>`
    ];
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

try {

    for (const [lang, text] of Object.entries(TEXTS)) {

        const parts = pages(text);
        const page = await browser.newPage();

        await page.setContent(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(text.title)}</title><style>${css}</style></head><body>${
            parts.map((part, index) => `<section>${part}<footer><span>${esc(text.title)}</span><span>${esc(text.page)} ${index + 1} ${esc(text.of)} ${parts.length}</span></footer></section>`).join("")}</body></html>`);
        await page.evaluate(() => document.fonts.ready);

        // Letztes Element vor der Fußzeile darf nicht in sie hineinragen
        const tooLong = await page.evaluate(() => [...document.querySelectorAll("section")].findIndex(section => {
            const footer = section.querySelector("footer");
            return footer.previousElementSibling.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 4;
        }));

        if (tooLong >= 0) throw new Error(`${lang}: Seite ${tooLong + 1} ist zu lang. Bitte Text kürzen.`);

        await page.pdf({ path: path.join(ROOT, "downloads", text.file + ".pdf"), preferCSSPageSize: true, printBackground: true });
        await page.close();

        console.log("PDF erzeugt:", text.file + ".pdf");
    }

} finally {
    await browser.close();
}
