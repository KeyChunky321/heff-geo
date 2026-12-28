import { SET_STANDARD, SET_SYMPTOMS, normalizeSet, normalizeSelection, symptomCriteria, SYMPTOM_IDS } from "./symptoms.js";

export const SCALE = {
    min: -5,
    max: 5,
    step: 1,
    neutral: 0
};

export const DIMENSIONS = [
    {
        id: "economy",
        name: "Ökonomie",
        color: "#5383bb"
    },
    {
        id: "ecology",
        name: "Ökologie",
        color: "#41936b"
    },
    {
        id: "society",
        name: "Soziales",
        color: "#c18b32"
    }
];

export const CRITERIA = [
    {
        id: "E1",
        dimension: "economy",
        name: "Beschäftigung",
        description: "Entwicklung der Beschäftigungsmöglichkeiten.",
        aspects: [
            "Anzahl der Arbeitsplätze",
            "Arbeitslosigkeit",
            "Saisonale Beschäftigung",
            "Beschäftigung der lokalen Bevölkerung"
        ]
    },
    {
        id: "E2",
        dimension: "economy",
        name: "Regionale Wertschöpfung und Kapitalabfluss",
        description: "Verbleib wirtschaftlicher Erträge in der Region.",
        aspects: [
            "Lokale Unternehmen",
            "Regionale Wirtschaftskreisläufe",
            "Kapitalabfluss",
            "Verteilung wirtschaftlicher Erträge"
        ]
    },
    {
        id: "E3",
        dimension: "economy",
        name: "Wirtschaftsstruktur und Diversifizierung",
        description: "Vielfalt und Stabilität der regionalen Wirtschaft.",
        aspects: [
            "Vielfalt der Wirtschaftszweige",
            "Wirtschaftliche Abhängigkeit",
            "Strukturwandel",
            "Krisenanfälligkeit"
        ]
    },
    {
        id: "E4",
        dimension: "economy",
        name: "Infrastruktur und Investitionen",
        description: "Entwicklung der Infrastruktur und wirtschaftlicher Investitionen.",
        aspects: [
            "Verkehrsinfrastruktur",
            "Versorgungsinfrastruktur",
            "Öffentliche Investitionen",
            "Private Investitionen"
        ]
    },
    {
        id: "E5",
        dimension: "economy",
        name: "Preis- und Einkommensentwicklung",
        description: "Entwicklung der Einkommen und der Lebenshaltungskosten.",
        aspects: [
            "Einkommensentwicklung",
            "Lebenshaltungskosten",
            "Immobilienpreise",
            "Kaufkraft"
        ]
    },
    {
        id: "O1",
        dimension: "ecology",
        name: "Ökosysteme und Biodiversität",
        description: "Entwicklung natürlicher Lebensräume und der Artenvielfalt.",
        aspects: [
            "Artenvielfalt",
            "Lebensräume",
            "Ökosystemstabilität",
            "Naturschutz"
        ]
    },
    {
        id: "O2",
        dimension: "ecology",
        name: "Flächennutzung und Landschaft",
        description: "Veränderung der natürlichen und anthropogenen Landschaft.",
        aspects: [
            "Flächenversiegelung",
            "Bebauung",
            "Landschaftsbild",
            "Flächennutzungskonflikte"
        ]
    },
    {
        id: "O3",
        dimension: "ecology",
        name: "Ressourcenverbrauch",
        description: "Entwicklung der Nutzung natürlicher Ressourcen.",
        aspects: [
            "Wasserverbrauch",
            "Energieverbrauch",
            "Rohstoffverbrauch",
            "Ressourcenverfügbarkeit"
        ]
    },
    {
        id: "O4",
        dimension: "ecology",
        name: "Umweltverschmutzung",
        description: "Entwicklung der Belastung von Luft, Wasser und Boden.",
        aspects: [
            "Abfallaufkommen",
            "Wasserverschmutzung",
            "Luftverschmutzung",
            "Bodenverschmutzung",
            "Lärmbelastung"
        ]
    },
    {
        id: "O5",
        dimension: "ecology",
        name: "Klima und Treibhausgasemissionen",
        description: "Entwicklung der klimarelevanten Umweltbelastungen.",
        aspects: [
            "Treibhausgasemissionen",
            "Verkehrsbedingte Emissionen",
            "Energiebedingte Emissionen",
            "Klimaschutzmaßnahmen"
        ]
    },
    {
        id: "S1",
        dimension: "society",
        name: "Lebensqualität und Sicherheit",
        description: "Entwicklung der Lebensbedingungen der lokalen Bevölkerung.",
        aspects: [
            "Wohnsituation",
            "Gesundheitsversorgung",
            "Sicherheit",
            "Zugang zu öffentlichen Einrichtungen"
        ]
    },
    {
        id: "S2",
        dimension: "society",
        name: "Kulturelle Identität und Kulturerbe",
        description: "Entwicklung kultureller Traditionen und des Kulturerbes.",
        aspects: [
            "Traditionen",
            "Kulturelle Identität",
            "Historische Bauwerke",
            "Kommerzialisierung von Kultur"
        ]
    },
    {
        id: "S3",
        dimension: "society",
        name: "Interkultureller Austausch",
        description: "Entwicklung des Austauschs zwischen unterschiedlichen Kulturen.",
        aspects: [
            "Kulturelle Begegnungen",
            "Sprachlicher Austausch",
            "Gegenseitiges Verständnis",
            "Interkulturelle Konflikte"
        ]
    },
    {
        id: "S4",
        dimension: "society",
        name: "Soziale Gerechtigkeit und Arbeitsbedingungen",
        description: "Entwicklung gesellschaftlicher Teilhabe und fairer Arbeitsbedingungen.",
        aspects: [
            "Soziale Ungleichheit",
            "Chancengerechtigkeit",
            "Arbeitsbedingungen",
            "Arbeitnehmerrechte"
        ]
    },
    {
        id: "S5",
        dimension: "society",
        name: "Sozialer Zusammenhalt",
        description: "Entwicklung gesellschaftlicher Beziehungen und Gemeinschaftsstrukturen.",
        aspects: [
            "Gemeinschaftsgefühl",
            "Gesellschaftliche Konflikte",
            "Soziale Integration",
            "Verdrängung der lokalen Bevölkerung"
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
                    name: item.name.trim().slice(0, 40),
                    color: item.color
                })));
            }

            CRITERIA.splice(0, CRITERIA.length, ...list.map(item => ({
                id: item.id,
                dimension: item.dimension,
                name: item.name.trim().slice(0, 80),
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
