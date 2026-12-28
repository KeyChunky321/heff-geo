import { FEATURES } from "./features.js";
import { t } from "./t.js";

// Zentrale Seitenstruktur der Website.
// Einzige Quelle für Hauptnavigation, Fußbereich und „Weiterlesen“-Links.
// Neue Seite? Hier eintragen, dann erscheint sie überall automatisch.

// Werkzeuge: die Arbeitsseiten (Hauptnavigation, immer sichtbar).
// Das Individualmodell erscheint nur, wenn es in js/features.js eingeschaltet ist.
const INDIVIDUAL_TOOL = { file: "individual.html", get name() { return t("pages.individual.name"); }, get description() { return t("pages.individual.description"); } };

export const TOOLS = [
    { file: "index.html", get name() { return t("pages.standard.name"); }, get description() { return t("pages.standard.description"); } },
    ...(FEATURES.individualModel ? [INDIVIDUAL_TOOL] : []),
    { file: "diagramm.html", get name() { return t("pages.netChart.name"); }, get description() { return t("pages.netChart.description"); } }
];

// Anleitung: eigener Hauptmenüpunkt, weil sie am häufigsten gebraucht wird.
export const GUIDE_PAGE = {
    file: "anleitung.html",
    get name() { return t("pages.guide.name"); },
    get title() { return t("pages.guide.title"); },
    get description() { return t("pages.guide.description"); }
};

// Hintergrund: Aufklappmenü mit den inhaltlich zusammengehörenden Erklärseiten.
export const BACKGROUND = [
    { file: "ueber-das-modell.html", get name() { return t("pages.about.name"); }, get description() { return t("pages.about.description"); } },
    { file: "methodik.html", get name() { return t("pages.method.name"); }, get description() { return t("pages.method.description"); } },
    { file: "kriterien.html", get name() { return t("pages.criteria.name"); }, get description() { return t("pages.criteria.description"); } },
    { file: "grenzen.html", get name() { return t("pages.limits.name"); }, get description() { return t("pages.limits.description"); } }
];

// Fußbereich: Angebot für Lehrkräfte, Unterstützung und rechtliche Angaben.
export const FOOTER_LINKS = [
    { file: "lehrkraefte.html", get name() { return t("pages.teachers.name"); } },
    { file: "support.html", get name() { return t("pages.support.name"); } },
    { file: "impressum.html", get name() { return t("pages.imprint.name"); } },
    { file: "datenschutz.html", get name() { return t("pages.privacy.name"); } }
];

// Alle Seiten mit Namen, zum Nachschlagen (z. B. für „Weiterlesen“).
export function pageName(file) {
    const all = [
        ...TOOLS,
        GUIDE_PAGE,
        ...BACKGROUND,
        ...FOOTER_LINKS
    ];

    return all.find(page => page.file === file)?.name ?? file;
}

// Dateiname der aktuell geöffneten Seite.
// Funktioniert auch, wenn der Webserver die Endung weglässt (z. B. Cloudflare Pages:
// „/anleitung“ statt „/anleitung.html“) oder die Seite in einem Unterordner liegt.
export function currentFile() {

    const known = new Set([
        ...TOOLS,
        GUIDE_PAGE,
        ...BACKGROUND,
        ...FOOTER_LINKS
    ].map(page => page.file));

    const last = location.pathname.split("/").filter(Boolean).pop() ?? "";
    const file = last.endsWith(".html") ? last : last + ".html";

    return known.has(file) ? file : "index.html";
}
