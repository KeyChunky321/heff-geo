import { pine, teal, grid } from "./palette.js";
// Export der eigenen Netzdiagramme: einzelne Dateien (PNG, SVG), alle Grafiken gesammelt (ZIP)
// und ein PDF-Dokument mit allen Diagrammen. Alles läuft lokal im Browser.

import { chartSvgMarkup, SIZE, sectorRanges, valueOf } from "./net-chart.js";
import { markupToCanvas, markupToPngBlob, blobBytes, downloadBlob, safeName } from "./svg-raster.js";
import { createZip } from "./zip-writer.js";
import { PdfDocument, PdfFlow, A4, mm } from "./pdf-writer.js";

export const PNG_PIXELS = 3200;          // Kantenlänge der PNG-Dateien (Quadrat)
const PDF_PIXELS = 2400;                 // Kantenlänge der Bilder im PDF

// Dateiname ohne Endung: Netzdiagramm-02-Szenario-2030

export function fileBase(chart, index) {
    return `Netzdiagramm-${String(index + 1).padStart(2, "0")}-${safeName(chart.name, "Diagramm")}`;
}

export const svgBlob = chart =>
    new Blob([chartSvgMarkup(chart, 1600)], { type: "image/svg+xml;charset=utf-8" });

export const pngBlob = (chart, pixels = PNG_PIXELS) =>
    markupToPngBlob(chartSvgMarkup(chart, pixels), pixels, pixels);

export async function downloadPng(chart, index) {
    downloadBlob(await pngBlob(chart), fileBase(chart, index) + ".png");
}

export function downloadSvg(chart, index) {
    downloadBlob(svgBlob(chart), fileBase(chart, index) + ".svg");
}

// Alle Diagramme als einzelne Dateien in einer ZIP-Datei.

export async function downloadAll(charts, { png = true, svg = true, onProgress = () => {} } = {}) {

    if (!png && !svg) throw new Error("Bitte mindestens ein Format wählen.");

    const files = [];
    const total = charts.length * (Number(png) + Number(svg));

    let done = 0;

    for (let i = 0; i < charts.length; i++) {

        const chart = charts[i];
        const base = fileBase(chart, i);

        if (svg) {
            files.push({ name: base + ".svg", data: chartSvgMarkup(chart, 1600) });
            onProgress(++done, total);
        }

        if (png) {
            files.push({ name: base + ".png", data: await blobBytes(await pngBlob(chart)) });
            onProgress(++done, total);
        }

        // Dem Browser Luft zum Aufräumen geben (viele große Bilder nacheinander)
        await new Promise(resolve => setTimeout(resolve, 0));
    }

    downloadBlob(createZip(files), "Netzdiagramme.zip");

    return files.length;
}

// ----------------------------------------
// PDF
// ----------------------------------------

function valueText(chart, i) {
    return String(valueOf(chart, i)).replace(".", ",");
}

// Tabelle mit den Werten: bis 12 Kategorien eine Gruppe, darüber zwei nebeneinander.

function valueTableSpec(chart) {

    const n = chart.n;
    const ranges = chart.secOn ? sectorRanges(chart) : [];
    const sector = i => ranges.find(r => i >= r.first && i <= r.last)?.name?.trim() ?? "";

    const label = i => {
        const name = (chart.names[i] || "").trim() || "Kategorie " + (i + 1);
        const sub = (chart.subs[i] || "").trim();
        const area = sector(i);
        return name + (sub ? " – " + sub : "") + (area ? " (" + area + ")" : "");
    };

    if (n <= 12) {

        return {
            headers: ["Kategorie", "Wert (0–" + chart.max + ")"],
            rows: Array.from({ length: n }, (_, i) => [label(i), valueText(chart, i)]),
            options: { widths: [0.8, 0.2], size: 9, pad: 4 }
        };
    }

    const half = Math.ceil(n / 2);

    return {
        headers: ["Kategorie", "Wert", "Kategorie", "Wert"],
        rows: Array.from({ length: half }, (_, i) => [
            label(i), valueText(chart, i),
            i + half < n ? label(i + half) : "", i + half < n ? valueText(chart, i + half) : ""
        ]),
        options: { widths: [0.34, 0.16, 0.34, 0.16], size: 9, pad: 4 }
    };
}

export async function createChartsPdf(charts, { onProgress = () => {} } = {}) {

    const heading = charts.length === 1 ? (charts[0].title || charts[0].name) : "Netzdiagramme";

    const doc = new PdfDocument({
        title: heading,
        subject: "Netzdiagramme",
        creator: "HEFF-Modell – Eigene Netzdiagramme"
    });

    const date = new Date().toLocaleDateString("de-DE");

    const flow = new PdfFlow(doc, {
        footer(page, number, total) {
            const y = A4.height - mm(12);
            page.line(mm(17), y - 5, A4.width - mm(17), y - 5, { color: grid, width: 0.5 });
            page.text("HEFF-Modell · " + heading + " · " + date, mm(17), y, { size: 8, color: pine });
            page.text(`Seite ${number} von ${total}`, A4.width - mm(17), y, { size: 8, color: pine, align: "right" });
        }
    });

    for (let i = 0; i < charts.length; i++) {

        const chart = charts[i];

        onProgress(i + 1, charts.length);

        if (i > 0) flow.newPage();

        flow.heading(2, chart.name || "Diagramm " + (i + 1), { color: teal });

        const parts = [];

        if (chart.title && chart.title !== chart.name) parts.push(chart.title);

        parts.push(`Diagramm ${i + 1} von ${charts.length}`);

        flow.paragraph(parts.join(" · "), { size: 9, color: pine, after: 8 });

        // Bild: so groß wie möglich, die Werttabelle soll auf dieselbe Seite passen

        const canvas = await markupToCanvas(chartSvgMarkup(chart, PDF_PIXELS), PDF_PIXELS, PDF_PIXELS);
        const imageId = await doc.addCanvas(canvas);

        canvas.width = canvas.height = 0;

        const notes = [];

        if (chart.bl) notes.push(`Ausgangslage: ${String(chart.bv).replace(".", ",")} % des Kreisradius`);
        if (chart.secOn) {
            notes.push("Sektoren: " + sectorRanges(chart).map(r =>
                `${r.name || "Bereich"} (${r.count === 1 ? "Kategorie " + (r.first + 1) : "Kategorien " + (r.first + 1) + "–" + (r.last + 1)})`
            ).join(", "));
        }

        // Höhe der Anmerkungen (mit Zeilenumbruch) und der Werttabelle genau bestimmen

        const noteHeight = notes.reduce((sum, note) => sum + flow.wrap(note, { size: 9 }).length * 9 * 1.45 + 3, 0);
        const spec = valueTableSpec(chart);
        const tableH = flow.tableHeight(spec.headers, spec.rows, spec.options);
        const room = flow.bottom - flow.y;
        const withTable = room - tableH - noteHeight - 12;

        // Bild so groß wie möglich; passt die Tabelle nicht mit auf die Seite, kommt sie komplett auf die nächste

        let size = Math.min(flow.width, withTable);
        let tableOnNextPage = false;

        if (size < 330) {
            size = Math.min(flow.width, room - noteHeight - 12);
            tableOnNextPage = true;
        }

        flow.image(imageId, SIZE, SIZE, { maxWidth: size, maxHeight: size });

        notes.forEach(note => flow.paragraph(note, { size: 9, color: teal, after: 3 }));

        if (tableOnNextPage) {
            flow.newPage();
            flow.heading(3, (chart.name || "Diagramm " + (i + 1)) + " – Werte");
        } else {
            flow.spacer(4);
        }

        flow.table(spec.headers, spec.rows, spec.options);
    }

    flow.finish();

    return doc.save();
}

export async function downloadPdf(charts, options) {

    const blob = await createChartsPdf(charts, options);

    downloadBlob(
        blob,
        charts.length === 1
            ? `Netzdiagramm-${safeName(charts[0].name, "Diagramm")}.pdf`
            : "Netzdiagramme.pdf"
    );
}
