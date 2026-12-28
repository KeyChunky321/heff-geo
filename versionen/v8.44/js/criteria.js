import { localName } from "./default-names.js";
import { SET_STANDARD, SET_SYMPTOMS, normalizeSet, normalizeSelection, symptomCriteria, SYMPTOM_IDS } from "./symptoms.js";
import { t } from "./t.js";

export const SCALE = {
    min: -5,
    max: 5,
    step: 1,
    neutral: 0
};

export const DIMENSIONS = [
    {
        id: "economy",
        name: t("criteria.dimensions.economy.name"),
        color: "#5383bb"
    },
    {
        id: "ecology",
        name: t("criteria.dimensions.ecology.name"),
        color: "#41936b"
    },
    {
        id: "society",
        name: t("criteria.dimensions.society.name"),
        color: "#c18b32"
    }
];

export const CRITERIA = [
    {
        id: "E1",
        dimension: "economy",
        name: t("criteria.E1.name"),
        description: t("criteria.E1.description"),
        aspects: [
            t("criteria.E1.aspects.1"),
            t("criteria.E1.aspects.2"),
            t("criteria.E1.aspects.3"),
            t("criteria.E1.aspects.4")
        ]
    },
    {
        id: "E2",
        dimension: "economy",
        name: t("criteria.E2.name"),
        description: t("criteria.E2.description"),
        aspects: [
            t("criteria.E2.aspects.1"),
            t("criteria.E2.aspects.2"),
            t("criteria.E2.aspects.3"),
            t("criteria.E2.aspects.4")
        ]
    },
    {
        id: "E3",
        dimension: "economy",
        name: t("criteria.E3.name"),
        description: t("criteria.E3.description"),
        aspects: [
            t("criteria.E3.aspects.1"),
            t("criteria.E3.aspects.2"),
            t("criteria.E3.aspects.3"),
            t("criteria.E3.aspects.4")
        ]
    },
    {
        id: "E4",
        dimension: "economy",
        name: t("criteria.E4.name"),
        description: t("criteria.E4.description"),
        aspects: [
            t("criteria.E4.aspects.1"),
            t("criteria.E4.aspects.2"),
            t("criteria.E4.aspects.3"),
            t("criteria.E4.aspects.4")
        ]
    },
    {
        id: "E5",
        dimension: "economy",
        name: t("criteria.E5.name"),
        description: t("criteria.E5.description"),
        aspects: [
            t("criteria.E5.aspects.1"),
            t("criteria.E5.aspects.2"),
            t("criteria.E5.aspects.3"),
            t("criteria.E5.aspects.4")
        ]
    },
    {
        id: "O1",
        dimension: "ecology",
        name: t("criteria.O1.name"),
        description: t("criteria.O1.description"),
        aspects: [
            t("criteria.O1.aspects.1"),
            t("criteria.O1.aspects.2"),
            t("criteria.O1.aspects.3"),
            t("criteria.O1.aspects.4")
        ]
    },
    {
        id: "O2",
        dimension: "ecology",
        name: t("criteria.O2.name"),
        description: t("criteria.O2.description"),
        aspects: [
            t("criteria.O2.aspects.1"),
            t("criteria.O2.aspects.2"),
            t("criteria.O2.aspects.3"),
            t("criteria.O2.aspects.4")
        ]
    },
    {
        id: "O3",
        dimension: "ecology",
        name: t("criteria.O3.name"),
        description: t("criteria.O3.description"),
        aspects: [
            t("criteria.O3.aspects.1"),
            t("criteria.O3.aspects.2"),
            t("criteria.O3.aspects.3"),
            t("criteria.O3.aspects.4")
        ]
    },
    {
        id: "O4",
        dimension: "ecology",
        name: t("criteria.O4.name"),
        description: t("criteria.O4.description"),
        aspects: [
            t("criteria.O4.aspects.1"),
            t("criteria.O4.aspects.2"),
            t("criteria.O4.aspects.3"),
            t("criteria.O4.aspects.4"),
            t("criteria.O4.aspects.5")
        ]
    },
    {
        id: "O5",
        dimension: "ecology",
        name: t("criteria.O5.name"),
        description: t("criteria.O5.description"),
        aspects: [
            t("criteria.O5.aspects.1"),
            t("criteria.O5.aspects.2"),
            t("criteria.O5.aspects.3"),
            t("criteria.O5.aspects.4")
        ]
    },
    {
        id: "S1",
        dimension: "society",
        name: t("criteria.S1.name"),
        description: t("criteria.S1.description"),
        aspects: [
            t("criteria.S1.aspects.1"),
            t("criteria.S1.aspects.2"),
            t("criteria.S1.aspects.3"),
            t("criteria.S1.aspects.4")
        ]
    },
    {
        id: "S2",
        dimension: "society",
        name: t("criteria.S2.name"),
        description: t("criteria.S2.description"),
        aspects: [
            t("criteria.S2.aspects.1"),
            t("criteria.S2.aspects.2"),
            t("criteria.S2.aspects.3"),
            t("criteria.S2.aspects.4")
        ]
    },
    {
        id: "S3",
        dimension: "society",
        name: t("criteria.S3.name"),
        description: t("criteria.S3.description"),
        aspects: [
            t("criteria.S3.aspects.1"),
            t("criteria.S3.aspects.2"),
            t("criteria.S3.aspects.3"),
            t("criteria.S3.aspects.4")
        ]
    },
    {
        id: "S4",
        dimension: "society",
        name: t("criteria.S4.name"),
        description: t("criteria.S4.description"),
        aspects: [
            t("criteria.S4.aspects.1"),
            t("criteria.S4.aspects.2"),
            t("criteria.S4.aspects.3"),
            t("criteria.S4.aspects.4")
        ]
    },
    {
        id: "S5",
        dimension: "society",
        name: t("criteria.S5.name"),
        description: t("criteria.S5.description"),
        aspects: [
            t("criteria.S5.aspects.1"),
            t("criteria.S5.aspects.2"),
            t("criteria.S5.aspects.3"),
            t("criteria.S5.aspects.4")
        ]
    }
];

// Die 15 Kriterien des Standard-Sets (unverändert). CRITERIA selbst ist das jeweils aktive Set und wird
// an Ort und Stelle ausgetauscht (siehe syncCriteria), damit alle Module weiter dasselbe Array benutzen.
export const STANDARD_CRITERIA = CRITERIA.slice();

// Eigene Kategorien (nur Standardmodell): ersetzt die Einträge der Arrays,
// bevor andere Module sie verwenden. Gruppen: 3 bis 6, Kategorien: 3 bis 24.

export let CATEGORY_MODE = "tourism";

try {

    const saved = JSON.parse(localStorage.getItem("heff-categories-v1"));

    if (
        saved?.mode === "custom" &&
        Array.isArray(saved.criteria)
    ) {

        const groups = Array.isArray(saved.dimensions)
            ? saved.dimensions.filter(item =>
                /^(economy|ecology|society|G[4-6])$/.test(item?.id) &&
                typeof item.name === "string" &&
                item.name.trim() &&
                /^#[0-9a-f]{6}$/i.test(item.color)
            ).slice(0, 6)
            : [];

        const customGroups = groups.length >= 3;

        const ids = (customGroups ? groups : DIMENSIONS).map(item => item.id);
        const used = new Set();

        const list = saved.criteria
            .filter(item =>
                ids.includes(item.dimension) &&
                typeof item.name === "string" &&
                item.name.trim() &&
                /^C\d{1,3}$/.test(item.id) &&
                !used.has(item.id) &&
                used.add(item.id)
            )
            .slice(0, 24)
            .sort((a, b) =>
                ids.indexOf(a.dimension) - ids.indexOf(b.dimension)
            );

        if (list.length >= 3) {

            if (customGroups) {

                DIMENSIONS.splice(0, DIMENSIONS.length, ...groups.map(item => ({
                    id: item.id,
                    name: localName(item.name.trim().slice(0, 40)),
                    color: item.color
                })));
            }

            CRITERIA.splice(0, CRITERIA.length, ...list.map(item => ({
                id: item.id,
                dimension: item.dimension,
                name: localName(item.name.trim().slice(0, 80)),
                short: String(item.short || "").trim().slice(0, 24),
                description: "",
                aspects: []
            })));

            CATEGORY_MODE = "custom";
        }
    }

} catch {
    // Ungültige Einstellungen: Standardkategorien verwenden.
}

// ------------------------------------------------------------------
// Kriterien-Set pro Projekt: „standard“ (15 Kriterien) oder „symptoms“ (Symptome des globalen Wandels, mit Auswahl).
// Das Set und die Auswahl stehen im Projekt (criteriaSet, symptomSelection) und gelten für alle Untersuchungsjahre.
// Alte Projekte ohne diese Felder zählen als Standard-Set. Bewertungen des gerade nicht aktiven Sets bleiben im
// Projekt gespeichert, werden aber nicht angezeigt und nicht berechnet.
// ------------------------------------------------------------------

export const MIN_SYMPTOMS = 3;

export let CRITERIA_SET = SET_STANDARD;
export let SYMPTOM_SELECTION = [];

// Das Set eines Projekts bestimmen (ungültige Angaben werden zum Standard-Set bzw. zur ganzen Liste).
export function criteriaSetOf(project) {

    const set = normalizeSet(project?.criteriaSet);
    const selection = normalizeSelection(project?.symptomSelection);

    return { set, selection: set === SET_SYMPTOMS && selection.length < MIN_SYMPTOMS ? SYMPTOM_IDS.slice() : selection };
}

// CRITERIA an das Set des Projekts anpassen. Gibt true zurück, wenn sich etwas geändert hat.
// Bei „Eigene Kategorien“ (CATEGORY_MODE custom) bleibt alles unverändert.
export function syncCriteria(project) {

    if (CATEGORY_MODE === "custom") return false;

    const { set, selection } = criteriaSetOf(project);

    const next = set === SET_SYMPTOMS
        ? symptomCriteria(selection, DIMENSIONS.map(item => item.id))
        : STANDARD_CRITERIA;

    const unchanged = CRITERIA.length === next.length && next.every((item, index) => item === CRITERIA[index]);

    CRITERIA_SET = set;
    SYMPTOM_SELECTION = selection;

    if (unchanged) return false;

    CRITERIA.splice(0, CRITERIA.length, ...next);

    return true;
}

// Beim Laden der Seite das gespeicherte Projekt lesen, damit alle Module gleich das richtige Set sehen.
try {

    if (CATEGORY_MODE !== "custom") {

        const stored = JSON.parse(localStorage.getItem("heff-project-v1"));

        if (stored && typeof stored === "object") syncCriteria(stored);
    }

} catch {
    // Kein oder ungültiger Speicher: Standard-Set.
}

// Dimensionsfarben sind für Diagramme gewählt. Als Schriftfarbe auf weißem Grund
// sind manche zu hell (Kontrast unter 4,5 : 1). Diese Funktion dunkelt eine Farbe
// gerade so weit ab, dass Text gut lesbar ist; die Diagramme bleiben unverändert.
export function readableColor(hex) {

    const channels = String(hex).replace("#", "").match(/../g)?.map(
        part => parseInt(part, 16)
    );

    if (!channels || channels.length !== 3 || channels.some(Number.isNaN)) {
        return hex;
    }

    const luminance = values => {

        const [r, g, b] = values.map(value => {
            const c = value / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });

        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    // Weiß hat die Leuchtdichte 1: Kontrast = 1,05 / (L + 0,05)
    for (let factor = 1; factor > 0; factor -= 0.01) {

        const dark = channels.map(value => Math.floor(value * factor));

        if (1.05 / (luminance(dark) + 0.05) >= 4.5) {

            return "#" + dark
                .map(value => value.toString(16).padStart(2, "0"))
                .join("");
        }
    }

    return "#000000";
}

// Farbe einer Dimension für Texte und Balken auf dem Bildschirm: designs.css kann sie je Design ersetzen
// (--c-5383bb …; --c-other für selbst gewählte Farben). Im Design „Klassisch“ gilt immer fallback.
// Nicht für SVG-Attribute und nicht für PDF oder Export.
export function screenColor(hex, fallback = readableColor(hex)) {

    return `var(--c-${String(hex).replace("#", "").toLowerCase()}, var(--c-other, ${fallback}))`;
}
