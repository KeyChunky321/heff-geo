// Gruppenvergleich im Lehrkräfte-Bereich: legt die Netzdiagramme der Abgaben einer Klasse übereinander.
import { STANDARD_CRITERIA } from "./criteria.js";
import { symptomCriteria } from "./symptoms.js";

const COLORS = ["#1f6fb4", "#d1495b", "#2e8b57", "#b07400", "#7b4fb3", "#00838f", "#8d5524", "#c2378a"];

const make = (parent, tag, text, attributes = {}) => {
    const svg = parent.namespaceURI === "http://www.w3.org/2000/svg";
    const element = svg ? document.createElementNS(parent.namespaceURI, tag) : document.createElement(tag);
    if (text !== null) element.textContent = text;
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return parent.appendChild(element);
};

const format = value => value === null ? "–" : (value > 0 ? "+" : "") + value.toLocaleString("de-DE", { maximumFractionDigits: 1 });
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

function draw(chart, table, prompts, groups, criteria, showMean) {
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
    const shown = groups.filter(group => group.visible);
    shown.forEach(group => drawNet(chart, group.values, { stroke: group.color }));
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
        make(prompts, "li", `Warum bewertet ihr „${name}“ so verschieden? ${high.name} vergibt ${format(high.values[i])}, ${low.name} ${format(low.values[i])}. Welche Belege habt ihr?`);
    });
    if (!prompts.children.length) make(prompts, "li", "Ihr seid euch weitgehend einig. Bei welchem Kriterium ist eure Datenlage am schwächsten?");

    table.replaceChildren();
    const head = make(table, "tr", null);
    ["Kriterium (Nummer im Netz)", ...shown.map(g => g.name), "Abstand", "Einordnung"].forEach(text => make(head, "th", text));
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
        make(row, "td", spread === null ? "zu wenig Werte" : spread <= 1 ? "Gemeinsamkeit" : spread >= 4 ? "deutlicher Unterschied" : "leichter Unterschied");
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

    if (groups.length < all.length) make(container, "p", `${all.length - groups.length} Abgabe(n) mit anderem Kriterien-Set sind nicht dabei.`);
    if (new Set(groups.map(g => g.info)).size > 1) make(container, "p", "Achtung: Destination oder Jahr unterscheiden sich zwischen den Abgaben.");

    const box = make(container, "fieldset", null, { class: "compare-groups" });
    make(box, "legend", "Abgaben ein- und ausblenden");
    const meanLabel = make(container, "label", null);
    const meanInput = make(meanLabel, "input", null, { type: "checkbox" });
    make(meanLabel, "span", " Mittelwert aller sichtbaren Abgaben zeigen");

    const chart = container.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    chart.setAttribute("viewBox", "-330 -260 660 520");
    chart.setAttribute("class", "compare-chart");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", "Übereinandergelegte Netzdiagramme, Werte stehen in der Tabelle darunter");
    make(container, "p", "Der kräftige Ring ist 0 (keine Veränderung), außen +5, in der Mitte −5.");
    const table = make(make(container, "div", null, { class: "compare-scroll" }), "table", null, { class: "compare-table" });
    make(container, "h4", "Diskussionsimpulse");
    const prompts = make(container, "ul", null);
    const pdf = make(container, "button", "Vergleich als PDF speichern", { type: "button", class: "compare-pdf" });

    // Druckdialog des Browsers: gedruckt wird nur eine Kopie des Vergleichs
    pdf.addEventListener("click", () => {
        const copy = container.cloneNode(true);
        copy.className = "print-target";
        document.body.append(copy);
        document.body.classList.add("print-compare");
        addEventListener("afterprint", () => { copy.remove(); document.body.classList.remove("print-compare"); }, { once: true });
        print();
    });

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
