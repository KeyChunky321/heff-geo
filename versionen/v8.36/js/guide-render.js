// Wandelt den Anleitungsinhalt (guide-content.js) in HTML um.
// Wird von der Webseite UND vom PDF-Erzeuger benutzt, damit beide identisch aussehen.
// Reine Funktionen ohne Browser-Zugriff (läuft auch in Node).

import { t } from "./t.js";

function escapeHtml(text) {

    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// Platzhalter ersetzen, Text absichern, **fett** auszeichnen.

function inline(text, vars) {

    const filled = String(text).replace(
        /\{(\w+)\}/g,
        (match, key) => key in vars ? vars[key] : match
    );

    return escapeHtml(filled).replace(
        /\*\*(.+?)\*\*/g,
        "<strong>$1</strong>"
    );
}

function renderBlock(block, vars) {

    switch (block.type) {

        case "p":
            return `<p>${inline(block.text, vars)}</p>`;

        case "h3":
            return `<h3>${inline(block.text, vars)}</h3>`;

        case "ul":
        case "ol": {

            const items = block.items
                .map(item => `<li>${inline(item, vars)}</li>`)
                .join("");

            return `<${block.type}>${items}</${block.type}>`;
        }

        default:
            throw new Error("Unbekannter Blocktyp: " + block.type); // i18n-ok: Programmierfehler, erscheint nicht in der Oberfläche
    }
}

// Alle Abschnitte als HTML-Text. vars: Werte für Platzhalter wie {criteriaCount}.

export function guideSectionsToHtml(guide, vars = {}) {

    return guide.sections.map(section => `
<section class="guide-section" id="${escapeHtml(section.id)}">
<h2>${inline(section.heading, vars)}</h2>
${section.blocks.map(block => renderBlock(block, vars)).join("\n")}
</section>`).join("\n");
}

// Inhaltsverzeichnis (nur für die Webseite).

export function guideTocToHtml(guide, vars = {}) {

    const items = guide.sections.map(section =>
        `<li><a href="#${escapeHtml(section.id)}">${inline(section.heading, vars)}</a></li>`
    ).join("");

    return `<nav class="guide-toc" aria-label="${t("guideRender.pageContents")}"><p class="guide-toc-title">${t("guideRender.onThisPage")}</p><ul>${items}</ul></nav>`;
}

// Kurzer Fingerabdruck des Inhalts. Das PDF merkt sich ihn, damit
// „npm run check:guide“ erkennt, wenn der Text nach dem PDF geändert wurde.

export function guideFingerprint(guide, vars = {}) {

    const text = JSON.stringify([guide, vars]);

    let hash = 5381;

    for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
    }

    return hash.toString(16).padStart(8, "0");
}
