// Sprachwahl (Deutsch, Englisch, Spanisch). Die Klasseneinstellung hat Vorrang vor der eigenen Wahl.
// Übersetzt werden bekannte Oberflächentexte; alles Unbekannte bleibt deutsch.
import { WORDS } from "./i18n-words.js";
import { setTranslator } from "./pdf-writer.js";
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
    [/^(\d+\/\d+) mit Quellen$/, ["$1 with sources", "$1 con fuentes"]],
    [/^Bewertung ([+-]?\d+)$/, ["Rating $1", "Valoración $1"]],
    [/^(Ökonomie|Ökologie|Soziales) \((\d+) von (\d+)\)$/, ["$1 ($2 of $3)", "$1 ($2 de $3)"]],
    [/^(Quellen|Kriterien-Set|Entwicklung|Ausgangswert|Untersuchungswert|Zustandsbewertung): (.+)$/, ["$1: $2", "$1: $2"]],
    [/^Zählt als Verbesserung: (.+)$/, ["Counts as an improvement: $1", "Cuenta como mejora: $1"]],
    [/^(.+): Nicht bewertet$/, ["$1: Not rated", "$1: Sin valorar"]],
    [/^Alle Symptome der Dimension (.+) auswählen$/, ["Select all symptoms in the $1 dimension", "Seleccionar todos los síntomas de la dimensión $1"]],
    [/^Alle Symptome der Dimension (.+) abwählen$/, ["Deselect all symptoms in the $1 dimension", "Deseleccionar todos los síntomas de la dimensión $1"]],
    [/^(\d+) von (\d+) Symptomen ausgewählt$/, ["$1 of $2 symptoms selected", "$1 de $2 síntomas seleccionados"]],
    [/^– mindestens (\d+) nötig$/, ["– at least $1 required", "– se necesitan al menos $1"]],
    [/^– bei vielen Symptomen zeigt das Diagramm nur Kennung und Kurzname$/, ["– with many symptoms the chart shows only code and short name", "– con muchos síntomas el gráfico solo muestra el código y el nombre corto"]],
    [/^– Achtung: In (.+) sind weniger als 3 Symptome gewählt\..*$/, ["– Note: fewer than 3 symptoms are selected in $1. “Low data coverage” or “Not rated” will keep appearing there. Recommended: at least 3 per dimension.", "– Atención: en $1 hay menos de 3 síntomas seleccionados. Allí aparecerá siempre «Poca cobertura de datos» o «Sin valorar». Recomendado: al menos 3 por dimensión."]],
    [/^Auswahl übernommen: (\d+) Symptome\..*$/, ["Selection applied: $1 symptoms. Ratings are kept, including those for deselected symptoms.", "Selección aplicada: $1 síntomas. Las valoraciones se conservan, también las de los síntomas desmarcados."]],
    [/^Aktuell: .+ mit (\d+) von (\d+) Symptomen\. .*$/, ["Current: symptom set with $1 of $2 symptoms. The selection applies to all years studied.", "Actual: conjunto de síntomas con $1 de $2 síntomas. La selección vale para todos los años analizados."]],
    [/^Aktuell: .+ Es ist noch keine Auswahl getroffen, deshalb sind vorerst alle (\d+) Symptome aktiv\..*$/, ["Current: symptom set. Nothing is selected yet, so all $1 symptoms are active for now. Choose the symptoms that fit your study area.", "Actual: conjunto de síntomas. Aún no hay selección, así que de momento los $1 síntomas están activos. Elige los que encajen con tu zona de estudio."]],
    [/^Wähle mindestens (\d+) Symptome, die zum Untersuchungsgebiet passen\..*$/, ["Choose at least $1 symptoms that fit the study area. Changing the selection deletes no ratings.", "Elige al menos $1 síntomas que encajen con la zona de estudio. Cambiar la selección no borra ninguna valoración."]],
    [/^(.+) \(zweideutig: Begründung nötig\)$/, ["$1 (ambiguous: justification needed)", "$1 (ambiguo: requiere justificación)"]],
    [/^– (\d+)\/(\d+) bewertet, (\d+)\/\d+ begründet, (\d+)\/\d+ mit Quellen$/, ["– $1/$2 rated, $3/$2 justified, $4/$2 with sources", "– $1/$2 valorados, $3/$2 justificados, $4/$2 con fuentes"]]
];
// Wörterbucheinträge mit ${…} werden zu Mustern
for (const [de, ...other] of WORDS) if (de.includes("${")) {
    const parts = de.split(/\$\{[^}]*\}/).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    PATTERNS.push([new RegExp("^" + parts.join("([\\s\\S]+?)") + "$"), other]);
}
const counted = text => {
    const found = PATTERNS.find(([pattern]) => pattern.test(text));
    return found && text.replace(found[0], (match, ...parts) =>
        found[1][column].replace(/\$(\d)/g, (_, i) => table.get(parts[i - 1])?.[column] ?? parts[i - 1]?.split(", ").map(part => table.get(part)?.[column] ?? part).join(", ")));
};

function translate(node) {
    if (node.nodeType === 3) {
        const text = node.nodeValue.replace(/\s+/g, " ").trim();
        const word = table.get(text)?.[column] ?? counted(text);
        if (word && word !== text) node.nodeValue = node.nodeValue.match(/^\s*/)[0] + word + node.nodeValue.match(/\s*$/)[0];
        return;
    }
    if (node.nodeType !== 1 || node.matches("script, style, textarea")) {
        if (node.nodeType !== 1 || !node.matches("textarea")) return;
    }
    ATTRIBUTES.forEach(name => {
        const value = node.getAttribute(name);
        const word = value && (table.get(value)?.[column] ?? counted(value));
        if (word) node.setAttribute(name, word);
    });
    if (!node.matches("textarea")) node.childNodes.forEach(translate);
}

if (column !== undefined) {
    setTranslator(text => table.get(String(text).trim())?.[column] ?? counted(String(text)) ?? text);
    document.documentElement.lang = language;
    // Rückfragefenster laufen nicht über das DOM
    for (const name of ["alert", "confirm", "prompt"]) {
        const show = window[name].bind(window);
        window[name] = (text, ...rest) => show(table.get(String(text).trim())?.[column] ?? counted(String(text)) ?? text, ...rest);
    }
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
