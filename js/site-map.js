import { FEATURES } from "./features.js";

// Zentrale Seitenstruktur der Website.
// Einzige Quelle für Hauptnavigation, Fußbereich und „Weiterlesen“-Links.
// Neue Seite? Hier eintragen, dann erscheint sie überall automatisch.

// Werkzeuge: die Arbeitsseiten (Hauptnavigation, immer sichtbar).
// Das Individualmodell erscheint nur, wenn es in js/features.js eingeschaltet ist.
const INDIVIDUAL_TOOL = { file: "individual.html", name: "Individualmodell", description: "Individuelle Ausgangssituation" };

export const TOOLS = [
    { file: "index.html", name: "Standardmodell", description: "Relative Entwicklungsbewertung" },
    ...(FEATURES.individualModel ? [INDIVIDUAL_TOOL] : []),
    { file: "diagramm.html", name: "Eigene Netzdiagramme", description: "Mehrere frei gestaltbare Netzdiagramme mit eigenen Kategorien" }
];

// Anleitung: eigener Hauptmenüpunkt, weil sie am häufigsten gebraucht wird.
export const GUIDE_PAGE = {
    file: "anleitung.html",
    name: "Anleitung",
    title: "Bedienungsanleitung",
    description: "So arbeitest du mit dem HEFF-Modell"
};

// Hintergrund: Aufklappmenü mit den inhaltlich zusammengehörenden Erklärseiten.
export const BACKGROUND = [
    { file: "ueber-das-modell.html", name: "Über das HEFF-Modell", description: "Ziele und Aufbau des Modells" },
    { file: "methodik.html", name: "Methodik", description: "Bewertungsskala und Berechnung" },
    { file: "kriterien.html", name: "Bewertungskriterien", description: "Definitionen, Indikatoren und Beispiele" },
    { file: "grenzen.html", name: "Grenzen des Modells", description: "Was das Modell nicht leisten kann" }
];

// Fußbereich: Unterstützung und rechtliche Angaben.
export const FOOTER_LINKS = [
    { file: "support.html", name: "Feedback & Support" },
    { file: "impressum.html", name: "Impressum" },
    { file: "datenschutz.html", name: "Datenschutz" }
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
