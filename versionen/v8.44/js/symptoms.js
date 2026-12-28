import { t } from "./t.js";

// Zweites Kriterien-Set „Symptome des globalen Wandels“ (nur die Symptome, keine Syndrome).
//
// Reine Daten ohne Browserbezug: wird von js/criteria.js, vom Server und von den Tests benutzt.
//
// Die Kennungen (E01 … E14, O01 … O23 ohne O06, S01 … S14) sind absichtlich zweistellig und bleiben stabil, auch wenn Symptome wegfallen oder neu hinzukommen (O06 ist entfallen). So kollidieren sie nie mit
// den Kennungen des Standard-Sets (E1 … S5), und beide Sets können im selben Projekt Bewertungen tragen.
//
// Zur Herkunft der Texte: Der Katalog entstand aus der Gruppenliste „Katalog HEFF-Modell“ (Syndrome mit ihren
// Symptomen). Aufgenommen sind alle Symptome, die dort mindestens einmal ohne Klammern stehen; Symptome, die nur
// in Klammern (als Doppelung) vorkommen, stehen nicht gesondert im Katalog. Die Beschreibungen gelten als endgültig. Es sind keine
// Quellen angegeben und keine erfunden (siehe SYMPTOMS_NOTE).
//
// Bewertungslogik (unverändert zum Standard-Set): +5 = starke Verbesserung, −5 = starke Verschlechterung.
// Nimmt ein Problem ab, ist das positiv.
//   direction "ab"    – Abnahme des Symptoms ist eine Verbesserung
//   direction "zu"    – Zunahme ist eine Verbesserung (z. B. technischer Umweltschutz)
//   direction "offen" – zweideutig: Schüler entscheiden selbst und begründen es

export const SET_STANDARD = "standard";
export const SET_SYMPTOMS = "symptoms";

export const SYMPTOMS_NAME = t("symptoms.symptomsName");
export const STANDARD_NAME = t("symptoms.standardName");

export const SYMPTOMS_NOTE = t("symptoms.symptomsNote");

export const OPEN_HINT = t("symptoms.openHint");

// [Kennung, Dimension, Name, Kurzname fürs Diagramm (höchstens 24 Zeichen), Beschreibung, Richtung, Verbesserung]
const ROWS = [
    ["E01", "economy", t("symptoms.E01.name"), t("symptoms.E01.short"),
        t("symptoms.E01.description"), "ab",
        t("symptoms.E01.better")],
    ["E02", "economy", t("symptoms.E02.name"), t("symptoms.E02.short"),
        t("symptoms.E02.description"), "ab",
        t("symptoms.E02.better")],
    ["E03", "economy", t("symptoms.E03.name"), t("symptoms.E03.short"),
        t("symptoms.E03.description"), "ab",
        t("symptoms.E03.better")],
    ["E04", "economy", t("symptoms.E04.name"), t("symptoms.E04.short"),
        t("symptoms.E04.description"), "offen",
        ""],
    ["E05", "economy", t("symptoms.E05.name"), t("symptoms.E05.short"),
        t("symptoms.E05.description"), "offen",
        ""],
    ["E06", "economy", t("symptoms.E06.name"), t("symptoms.E06.short"),
        t("symptoms.E06.description"), "offen",
        ""],
    ["E07", "economy", t("symptoms.E07.name"), t("symptoms.E07.short"),
        t("symptoms.E07.description"), "offen",
        ""],
    ["E08", "economy", t("symptoms.E08.name"), t("symptoms.E08.short"),
        t("symptoms.E08.description"), "ab",
        t("symptoms.E08.better")],
    ["E09", "economy", t("symptoms.E09.name"), t("symptoms.E09.short"),
        t("symptoms.E09.description"), "zu",
        t("symptoms.E09.better")],
    ["E10", "economy", t("symptoms.E10.name"), t("symptoms.E10.short"),
        t("symptoms.E10.description"), "offen",
        ""],
    ["E11", "economy", t("symptoms.E11.name"), t("symptoms.E11.short"),
        t("symptoms.E11.description"), "offen",
        ""],
    ["E12", "economy", t("symptoms.E12.name"), t("symptoms.E12.short"),
        t("symptoms.E12.description"), "offen",
        ""],
    ["E13", "economy", t("symptoms.E13.name"), t("symptoms.E13.short"),
        t("symptoms.E13.description"), "offen",
        ""],
    ["E14", "economy", t("symptoms.E14.name"), t("symptoms.E14.short"),
        t("symptoms.E14.description"), "ab",
        t("symptoms.E14.better")],

    ["O01", "ecology", t("symptoms.O01.name"), t("symptoms.O01.short"),
        t("symptoms.O01.description"), "ab",
        t("symptoms.O01.better")],
    ["O02", "ecology", t("symptoms.O02.name"), t("symptoms.O02.short"),
        t("symptoms.O02.description"), "ab",
        t("symptoms.O02.better")],
    ["O19", "ecology", t("symptoms.O19.name"), t("symptoms.O19.short"),
        t("symptoms.O19.description"), "ab",
        t("symptoms.O19.better")],
    ["O03", "ecology", t("symptoms.O03.name"), t("symptoms.O03.short"),
        t("symptoms.O03.description"), "ab",
        t("symptoms.O03.better")],
    ["O20", "ecology", t("symptoms.O20.name"), t("symptoms.O20.short"),
        t("symptoms.O20.description"), "ab",
        t("symptoms.O20.better")],
    ["O04", "ecology", t("symptoms.O04.name"), t("symptoms.O04.short"),
        t("symptoms.O04.description"), "ab",
        t("symptoms.O04.better")],
    ["O21", "ecology", t("symptoms.O21.name"), t("symptoms.O21.short"),
        t("symptoms.O21.description"), "ab",
        t("symptoms.O21.better")],
    ["O05", "ecology", t("symptoms.O05.name"), t("symptoms.O05.short"),
        t("symptoms.O05.description"), "ab",
        t("symptoms.O05.better")],
    ["O07", "ecology", t("symptoms.O07.name"), t("symptoms.O07.short"),
        t("symptoms.O07.description"), "ab",
        t("symptoms.O07.better")],
    ["O08", "ecology", t("symptoms.O08.name"), t("symptoms.O08.short"),
        t("symptoms.O08.description"), "ab",
        t("symptoms.O08.better")],
    ["O09", "ecology", t("symptoms.O09.name"), t("symptoms.O09.short"),
        t("symptoms.O09.description"), "ab",
        t("symptoms.O09.better")],
    ["O10", "ecology", t("symptoms.O10.name"), t("symptoms.O10.short"),
        t("symptoms.O10.description"), "ab",
        t("symptoms.O10.better")],
    ["O11", "ecology", t("symptoms.O11.name"), t("symptoms.O11.short"),
        t("symptoms.O11.description"), "ab",
        t("symptoms.O11.better")],
    ["O22", "ecology", t("symptoms.O22.name"), t("symptoms.O22.short"),
        t("symptoms.O22.description"), "ab",
        t("symptoms.O22.better")],
    ["O12", "ecology", t("symptoms.O12.name"), t("symptoms.O12.short"),
        t("symptoms.O12.description"), "ab",
        t("symptoms.O12.better")],
    ["O13", "ecology", t("symptoms.O13.name"), t("symptoms.O13.short"),
        t("symptoms.O13.description"), "ab",
        t("symptoms.O13.better")],
    ["O14", "ecology", t("symptoms.O14.name"), t("symptoms.O14.short"),
        t("symptoms.O14.description"), "ab",
        t("symptoms.O14.better")],
    ["O15", "ecology", t("symptoms.O15.name"), t("symptoms.O15.short"),
        t("symptoms.O15.description"), "ab",
        t("symptoms.O15.better")],
    ["O16", "ecology", t("symptoms.O16.name"), t("symptoms.O16.short"),
        t("symptoms.O16.description"), "ab",
        t("symptoms.O16.better")],
    ["O17", "ecology", t("symptoms.O17.name"), t("symptoms.O17.short"),
        t("symptoms.O17.description"), "ab",
        t("symptoms.O17.better")],
    ["O18", "ecology", t("symptoms.O18.name"), t("symptoms.O18.short"),
        t("symptoms.O18.description"), "ab",
        t("symptoms.O18.better")],
    ["O23", "ecology", t("symptoms.O23.name"), t("symptoms.O23.short"),
        t("symptoms.O23.description"), "ab",
        t("symptoms.O23.better")],

    ["S01", "society", t("symptoms.S01.name"), t("symptoms.S01.short"),
        t("symptoms.S01.description"), "ab",
        t("symptoms.S01.better")],
    ["S02", "society", t("symptoms.S02.name"), t("symptoms.S02.short"),
        t("symptoms.S02.description"), "offen",
        ""],
    ["S03", "society", t("symptoms.S03.name"), t("symptoms.S03.short"),
        t("symptoms.S03.description"), "offen",
        ""],
    ["S11", "society", t("symptoms.S11.name"), t("symptoms.S11.short"),
        t("symptoms.S11.description"), "ab",
        t("symptoms.S11.better")],
    ["S04", "society", t("symptoms.S04.name"), t("symptoms.S04.short"),
        t("symptoms.S04.description"), "offen",
        ""],
    ["S05", "society", t("symptoms.S05.name"), t("symptoms.S05.short"),
        t("symptoms.S05.description"), "ab",
        t("symptoms.S05.better")],
    ["S06", "society", t("symptoms.S06.name"), t("symptoms.S06.short"),
        t("symptoms.S06.description"), "ab",
        t("symptoms.S06.better")],
    ["S07", "society", t("symptoms.S07.name"), t("symptoms.S07.short"),
        t("symptoms.S07.description"), "ab",
        t("symptoms.S07.better")],
    ["S08", "society", t("symptoms.S08.name"), t("symptoms.S08.short"),
        t("symptoms.S08.description"), "offen",
        ""],
    ["S09", "society", t("symptoms.S09.name"), t("symptoms.S09.short"),
        t("symptoms.S09.description"), "offen",
        ""],
    ["S10", "society", t("symptoms.S10.name"), t("symptoms.S10.short"),
        t("symptoms.S10.description"), "zu",
        t("symptoms.S10.better")],
    ["S12", "society", t("symptoms.S12.name"), t("symptoms.S12.short"),
        t("symptoms.S12.description"), "offen",
        ""],
    ["S13", "society", t("symptoms.S13.name"), t("symptoms.S13.short"),
        t("symptoms.S13.description"), "ab",
        t("symptoms.S13.better")],
    ["S14", "society", t("symptoms.S14.name"), t("symptoms.S14.short"),
        t("symptoms.S14.description"), "zu",
        t("symptoms.S14.better")]
];

export const SYMPTOMS = ROWS.map(([id, dimension, name, short, description, direction, better]) => ({
    id,
    dimension,
    name,
    short,
    description,
    aspects: [],
    direction,
    ambiguous: direction === "offen",
    hint: direction === "offen" ? OPEN_HINT : t("symptoms.countsAsImprovement", { better }),
    better,
    set: SET_SYMPTOMS
}));

export const SYMPTOM_IDS = SYMPTOMS.map(item => item.id);

// Zwei Sets stehen zur Wahl. Alles andere wird zum Standard-Set.
export const normalizeSet = value => value === SET_SYMPTOMS ? SET_SYMPTOMS : SET_STANDARD;

export const setName = value => normalizeSet(value) === SET_SYMPTOMS ? SYMPTOMS_NAME : STANDARD_NAME;

// Auswahl bereinigen: nur bekannte Kennungen, ohne Doppelte, in der Reihenfolge des Katalogs.
export function normalizeSelection(selection) {

    const wanted = new Set(Array.isArray(selection) ? selection.filter(item => typeof item === "string") : []);

    return SYMPTOM_IDS.filter(id => wanted.has(id));
}

// Die Kriterien des Symptom-Sets für eine Auswahl, geordnet nach Dimension (wie im Standard-Set).
export function symptomCriteria(selection, dimensionOrder = ["economy", "ecology", "society"]) {

    const chosen = new Set(normalizeSelection(selection));

    return SYMPTOMS
        .filter(item => chosen.has(item.id))
        .sort((a, b) => dimensionOrder.indexOf(a.dimension) - dimensionOrder.indexOf(b.dimension));
}
