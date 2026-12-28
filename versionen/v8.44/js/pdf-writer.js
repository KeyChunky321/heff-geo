import { t } from "./t.js";
// Eigener PDF-Erzeuger ohne Fremdbibliothek und ohne Druckfenster des Browsers.
//
//   PdfDocument  – schreibt die PDF-Datei (Seiten, Schriften, Bilder, Dokumentinfo).
//   PdfFlow      – setzt Text, Überschriften, Tabellen, Kästen und Bilder seitenweise
//                  (mit automatischem Seitenumbruch, Kopf-/Fußzeile, ohne abgeschnittene Inhalte).
//
// Maße sind in Punkt (1 pt = 1/72 Zoll), die Zeichenfläche beginnt oben links.
// Schriften: Helvetica (normal, fett, kursiv) – in jedem PDF-Programm vorhanden.

export const A4 = { width: 595.28, height: 841.89 };

export const mm = value => value * 72 / 25.4;

// ----------------------------------------
// Zeichensatz und Textbreiten
// ----------------------------------------

// Zeichen außerhalb von Latin-1, die der Windows-Zeichensatz (WinAnsi) kennt.
const WIN = {
    0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
    0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
    0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
    0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
    0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
    0x017E: 0x9E, 0x0178: 0x9F
};

// Ersatz für Zeichen, die es in Helvetica nicht gibt.
const SUBSTITUTE = {
    0x2212: 0x2D, 0x2011: 0x2D, 0x2010: 0x2D,   // Minus, geschützter Bindestrich → Bindestrich
    0x2192: 0x96, 0x2794: 0x96,                 // Pfeil → Gedankenstrich
    0x2009: 0x20, 0x202F: 0x20, 0x2002: 0x20, 0x2003: 0x20, 0x200B: -1, 0xFEFF: -1,
    0x2713: 0x2B, 0x2714: 0x2B, 0x2715: 0x78    // Haken, Kreuz
};

export function toWinAnsi(text) {

    const bytes = [];

    for (const character of String(text)) {

        const code = character.codePointAt(0);

        if (code in SUBSTITUTE) {

            if (SUBSTITUTE[code] >= 0) bytes.push(SUBSTITUTE[code]);

        } else if (code >= 0x20 && code < 0x7F) {

            bytes.push(code);

        } else if (code >= 0xA0 && code <= 0xFF) {

            bytes.push(code);

        } else if (code in WIN) {

            bytes.push(WIN[code]);

        } else if (code === 0x09) {

            bytes.push(0x20);

        } else if (code >= 0x20) {

            bytes.push(0x3F);   // unbekanntes Zeichen → ?
        }
    }

    return Uint8Array.from(bytes);
}

// Zeichenbreiten (Helvetica, Tausendstel der Schriftgröße) für die Codes 32–126.
const REGULAR = "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584";

const BOLD = "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584";

const ASCII = {
    R: REGULAR.split(" ").map(Number),
    B: BOLD.split(" ").map(Number)
};

// Breite für Latin-1-Zeichen: Buchstaben mit Akzent wie der Grundbuchstabe.
const BASE = {
    "ÀÁÂÃÄÅ": "A", "Ç": "C", "ÈÉÊË": "E", "ÌÍÎÏ": "I", "Ñ": "N", "ÒÓÔÕÖ": "O", // i18n-ok: Zeichentabelle
    "ÙÚÛÜ": "U", "Ý": "Y", "àáâãäå": "a", "ç": "c", "èéêë": "e", "ìíîï": "i", // i18n-ok: Zeichentabelle
    "ñ": "n", "òóôõö": "o", "ùúûü": "u", "ýÿ": "y" // i18n-ok: Zeichentabelle
};

const EXTRA = {   // [normal, fett]
    "Æ": [1000, 1000], "Ð": [722, 722], "Þ": [667, 667], "ß": [611, 611], "æ": [889, 889], // i18n-ok: Zeichentabelle
    "ð": [556, 611], "þ": [556, 611], "Ø": [778, 778], "ø": [611, 611], "×": [584, 584], "÷": [584, 584],
    "¡": [333, 333], "¢": [556, 556], "£": [556, 556], "¥": [556, 556], "§": [556, 556],
    "©": [737, 737], "«": [556, 556], "»": [556, 556], "°": [400, 400], "±": [584, 584],
    "²": [333, 333], "³": [333, 333], "µ": [556, 611], "·": [278, 278], "¼": [834, 834],
    "½": [834, 834], "¾": [834, 834], "¿": [611, 611], "\u00A0": [278, 278],
    "€": [556, 556], "„": [333, 500], "“": [333, 500], "”": [333, 500], "‘": [222, 278],
    "’": [222, 278], "•": [350, 350], "–": [556, 556], "—": [1000, 1000], "…": [1000, 1000],
    "™": [1000, 1000]
};

function glyphWidth(character, bold) {

    const code = character.codePointAt(0);

    if (code >= 32 && code <= 126) return ASCII[bold ? "B" : "R"][code - 32];

    if (EXTRA[character]) return EXTRA[character][bold ? 1 : 0];

    for (const [group, base] of Object.entries(BASE)) {
        if (group.includes(character)) return ASCII[bold ? "B" : "R"][base.charCodeAt(0) - 32];
    }

    if (code in SUBSTITUTE) {
        return SUBSTITUTE[code] < 0 ? 0 : glyphWidth(String.fromCharCode(SUBSTITUTE[code] > 0x7E ? 0x2013 : SUBSTITUTE[code]), bold);
    }

    return 556;
}

// Breite eines Textes in Punkt.

export function textWidth(text, size, bold = false, charSpace = 0) {

    let total = 0;
    let count = 0;

    for (const character of String(text)) {
        total += glyphWidth(character, bold);
        count++;
    }

    return total * size / 1000 + count * charSpace;
}

// ----------------------------------------
// Kleine Hilfen
// ----------------------------------------

const encoder = new TextEncoder();

const fixed = value => (Math.round(value * 100) / 100).toString();

function hexToRgb(color) {

    const match = /^#?([0-9a-f]{6})$/i.exec(String(color || ""));

    if (!match) return [0, 0, 0];

    const value = parseInt(match[1], 16);

    return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

const rgbOps = (color, stroke) =>
    hexToRgb(color).map(fixed).join(" ") + (stroke ? " RG" : " rg");

function hexString(bytes) {
    return "<" + Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("") + ">";
}

function utf16Hex(text) {

    const bytes = [0xFE, 0xFF];

    for (let i = 0; i < text.length; i++) {
        const unit = text.charCodeAt(i);
        bytes.push(unit >> 8, unit & 255);
    }

    return hexString(bytes);
}

async function deflate(bytes) {

    if (typeof CompressionStream === "undefined") return null;

    try {

        const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));

        return new Uint8Array(await new Response(stream).arrayBuffer());

    } catch {

        return null;
    }
}

function concat(chunks) {

    const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const result = new Uint8Array(total);

    let offset = 0;

    chunks.forEach(chunk => {
        result.set(chunk, offset);
        offset += chunk.length;
    });

    return result;
}

const FONTS = { R: "Helvetica", B: "Helvetica-Bold", I: "Helvetica-Oblique" };

// ----------------------------------------
// Seite
// ----------------------------------------

export class PdfPage {

    constructor(width, height) {

        this.width = width;
        this.height = height;
        this.ops = [];
        this.images = new Set();
        this.fonts = new Set();
    }

    // Text: x = linker Rand (oder Mitte/rechter Rand je nach align), top = Oberkante der Zeile.

    text(string, x, top, { size = 10.5, font = "R", color = "#243247", align = "left", charSpace = 0, lineHeight } = {}) {
        const bytes = toWinAnsi(string);

        if (!bytes.length) return;

        const width = textWidth(string, size, font === "B", charSpace);

        let left = x;

        if (align === "center") left = x - width / 2;
        if (align === "right") left = x - width;

        const height = lineHeight ?? size * 1.4;
        const baseline = this.height - (top + (height - size) / 2 + size * 0.8);

        this.fonts.add(font);

        this.ops.push(
            "BT",
            rgbOps(color),
            `/F${font} ${fixed(size)} Tf`,
            charSpace ? `${fixed(charSpace)} Tc` : "0 Tc",
            `${fixed(left)} ${fixed(baseline)} Td`,
            `${hexString(bytes)} Tj`,
            "ET"
        );
    }

    rect(x, top, width, height, { fill, stroke, lineWidth = 0.5 } = {}) {

        const y = this.height - top - height;

        this.ops.push("q");

        if (fill) this.ops.push(rgbOps(fill));
        if (stroke) this.ops.push(rgbOps(stroke, true), `${fixed(lineWidth)} w`);

        this.ops.push(`${fixed(x)} ${fixed(y)} ${fixed(width)} ${fixed(height)} re`);
        this.ops.push(fill && stroke ? "B" : fill ? "f" : "S");
        this.ops.push("Q");
    }

    line(x1, y1, x2, y2, { color = "#DCE1E7", width = 0.5, dash } = {}) {

        this.ops.push(
            "q",
            rgbOps(color, true),
            `${fixed(width)} w`,
            dash ? `[${dash.join(" ")}] 0 d` : "[] 0 d",
            `${fixed(x1)} ${fixed(this.height - y1)} m`,
            `${fixed(x2)} ${fixed(this.height - y2)} l`,
            "S",
            "Q"
        );
    }

    image(imageId, x, top, width, height) {

        this.images.add(imageId);

        this.ops.push(
            "q",
            `${fixed(width)} 0 0 ${fixed(height)} ${fixed(x)} ${fixed(this.height - top - height)} cm`,
            `/Im${imageId} Do`,
            "Q"
        );
    }
}

// ----------------------------------------
// Dokument
// ----------------------------------------

export class PdfDocument {

    constructor({ title = "", author = "", subject = "", creator = t("common.appName") } = {}) {

        this.info = { title, author, subject, creator };
        this.pages = [];
        this.imageList = [];
    }

    addPage(width = A4.width, height = A4.height) {

        const page = new PdfPage(width, height);

        this.pages.push(page);

        return page;
    }

    // Bild aus einem Canvas. Verlustfrei (Flate), ersatzweise JPEG.

    async addCanvas(canvas) {

        const { width, height } = canvas;

        const rgba = canvas.getContext("2d").getImageData(0, 0, width, height).data;
        const rgb = new Uint8Array(width * height * 3);

        for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {

            const alpha = rgba[i + 3] / 255;

            // Transparenz auf Weiß setzen

            rgb[j] = Math.round(rgba[i] * alpha + 255 * (1 - alpha));
            rgb[j + 1] = Math.round(rgba[i + 1] * alpha + 255 * (1 - alpha));
            rgb[j + 2] = Math.round(rgba[i + 2] * alpha + 255 * (1 - alpha));
        }

        let data = await deflate(rgb);
        let filter = "/FlateDecode";

        if (!data) {

            const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.95));

            data = new Uint8Array(await blob.arrayBuffer());
            filter = "/DCTDecode";
        }

        this.imageList.push({ width, height, data, filter });

        return this.imageList.length;
    }

    async save() {

        const objects = [];   // Text oder { dict, stream }

        const add = content => { objects.push(content); return objects.length; };

        const catalog = add(null);
        const pagesRoot = add(null);

        // Schriften

        const fontIds = {};

        Object.entries(FONTS).forEach(([key, name]) => {
            fontIds[key] = add(`<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`);
        });

        // Bilder

        const imageIds = [];

        this.imageList.forEach(image => {

            imageIds.push(add({
                dict: `/Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} ` +
                    `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter ${image.filter}`,
                stream: image.data
            }));
        });

        // Seiten

        const pageIds = [];

        for (const page of this.pages) {

            const raw = encoder.encode(page.ops.join("\n"));
            const packed = await deflate(raw);

            const content = add({
                dict: packed ? "/Filter /FlateDecode" : "",
                stream: packed || raw
            });

            const fonts = [...page.fonts].map(key => `/F${key} ${fontIds[key]} 0 R`).join(" ");
            const images = [...page.images].map(id => `/Im${id} ${imageIds[id - 1]} 0 R`).join(" ");

            pageIds.push(add(
                `<< /Type /Page /Parent ${pagesRoot} 0 R /MediaBox [0 0 ${fixed(page.width)} ${fixed(page.height)}] ` +
                `/Resources << /Font << ${fonts} >> /XObject << ${images} >> >> /Contents ${content} 0 R >>`
            ));
        }

        objects[pagesRoot - 1] =
            `<< /Type /Pages /Kids [${pageIds.map(id => id + " 0 R").join(" ")}] /Count ${pageIds.length} >>`;

        objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesRoot} 0 R /PageMode /UseNone >>`;

        const now = new Date();
        const stamp = "D:" + now.getFullYear() +
            String(now.getMonth() + 1).padStart(2, "0") +
            String(now.getDate()).padStart(2, "0") +
            String(now.getHours()).padStart(2, "0") +
            String(now.getMinutes()).padStart(2, "0") +
            String(now.getSeconds()).padStart(2, "0");

        const info = add(
            `<< /Title ${utf16Hex(this.info.title)} /Author ${utf16Hex(this.info.author)} ` +
            `/Subject ${utf16Hex(this.info.subject)} /Creator ${utf16Hex(this.info.creator)} ` +
            `/Producer ${utf16Hex(t("common.appName"))} /CreationDate (${stamp}) >>`
        );

        // Datei zusammensetzen

        const chunks = [encoder.encode("%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n")];
        const offsets = [];

        let position = chunks[0].length;

        objects.forEach((object, index) => {

            offsets.push(position);

            let bytes;

            if (typeof object === "string") {

                bytes = encoder.encode(`${index + 1} 0 obj\n${object}\nendobj\n`);

            } else {

                const head = encoder.encode(
                    `${index + 1} 0 obj\n<< ${object.dict} /Length ${object.stream.length} >>\nstream\n`
                );

                bytes = concat([head, object.stream, encoder.encode("\nendstream\nendobj\n")]);
            }

            chunks.push(bytes);
            position += bytes.length;
        });

        const xref = ["xref", `0 ${objects.length + 1}`, "0000000000 65535 f "];

        offsets.forEach(offset => xref.push(String(offset).padStart(10, "0") + " 00000 n "));

        xref.push(
            "trailer",
            `<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>`,
            "startxref",
            String(position),
            "%%EOF",
            ""
        );

        chunks.push(encoder.encode(xref.join("\n")));

        return new Blob(chunks, { type: "application/pdf" });
    }
}

// ----------------------------------------
// Seitenfluss
// ----------------------------------------

export class PdfFlow {

    constructor(doc, {
        margin = { left: mm(17), right: mm(17), top: mm(18), bottom: mm(20) },
        footer = null
    } = {}) {

        this.doc = doc;
        this.margin = margin;
        this.footer = footer;
        this.indent = 0;
        this.box = null;
        this.page = null;
        this.y = 0;

        this.newPage();
    }

    get left() { return this.margin.left + this.indent; }

    get right() { return A4.width - this.margin.right; }

    get width() { return this.right - this.left; }

    get bottom() { return A4.height - this.margin.bottom; }

    get remaining() { return this.bottom - this.y; }

    newPage() {

        if (this.box && this.page) this.closeBoxSegment();

        this.page = this.doc.addPage();
        this.y = this.margin.top;

        if (this.box) this.box.startY = this.y;
    }

    // Wenn weniger als height übrig ist: neue Seite.

    ensure(height) {

        if (this.y + height > this.bottom + 0.01 && this.y > this.margin.top + 0.5) {
            this.newPage();
            return true;
        }

        return false;
    }

    spacer(height) {

        this.y += height;

        if (this.y > this.bottom) this.newPage();
    }

    // Zeilenumbruch eines Textes. Lange Wörter (Adressen) werden zeichenweise getrennt.

    wrap(text, { size, font = "R", width = this.width, charSpace = 0 }) {
        const bold = font === "B";
        const lines = [];

        String(text).split(/\r?\n/).forEach(paragraph => {

            const words = paragraph.split(/ +/).filter(word => word.length);

            if (!words.length) {
                lines.push("");
                return;
            }

            let current = "";

            const fits = value => textWidth(value, size, bold, charSpace) <= width * 0.995;

            words.forEach(word => {

                const candidate = current ? current + " " + word : word;

                if (fits(candidate)) {
                    current = candidate;
                    return;
                }

                if (current) lines.push(current);

                current = word;

                // Wort länger als eine Zeile: zeichenweise teilen

                while (!fits(current)) {

                    let cut = current.length - 1;

                    while (cut > 1 && !fits(current.slice(0, cut))) cut--;

                    lines.push(current.slice(0, cut));
                    current = current.slice(cut);
                }
            });

            lines.push(current);
        });

        return lines;
    }

    // Absatz. keepTogether: ganz auf einer Seite halten, falls er hineinpasst.

    paragraph(text, {
        size = 10.5, font = "R", color = "#243247", align = "left",
        lineHeight = 1.45, before = 0, after = 5, charSpace = 0, keepNext = 0, keepTogether = false
    } = {}) {

        const lines = this.wrap(text, { size, font, charSpace });
        const step = size * lineHeight;

        this.spacer(this.y > this.margin.top ? before : 0);

        const total = lines.length * step;

        if (keepTogether && total <= this.bottom - this.margin.top) {
            this.ensure(total + keepNext);
        } else {
            this.ensure(Math.min(step * Math.min(lines.length, 2), total) + keepNext);
        }

        lines.forEach(line => {

            if (this.y + step > this.bottom + 0.01) this.newPage();

            const x = align === "center"
                ? this.left + this.width / 2
                : align === "right" ? this.right : this.left;

            this.page.text(line, x, this.y, { size, font, color, align, charSpace, lineHeight: step });

            this.y += step;
        });

        this.y += after;
    }

    heading(level, text, { color } = {}) {

        const spec = {
            1: { size: 26, before: 0, after: 8, keep: 120 },
            2: { size: 18, before: 10, after: 6, keep: 110 },
            3: { size: 13, before: 10, after: 4, keep: 90 },
            4: { size: 11, before: 4, after: 3, keep: 60 }
        }[level];

        this.paragraph(text, {
            size: spec.size, font: "B", color: color || "#243247",
            lineHeight: 1.25, before: spec.before, after: spec.after, keepNext: spec.keep - spec.size * 1.25
        });
    }

    rule(color = "#DCE1E7", width = 0.75) {

        this.ensure(6);
        this.page.line(this.left, this.y, this.right, this.y, { color, width });
        this.y += 6;
    }

    // Kasten mit farbigem Streifen links (z. B. ein Bewertungskriterium).

    beginBox(color = "#DCE1E7", padding = 9) {

        this.ensure(60);

        this.box = { color, startY: this.y, x: this.left };

        this.indent += padding;
        this.boxPadding = padding;
    }

    closeBoxSegment() {

        const { color, startY, x } = this.box;

        if (this.y > startY + 1) {
            this.page.rect(x, startY, 2, this.y - startY, { fill: color });
        }
    }

    endBox() {

        if (!this.box) return;

        this.closeBoxSegment();

        this.indent -= this.boxPadding;
        this.box = null;
    }

    // Bild in Seitenbreite (max. maxWidth × maxHeight), zentriert; hält es zusammen mit extraAfter.

    image(imageId, pixelWidth, pixelHeight, { maxWidth = this.width, maxHeight = mm(200), extraAfter = 0, align = "center" } = {}) {

        const ratio = Math.min(maxWidth / pixelWidth, maxHeight / pixelHeight);
        const width = pixelWidth * ratio;
        const height = pixelHeight * ratio;

        this.ensure(height + extraAfter);

        const x = align === "center" ? this.left + (this.width - width) / 2 : this.left;

        this.page.image(imageId, x, this.y, width, height);

        this.y += height + 6;

        return { width, height };
    }

    // Höhe, die ein Bild bei gegebener Maximalgröße einnimmt (zum Vorab-Prüfen).

    imageHeight(pixelWidth, pixelHeight, { maxWidth = this.width, maxHeight = mm(200) } = {}) {
        return pixelHeight * Math.min(maxWidth / pixelWidth, maxHeight / pixelHeight) + 6;
    }

    // Gesamthöhe einer Tabelle (zum Vorab-Prüfen, ob sie auf die Seite passt).

    tableHeight(headers, rows, { widths, size = 9, pad = 5 } = {}) {

        const count = headers.length;
        const ratios = widths || Array(count).fill(1 / count);
        const sum = ratios.reduce((a, b) => a + b, 0);
        const columns = ratios.map(value => this.width * value / sum);
        const step = size * 1.35;

        const rowHeight = (cells, font) => Math.max(1, ...cells.map((cell, index) =>
            this.wrap(String(cell ?? "–"), { size, font, width: columns[index] - pad * 2 }).length
        )) * step + pad * 2;

        return 4 + rowHeight(headers, "B") + rows.reduce((total, row) => total + rowHeight(row, "R"), 0) + 10;
    }

    // Tabelle: Kopfzeile wird auf jeder Seite wiederholt, Zeilen werden nicht zerschnitten.

    table(headers, rows, { widths, size = 9, headerFill = "#F1F3F6", pad = 5 } = {}) {

        const count = headers.length;
        const ratios = widths || Array(count).fill(1 / count);
        const sum = ratios.reduce((a, b) => a + b, 0);
        const columns = ratios.map(value => this.width * value / sum);
        const step = size * 1.35;

        const measure = (cells, font) => cells.map((cell, index) =>
            this.wrap(String(cell ?? "–"), { size, font, width: columns[index] - pad * 2 })
        );

        const drawRow = (lines, font, fill) => {

            const height = Math.max(...lines.map(item => item.length), 1) * step + pad * 2;

            if (fill) this.page.rect(this.left, this.y, this.width, height, { fill });

            let x = this.left;

            lines.forEach((cellLines, index) => {

                cellLines.forEach((line, lineIndex) => {
                    this.page.text(line, x + pad, this.y + pad + lineIndex * step, { size, font, lineHeight: step });
                });

                x += columns[index];
            });

            this.page.line(this.left, this.y + height, this.right, this.y + height, { color: "#DCE1E7", width: 0.6 });

            this.y += height;
        };

        const head = measure(headers, "B");
        const headHeight = Math.max(...head.map(item => item.length), 1) * step + pad * 2;

        this.spacer(this.y > this.margin.top ? 4 : 0);

        // Kopf und erste Zeile gehören zusammen.

        const firstRow = rows.length ? measure(rows[0], "R") : [];
        const firstHeight = firstRow.length ? Math.max(...firstRow.map(item => item.length), 1) * step + pad * 2 : 0;

        this.ensure(headHeight + firstHeight);

        drawRow(head, "B", headerFill);

        rows.forEach(row => {

            const lines = measure(row, "R");
            const height = Math.max(...lines.map(item => item.length), 1) * step + pad * 2;

            if (this.y + height > this.bottom + 0.01) {

                this.newPage();
                drawRow(head, "B", headerFill);
            }

            // Sehr hohe Zeile (länger als eine Seite): Zeilen beschneiden

            if (this.y + height > this.bottom + 0.01) {

                const room = Math.max(1, Math.floor((this.bottom - this.y - pad * 2) / step));

                drawRow(lines.map(cell => cell.slice(0, room)), "R");

                return;
            }

            drawRow(lines, "R");
        });

        this.y += 10;
    }

    // Fußzeile auf allen Seiten ergänzen (Seite x von y).

    finish() {

        if (this.box) this.endBox();

        const total = this.doc.pages.length;

        this.doc.pages.forEach((page, index) => this.footer?.(page, index + 1, total));
    }
}
