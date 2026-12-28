// Funktionen und Bereiche, die eine Lehrkraft pro Klasse ein- oder ausblenden kann.
// Wird von der Seite (js/class-config.js), der Admin-Oberfläche (js/admin.js) und dem Server benutzt.
//
// Ausgeblendet wird über CSS (siehe style.css, html[data-hide~="…"]). Das soll Schüler nicht überfordern;
// es ist kein Zugriffsschutz: Wer die Entwicklerwerkzeuge öffnet, kann alles wieder einblenden.

import { normalizeSelection } from "./symptoms.js";
import { t } from "./t.js";

export const FEATURE_GROUPS = [
    {
        title: t("classes.standardTabs"),
        items: [
            { key: "tab-animation", label: t("home.animationMode") },
            { key: "tab-chart", label: t("classes.trendAnalysis") },
            { key: "tab-presentation", label: t("classes.presentation") }
        ]
    },
    {
        title: t("classes.startPageSections"),
        items: [
            { key: "triangle", label: t("rating.triangle") },
            { key: "timeline", label: t("classes.featureTimeline") },
            { key: "progress", label: t("classes.featureProgress") },
            { key: "guide", label: t("classes.ratingHelp") }
        ]
    },
    {
        title: t("classes.pagesAndMenus"),
        items: [
            { key: "generator", label: t("classes.featureNetCharts") },
            { key: "background", label: t("classes.featureBackgroundMenu") },
            { key: "page-about", label: t("classes.featureAboutPage") },
            { key: "page-method", label: t("classes.pageMethodology") },
            { key: "page-criteria", label: t("classes.pageAssessmentCriteria") },
            { key: "page-limits", label: t("classes.featureLimitsPage") },
            { key: "page-guide", label: t("classes.pageGuide") }
        ]
    },
    {
        title: t("nav.tools"),
        items: [
            { key: "categories", label: t("classes.customCategories") },
            { key: "style", label: t("classes.adjustAppearance") },
            { key: "export-graphics", label: t("classes.featureGraphicExport") },
            { key: "export-pdf", label: t("classes.featurePdfExport") },
            { key: "project-files", label: t("classes.featureProjectFiles") },
            { key: "library", label: t("classes.myDestinations") },
            { key: "collab", label: t("classes.featureCollaboration") }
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
    { name: t("classes.showEverything"), hide: [] },
    {
        name: t("classes.beginners"),
        hide: ["tab-animation", "tab-chart", "tab-presentation", "generator", "background", "categories", "style", "export-graphics", "library", "collab"]
    },
    { name: t("classes.ratingAndChartOnly"), hide: ["tab-animation", "tab-chart", "tab-presentation", "triangle", "timeline", "progress", "generator", "background", "categories", "style", "export-graphics", "export-pdf", "library", "collab"] },
    { name: t("classes.withoutExpertTools"), hide: ["categories", "style", "library"] }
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
