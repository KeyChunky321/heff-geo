import { lavender } from "./palette.js";
// Gemeinsame Hilfen: SVG-Text in Bilddateien umwandeln (PNG) und Dateien herunterladen.
// Wird vom Standardmodell (Sammel-Export, PDF) und von den eigenen Netzdiagrammen benutzt.

const NS = "http://www.w3.org/2000/svg";

// Größe eines SVG aus viewBox oder width/height.

export function svgDimensions(svg) {

    const box = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);

    if (box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0) {
        return { x: box[0], y: box[1], width: box[2], height: box[3] };
    }

    const width = parseFloat(svg.getAttribute("width")) || 800;
    const height = parseFloat(svg.getAttribute("height")) || 800;

    return { x: 0, y: 0, width, height };
}

// SVG-Element in einen eigenständigen Text mit fester Größe verwandeln.
// Die Größe ist wichtig: Ohne width/height rastert der Browser SVG-Bilder in Standardgröße.

export function serializeSvg(svg, { width, background = lavender } = {}) {

    const clone = svg.cloneNode(true);
    const size = svgDimensions(svg);
    const scale = width ? width / size.width : 1;

    clone.setAttribute("xmlns", NS);
    clone.setAttribute("viewBox", `${size.x} ${size.y} ${size.width} ${size.height}`);
    clone.setAttribute("width", String(Math.round(size.width * scale)));
    clone.setAttribute("height", String(Math.round(size.height * scale)));
    clone.removeAttribute("style");
    clone.removeAttribute("id");

    if (background) {

        const rect = document.createElementNS(NS, "rect");

        rect.setAttribute("x", size.x);
        rect.setAttribute("y", size.y);
        rect.setAttribute("width", size.width);
        rect.setAttribute("height", size.height);
        rect.setAttribute("fill", background);

        clone.prepend(rect);
    }

    return {
        markup: new XMLSerializer().serializeToString(clone),
        width: Math.round(size.width * scale),
        height: Math.round(size.height * scale)
    };
}

// SVG-Text → Canvas. maxSide begrenzt die längere Seite (Speicherschutz).

export async function markupToCanvas(markup, width, height, maxSide = 4096) {

    const factor = Math.min(1, maxSide / Math.max(width, height));

    const url = URL.createObjectURL(
        new Blob([markup], { type: "image/svg+xml;charset=utf-8" })
    );

    try {

        const image = await new Promise((resolve, reject) => {

            const img = new Image();

            img.onload = () => resolve(img);

            img.onerror = () => reject(new Error("Eine Grafik konnte nicht in ein Bild umgewandelt werden."));

            img.src = url;
        });

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(width * factor));
        canvas.height = Math.max(1, Math.round(height * factor));

        const context = canvas.getContext("2d");

        context.imageSmoothingQuality = "high";
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        return canvas;

    } finally {

        URL.revokeObjectURL(url);
    }
}

// SVG-Element → PNG (Blob) mit gewünschter Breite in Pixeln.

export async function svgToPngBlob(svg, { width = 2400, background = lavender } = {}) {

    const { markup, width: w, height: h } = serializeSvg(svg, { width, background });

    const canvas = await markupToCanvas(markup, w, h);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

    canvas.width = canvas.height = 0;

    if (!blob) throw new Error("Das PNG konnte nicht erzeugt werden.");

    return blob;
}

// SVG-Text (fertiges Markup mit Größe) → PNG (Blob).

export async function markupToPngBlob(markup, width, height) {

    const canvas = await markupToCanvas(markup, width, height);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

    canvas.width = canvas.height = 0;

    if (!blob) throw new Error("Das PNG konnte nicht erzeugt werden.");

    return blob;
}

export async function blobBytes(blob) {
    return new Uint8Array(await blob.arrayBuffer());
}

// Datei herunterladen.

export function downloadBlob(blob, name) {

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = name;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Sinnvoller Dateiname: ohne Sonderzeichen, mit Bindestrichen.

export function safeName(text, fallback = "Grafik") {

    const cleaned = String(text ?? "")
        .normalize("NFC")
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);

    return cleaned || fallback;
}
