// Funktionen und Bereiche, die eine Lehrkraft pro Klasse ein- oder ausblenden kann.
// Wird von der Seite (js/class-config.js), der Admin-Oberfläche (js/admin.js) und dem Server benutzt.
//
// Ausgeblendet wird über CSS (siehe style.css, html[data-hide~="…"]). Das soll Schüler nicht überfordern;
// es ist kein Zugriffsschutz: Wer die Entwicklerwerkzeuge öffnet, kann alles wieder einblenden.

import { normalizeSelection } from "./symptoms.js";

export const FEATURE_GROUPS = [
    {
        title: "Reiter des Standardmodells",
        items: [
            { key: "tab-animation", label: "Animationsmodus" },
            { key: "tab-chart", label: "Verlaufsanalyse" },
            { key: "tab-evaluation", label: "Auswertung" },
            { key: "tab-presentation", label: "Präsentation" }
        ]
    },
    {
        title: "Diagramme und Bereiche auf der Startseite",
        items: [
            { key: "triangle", label: "Nachhaltigkeitsdreieck" },
            { key: "timeline", label: "Zeitachse (mehrere Zeitpunkte)" },
            { key: "progress", label: "Analysefortschritt mit Prüfliste" },
            { key: "guide", label: "Bewertungshilfe" }
        ]
    },
    {
        title: "Seiten und Menüs",
        items: [
            { key: "generator", label: "Eigene Netzdiagramme (Seite)" },
            { key: "background", label: "Menü „Hintergrund“ (alle vier Seiten darin)" },
            { key: "page-about", label: "Seite „Über das HEFF-Modell“" },
            { key: "page-method", label: "Seite „Methodik“" },
            { key: "page-criteria", label: "Seite „Bewertungskriterien“" },
            { key: "page-limits", label: "Seite „Grenzen des Modells“" },
            { key: "page-guide", label: "Seite „Anleitung“" }
        ]
    },
    {
        title: "Werkzeuge",
        items: [
            { key: "categories", label: "Eigene Kategorien" },
            { key: "style", label: "Darstellung anpassen" },
            { key: "export-graphics", label: "Grafik und Animation exportieren" },
            { key: "export-pdf", label: "Analyse als PDF exportieren" },
            { key: "project-files", label: "Projekt öffnen und speichern (Datei)" },
            { key: "library", label: "Meine Destinationen" },
            { key: "collab", label: "Zusammenarbeit (Freigabelink)" }
        ]
    }
];

// Welche Seite gehört zu welchem Schalter? Wird von der Navigation, von js/class-config.js und vom Test benutzt.
// Impressum, Datenschutz und Feedback & Support fehlen hier absichtlich: Sie müssen immer erreichbar bleiben.
export const PAGE_FEATURES = {
    "diagramm.html": "generator",
    "ueber-das-modell.html": "page-about",
    "methodik.html": "page-method",
    "kriterien.html": "page-criteria",
    "grenzen.html": "page-limits",
    "anleitung.html": "page-guide"
};

// Voreinstellungen für typische Situationen: Liste dessen, was ausgeblendet wird.
export const PRESETS = [
    { name: "Alles anzeigen", hide: [] },
    {
        name: "Einsteiger",
        hide: ["tab-animation", "tab-chart", "tab-evaluation", "tab-presentation", "generator", "background", "categories", "style", "export-graphics", "library", "collab"]
    },
    { name: "Nur Bewertung und Netzdiagramm", hide: ["tab-animation", "tab-chart", "tab-evaluation", "tab-presentation", "triangle", "timeline", "progress", "generator", "background", "categories", "style", "export-graphics", "export-pdf", "library", "collab"] },
    { name: "Ohne Experten-Werkzeuge", hide: ["categories", "style", "library"] }
];

export const FEATURE_KEYS = FEATURE_GROUPS.flatMap(group => group.items.map(item => item.key));

// Standard: alles sichtbar.
export const defaultFeatures = () => Object.fromEntries(FEATURE_KEYS.map(key => [key, true]));

// Nur bekannte Schlüssel mit Wahrheitswerten übernehmen.
export function cleanFeatures(input) {

    const result = defaultFeatures();

    if (input && typeof input === "object") {
        for (const key of FEATURE_KEYS) if (typeof input[key] === "boolean") result[key] = input[key];
    }

    return result;
}

// Kriterien-Set pro Klasse: „choice“ (Schüler wählen beim Anlegen einer Analyse, auch ohne Einstellung),
// „standard“ (Standard-Set) oder „symptoms“ (Symptome des globalen Wandels). Dazu eine Vorauswahl der Symptome.
export const CLASS_SETS = ["choice", "standard", "symptoms"];

export function cleanCriteriaSetting(input) {

    const set = CLASS_SETS.includes(input?.criteriaSet) ? input.criteriaSet : "choice";

    return { criteriaSet: set, symptomPreselection: normalizeSelection(input?.symptomPreselection) };
}

// Aus Umlauten und Leerzeichen eine kurze Adresse machen: „Klasse 8b (2027)“ → „klasse-8b-2027“

export function slugify(text) {

    return String(text ?? "")
        .toLowerCase()
        .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
        .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
}

export const validSlug = slug => /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(slug) && slug.length >= 2;


// Alle ausgeblendeten Schlüssel einer Klasse. Sind alle vier Seiten im Menü „Hintergrund“ ausgeblendet,
// verschwindet auch das Menü selbst (sonst bliebe ein leeres Aufklappmenü).
export function hiddenKeys(features) {

    const hidden = new Set(FEATURE_KEYS.filter(key => features?.[key] === false));

    if (["page-about", "page-method", "page-criteria", "page-limits"].every(key => hidden.has(key))) hidden.add("background");

    return [...hidden];
}
