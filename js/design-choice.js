// Designwahl: fünf Designs für die ganze Website, umschaltbar in der Kopfzeile neben der Sprache.
//
//   atlas       Startdesign: aufgebaut wie Klassisch, gestaltet wie ein Schulatlas
//   wegweiser   Wanderkarte und gelbe Wegweiser
//   klassisch   das frühere Design; seine Werte stehen in style.css
//   tafel       dunkel, wie eine Schultafel
//   minimal     nur Schrift und Weißraum, Farbe allein in der Auswertung
//
// Das Design steht als data-design am <html>-Element (gesetzt von js/design-boot.js), die Gestaltung in designs.css.
// Es betrifft nur den Bildschirm: Druck, PDF und exportierte Grafiken sehen in allen Designs gleich aus.
// Gespeichert wird die Wahl nur in diesem Browser.

import { t } from "./t.js";
import { createDropdown } from "./dropdown-menu.js";

const KEY = "heff-design";

const DESIGNS = [
    { id: "atlas", name: t("designChoice.atlas"), note: t("designChoice.atlasNote") },
    { id: "wegweiser", name: t("designChoice.signpost"), note: t("designChoice.signpostNote") },
    { id: "klassisch", name: t("designChoice.classic"), note: t("designChoice.classicNote") },
    { id: "tafel", name: t("designChoice.board"), note: t("designChoice.boardNote") },
    { id: "minimal", name: t("designChoice.minimal"), note: t("designChoice.minimalNote") }
];

export const currentDesign = () => document.documentElement.dataset.design;

const current = () => DESIGNS.find(item => item.id === currentDesign()) ?? DESIGNS[0];

function show(id) {

    if (id === currentDesign() || !DESIGNS.some(item => item.id === id)) return;

    document.documentElement.dataset.design = id;
    window.dispatchEvent(new CustomEvent("heff:design"));
}

export function onDesignChange(listener) {
    window.addEventListener("heff:design", listener);
}

function choose(id) {

    // Ist der Speicher gesperrt, gilt die Wahl nur bis zum nächsten Seitenaufruf.
    try { localStorage.setItem(KEY, id); } catch { /* siehe oben */ }

    show(id);

    return true;
}

// Andere offene Tabs übernehmen die Wahl sofort.
window.addEventListener("storage", event => {
    if (event.key === KEY) show(event.newValue ?? DESIGNS[0].id);
});

function create(tag, className, text = "") {

    const node = document.createElement(tag);

    node.className = className;
    node.textContent = text;

    return node;
}

function swatch(id) {

    const node = create("span", "design-swatch");

    node.dataset.swatch = id;
    node.setAttribute("aria-hidden", "true");

    return node;
}

export function createDesignMenu() {

    const { menu, refresh } = createDropdown({
        className: "design-menu",
        toggleClass: "design-toggle",
        id: "design-list",
        name: () => `${t("designChoice.label")}: ${current().name}`,
        fill: node => node.append(
            create("span", "design-icon"),
            create("span", "design-label", t("designChoice.label")),
            create("span", "design-name", current().name)
        ),
        entries: DESIGNS.map(item => ({
            data: { design: item.id },
            current: () => item.id === currentDesign(),
            choose: () => choose(item.id),
            fill: node => {
                const text = create("span", "design-text");
                text.append(create("strong", "", item.name), create("span", "design-note", item.note));
                node.append(swatch(item.id), text);
            }
        }))
    });

    onDesignChange(refresh);

    return menu;
}
