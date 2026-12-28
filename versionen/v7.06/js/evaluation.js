// Reiter „Auswertung“: stärkste Veränderungen und Vergleich zweier Untersuchungsjahre.
//
// Alle Bewertungen beziehen sich auf dieselbe Ausgangssituation (Referenzwert 0). Der Unterschied
// zwischen zwei Jahren zeigt deshalb, wie sich die Lage zwischen diesen Jahren weiterentwickelt hat.
// Die Auswertung liest nur und verändert weder Projekt noch Berechnung.

import { CRITERIA, DIMENSIONS } from "./criteria.js";
import { calculateAllDimensions, hasLowCoverage, coverageNote, unitWordSingular } from "./model.js";
import { peekProject } from "./storage.js";

const navigation = document.querySelector(".mode-navigation");
const editButton = document.getElementById("edit-mode-button");
const animationButton = document.getElementById("animation-mode-button");
const chartButton = document.getElementById("chart-mode-button");
const animationContainer = document.getElementById("animation");

const presentationButton = [...navigation.querySelectorAll("button")]
    .find(button => button.textContent.trim() === "Präsentation");

const button = document.createElement("button");

button.type = "button";
button.dataset.feature = "tab-evaluation";
button.textContent = "Auswertung";
button.setAttribute("aria-pressed", "false");

// Reihenfolge: Bearbeitung, Animation, Verlaufsanalyse, Auswertung, Präsentation
if (presentationButton) navigation.insertBefore(button, presentationButton);
else navigation.appendChild(button);

const view = document.createElement("section");

view.id = "evaluation-view";
view.className = "evaluation";
view.hidden = true;
view.setAttribute("aria-labelledby", "evaluation-title");

(document.getElementById("presentation-view") ?? navigation).after(view);

// ----------------------------------------
// Hilfen
// ----------------------------------------

let project = null;
let yearA = null;
let yearB = null;
let order = "criteria";

const sorted = () => [...project.timepoints].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));

const yearLabel = point => point.year ?? "Ohne Jahreszahl";

const signed = value => (value > 0 ? "+" : "") + value;

const decimal = value => (value > 0 ? "+" : "") + value.toFixed(1).replace(".", ",");

function create(tag, text, parent, className) {

    const node = document.createElement(tag);

    if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className;

    parent?.appendChild(node);

    return node;
}

const dimensionOf = criterion => DIMENSIONS.find(dimension => dimension.id === criterion.dimension);

// Wert eines Kriteriums (null, wenn nicht bewertet)

const valueOf = (point, criterion) => {
    const value = point.assessments[criterion.id]?.value;
    return Number.isInteger(value) ? value : null;
};

function chip(parent, criterion) {

    const dimension = dimensionOf(criterion);
    const node = create("span", dimension?.name ?? "", parent, "evaluation-chip");

    if (dimension?.color) node.style.setProperty("--chip-color", dimension.color);

    return node;
}

// Rangliste: Kriterium, Dimension und Wert

function rankedList(parent, entries, emptyText) {

    if (!entries.length) {
        create("p", emptyText, parent, "muted");
        return;
    }

    const list = create("ol", null, parent, "evaluation-ranking");

    entries.forEach(({ criterion, value }) => {

        const item = create("li", null, list);

        create("span", criterion.name, item, "evaluation-name");
        chip(item, criterion);
        create("strong", signed(value), item, value > 0 ? "evaluation-positive" : "evaluation-negative");
    });
}

// ----------------------------------------
// Abschnitte
// ----------------------------------------

function extremes(parent, point) {

    const section = create("section", null, parent);

    create("h3", `Stärkste Veränderungen im Jahr ${yearLabel(point)}`, section);
    create("p", "Bewertung gegenüber der Ausgangssituation, geordnet nach der Größe der Veränderung.", section, "muted");

    const rated = CRITERIA
        .map(criterion => ({ criterion, value: valueOf(point, criterion) }))
        .filter(entry => entry.value !== null);

    const columns = create("div", null, section, "evaluation-columns");

    const better = create("div", null, columns);
    create("h4", "Größte Verbesserungen", better);
    rankedList(better, rated.filter(e => e.value > 0).sort((a, b) => b.value - a.value).slice(0, 3), "Keine Verbesserung bewertet.");

    const worse = create("div", null, columns);
    create("h4", "Größte Verschlechterungen", worse);
    rankedList(worse, rated.filter(e => e.value < 0).sort((a, b) => a.value - b.value).slice(0, 3), "Keine Verschlechterung bewertet.");

    if (!rated.length)create("p", `In diesem Jahr ist noch kein ${unitWordSingular()} bewertet.`, section, "muted");
}

// Balken: Mitte = keine Veränderung, nach rechts Verbesserung, nach links Verschlechterung

function bar(parent, delta) {

    const track = create("span", null, parent, "evaluation-bar");

    track.setAttribute("aria-hidden", "true");

    if (delta === null || delta === 0) return;

    const fill = create("span", null, track, delta > 0 ? "evaluation-fill evaluation-fill-positive" : "evaluation-fill evaluation-fill-negative");

    fill.style.width = Math.min(50, Math.abs(delta) * 5) + "%";
}

function comparison(parent, a, b) {

    const section = create("section", null, parent);

    create("h3", `Vergleich: ${yearLabel(a)} und ${yearLabel(b)}`, section);

    if (a.id === b.id) {
        create("p", "Wähle zwei verschiedene Jahre aus, um sie zu vergleichen. Dafür braucht das Projekt mindestens zwei Zeitpunkte.", section, "muted");
        return;
    }

    create("p", `Veränderung = Wert ${yearLabel(b)} minus Wert ${yearLabel(a)}. Beide Werte beziehen sich auf dieselbe Ausgangssituation (Jahr ${project.baselineYear ?? "ohne Angabe"}).`, section, "muted");

    const rows = CRITERIA.map(criterion => {

        const first = valueOf(a, criterion);
        const second = valueOf(b, criterion);

        return { criterion, first, second, delta: first !== null && second !== null ? second - first : null };
    });

    // Zusammenfassung: stärkste Verbesserung und Verschlechterung zwischen den Jahren

    const changed = rows.filter(row => row.delta !== null && row.delta !== 0);
    const best = changed.filter(row => row.delta > 0).sort((x, y) => y.delta - x.delta)[0];
    const worst = changed.filter(row => row.delta < 0).sort((x, y) => x.delta - y.delta)[0];

    const summary = create("ul", null, section, "evaluation-summary");

    create("li", best ? `Stärkste Verbesserung: ${best.criterion.name} (${signed(best.delta)})` : "Keine Verbesserung zwischen den beiden Jahren.", summary);
    create("li", worst ? `Stärkste Verschlechterung: ${worst.criterion.name} (${signed(worst.delta)})` : "Keine Verschlechterung zwischen den beiden Jahren.", summary);

    const controls = create("div", null, section, "evaluation-sort");
    const label = create("label", "Reihenfolge", controls);

    label.htmlFor = "evaluation-order";

    const select = create("select", null, controls);

    select.id = "evaluation-order";

    [["criteria", "Wie im Modell"], ["change", "Größte Veränderung zuerst"]].forEach(([value, text]) => {
        const option = create("option", text, select);
        option.value = value;
    });

    select.value = order;
    select.addEventListener("change", () => { order = select.value; render(); document.getElementById("evaluation-order")?.focus(); });

    if (order === "change") rows.sort((x, y) => Math.abs(y.delta ?? 0) - Math.abs(x.delta ?? 0));

    const wrap = create("div", null, section, "evaluation-table-wrap");
    const table = create("table", null, wrap, "evaluation-table");

    create("caption",`Bewertung je ${unitWordSingular()} in den Jahren ${yearLabel(a)} und ${yearLabel(b)}`, table, "visually-hidden");

    const head = create("tr", null, create("thead", null, table));

[unitWordSingular(), yearLabel(a), yearLabel(b), "Veränderung"].forEach(text => {
        const cell = create("th", text, head);
        cell.scope = "col";
    });

    const body = create("tbody", null, table);

    rows.forEach(row => {

        const tr = create("tr", null, body);
        const name = create("th", null, tr);

        name.scope = "row";
        create("span", row.criterion.name, name);
        chip(name, row.criterion);

        create("td", row.first === null ? "–" : signed(row.first), tr);
        create("td", row.second === null ? "–" : signed(row.second), tr);

        const change = create("td", null, tr, "evaluation-change");

        bar(change, row.delta);
        create("strong", row.delta === null ? "–" : signed(row.delta), change, row.delta > 0 ? "evaluation-positive" : row.delta < 0 ? "evaluation-negative" : "");
    });
}

function dimensions(parent, a, b) {

    const section = create("section", null, parent);

    create("h3", "Dimensionen im Überblick", section);

    const wrap = create("div", null, section, "evaluation-table-wrap");
    const table = create("table", null, wrap, "evaluation-table");

    create("caption", "Mittelwert und Datenabdeckung je Dimension", table, "visually-hidden");

    const head = create("tr", null, create("thead", null, table));

    ["Dimension", `Mittel ${yearLabel(a)}`, `Mittel ${yearLabel(b)}`, "Veränderung", "Datenabdeckung"].forEach(text => {
        create("th", text, head).scope = "col";
    });

    const first = calculateAllDimensions(a);
    const second = calculateAllDimensions(b);
    const body = create("tbody", null, table);

    DIMENSIONS.forEach((dimension, index) => {

        const x = first[index];
        const y = second[index];
        const delta = x.average !== null && y.average !== null ? y.average - x.average : null;

        const tr = create("tr", null, body);

        create("th", dimension.name, tr).scope = "row";
        create("td", x.average === null ? "–" : decimal(x.average), tr);
        create("td", y.average === null ? "–" : decimal(y.average), tr);
        create("td", delta === null ? "–" : decimal(delta), tr);

        const coverage = [x, y].map(item => `${item.assessed}/${item.total}${hasLowCoverage(item) ? " (gering)" : ""}`);

        create("td", a.id === b.id ? coverage[1] : `${coverage[0]} · ${coverage[1]}`, tr);
    });

    const note = coverageNote([...first, ...second].filter((item, index, all) => all.findIndex(o => o.name === item.name && o.assessed === item.assessed) === index));

    if (note) create("p", note, section, "coverage-note").setAttribute("role", "note");
}

// ----------------------------------------
// Anzeige
// ----------------------------------------

function selector(parent, id, labelText, points, selectedId, onChange) {

    const field = create("div", null, parent, "evaluation-field");
    const label = create("label", labelText, field);

    label.htmlFor = id;

    const select = create("select", null, field);

    select.id = id;

    points.forEach(point => {
        const option = create("option", yearLabel(point), select);
        option.value = point.id;
    });

    select.value = selectedId;
    select.addEventListener("change", () => onChange(select.value));
}

function render() {

    view.replaceChildren();

    const points = sorted();

    // Standard: frühester und spätester Zeitpunkt

    if (!points.some(point => point.id === yearA)) yearA = points[0].id;
    if (!points.some(point => point.id === yearB)) yearB = points.at(-1).id;

    const a = points.find(point => point.id === yearA);
    const b = points.find(point => point.id === yearB);

    create("h2", "Auswertung", view).id = "evaluation-title";

    create("p", "Wo hat sich am meisten verändert? Alle Werte beziehen sich auf die Ausgangssituation (Referenzwert 0).", view, "muted");

    const controls = create("div", null, view, "evaluation-controls");

    selector(controls, "evaluation-year-a", "Vergleich von", points, yearA, value => { yearA = value; render(); document.getElementById("evaluation-year-a")?.focus(); });
    selector(controls, "evaluation-year-b", "mit", points, yearB, value => { yearB = value; render(); document.getElementById("evaluation-year-b")?.focus(); });

    extremes(view, b);
    comparison(view, a, b);
    dimensions(view, a, b);
}

function update() {

    project = peekProject();

    render();
}

// ----------------------------------------
// Wechsel zwischen den Reitern (wie bei der Präsentation)
// ----------------------------------------

function show() {

    if (animationContainer?.inert) return;

    editButton.click();

    document.querySelector(".intro")?.classList.add("intro-compact");

    [".project-settings", ".workspace", "#triangle-panel", "#timeline-panel", "#animation-view", "#chart-view", "#presentation-view"]
        .forEach(selector => {
            const element = document.querySelector(selector);
            if (element) element.hidden = true;
        });

    navigation.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", "false"));

    button.setAttribute("aria-pressed", "true");

    view.hidden = false;

    update();

    window.scrollTo(0, 0);
}

function hide() {

    view.hidden = true;

    button.setAttribute("aria-pressed", "false");
}

button.addEventListener("click", show);

// Ein Klick auf einen anderen Reiter schließt die Auswertung.

navigation.querySelectorAll("button").forEach(item => {

    if (item === button) return;

    item.addEventListener("click", () => {
        if (!view.hidden) hide();
    });
});
