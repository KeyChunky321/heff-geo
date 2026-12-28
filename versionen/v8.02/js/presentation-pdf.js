// Präsentation als PDF-Foliensatz (Querformat 16:9): Titel, Netzdiagramm, Nachhaltigkeitsdreieck,
// Kriterien im Detail (je Dimension) und, wenn vorhanden, die zeitliche Entwicklung.
// Die Grafiken sind dieselben wie im Bericht; der Foliensatz entsteht lokal im Browser.

import { PdfDocument, textWidth } from "./pdf-writer.js";
import { DIMENSIONS } from "./criteria.js";
import { calculateAllDimensions, coverageNote, hasLowCoverage, setLabelOf, unitWord } from "./model.js";
import { createGraphic, createDevelopmentGraphic, sortedPoints } from "./pdf-report.js";
import { serializeSvg, markupToCanvas, downloadBlob, safeName } from "./svg-raster.js";

const W = 960;
const H = 540;
const MARGIN = 48;
const IMAGE_PIXELS = 2400;

const COLORS = { text: "#243247", muted: "#64748B", line: "#DCE1E7", accent: "#3869A5", positive: "#166534", negative: "#B91C1C" };

// Zeilenumbruch mit gemessener Textbreite; maxLines kürzt mit „…“.

function wrap(text, { size, bold = false, width, maxLines = Infinity }) {

    const words = String(text).replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const lines = [];

    let current = "";

    words.forEach(word => {

        const candidate = current ? current + " " + word : word;

        if (textWidth(candidate, size, bold) <= width) {
            current = candidate;
            return;
        }

        if (current) lines.push(current);

        // Sehr langes Wort (Adresse): zeichenweise teilen

        while (textWidth(word, size, bold) > width) {
            let cut = word.length - 1;
            while (cut > 1 && textWidth(word.slice(0, cut), size, bold) > width) cut--;
            lines.push(word.slice(0, cut));
            word = word.slice(cut);
        }

        current = word;
    });

    if (current) lines.push(current);

    if (lines.length > maxLines) {

        const kept = lines.slice(0, maxLines);
        let last = kept[maxLines - 1];

        while (last.length > 1 && textWidth(last + "…", size, bold) > width) last = last.slice(0, -1);

        kept[maxLines - 1] = last.replace(/[ ,;:.]+$/, "") + "…";

        return kept;
    }

    return lines;
}

const scoreText = value => Number.isInteger(value) ? (value > 0 ? "+" : "") + value : "–";
const scoreColor = value => value > 0 ? COLORS.positive : value < 0 ? COLORS.negative : COLORS.muted;

export async function createSlidesPdf({ project, timepoint, entries = [], showTriangle = true }) {

    const destination = project.destination?.trim() || "Unbenannte Destination";
    const yearText = timepoint.year ?? "Ohne Jahreszahl";

    const doc = new PdfDocument({
        title: `${destination} – Präsentation ${yearText}`,
        subject: "HEFF-Modell: Foliensatz",
        creator: "HEFF-Modell"
    });

    const newSlide = title => {

        const page = doc.addPage(W, H);

        if (title) {
            page.rect(MARGIN, 38, 5, 30, { fill: COLORS.accent });
            page.text(title, MARGIN + 18, 36, { size: 26, font: "B", color: COLORS.text, lineHeight: 36 });
        }

        return page;
    };

    // Grafik (SVG) als hochauflösendes Bild einsetzen: in den Rahmen einpassen, zentriert

    async function placeSvg(page, svg, box) {

        const { markup, width, height } = serializeSvg(svg, { width: IMAGE_PIXELS });
        const canvas = await markupToCanvas(markup, width, height);
        const id = await doc.addCanvas(canvas);
        const ratio = Math.min(box.width / canvas.width, box.height / canvas.height);
        const w = canvas.width * ratio;
        const h = canvas.height * ratio;

        canvas.width = canvas.height = 0;

        page.image(id, box.x + (box.width - w) / 2, box.y + (box.height - h) / 2, w, h);
    }

    // 1. Titelfolie

    {
        const page = doc.addPage(W, H);

        page.rect(0, 0, 18, H, { fill: COLORS.accent });
        page.text("HEFF-MODELL · TOURISMUSFOLGENANALYSE", 70, 120, { size: 12, font: "B", color: COLORS.muted, charSpace: 1.6 });

        const titleLines = wrap(destination, { size: 44, bold: true, width: W - 140, maxLines: 3 });

        titleLines.forEach((line, i) => page.text(line, 70, 150 + i * 56, { size: 44, font: "B", color: COLORS.text, lineHeight: 56 }));

        const y = 150 + titleLines.length * 56 + 16;

        page.text(`Ausgangsjahr: ${project.baselineYear ?? "Nicht festgelegt"} · Untersuchungsjahr: ${yearText}`, 70, y, { size: 18, color: COLORS.muted, lineHeight: 26 });
        page.text("Standardmodell", 70, y + 34, { size: 14, color: COLORS.muted, lineHeight: 20 });
        page.text("Kriterien-Set: " + setLabelOf(project), 70, y + 58, { size: 14, color: COLORS.muted, lineHeight: 20 });
    }

    // 2. Netzdiagramm

    {
        const page = newSlide("Netzdiagramm");

        page.text(`${destination} · Untersuchungsjahr ${yearText}`, MARGIN + 18, 72, { size: 13, color: COLORS.muted });

        await placeSvg(page, createGraphic(project, timepoint, "radar"), { x: MARGIN, y: 100, width: W - 2 * MARGIN, height: 370 });

        page.text("Grauer Referenzkreis: Ausgangssituation · Grün (durchgezogen): Verbesserung · Rot (gestrichelt): Verschlechterung · Hohle Punkte: nicht bewertet", W / 2, 478, { size: 10, color: COLORS.muted, align: "center" });
    }

    // 3. Nachhaltigkeitsdreieck

    if (showTriangle) {

        const page = newSlide("Nachhaltigkeitsdreieck");
        const results = calculateAllDimensions(timepoint);

        await placeSvg(page, createGraphic(project, timepoint, "triangle"), { x: MARGIN, y: 90, width: 430, height: 390 });

        let y = 130;

        page.text("Mittelwerte der Dimensionen", 540, y - 40, { size: 15, font: "B", color: COLORS.text });

        results.forEach((result, index) => {

            const dimension = DIMENSIONS[index];

            page.rect(540, y + 2, 5, 52, { fill: dimension.color });
            page.text(result.name, 558, y, { size: 18, font: "B", color: COLORS.text, lineHeight: 26 });

            const value = result.average === null ? "nicht bewertet" : (result.average > 0 ? "+" : "") + result.average.toFixed(1).replace(".", ",");

            page.text(value, 912, y, { size: 22, font: "B", color: result.average === null ? COLORS.muted : scoreColor(result.average), align: "right", lineHeight: 28 });
            page.text(`${result.assessed} von ${result.total} ${unitWord()} bewertet${hasLowCoverage(result) ? " – geringe Datenabdeckung" : ""}`, 558, y + 28, { size: 11, color: hasLowCoverage(result) ? "#92400E" : COLORS.muted });

            y += 78;
        });

        const note = coverageNote(results);

        if (note) {
            wrap(note, { size: 10.5, width: 372 }).forEach((line, i) => page.text(line, 540, y + 4 + i * 14, { size: 10.5, color: "#92400E", lineHeight: 14 }));
        }
    }

    // 4. Kriterien im Detail, je Dimension (läuft bei Bedarf auf weitere Folien über)

    for (const dimension of DIMENSIONS) {

        const rows = entries.filter(entry => entry.criterion.dimension === dimension.id);

        if (!rows.length) continue;

        let page = null;
        let y = 0;
        let part = 0;

        const start = () => {

            part++;

            page = newSlide(`${dimension.name}${part > 1 ? " (Fortsetzung)" : ""}`);
            page.text(`Bewertung im Detail · ${yearText}`, MARGIN + 18, 72, { size: 13, color: COLORS.muted });
            y = 104;
        };

        start();

        for (const { criterion, value, notes } of rows) {

            const textWidthLimit = W - 2 * MARGIN - 80;

            const blocks = notes.map(note => ({
                label: note.label,
                lines: wrap(note.text, { size: 11, width: textWidthLimit, maxLines: 3 })
            }));

            const height = 26 + blocks.reduce((sum, block) => sum + 15 + block.lines.length * 14, 0) + 8;

            if (y + height > H - 44 && y > 104) start();

            page.rect(MARGIN, y + 2, 4, height - 12, { fill: dimension.color });
            page.text(criterion.name, MARGIN + 16, y, { size: 15, font: "B", color: COLORS.text, lineHeight: 22 });
            page.text(scoreText(value), W - MARGIN, y, { size: 16, font: "B", color: scoreColor(value), align: "right", lineHeight: 22 });

            let line = y + 26;

            blocks.forEach(block => {
                page.text(block.label, MARGIN + 16, line, { size: 9.5, font: "B", color: COLORS.muted, lineHeight: 13 });
                line += 15;
                block.lines.forEach(text => {
                    page.text(text, MARGIN + 16, line, { size: 11, color: COLORS.text, lineHeight: 14 });
                    line += 14;
                });
            });

            y += height;
        }
    }

    // 5. Zeitliche Entwicklung (nur mit mindestens zwei Untersuchungsjahren)

    if (sortedPoints(project).filter(point => point.year !== null).length >= 2) {

        const svg = createDevelopmentGraphic(project);

        if (svg) {
            const page = newSlide("Zeitliche Entwicklung");
            page.text("Mittlere Entwicklung der Dimensionen gegenüber der Ausgangssituation", MARGIN + 18, 72, { size: 13, color: COLORS.muted });
            await placeSvg(page, svg, { x: MARGIN, y: 100, width: W - 2 * MARGIN, height: 370 });
        }
    }

    // Fußzeile auf allen Folien außer der Titelfolie

    doc.pages.forEach((page, index) => {

        if (index === 0) return;

        page.line(MARGIN, H - 34, W - MARGIN, H - 34, { color: COLORS.line, width: 0.6 });
        page.text(`HEFF-Modell · ${destination} · ${setLabelOf(project)}`, MARGIN, H - 28, { size: 9, color: COLORS.muted });
        page.text(`${index + 1} / ${doc.pages.length}`, W - MARGIN, H - 28, { size: 9, color: COLORS.muted, align: "right" });
    });

    return doc.save();
}

export async function downloadSlidesPdf(config) {

    const blob = await createSlidesPdf(config);

    downloadBlob(blob, `HEFF-${safeName(config.project.destination, "Analyse")}-Praesentation-${config.timepoint.year ?? "Zeitpunkt"}.pdf`);
}
