import { fileWord, locale } from "./locale.js";
import { savePdf } from "./simple-pdf.js";
// Gruppenvergleich im Lehrkräfte-Bereich: legt die Netzdiagramme der Abgaben einer Klasse übereinander.
import { STANDARD_CRITERIA } from "./criteria.js";
import { symptomCriteria } from "./symptoms.js";
import { t } from "./t.js";

const COLORS = ["#1f6fb4", "#d1495b", "#2e8b57", "#b07400", "#7b4fb3", "#00838f", "#8d5524", "#c2378a"];

const make = (parent, tag, text, attributes = {}) => {
    const svg = parent.namespaceURI === "http://www.w3.org/2000/svg";
    const element = svg ? document.createElementNS(parent.namespaceURI, tag) : document.createElement(tag);
    if (text !== null) element.textContent = text;
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return parent.appendChild(element);
};

export const format = value => value === null ? "–" : (value > 0 ? "+" : "") + value.toLocaleString(locale(), { maximumFractionDigits: 1 });
const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
const point = (index, value, total) => {
    const angle = index / total * 2 * Math.PI - Math.PI / 2;
    const radius = (value + 5) * 19;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
};

function toGroup(project, name) {
    const latest = [...project.timepoints].sort((a, b) => (Number(a.year) || 0) - (Number(b.year) || 0)).at(-1);
    const list = project.criteriaSet === "symptoms" ? symptomCriteria(project.symptomSelection) : STANDARD_CRITERIA;
    const values = list.map(({ id }) => {
        const value = latest.assessments?.[id]?.value;
        return Number.isFinite(value) && Math.abs(value) <= 5 ? value : null;
    });
    return { name, info: [project.destination, latest.year].filter(Boolean).join(", "), list, values };
}

// Nicht bewertete Kriterien unterbrechen die Linie, statt als 0 zu erscheinen.
function drawNet(chart, values, attributes) {
    values.forEach((value, i) => {
        if (value === null) return;
        const [x, y] = point(i, value, values.length);
        make(chart, "circle", null, { cx: x, cy: y, r: 4, fill: attributes.stroke });
        const next = (i + 1) % values.length;
        if (values[next] === null) return;
        const [x2, y2] = point(next, values[next], values.length);
        make(chart, "line", null, { x1: x, y1: y, x2, y2, fill: "none", "stroke-width": 2.5, ...attributes });
    });
}

// Leeres Netz für drawChart (Gruppenvergleich und Ansicht einer Abgabe, js/submission-view.js)
export function createChart(parent, description) {
    const chart = parent.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    chart.setAttribute("viewBox", "-330 -260 660 520");
    chart.setAttribute("class", "compare-chart");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", description);
    return chart;
}

// Achsen mit Nummern und die Netze der Gruppen: [{ values, color }]
export function drawChart(chart, groups, criteria) {
    chart.replaceChildren();
    for (let value = -4; value <= 5; value++) {
        make(chart, "circle", null, { r: (value + 5) * 19, fill: "none", stroke: value === 0 ? "#555" : "#ddd", "stroke-width": value === 0 ? 2 : 1 });
    }
    criteria.forEach((criterion, i) => {
        const [x, y] = point(i, 5, criteria.length);
        make(chart, "line", null, { x1: 0, y1: 0, x2: x, y2: y, stroke: "#ddd" });
        const [tx, ty] = point(i, 6, criteria.length);
        const label = make(chart, "text", String(i + 1), { x: tx, y: ty, "text-anchor": "middle", "dominant-baseline": "middle", "font-size": 15, fill: "currentColor" });
        make(label, "title", criterion.name);
    });
    groups.forEach(group => drawNet(chart, group.values, { stroke: group.color }));
}

function draw(chart, table, prompts, groups, criteria, showMean) {
    const shown = groups.filter(group => group.visible);
    drawChart(chart, shown, criteria);
    if (showMean) {
        drawNet(chart, criteria.map((_, i) => mean(shown.map(g => g.values[i]).filter(v => v !== null))), { stroke: "currentColor", "stroke-width": 4 });
    }

    // Tabelle: größte Uneinigkeit zuerst
    // Diskussionsimpulse aus den drei größten Abweichungen
    prompts.replaceChildren();
    criteria.map((criterion, i) => {
        const rated = shown.filter(g => g.values[i] !== null).sort((a, b) => a.values[i] - b.values[i]);
        return { name: criterion.name, low: rated[0], high: rated.at(-1), i, spread: rated.length > 1 ? rated.at(-1).values[i] - rated[0].values[i] : 0 };
    }).filter(item => item.spread >= 3).sort((a, b) => b.spread - a.spread).slice(0, 3).forEach(({ name, low, high, i }) => {
        make(prompts, "li", t("groupCompare.whyDifferent", { name: name, high: high.name, i: format(high.values[i]), low: low.name, i2: format(low.values[i]) }));
    });
    if (!prompts.children.length) make(prompts, "li", t("groupCompare.broadAgreement"));

    table.replaceChildren();
    const head = make(table, "tr", null);
    [t("groupCompare.criterionNumber"), ...shown.map(g => g.name), t("groupCompare.gap"), t("groupCompare.assessment")].forEach(text => make(head, "th", text));
    criteria.map((criterion, i) => {
        const values = shown.map(g => g.values[i]);
        const rated = values.filter(v => v !== null);
        const spread = rated.length > 1 ? Math.max(...rated) - Math.min(...rated) : null;
        return { label: `${i + 1}. ${criterion.name}`, values, spread };
    }).sort((a, b) => (b.spread ?? -1) - (a.spread ?? -1)).forEach(({ label, values, spread }) => {
        const row = make(table, "tr", null);
        make(row, "th", label);
        values.forEach(value => make(row, "td", format(value)));
        make(row, "td", spread === null ? "–" : String(spread));
        make(row, "td", spread === null ? t("groupCompare.tooFewValues") : spread <= 1 ? t("groupCompare.agreement") : spread >= 4 ? t("groupCompare.clearDifference") : t("groupCompare.slightDifference"));
    });
}

// entries: [{ name, project }] in der Reihenfolge der Abgabenliste
export function renderComparison(container, entries) {
    container.textContent = "";
    const all = entries.map(entry => toGroup(entry.project, entry.name));
    if (!all.length) return;

    // Verglichen wird nur, was dieselben Kriterien hat: das häufigste Set der Klasse
    const key = group => group.list.map(c => c.id).sort().join();
    const count = k => all.filter(g => key(g) === k).length;
    const common = all.map(key).sort((a, b) => count(b) - count(a))[0];
    const groups = all.filter(g => key(g) === common)
        .map((group, i) => ({ ...group, color: COLORS[i % COLORS.length], visible: i < COLORS.length }));
    const criteria = groups[0].list;

    if (groups.length < all.length) make(container, "p", t("groupCompare.otherSetSubmissions", { groups: all.length - groups.length }));
    if (new Set(groups.map(g => g.info)).size > 1) make(container, "p", t("groupCompare.differsDestinationOrYear"));

    const box = make(container, "fieldset", null, { class: "compare-groups" });
    make(box, "legend", t("groupCompare.toggleSubmissions"));
    const meanLabel = make(container, "label", null);
    const meanInput = make(meanLabel, "input", null, { type: "checkbox" });
    make(meanLabel, "span", ` ${t("groupCompare.showMean")}`);

    const chart = createChart(container, t("groupCompare.overlayHint"));
    make(container, "p", t("groupCompare.ringIsZero"));
    const table = make(make(container, "div", null, { class: "compare-scroll" }), "table", null, { class: "compare-table" });
    make(container, "h4", t("groupCompare.discussionPrompts"));
    const prompts = make(container, "ul", null);
    const pdf = make(container, "button", t("groupCompare.saveAsPdf"), { type: "button", class: "compare-pdf" });

    pdf.addEventListener("click", () => savePdf(fileWord(t("groupCompare.groupComparison")), {
        title: t("groupCompare.groupComparison"), svg: chart, table,
        lines: groups.filter(g => g.visible).map(g => [g.name, g.info].filter(Boolean).join(": ")),
        after: [t("groupCompare.discussionHeading"), ...[...prompts.children].map(li => li.textContent)]
    }));

    const update = () => draw(chart, table, prompts, groups, criteria, meanInput.checked);

    groups.forEach(group => {
        const label = make(box, "label", null);
        const input = make(label, "input", null, { type: "checkbox" });
        input.checked = group.visible;
        input.addEventListener("change", () => { group.visible = input.checked; update(); });
        make(label, "span", "● ").style.color = group.color;
        make(label, "span", group.info ? `${group.name} (${group.info})` : group.name);
    });
    meanInput.addEventListener("change", update);
    update();
}
