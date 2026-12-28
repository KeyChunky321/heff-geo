// Export der eigenen Netzdiagramme: einzelne Dateien (PNG, SVG), alle Grafiken gesammelt (ZIP)
// und ein PDF-Dokument mit allen Diagrammen. Alles läuft lokal im Browser.

import { chartSvgMarkup, SIZE, sectorRanges, valueOf } from "./net-chart.js";
import { markupToCanvas, markupToPngBlob, blobBytes, downloadBlob, safeName } from "./svg-raster.js";
import { createZip } from "./zip-writer.js";
import { PdfDocument, PdfFlow, A4, mm } from "./pdf-writer.js";

export const PNG_PIXELS = 3200;          // Kantenlänge der PNG-Dateien (Quadrat)
const PDF_PIXELS = 2400;                 // Kantenlänge der Bilder im PDF

// Ein Eintrag ist ein Diagramm oder { chart, overlay }, wobei overlay = { chart, color } ein darübergelegtes
// zweites Diagramm beschreibt.

const norm = item => item && item.chart ? item : { chart: item, overlay: null };

// Dateiname ohne Endung: Netzdiagramm-02-Szenario-2030

export function fileBase(item, index) {

    const { chart, overlay } = norm(item);

    if (overlay) {
        return `Netzdiagramm-Ueberlagerung-${safeName(chart.name, "Diagramm")}-${safeName(overlay.chart.name, "Diagramm")}`;
    }

    return `Netzdiagramm-${String(index + 1).padStart(2, "0")}-${safeName(chart.name, "Diagramm")}`;
}

export const svgBlob = item => {
    const { chart, overlay } = norm(item);
    return new Blob([chartSvgMarkup(chart, 1600, { overlay })], { type: "image/svg+xml;charset=utf-8" });
};

export const pngBlob = (item, pixels = PNG_PIXELS) => {
    const { chart, overlay } = norm(item);
    return markupToPngBlob(chartSvgMarkup(chart, pixels, { overlay }), pixels, pixels);
};

export async function downloadPng(item, index) {
    downloadBlob(await pngBlob(item), fileBase(item, index) + ".png");
}

export function downloadSvg(item, index) {
    downloadBlob(svgBlob(item), fileBase(item, index) + ".svg");
}

// Mehrere Diagramme als einzelne Dateien in einer ZIP-Datei. Einträge: Diagramm oder { chart, overlay, index }.

export async function downloadAll(items, { png = true, svg = true, onProgress = () => {}, zipName = "Netzdiagramme.zip" } = {}) {

    if (!png && !svg) throw new Error("Bitte mindestens ein Format wählen.");

    const files = [];
    const total = items.length * (Number(png) + Number(svg));

    let done = 0;

    for (let i = 0; i < items.length; i++) {

        const entry = norm(items[i]);
        const base = fileBase(entry, items[i].index ?? i);

        if (svg) {
            files.push({ name: base + ".svg", data: chartSvgMarkup(entry.chart, 1600, { overlay: entry.overlay }) });
            onProgress(++done, total);
        }

        if (png) {
            files.push({ name: base + ".png", data: await blobBytes(await pngBlob(entry)) });
            onProgress(++done, total);
        }

        // Dem Browser Luft zum Aufräumen geben (viele große Bilder nacheinander)
        await new Promise(resolve => setTimeout(resolve, 0));
    }

    downloadBlob(createZip(files), zipName);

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

export async function createChartsPdf(entries, { onProgress = () => {} } = {}) {

    const items = entries.map(norm);
    const charts = items.map(item => item.chart);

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
            page.line(mm(17), y - 5, A4.width - mm(17), y - 5, { color: "#DCE1E7", width: 0.5 });
            page.text("HEFF-Modell · " + heading + " · " + date, mm(17), y, { size: 8, color: "#64748B" });
            page.text(`Seite ${number} von ${total}`, A4.width - mm(17), y, { size: 8, color: "#64748B", align: "right" });
        }
    });

    for (let i = 0; i < items.length; i++) {

        const chart = items[i].chart;
        const overlay = items[i].overlay;

        onProgress(i + 1, charts.length);

        if (i > 0) flow.newPage();

        flow.heading(2, chart.name || "Diagramm " + (i + 1), { color: "#243247" });

        const parts = [];

        if (chart.title && chart.title !== chart.name) parts.push(chart.title);

        if (overlay) parts.push(`Überlagert mit „${overlay.chart.name}“`);

        parts.push(`Diagramm ${i + 1} von ${charts.length}`);

        flow.paragraph(parts.join(" · "), { size: 9, color: "#64748B", after: 8 });

        // Bild: so groß wie möglich, die Werttabelle soll auf dieselbe Seite passen

        const canvas = await markupToCanvas(chartSvgMarkup(chart, PDF_PIXELS, { overlay }), PDF_PIXELS, PDF_PIXELS);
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

        notes.forEach(note => flow.paragraph(note, { size: 9, color: "#475569", after: 3 }));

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

export async function downloadPdf(entries, options) {

    const charts = entries.map(item => norm(item).chart);
    const blob = await createChartsPdf(entries, options);

    downloadBlob(
        blob,
        charts.length === 1
            ? `Netzdiagramm-${safeName(charts[0].name, "Diagramm")}.pdf`
            : "Netzdiagramme.pdf"
    );
}
