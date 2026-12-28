// Setzt den Untersuchungsbericht (aufgebaut in pdf-report.js als Dokumentbaum) in eine echte
// PDF-Datei um – ohne Druckfenster des Browsers. Grafiken werden in hoher Auflösung eingebettet,
// Tabellen wiederholen ihre Kopfzeile, Überschriften bleiben beim folgenden Text, Kästen und
// Bilder werden nicht zerschnitten.

import { PdfDocument, PdfFlow, A4, mm, textWidth } from "./pdf-writer.js";
import { serializeSvg, markupToCanvas } from "./svg-raster.js";
import { t } from "./t.js";

const IMAGE_WIDTH = 2400;                // Breite der eingebetteten Grafiken in Pixeln

// Farbe aus einer Stilangabe („rgb(…)“ oder „#…“) als #rrggbb.

function cssColor(value, fallback) {

    if (!value) return fallback;

    const rgb = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(value);

    if (rgb) {
        return "#" + rgb.slice(1, 4).map(part => Number(part).toString(16).padStart(2, "0")).join("");
    }

    return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

// Aussehen der Absätze je nach Klasse (entspricht dem früheren Drucklayout).

const PARAGRAPH = {
    brand: { size: 18, font: "B", color: "#3869A5", after: 70 },
    eyebrow: { size: 10, font: "B", color: "#64748B", charSpace: 1.6, after: 6 },
    subtitle: { size: 13, color: "#64748B", after: 10 },
    muted: { size: 9, color: "#64748B" },
    missing: { font: "I", color: "#777777" },
    score: { font: "B" },
    "source-reference": { size: 9, color: "#64748B", after: 9 },
    "graphic-legend": { size: 8.5, color: "#475569", align: "center", after: 8 },
    "bibliography-entry": { size: 10, after: 6 }
};

function paragraphStyle(node) {

    let style = {};

    node.classList.forEach(name => { style = { ...style, ...PARAGRAPH[name] }; });

    return style;
}

const text = node => node.textContent.replace(/[ \t]+\n/g, "\n").trim();

export async function renderReportPdf(article, { title = t("pdf.reportTitle"), author = "", institution = "" } = {}) {

    const doc = new PdfDocument({
        title,
        author,
        subject: institution ? t("common.appName") + " · " + institution : t("common.appName"),
        creator: t("common.appName")
    });

    const flow = new PdfFlow(doc, {
        footer(page, number, total) {

            if (number === 1) return;           // Titelseite ohne Fußzeile

            const y = A4.height - mm(12);

            page.line(mm(17), y - 5, A4.width - mm(17), y - 5, { color: "#DCE1E7", width: 0.5 });

            // Titel kürzen, damit er nie in die Seitenzahl läuft

            let label = t("common.appName") + " · " + title;

            while (label.length > 4 && textWidth(label, 8) > A4.width - mm(34) - 90) label = label.slice(0, -2) + "…";

            page.text(label, mm(17), y, { size: 8, color: "#64748B" });
            page.text(t("netChart.pageOfTotal", { number: number, total: total }), A4.width - mm(17), y, { size: 8, color: "#64748B", align: "right" });
        }
    });

    const pageBreak = () => { if (flow.y > flow.margin.top + 0.5) flow.newPage(); };

    // Grafik (SVG) als hochauflösendes Bild einbetten.

    async function embed(svg) {

        const { markup, width, height } = serializeSvg(svg, { width: IMAGE_WIDTH });
        const canvas = await markupToCanvas(markup, width, height);
        const id = await doc.addCanvas(canvas);
        const size = { id, width: canvas.width, height: canvas.height };

        canvas.width = canvas.height = 0;

        return size;
    }

    async function figure(node) {

        const svg = node.querySelector("svg");
        const heading = node.querySelector("h3");
        const caption = node.querySelector("figcaption");
        const legend = node.querySelector(".graphic-legend");
        const triangle = node.classList.contains("triangle-figure");

        const picture = svg ? await embed(svg) : null;

        const maxWidth = triangle ? mm(115) : flow.width;
        const maxHeight = triangle ? mm(135) : mm(175);

        // Überschrift, Bild und Beschriftung gehören zusammen auf eine Seite

        let needed = 0;

        if (heading) needed += 13 * 1.25 + 14;
        if (picture) needed += flow.imageHeight(picture.width, picture.height, { maxWidth, maxHeight });
        if (caption) needed += 24;
        if (legend) needed += flow.wrap(text(legend), { size: 8.5 }).length * 8.5 * 1.45 + 8;

        flow.ensure(needed);

        if (heading) flow.heading(3, text(heading));

        if (picture) flow.image(picture.id, picture.width, picture.height, { maxWidth, maxHeight });

        if (caption) flow.paragraph(text(caption), { size: 8.5, color: "#64748B", align: "center", after: 4 });

        if (legend) flow.paragraph(text(legend), { ...paragraphStyle(legend) });

        flow.spacer(6);
    }

    function table(node) {

        const headers = [...node.querySelectorAll("thead th")].map(text);
        const rows = [...node.querySelectorAll("tbody tr")].map(row => [...row.children].map(text));

        // Erste Spalte (Namen) bekommt mehr Platz

        const widths = headers.map((_, index) => index === 0 ? 1.7 : 1);

        flow.table(headers, rows, { widths, size: 9, pad: 5 });
    }

    function fields(node) {

        // Aufbau: <strong>Bezeichnung</strong><p>Inhalt</p> …

        [...node.children].forEach(child => {

            const tag = child.tagName.toLowerCase();

            if (tag === "strong") {
                flow.paragraph(text(child), { size: 9.5, font: "B", after: 1, keepNext: 36 });
            } else if (tag === "p") {
                flow.paragraph(text(child), { size: 10.5, after: 5, ...paragraphStyle(child) });
            } else if (tag === "h4") {
                flow.paragraph(text(child), { size: 11, font: "B", after: 3, keepNext: 30 });
            }
        });
    }

    function cover(node) {

        [...node.children].forEach(child => {

            const tag = child.tagName.toLowerCase();

            if (tag === "h1") {
                flow.paragraph(text(child), { size: 30, font: "B", lineHeight: 1.2, before: 20, after: 12 });
            } else if (tag === "h2") {
                flow.paragraph(text(child), { size: 21, color: "#475569", lineHeight: 1.25, after: 8 });
            } else if (tag === "p") {
                flow.paragraph(text(child), { size: 10.5, ...paragraphStyle(child) });
            } else if (child.classList.contains("cover-info")) {
                flow.spacer(24);
                flow.rule();
                flow.spacer(6);
                fields(child);
            }
        });

        pageBreak();
    }

    async function block(node, parent) {

        const tag = node.tagName.toLowerCase();

        if (tag === "section") {

            if (node.classList.contains("cover")) return cover(node);

            const inProject = parent?.classList.contains("project-section");
            const firstSection = inProject && [...parent.children].find(c => c.tagName === "SECTION") === node;

            // Wie im Drucklayout: jeder Abschnitt beginnt auf einer neuen Seite,
            // nur der erste Abschnitt einer Destination folgt direkt auf deren Titel.

            if (!firstSection && !node.classList.contains("compact")) pageBreak();

            for (const child of node.children) await block(child, node);

            return;
        }

        if (tag === "h2") {

            const project = parent?.classList.contains("project-section");

            flow.paragraph(text(node), {
                size: project ? 22 : 18, font: "B", lineHeight: 1.25,
                before: 10, after: 6, keepNext: 100,
                color: cssColor(node.style.color, "#243247")
            });

            return;
        }

        if (tag === "h3") {
            flow.heading(3, text(node), { color: cssColor(node.style.color, undefined) });
            return;
        }

        if (tag === "h4") {
            flow.paragraph(text(node), { size: 11, font: "B", after: 3, keepNext: 30 });
            return;
        }

        if (tag === "p") {

            const style = paragraphStyle(node);

            if (node.classList.contains("method-note")) {

                flow.beginBox("#64748B");
                flow.paragraph(text(node), { size: 10, color: "#475569", after: 4 });
                flow.endBox();
                flow.spacer(6);

                return;
            }

            if (node.classList.contains("bibliography-entry")) {

                flow.paragraph(text(node), { ...style, after: 3 });
                flow.rule("#E5E7EB", 0.5);

                return;
            }

            flow.paragraph(text(node), { size: 10.5, ...style });

            return;
        }

        if (tag === "table") return table(node);

        if (tag === "figure") return figure(node);

        if (tag === "div" && node.classList.contains("criterion")) {

            flow.beginBox(cssColor(node.style.borderLeftColor, "#DCE1E7"));
            fields(node);
            flow.endBox();
            flow.spacer(6);

            return;
        }

        for (const child of node.children) await block(child, node);
    }

    for (const child of article.children) await block(child, article);

    flow.finish();

    return doc.save();
}
