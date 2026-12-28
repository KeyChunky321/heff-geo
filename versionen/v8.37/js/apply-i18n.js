// Füllt Elemente mit data-i18n-Attributen. Hat ein Skript den deutschen Ausgangstext schon ersetzt,
// bleibt der neue Inhalt stehen.
import { t } from "./t.js";

const squeeze = value => String(value).replace(/\s+/g, " ").trim();

// Sichtbarer Text eines HTML-Bausteins aus der Sprachdatei
const plain = html => {
    const box = document.createElement("template");
    box.innerHTML = html;
    return squeeze(box.content.textContent);
};

export function applyTranslations(root = document) {
    root.querySelectorAll("[data-i18n]").forEach(node => {
        const key = node.dataset.i18n;
        if (squeeze(node.textContent) === t(key, { lng: "de" })) node.textContent = t(key);
    });
    // Absätze mit Links oder Hervorhebungen: Das Markup stammt ausschließlich aus den eigenen Sprachdateien.
    root.querySelectorAll("[data-i18n-html]").forEach(node => {
        const key = node.dataset.i18nHtml;
        if (squeeze(node.textContent) === plain(t(key, { lng: "de" }))) node.innerHTML = t(key);
    });
    for (const name of ["title", "aria-label", "placeholder", "content"]) {
        root.querySelectorAll(`[data-i18n-${name}]`).forEach(node => {
            const key = node.getAttribute(`data-i18n-${name}`);
            if (squeeze(node.getAttribute(name)) === t(key, { lng: "de" })) node.setAttribute(name, t(key));
        });
    }
}
