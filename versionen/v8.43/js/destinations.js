import { decimal, fileWord } from "./locale.js";
import { savePdf } from "./simple-pdf.js";
import { createStyleSheet } from "./dom-style.js";

import {
    createProject,
    getActiveTimepoint,
    newId
} from "./model.js";

import {
    loadProject,
    saveProject
} from "./storage.js";

import {
    createIndividualProject,
    getIndividualActiveTimepoint
} from "./individual/individual-model.js";

import {
    loadIndividualProject,
    saveIndividualProject
} from "./individual/individual-storage.js";

import { CRITERIA, DIMENSIONS, CATEGORY_MODE, criteriaSetOf } from "./criteria.js";

import { SET_SYMPTOMS, STANDARD_NAME } from "./symptoms.js";

import { comparisonPlan, withSet } from "./set-compare.js";

import { forcedSet } from "./class-set.js";

import { renderRadar } from "./radar.js";

import { renderTriangle } from "./triangle.js";

import {
    renderIndividualRadar,
    renderIndividualTriangle,
    svgNode
} from "./individual/individual-graphics.js";

import {
    exportIndividualGraphic
} from "./individual/individual-export.js";
import { t as tr } from "./t.js";

const individual =
    document.body.dataset.modelVariant === "B";

const variant = (individual ? "B" : "A") +
    (CATEGORY_MODE === "custom" ? "-custom" : "");

const KEY = "heff-destination-library-" + variant + "-v1";

const load = individual
    ? loadIndividualProject
    : loadProject;

const save = individual
    ? saveIndividualProject
    : saveProject;

const create = individual
    ? createIndividualProject
    : createProject;

const activePoint = individual
    ? getIndividualActiveTimepoint
    : getActiveTimepoint;

const colors = [
    "#356ab0",
    "#d58b32",
    "#41936b",
    "#9257a5"
];

function clone(value) {

    return JSON.parse(JSON.stringify(value));
}

function library() {

    const raw = localStorage.getItem(KEY);

    if (!raw) return [];

    const result = JSON.parse(raw);

    if (!Array.isArray(result)) {

        throw new Error(tr("destinations.libraryInvalid"));
    }

    return result;
}

function saveLibrary(items) {

    localStorage.setItem(KEY, JSON.stringify(items));
}

function currentProject() {

    if (
        document.getElementById("save-status")
            ?.classList.contains("save-error")
    ) {

        throw new Error(
            tr("destinations.saveCurrentFailed")
        );
    }

    return load();
}

function archiveCurrent() {

    const project = currentProject();

    const items = library();

    const index = items.findIndex(
        p => p.id === project.id
    );

    if (index >= 0) {

        items[index] = clone(project);

    } else {

        items.push(clone(project));
    }

    saveLibrary(items);

    return project;
}

function element(tag, text = "") {

    const result = document.createElement(tag);

    result.textContent = text;

    return result;
}

function withAction(name, control) {
    control.dataset.action = name;
    return control;
}

function button(text, action) {

    const result = element("button", text);

    result.type = "button";

    result.onclick = () => {

        try {

            action();

        } catch (error) {

            alert(error.message);
        }
    };

    return result;
}

function name(project) {

    return project.destination || tr("chart.unnamedDestination");
}

async function renameProject(project, current) {

    const destination = await askDestinationName(tr("destinations.renameDestination"), project.destination || "");

    if (!destination) return;

    if (project.id === current.id) {

        // Aktives Projekt: im gespeicherten Stand ändern und neu laden.
        const live = currentProject();

        live.destination = destination;

        if (!save(live)) throw new Error(tr("destinations.saveProjectFailed"));

        location.reload();

        return;
    }

    saveLibrary(library().map(p => p.id === project.id ? { ...p, destination } : p));

    document.querySelector(".heff-library-dialog")?.close();

    showLibrary();
}

function duplicateProject(project) {

    const copy = clone(project);

    copy.id = newId();
    copy.destination = tr("common.copyName", { name: name(project) });

    saveLibrary([...library(), copy]);

    document.querySelector(".heff-library-dialog")?.close();

    showLibrary();
}

function openProject(project) {

    archiveCurrent();

    if (!save(clone(project))) {

        throw new Error(tr("destinations.openProjectFailed"));
    }

    location.reload();
}

// Eigener Dialog statt prompt(): zeigt bei leerem Namen eine Meldung.
function askDestinationName(title = tr("destinations.newDestination"), initial = "") {

    return new Promise(resolve => {

        const dialog = document.createElement("dialog");

        dialog.className = "heff-name-dialog";
        dialog.setAttribute("aria-labelledby", "heff-name-title");
        dialog.innerHTML = `
            <form method="dialog">
                <h2 id="heff-name-title"></h2>
                <label for="heff-name-input">${tr("destinations.newName")}</label>
                <input id="heff-name-input" type="text" autocomplete="off" maxlength="120">
                <p class="heff-name-error" role="alert" hidden>${tr("destinations.nameRequired")}</p>
                <div class="heff-name-actions">
                    <button type="submit" value="ok" class="primary">OK</button>
                    <button type="button" value="cancel">${tr("criteriaSet.cancel")}</button>
                </div>
            </form>`;

        document.body.appendChild(dialog);

        dialog.querySelector("h2").textContent = title;
        const input = dialog.querySelector("input");
        input.value = initial;
        const error = dialog.querySelector(".heff-name-error");
        let done = false;

        const finish = value => {
            if (done) return;
            done = true;
            dialog.close();
            dialog.remove();
            resolve(value);
        };

        dialog.querySelector("form").addEventListener("submit", event => {
            event.preventDefault();
            if (!input.value.trim()) { error.hidden = false; input.focus(); return; }
            finish(input.value.trim());
        });
        dialog.querySelector("[value=cancel]").addEventListener("click", () => finish(null));
        dialog.addEventListener("cancel", event => { event.preventDefault(); finish(null); });

        dialog.showModal();
        input.focus();
        input.select();
    });
}

async function newProject() {

    const destination = await askDestinationName();

    if (!destination?.trim()) return;

    archiveCurrent();

    // Legt die Klasse ein Set fest, beginnt das neue Projekt gleich damit (das Individualmodell kennt keine Sets).
    // Gespeichert wird danach mit Neuladen: criteria.js liest das Set beim Laden aus dem gespeicherten Projekt.
    const project = individual ? create() : create(forcedSet());

    project.destination = destination.trim();

    if (!save(project)) {

        throw new Error(tr("destinations.saveNewFailed"));
    }

    location.reload();
}

const style = createStyleSheet();

style.textContent = `

    .heff-library-dialog {

        width: min(1150px, calc(100% - 40px));

        max-height: 90dvh;

        overflow: auto;

        padding: 24px;

        background: var(--surface);

        color: var(--text);

        border: 1px solid var(--line);

        border-radius: min(12px, var(--radius-max));
    }

    .heff-library-dialog::backdrop {

        background: rgba(0,0,0,.4);
    }

    .heff-library-row {

        display: flex;

        flex-wrap: wrap;

        align-items: center;

        gap: 10px;

        padding: 15px 0;

        border-bottom: 1px solid var(--line);
    }

    .heff-library-name {
        flex: 1;
        min-width: 150px;
    }
    .heff-library-set {
        padding: 2px 10px;
        border-radius: min(999px, var(--radius-max));
        background: var(--chip);
        color: var(--text);
        font-size: 13px;
        white-space: nowrap;
    }
    .heff-library-reason {
        margin: 12px 0;
        padding: 10px 14px;
        border-radius: min(8px, var(--radius-max));
        background: var(--warn-bg);
        color: var(--warn-text);
    }

    .heff-library-row input[type="checkbox"] {

        width: 18px;

        height: 18px;
    }

    .heff-comparison-grid {

        display: grid;

        grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 360px), 1fr));

        gap: 15px;
    }

    .heff-comparison-card {

        border: 1px solid var(--line);

        border-radius: min(8px, var(--radius-max));

        padding: 12px;

        min-width: 0;
    }

    .heff-comparison-card svg {

        width: 100%;

        height: auto;
    }

    .heff-library-controls {

        display: flex;

        flex-wrap: wrap;

        gap: 10px;

        margin: 15px 0;
    }

    .heff-library-controls select {

        width: auto;
    }

    .heff-overlay {

        display: block;

        width: 100%;

        max-width: 900px;

        margin: auto;
    }

    .heff-comparison-table {

        width: 100%;

        border-collapse: collapse;

        margin-top: 20px;
    }

    .heff-comparison-table th,
    .heff-comparison-table td {

        padding: 10px;

        border-bottom: 1px solid var(--line);

        text-align: left;
    }

    .heff-comparison-scroll {

        overflow-x: auto;
    }

    @media print {

        body.heff-comparison-print > :not(
            .heff-library-dialog[open]
        ) {

            display: none !important;
        }

        body.heff-comparison-print .heff-library-dialog {

            position: static;

            width: 100%;

            max-height: none;

            overflow: visible;

            border: 0;

            padding: 0;
        }

        body.heff-comparison-print
        .heff-library-controls {

            display: none !important;
        }

        body.heff-comparison-print
        .heff-comparison-card {

            break-inside: avoid;
        }
    }
`;


// Überschrift einsetzen und als Name des Dialogs festlegen (für Screenreader)

function titleDialog(dialog, text) {

    const heading = element("h2", text);

    heading.id = "heff-library-dialog-title";

    dialog.setAttribute("aria-labelledby", heading.id);

    dialog.appendChild(heading);
}

function openDialog() {

    const dialog = element("dialog");

    dialog.className = "heff-library-dialog";

    document.body.appendChild(dialog);

    dialog.addEventListener("close", () => {

        dialog.remove();
    });

    dialog.showModal();

    return dialog;
}

function showLibrary() {

    const current = archiveCurrent();

    const items = library();

    const dialog = openDialog();

    titleDialog(dialog, tr("classes.myDestinations"));

    dialog.appendChild(element(

        "p",

        tr("destinations.libraryInfo", { model: individual ? tr("pages.individual.name") : tr("pages.standard.name") })
    ));

    const controls = element("div");

    controls.className = "heff-library-controls";

    controls.append(

        button(tr("destinations.newDestination"), newProject),

        button(tr("teacher.close"), () => dialog.close())
    );

    dialog.appendChild(controls);

    const selected = new Set();

    items.forEach(project => {

        const row = element("div");

        row.className = "heff-library-row";

        const checkbox = element("input");

        checkbox.type = "checkbox";

        checkbox.setAttribute(

            "aria-label",

            tr("destinations.selectForComparison", { name: name(project) })
        );

        checkbox.onchange = () => {

            if (checkbox.checked) {

                if (selected.size >= 4) {

                    checkbox.checked = false;

                    alert(tr("destinations.maxFourSelected"));

                    return;
                }

                selected.add(project.id);

            } else {

                selected.delete(project.id);
            }
        };

        const title = element("strong", name(project));

        title.className = "heff-library-name";

        row.append(checkbox, title);

        if (!individual) {

            const { set, selection } = criteriaSetOf(project);
            const badge = element(
                "span",
                set === SET_SYMPTOMS ? tr("destinations.symptomSelection", { selection: selection.length }) : STANDARD_NAME
            );

            badge.className = "heff-library-set";
            row.appendChild(badge);
        }

        row.appendChild(button(tr("destinations.rename"), () => renameProject(project, current)));

        if (project.id === current.id) {

            row.appendChild(element("span", tr("destinations.active")));

            row.appendChild(button(tr("destinations.duplicate"), () => duplicateProject(project)));

        } else {

            row.appendChild(button(

                tr("destinations.open"),

                () => openProject(project)
            ));

            row.appendChild(button(tr("destinations.duplicate"), () => duplicateProject(project)));

            row.appendChild(button(tr("teacher.delete"), () => {

                if (!confirm(

                    tr("destinations.confirmDelete", { name: name(project) })

                )) return;

                saveLibrary(

                    library().filter(p => p.id !== project.id)
                );

                dialog.close();

                showLibrary();
            }));
        }

        dialog.appendChild(row);
    });

    const bottom = element("div");

    bottom.className = "heff-library-controls";

    const compare = bottom.appendChild(button(

        tr("destinations.compareSelectedDestinations"),

        () => {

            if (selected.size < 2) {

                alert(tr("destinations.minTwoSelected"));

                return;
            }

            const projects = items.filter(
                p => selected.has(p.id)
            );

            dialog.close();

            showComparison(projects);
        }
    ));
    compare.dataset.action = "compare-selected";

    dialog.appendChild(bottom);
}

function createSvg() {

    return document.createElementNS(

        "http://www.w3.org/2000/svg",

        "svg"
    );
}

function renderDiagrams(project, point, radar, triangle) {

    if (individual) {

        renderIndividualRadar(radar, project, point);

        renderIndividualTriangle(triangle, project, point);

    } else {

        renderRadar(

            radar,

            point,

            () => {},

            () => {},

            null
        );

        radar.style.pointerEvents = "none";

        renderTriangle(triangle, point);
    }
}

function criterionValue(project, point, criterion) {

    if (!individual) {

        return point.assessments?.[criterion.id]?.value ?? null;
    }

    const a = project.baselineAssessments?.[criterion.id]?.value;

    const b = point.assessments?.[criterion.id]?.value;

    return Number.isFinite(a) && Number.isFinite(b)

        ? b - a

        : null;
}

function format(value) {

    if (!Number.isFinite(value)) return "–";

    return (value > 0 ? "+" : "") +

        decimal(value.toFixed(1));
}

function renderOverlay(svg, entries) {

    svg.replaceChildren();

    svg.setAttribute("viewBox", "-210 -100 1220 1020");

    svg.setAttribute("font-family", "Arial, sans-serif");

    const max = individual ? 10 : 5;

    function p(index, value) {

        const a = (-90 + (index + 0.5) * 360 / CRITERIA.length) * Math.PI / 180;

        const r = 220 + value / max * 150;

        return {

            x: 400 + r * Math.cos(a),

            y: 400 + r * Math.sin(a)
        };
    }

    for (let i = -5; i <= 5; i++) {

        svg.appendChild(svgNode("circle", {

            cx: 400,

            cy: 400,

            r: 220 + i * 30,

            fill: "none",

            stroke: i === 0 ? "#999999" : "#dddddd",

            "stroke-width": i === 0 ? 2 : 1
        }));
    }

    CRITERIA.forEach((criterion, index) => {

        const inner = p(index, -max);

        const outer = p(index, max);

        svg.appendChild(svgNode("line", {

            x1: inner.x,

            y1: inner.y,

            x2: outer.x,

            y2: outer.y,

            stroke: "#cccccc"
        }));

        const a = (-90 + (index + 0.5) * 360 / CRITERIA.length) * Math.PI / 180;

        const x = 400 + 405 * Math.cos(a);

        const y = 400 + 405 * Math.sin(a);

        const anchor = Math.cos(a) > 0.15

            ? "start"

            : Math.cos(a) < -0.15

                ? "end"

                : "middle";

        const words = criterion.name.split(" ");

        const lines = [];

        let current = "";

        words.forEach(word => {

            if ((current + " " + word).length > 23 && current) {

                lines.push(current);

                current = word;

            } else {

                current += (current ? " " : "") + word;
            }
        });

        if (current) lines.push(current);

        const label = svgNode("text", {

            x,

            y: Math.sin(a) < -0.5

                ? y - (lines.length - 1) * 18

                : y,

            "text-anchor": anchor,

            "font-size": 15,

            fill: "#444444",

            stroke: "#ffffff",

            "stroke-width": 6,

            "paint-order": "stroke fill"
        });

        lines.forEach((line, i) => {

            label.appendChild(svgNode("tspan", {

                x,

                dy: i ? 18 : 0

            }, line));
        });

        svg.appendChild(label);
    });

    entries.forEach((entry, seriesIndex) => {

        const color = colors[seriesIndex];

        const values = CRITERIA.map(c =>

            criterionValue(entry.project, entry.point, c)
        );

        values.forEach((value, index) => {

            if (!Number.isFinite(value)) return;

            const next = values[(index + 1) % values.length];

            if (Number.isFinite(next)) {

                const points = Array.from(

                    { length: 25 },

                    (_, i) => {

                        const t = i / 24;

                        const pos = p(

                            index + t,

                            value + (next - value) * t
                        );

                        return `${pos.x},${pos.y}`;
                    }
                );

                svg.appendChild(svgNode("polyline", {

                    points: points.join(" "),

                    fill: "none",

                    stroke: color,

                    "stroke-width": 3
                }));
            }

            const pos = p(index, value);

            const dot = svgNode("circle", {

                cx: pos.x,

                cy: pos.y,

                r: 6,

                fill: color
            });

            dot.appendChild(svgNode(

                "title",

                {},

                name(entry.project) + ": " + format(value)
            ));

            svg.appendChild(dot);
        });

        svg.appendChild(svgNode("text", {

            x: -160,

            y: 840 + seriesIndex * 22,

            "font-size": 16,

            "font-weight": 600,

            fill: color

        }, name(entry.project) + " · " +

            (entry.point.year ?? tr("timeline.noYear"))));
    });

    [-max, 0, max].forEach(value => {

        const pos = p(0, value);

        svg.appendChild(svgNode("text", {

            x: pos.x + 10,

            y: pos.y,

            "font-size": 12,

            fill: "#777777"

        }, String(value)));
    });
}

function showComparison(projects) {

    // Zuerst klären, ob die Projekte überhaupt vergleichbar sind (gleiches Kriterien-Set); dabei wird nichts verändert.
    const plan = comparisonPlan(projects, { individual, name });

    const dialog = openDialog();

    titleDialog(dialog, tr("destinations.comparisonOfDestinations"));

    if (!plan.ok) {

        const reason = element("p", plan.reason);

        reason.className = "heff-library-reason";
        reason.setAttribute("role", "alert");

        const refusal = element("div");

        refusal.className = "heff-library-controls";

        refusal.append(
            button(tr("destinations.backToLibrary"), () => {
                dialog.close();
                showLibrary();
            }),
            button(tr("teacher.close"), () => dialog.close())
        );

        dialog.append(reason, refusal);

        return;
    }

    const controls = element("div");

    controls.className = "heff-library-controls";

    const mode = element("select");

    mode.append(

        new Option(tr("destinations.sideBySide"), "side"),

        new Option(tr("destinations.overlay"), "overlay")
    );

    controls.appendChild(mode);

    const entries = projects.map(project => ({

        project,

        point: activePoint(project)
    }));

    const yearControls = element("div");

    yearControls.className = "heff-library-controls";

    entries.forEach(entry => {

        const label = element("label", name(entry.project) + ": ");

        const select = element("select");

        [...entry.project.timepoints]

            .sort((a, b) =>

                (a.year ?? Infinity) - (b.year ?? Infinity)

            ).forEach(point => {

                select.appendChild(new Option(

                    String(point.year ?? tr("timeline.noYear")),

                    point.id
                ));
            });

        select.value = entry.point.id;

        select.onchange = () => {

            entry.point = entry.project.timepoints.find(

                p => p.id === select.value
            );

            render();
        };

        label.appendChild(select);

        yearControls.appendChild(label);
    });

    const output = element("div");

    const overlay = createSvg();

    overlay.classList.add("heff-overlay");

    // Die Darstellung läuft mit dem Set des Vergleichs; danach gilt wieder das aktive Set.
    function render() {

        withSet(plan, renderContent);
    }

    function renderContent() {

        output.replaceChildren();

        const notice = element(

            "p",

            tr("destinations.comparabilityNote")
        );

        output.appendChild(notice);

        if (plan.note) output.appendChild(element("p", plan.note));

        if (mode.value === "overlay") {

            output.appendChild(element(

                "h3",

                tr("destinations.comparisonOfDevelopments")
            ));

            renderOverlay(overlay, entries);

            output.appendChild(overlay);

        } else {

            const grid = element("div");

            grid.className = "heff-comparison-grid";

            entries.forEach(entry => {

                const card = element("section");

                card.className = "heff-comparison-card";

                card.appendChild(element(

                    "h3",

                    name(entry.project)
                ));

                card.appendChild(element(

                    "p",

                    (entry.project.baselineYear ?? "–") +

                    " → " + (entry.point.year ?? "–")
                ));

                const radar = createSvg();

                const triangle = createSvg();

                renderDiagrams(

                    entry.project,

                    entry.point,

                    radar,

                    triangle
                );

                card.append(

                    radar,

                    element("h3", tr("rating.triangle")),

                    triangle
                );

                grid.appendChild(card);
            });

            output.appendChild(grid);
        }

        const scroll = element("div");

        scroll.className = "heff-comparison-scroll";

        const table = element("table");

        table.className = "heff-comparison-table";

        const heading = element("tr");

        heading.appendChild(element("th", tr("destinations.dimension")));

        entries.forEach(entry => {

            heading.appendChild(element(

                "th",

                name(entry.project)
            ));
        });

        table.appendChild(heading);

        DIMENSIONS.forEach(dimension => {

            const row = element("tr");

            row.appendChild(element("th", dimension.name));

            const ofDimension = plan.criteria.filter(c => c.dimension === dimension.id);

            entries.forEach(entry => {

                const values = ofDimension.map(c =>
                    criterionValue(entry.project, entry.point, c)
                ).filter(Number.isFinite);

                const average = values.length

                    ? values.reduce((a, b) => a + b, 0) /

                        values.length

                    : null;

                row.appendChild(element(

                    "td",

                    format(average) +

                    ` (${values.length}/${ofDimension.length})`
                ));
            });

            table.appendChild(row);
        });

        scroll.appendChild(table);

        output.appendChild(element(

            "h3",

            tr("destinations.meanPerDimension")
        ));

        output.appendChild(scroll);
    }

    mode.onchange = render;

    controls.append(

        button("PNG", () => exportOverlay("png")),

        button("SVG", () => exportOverlay("svg")),

        withAction("comparison-export", button(tr("destinations.pdfPrint"), () => {

            document.body.classList.add(

                "heff-comparison-print"
            );

            try {

                const table = output.querySelector("table");
                savePdf(tr("destinations.comparisonOfDestinations"), { title: tr("destinations.comparisonOfDestinations"), svg: overlay, table });

            } finally {

                document.body.classList.remove(

                    "heff-comparison-print"
                );
            }
        })),

        button(tr("teacher.close"), () => dialog.close())
    );

    async function exportOverlay(format) {

        try {

            await withSet(plan, async () => {

                renderOverlay(overlay, entries);

                await exportIndividualGraphic(
                    overlay,
                    { destination: tr("destinations.comparisonOfDestinations") + "-" + variant },
                    format,
                    tr("destinations.comparisonOfDevelopments")
                );
            });

        } catch (error) {

            alert(error.message);
        }
    }

    dialog.append(

        controls,

        yearControls,

        output
    );

    render();
}

const header = document.querySelector(".header");

if (header) {

    const destinationsButton = button(
        tr("classes.myDestinations"),
        showLibrary
    );

    destinationsButton.dataset.feature = "library";
    destinationsButton.id = "library-button";

    // Vor „Projekt zurücksetzen“ einfügen, damit die Tab-Reihenfolge der
    // sichtbaren Reihenfolge entspricht (Zurücksetzen steht immer zuletzt).
    const resetButton = header.querySelector("#reset-project");

    if (resetButton) resetButton.before(destinationsButton); else header.appendChild(destinationsButton);
}
