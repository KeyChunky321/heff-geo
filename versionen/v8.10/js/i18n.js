// Sprachwahl (Deutsch, Englisch, Spanisch). Die Klasseneinstellung hat Vorrang vor der eigenen Wahl.
// Übersetzt werden bekannte Oberflächentexte; alles Unbekannte bleibt deutsch.
import { WORDS } from "./i18n-words.js";
import { currentClass } from "./class-config.js";

const own = () => { try { return localStorage.getItem("heff-lang"); } catch { return null; } };
const fixed = currentClass()?.language;
const language = fixed || own() || "de";
const column = { en: 0, es: 1 }[language];
const table = new Map(WORDS.map(([de, ...other]) => [de, other]));
const ATTRIBUTES = ["placeholder", "title", "aria-label", "data-phrase"];

// Texte mit Zählern
const PATTERNS = [
    [/^Schritt (\d+) von (\d+)$/, ["Step $1 of $2", "Paso $1 de $2"]],
    [/^(\d+\/\d+) bewertet$/, ["$1 rated", "$1 valorados"]],
    [/^(\d+\/\d+) begründet$/, ["$1 justified", "$1 justificados"]],
    [/^(\d+\/\d+) mit Quellen$/, ["$1 with sources", "$1 con fuentes"]]
];
const counted = text => {
    const found = PATTERNS.find(([pattern]) => pattern.test(text));
    return found && text.replace(found[0], found[1][column]);
};

function translate(node) {
    if (node.nodeType === 3) {
        const text = node.nodeValue.replace(/\s+/g, " ").trim();
        const word = table.get(text)?.[column] ?? counted(text);
        if (word) node.nodeValue = node.nodeValue.match(/^\s*/)[0] + word + node.nodeValue.match(/\s*$/)[0];
        return;
    }
    if (node.nodeType !== 1 || node.matches("script, style, textarea")) {
        if (node.nodeType !== 1 || !node.matches("textarea")) return;
    }
    ATTRIBUTES.forEach(name => {
        const word = table.get(node.getAttribute(name))?.[column];
        if (word) node.setAttribute(name, word);
    });
    if (!node.matches("textarea")) node.childNodes.forEach(translate);
}

if (column !== undefined) {
    document.documentElement.lang = language;
    translate(document.body);
    new MutationObserver(changes => changes.forEach(change =>
        change.type === "characterData" ? translate(change.target) : change.addedNodes.forEach(translate)
    )).observe(document.body, { childList: true, characterData: true, subtree: true });
}

// Selbst wählen, sofern die Klasse keine Sprache vorgibt
if (!fixed) {
    const select = document.createElement("select");
    select.className = "language-select";
    select.setAttribute("aria-label", "Sprache / Language / Idioma");
    [["de", "Deutsch"], ["en", "English"], ["es", "Español"]].forEach(([value, label]) => select.add(new Option(label, value, false, value === language)));
    select.addEventListener("change", () => {
        try { localStorage.setItem("heff-lang", select.value); } catch { return; }
        location.reload();
    });
    (document.querySelector("body > header") ?? document.body).append(select);
}
