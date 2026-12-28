// Gruppenvergleich: legt die Netzdiagramme mehrerer Projektdateien übereinander.
import { STANDARD_CRITERIA } from "./criteria.js";
import { symptomCriteria } from "./symptoms.js";

const COLORS = ["#1f6fb4", "#d1495b", "#2e8b57", "#b07400", "#7b4fb3", "#00838f", "#8d5524", "#c2378a"];
const $ = id => document.getElementById(id);
let groups = [], criteria = [];

const make = (parent, tag, text, attributes = {}) => {
    const svg = parent.namespaceURI === "http://www.w3.org/2000/svg";
    const element = svg ? document.createElementNS(parent.namespaceURI, tag) : document.createElement(tag);
    if (text !== null) element.textContent = text;
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return parent.appendChild(element);
};

const format = value => value === null ? "–" : (value > 0 ? "+" : "") + value.toLocaleString("de-DE", { maximumFractionDigits: 1 });
const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
const point = (index, value) => {
    const angle = index / criteria.length * 2 * Math.PI - Math.PI / 2;
    const radius = (value + 5) * 19;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
};

async function read(file) {
    const project = JSON.parse(await file.text());
    if (project?.version !== 1 || !Array.isArray(project.timepoints) || !project.timepoints.length) throw new Error();
    const latest = [...project.timepoints].sort((a, b) => (Number(a.year) || 0) - (Number(b.year) || 0)).at(-1);
    const list = project.criteriaSet === "symptoms" ? symptomCriteria(project.symptomSelection) : STANDARD_CRITERIA;
    const values = list.map(({ id }) => {
        const value = latest.assessments?.[id]?.value;
        return Number.isFinite(value) && Math.abs(value) <= 5 ? value : null;
    });
    return {
        name: file.name.replace(/\.json$/i, ""),
        info: [project.destination, latest.year].filter(Boolean).join(", "),
        list, values, visible: true
    };
}

// Nicht bewertete Kriterien unterbrechen die Linie, statt als 0 zu erscheinen.
function drawNet(chart, values, attributes) {
    values.forEach((value, i) => {
        if (value === null) return;
        const [x, y] = point(i, value);
        make(chart, "circle", null, { cx: x, cy: y, r: 4, fill: attributes.stroke });
        const next = (i + 1) % values.length;
        if (values[next] === null) return;
        const [x2, y2] = point(next, values[next]);
        make(chart, "line", null, { x1: x, y1: y, x2, y2, fill: "none", "stroke-width": 2.5, ...attributes });
    });
}

function draw() {
    const chart = $("compare-chart");
    chart.replaceChildren();
    for (let value = -4; value <= 5; value++) {
        make(chart, "circle", null, { r: (value + 5) * 19, fill: "none", stroke: value === 0 ? "#555" : "#ddd", "stroke-width": value === 0 ? 2 : 1 });
    }
    criteria.forEach((criterion, i) => {
        const [x, y] = point(i, 5);
        make(chart, "line", null, { x1: 0, y1: 0, x2: x, y2: y, stroke: "#ddd" });
        const [tx, ty] = point(i, 6);
        const label = make(chart, "text", String(i + 1), { x: tx, y: ty, "text-anchor": "middle", "dominant-baseline": "middle", "font-size": 15, fill: "currentColor" });
        make(label, "title", criterion.name);
    });
    const shown = groups.filter(group => group.visible);
    shown.forEach(group => drawNet(chart, group.values, { stroke: group.color }));
    if ($("compare-mean").checked) {
        drawNet(chart, criteria.map((_, i) => mean(shown.map(g => g.values[i]).filter(v => v !== null))), { stroke: "currentColor", "stroke-width": 4 });
    }

    // Tabelle: größte Uneinigkeit zuerst
    const table = $("compare-table");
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

$("compare-files").addEventListener("change", async event => {
    const problems = [];
    groups = [];
    for (const file of event.target.files) {
        if (groups.length === COLORS.length) { problems.push("Nur die ersten acht Gruppen werden gezeigt."); break; }
        try {
            const group = await read(file);
            const ids = list => list.map(c => c.id).sort().join();
            if (groups.length && ids(group.list) !== ids(criteria)) problems.push(`${file.name}: anderes Kriterien-Set.`);
            else {
                if (!groups.length) criteria = group.list;
                groups.push({ ...group, color: COLORS[groups.length] });
            }
        } catch {
            problems.push(`${file.name}: keine gültige Projektdatei.`);
        }
    }
    if (new Set(groups.map(g => g.info)).size > 1) problems.push("Achtung: Destination oder Jahr unterscheiden sich zwischen den Gruppen.");
    $("compare-message").textContent = problems.join(" ");
    $("compare-result").hidden = !groups.length;
    const box = $("compare-groups");
    box.querySelectorAll("label").forEach(label => label.remove());
    groups.forEach(group => {
        const label = make(box, "label", null);
        const input = make(label, "input", null, { type: "checkbox" });
        input.checked = true;
        input.addEventListener("change", () => { group.visible = input.checked; draw(); });
        make(label, "span", "● ").style.color = group.color;
        make(label, "span", group.info ? `${group.name} (${group.info})` : group.name);
    });
    if (groups.length) draw();
});

$("compare-mean").addEventListener("change", draw);
