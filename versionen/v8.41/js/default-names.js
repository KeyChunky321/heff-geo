// Vorgabenamen (Kategorien, Gruppen, Diagramme, Sektoren) werden sprachunabhängig auf Deutsch gespeichert
// und nur für die Anzeige übersetzt. Erkannt werden ausschließlich die unveränderten Vorgaben der App;
// eigene Namen bleiben immer so, wie sie eingegeben wurden.
import { t } from "./t.js";
import { SYMPTOM_IDS } from "./symptoms.js";

const KEYS = [
    "criteria.dimensions.economy.name", "criteria.dimensions.ecology.name", "criteria.dimensions.society.name",
    ...["E", "O", "S"].flatMap(letter => [1, 2, 3, 4, 5].map(n => `criteria.${letter}${n}.name`)),
    ...SYMPTOM_IDS.map(id => `symptoms.${id}.name`),
    "graphics.newGroup", "graphics.group"
];

const NUMBERED = { Kategorie: "defaults.category", Bereich: "defaults.area", Diagramm: "defaults.chart" };

// Unsichtbares Zeichen (Word Joiner) an einer Eingabe, die genau wie eine deutsche Vorgabe lautet.
// So bleibt sie eine Eingabe und wird nie übersetzt; das Datenformat ändert sich nicht.
const OWN = "\u2060";

const germanKey = name => KEYS.find(item => t(item, { lng: "de" }) === name);

function numbered(name) {
    const [, word, n] = String(name).match(/^(\S+) (\d+)$/) ?? [];
    return Object.hasOwn(NUMBERED, word ?? "") ? { key: NUMBERED[word], n } : null;
}

// Gespeicherter Name -> Anzeige: Vorgaben werden übersetzt, alles andere bleibt
export function localName(name) {
    if (String(name).includes(OWN)) return String(name).replaceAll(OWN, "");
    const number = numbered(name);
    if (number) return t(number.key, { n: number.n });
    const key = germanKey(name);
    return key ? t(key) : name;
}

// Eingabe -> Speicherform
export function userName(value) {
    const text = String(value).replaceAll(OWN, "");
    return numbered(text.trim()) || germanKey(text.trim()) ? text.trim() + OWN : text;
}

// Von der App in der gewählten Sprache vorbelegter Name (nie für Eingaben) -> Speicherform
export function storedName(name) {
    const key = KEYS.find(item => t(item) === name);
    return key ? t(key, { lng: "de" }) : name;
}

// Ohne Kennzeichen, für Vergleiche zwischen gespeicherten Namen
export const bareName = name => String(name).replaceAll(OWN, "");

// Vorgabename für die Speicherung, zum Beispiel „Kategorie 3“
export const defaultName = (word, n) => t(NUMBERED[word], { lng: "de", n });

// Bis v8.34 konnten Netzdiagramme ihre Vorgabenamen auf Englisch oder Spanisch speichern.
const OLD_WORDS = { Diagramm: ["Chart", "Gráfico"], Kategorie: ["Category", "Categoría"], Bereich: ["Area", "Ámbito"] };

export function germanDefault(name, word) {
    const [, found, n] = String(name).match(/^(\S+) (\d+)$/) ?? [];
    return OLD_WORDS[word].includes(found) ? defaultName(word, n) : name;
}
