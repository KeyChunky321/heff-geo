// Funktionen und Bereiche, die eine Lehrkraft pro Klasse ein- oder ausblenden kann.
// Wird von der Seite (js/class-config.js), der Admin-Oberfläche (js/admin.js) und dem Server benutzt.
//
// Ausgeblendet wird über CSS (siehe style.css, html[data-hide~="…"]). Das soll Schüler nicht überfordern;
// es ist kein Zugriffsschutz: Wer die Entwicklerwerkzeuge öffnet, kann alles wieder einblenden.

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
        title: "Diagramme und Bereiche",
        items: [
            { key: "triangle", label: "Nachhaltigkeitsdreieck" },
            { key: "timeline", label: "Zeitachse (mehrere Zeitpunkte)" },
            { key: "progress", label: "Analysefortschritt" },
            { key: "guide", label: "Bewertungshilfe" },
            { key: "generator", label: "Eigene Netzdiagramme (Seite)" },
            { key: "background", label: "Hintergrundwissen (Menü)" }
        ]
    },
    {
        title: "Werkzeuge",
        items: [
            { key: "categories", label: "Eigene Kategorien" },
            { key: "style", label: "Darstellung anpassen" },
            { key: "export-graphics", label: "Grafik exportieren" },
            { key: "export-pdf", label: "Analyse als PDF exportieren" },
            { key: "project-files", label: "Projekt öffnen und speichern (Datei)" },
            { key: "library", label: "Meine Destinationen" },
            { key: "collab", label: "Zusammenarbeit (Freigabelink)" }
        ]
    }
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
