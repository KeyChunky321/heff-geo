import { onStyleChange } from "./diagram-settings.js";

import { CRITERIA, DIMENSIONS } from "./criteria.js";

import {
    createIndividualProject,
    createIndividualTimepoint,
    getIndividualActiveTimepoint,
    setIndividualValue,
    calculateDevelopment
} from "./individual-model.js";

import {
    loadIndividualProject,
    saveIndividualProject
} from "./individual-storage.js";

import {
    renderIndividualRadar,
    renderIndividualTriangle,
    renderIndividualChart,
    svgNode,
    scoreText
} from "./individual-graphics.js";

import {
    exportIndividualProject,
    importIndividualProject,
    exportIndividualGraphic,
    printIndividualReport
} from "./individual-export.js";

import { METHODOLOGY } from "./methodology.js";

import "./individual-style.js";

const $ = id => document.getElementById(id);

const app = $("individual-app");
const status = $("save-status");

let project;

try {

    project = loadIndividualProject();

} catch (error) {

    status.textContent = error.message;
    status.classList.add("save-error");

    throw error;
}

let selected = CRITERIA[0].id;
let layer = "comparison";
let mode = "edit";

let undoStack = [];
let redoStack = [];

let dragSnapshot = null;

let playing = false;
let frameId = null;
let animationPosition = 0;
let previousFrame = null;

let guideOpen = false;

function activePoint() {

    return getIndividualActiveTimepoint(project);
}

function assessment() {

    return layer === "baseline"

        ? project.baselineAssessments[selected]

        : activePoint().assessments[selected];
}

function persist() {

    const success = saveIndividualProject(project);

    status.textContent = success
        ? "Lokal gespeichert"
        : "Speichern fehlgeschlagen";

    status.classList.toggle("save-error", !success);

    return success;
}

function snapshot() {

    return JSON.stringify(project);
}

function remember(before = snapshot()) {

    undoStack.push(before);

    if (undoStack.length > 100) undoStack.shift();

    redoStack = [];

    updateHistory();
}

function updateHistory() {

    if (!$("b-undo")) return;

    $("b-undo").disabled = !undoStack.length || !!dragSnapshot;
    $("b-redo").disabled = !redoStack.length || !!dragSnapshot;
}

function restore(stack, opposite) {

    if (!stack.length || dragSnapshot) return;

    opposite.push(snapshot());

    project = JSON.parse(stack.pop());

    persist();

    renderAll();
}

function changeProject(action) {

    remember();

    action();

    persist();

    renderAll();
}

// ======================================
// BENUTZEROBERFLÄCHE
// ======================================

app.innerHTML = `

    <nav class="mode-navigation b-navigation">

        <button data-mode="edit">Bearbeitungsmodus</button>

        <button data-mode="animation">Animationsmodus</button>

        <button data-mode="chart">Verlaufsanalyse</button>

        <button data-mode="presentation">Präsentation</button>

    </nav>

    <section class="intro">

        <h1>Individuelle Zustandsentwicklung</h1>

        <p>
            HEFF-Individualmodell · Variante B
        </p>

    </section>

    <section class="panel b-project-settings">

        <div class="field">

            <label for="b-destination">Destination</label>

            <input id="b-destination" type="text">

        </div>

        <div class="field">

            <label for="b-baseline-year">Ausgangsjahr</label>

            <input id="b-baseline-year" type="number" step="1">

        </div>

        <div class="field">

            <label for="b-comparison-year">Untersuchungsjahr</label>

            <input id="b-comparison-year" type="number" step="1">

        </div>

    </section>

    <section id="b-edit-view">

        <div class="workspace">

            <section class="panel diagram-panel">

                <div class="diagram-header">

                    <h2>HEFF-Individualmodell</h2>

                    <div class="history-controls">

                        <button id="b-undo" title="Rückgängig">↶</button>

                        <button id="b-redo" title="Wiederholen">↷</button>

                    </div>

                </div>

                <div class="b-layers">

                    <button id="b-baseline-layer">

                        Ausgangssituation bearbeiten

                    </button>

                    <button id="b-comparison-layer">

                        Untersuchungsjahr bearbeiten

                    </button>

                </div>

                <p id="b-progress" class="hint"></p>

                <svg id="b-radar"></svg>

                <div class="legend">

                    <span>● Ausgangssituation (grau)</span>

                    <span>● Untersuchungsjahr (schwarz)</span>

                    <span class="positive">━ Verbesserung</span>

                    <span class="negative">━ Verschlechterung</span>

                    <span>○ Nicht bewertet</span>

                </div>

                <p class="hint">
                    Graue Untersuchungsverläufe können auch
                    auf fehlende Ausgangsbewertungen hinweisen.
                </p>

            </section>

            <section class="panel assessment-panel">

                <h2>Bewertung</h2>

                <select id="b-criterion"></select>

                <h3 id="b-criterion-name"></h3>

                <p id="b-assessment-year" class="hint"></p>

                <div class="field">

                    <label for="b-score">Zustandsbewertung</label>

                    <select id="b-score"></select>

                </div>

                <div class="b-score-summary">

                    <div>
                        <small>Ausgangswert</small>
                        <strong id="b-base-value"></strong>
                    </div>

                    <div>
                        <small>Untersuchungswert</small>
                        <strong id="b-current-value"></strong>
                    </div>

                    <div>
                        <small>Entwicklung</small>
                        <strong id="b-difference"></strong>
                    </div>

                </div>

                <details id="b-guide">

                    <summary>ⓘ Bewertungshilfe</summary>

                    <div id="b-guide-content"></div>

                </details>

                <div class="field">

                    <label id="b-situation-label"
                           for="b-situation">Situation</label>

                    <textarea id="b-situation" rows="4"></textarea>

                </div>

                <div class="field">

                    <label for="b-justification">Begründung</label>

                    <textarea id="b-justification" rows="4"></textarea>

                </div>

                <div class="field">

                    <label for="b-sources">
                        Quellen – eine Quelle pro Zeile
                    </label>

                    <textarea id="b-sources" rows="3"></textarea>

                </div>

            </section>

        </div>

        <section class="panel">

            <h2>Nachhaltigkeitsentwicklungsdreieck</h2>

            <svg id="b-triangle"></svg>

            <p class="hint">
                Tatsächliche mittlere Zustandsveränderung:
                −10 bis +10.
                Nur vollständig bewertete Kriterienpaare
                werden berücksichtigt.
            </p>

        </section>

        <section class="panel">

            <h2>Zeitliche Entwicklung</h2>

            <div id="b-years"></div>

            <div class="b-controls">

                <input id="b-new-year"
                       type="number"
                       step="1"
                       placeholder="Neues Untersuchungsjahr">

                <button id="b-add-year">Jahr hinzufügen</button>

                <button id="b-delete-year">Jahr löschen</button>

            </div>

            <label class="b-checkbox">

                <input id="b-copy-year" type="checkbox">

                Vorherige Bewertungen und Notizen übernehmen

            </label>

        </section>

    </section>

    <section id="b-animation-view" hidden>

        <section class="panel">

            <h2 id="b-animation-year"></h2>

            <p id="b-animation-status" class="hint"></p>

            <input id="b-animation-slider"
                   type="range"
                   min="0"
                   max="1000"
                   value="0">

            <div class="b-controls">

                <button id="b-animation-start">Zum Anfang</button>

                <button id="b-play">Abspielen</button>

                <button id="b-animation-end">Zum Ende</button>

                <select id="b-speed">

                    <option value="0.5">0,5×</option>
                    <option value="1" selected>1×</option>
                    <option value="2">2×</option>
                    <option value="5">5×</option>

                </select>

            </div>

        </section>

        <div class="b-animation-diagrams">

            <section class="panel">

                <h2>HEFF-Individualmodell</h2>

                <svg id="b-animation-radar"></svg>

            </section>

            <section class="panel">

                <h2>Nachhaltigkeitsentwicklung</h2>

                <svg id="b-animation-triangle"></svg>

            </section>

        </div>

    </section>

    <section id="b-chart-view" hidden>

        <section class="panel">

            <h2>Zeitliche Entwicklung</h2>

            <div class="b-controls">

                <select id="b-chart-type">

                    <option value="dimensions">
                        Nachhaltigkeitsdimensionen
                    </option>

                    <option value="criterion">
                        Einzelnes Kriterium
                    </option>

                </select>

                <select id="b-chart-criterion" hidden></select>

            </div>

            <svg id="b-chart"></svg>

            <p class="hint">

                Die Grafik zeigt Zustandsdifferenzen.
                Fehlende Bewertungen unterbrechen den Verlauf.

                Bei Dimensionswerten kann sich die Zahl
                berücksichtigter Kriterien zwischen Jahren ändern.

            </p>

        </section>

    </section>

    <section id="b-presentation-view" hidden>

        <section class="panel">

            <h2>Präsentation konfigurieren</h2>

            <label for="b-presentation-year">
                Untersuchungsjahr
            </label>

            <select id="b-presentation-year"></select>

            <div class="b-controls">

                <label class="b-checkbox">

                    <input id="b-show-base" type="checkbox" checked>

                    Ausgangssituation

                </label>

                <label class="b-checkbox">

                    <input id="b-show-current" type="checkbox" checked>

                    Untersuchungssituation

                </label>

                <label class="b-checkbox">

                    <input id="b-show-reasons" type="checkbox" checked>

                    Begründungen

                </label>

            </div>

            <details>

                <summary>Kriterien auswählen</summary>

                <div id="b-presentation-selection"></div>

            </details>

        </section>

        <section class="panel">

            <h2 id="b-presentation-title"></h2>

            <svg id="b-presentation-radar"></svg>

            <div id="b-presentation-notes"></div>

            <h2>Nachhaltigkeitsentwicklungsdreieck</h2>

            <svg id="b-presentation-triangle"></svg>

        </section>

    </section>

    <input id="b-import-file"
           type="file"
           accept=".json,application/json"
           hidden>
`;

// ======================================
// KOPFZEILE UND HAUPTMENÜ
// ======================================

const header = document.querySelector(".header");

function button(text, action) {

    const node = document.createElement("button");

    node.type = "button";
    node.textContent = text;

    node.addEventListener("click", action);

    return node;
}

const menu = document.createElement("dialog");

menu.id = "b-menu";

menu.innerHTML = `

    <div class="diagram-header">

        <h2>HEFF</h2>

        <button id="b-close-menu">×</button>

    </div>

    <p class="hint">MODELLVARIANTEN</p>

    <button id="b-standard">HEFF-Standardmodell</button>

    <button id="b-individual" aria-current="page">
        HEFF-Individualmodell · Aktiv
    </button>

    <p class="hint">HINTERGRUND</p>

    <button data-info="Über das HEFF-Modell">
        Über das HEFF-Modell
    </button>

    <button data-info="Methodik">Methodik</button>

    <button data-info="Bewertungskriterien">
        Bewertungskriterien
    </button>

    <button data-info="Grenzen des Modells">
        Grenzen des Modells
    </button>

    <p class="hint">WEITERES</p>

    <button data-info="Bedienungsanleitung">
        Bedienungsanleitung
    </button>

    <button data-info="Feedback & Support">
        Feedback & Support
    </button>

    <button data-info="Sprache">Sprache</button>

    <button data-info="Impressum & Datenschutz">
        Impressum & Datenschutz
    </button>
`;

document.body.appendChild(menu);

const menuButton = button("☰", () => menu.showModal());

menuButton.setAttribute("aria-label", "Hauptmenü öffnen");

header.querySelector(".brand").before(menuButton);

$("b-close-menu").onclick = () => menu.close();

$("b-individual").onclick = () => menu.close();

$("b-standard").onclick = () => {

    if (persist()) location.href = "./index.html";
};

menu.querySelectorAll("[data-info]").forEach(node => {

    node.onclick = () => {

        menu.close();

        const dialog = document.createElement("dialog");

        const heading = document.createElement("h2");

        heading.textContent = node.dataset.info;

        const paragraph = document.createElement("p");

        paragraph.textContent =
            "Dieser Informationsbereich wird später ausgearbeitet.";

        dialog.append(

            heading,
            paragraph,

            button("Schließen", () => dialog.close())
        );

        dialog.addEventListener("close", () => dialog.remove());

        document.body.appendChild(dialog);

        dialog.showModal();
    };
});

header.append(

    button("Projekt öffnen", () => $("b-import-file").click()),

    button("Projekt speichern", () => exportIndividualProject(project)),

    button("Darstellung exportieren", openExport),

    button("Projekt zurücksetzen", () => {

        if (!confirm("Das Individualprojekt wirklich zurücksetzen?")) {

            return;
        }

        stopAnimation();

        changeProject(() => {

            project = createIndividualProject();
        });

        showMode("edit");
    })
);

// ======================================
// BEWERTUNGSBEREICH
// ======================================

CRITERIA.forEach(criterion => {

    ["b-criterion", "b-chart-criterion"].forEach(id => {

        const option = document.createElement("option");

        option.value = criterion.id;
        option.textContent = criterion.name;

        $(id).appendChild(option);
    });

    const label = document.createElement("label");

    label.className = "b-checkbox";

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.checked = true;
    checkbox.value = criterion.id;

    checkbox.onchange = renderPresentation;

    label.append(checkbox, document.createTextNode(criterion.name));

    $("b-presentation-selection").appendChild(label);
});

$("b-score").appendChild(new Option("Nicht bewertet", ""));

for (let value = -5; value <= 5; value++) {

    $("b-score").appendChild(
        new Option(scoreText(value), String(value))
    );
}

function renderAssessment() {

    const criterion = CRITERIA.find(c => c.id === selected);

    const a = assessment();

    $("b-criterion").value = selected;

    $("b-criterion-name").textContent = criterion.name;

    $("b-criterion-name").style.color = DIMENSIONS.find(
        d => d.id === criterion.dimension
    ).color;

    $("b-assessment-year").textContent =

        layer === "baseline"

            ? "Ausgangssituation · " +
                (project.baselineYear ?? "Ohne Jahreszahl")

            : "Untersuchungssituation · " +
                (activePoint().year ?? "Ohne Jahreszahl");

    $("b-score").value = a.value ?? "";

    $("b-situation").value = a.situation;

    $("b-justification").value = a.justification;

    $("b-sources").value = a.sources.join("\n");

    $("b-situation-label").textContent =

        layer === "baseline"

            ? "Ausgangssituation"

            : "Situation im Untersuchungsjahr";

    $("b-base-value").textContent = scoreText(
        project.baselineAssessments[selected].value
    );

    $("b-current-value").textContent = scoreText(
        activePoint().assessments[selected].value
    );

    const difference = calculateDevelopment(
        project, activePoint(), selected
    );

    $("b-difference").textContent = scoreText(difference);

    $("b-difference").style.color =

        difference > 0 ? "#29864f" :

        difference < 0 ? "#c74444" : "#737b85";

    $("b-guide").open = guideOpen;

    const guide = $("b-guide-content");

    guide.replaceChildren();

    const data = METHODOLOGY[selected] ?? {
        definition: "",
        indicators: [],
        sources: [],
        positive: [],
        negative: []
    };

    function add(tag, text) {

        const element = document.createElement(tag);

        element.textContent = text;

        guide.appendChild(element);
    }

    add("p", "Mögliche Untersuchungsindikatoren:");

    data.indicators.forEach(item => add("p", "• " + item));

    add("h4", "Mögliche Datenquellen");

    data.sources.forEach(item => add("p", "• " + item));

    add("h4", "Vorläufige Zustandsskala");

    add("p", "+5: sehr günstiger Zustand");

    add("p", "0: mittlerer bzw. neutraler Zustand");

    add("p", "−5: sehr ungünstiger Zustand");

    add("p",
        "Kriterienspezifische Zustandsmaßstäbe " +
        "werden noch ausgearbeitet."
    );
}

$("b-guide").ontoggle = () => {

    guideOpen = $("b-guide").open;
};

function selectCriterion(id) {

    if (selected !== id) guideOpen = false;

    selected = id;

    renderAssessment();

    renderEditGraphics();
}

$("b-criterion").onchange = event => {

    selectCriterion(event.target.value);
};

$("b-score").onchange = event => {

    changeProject(() => {

        setIndividualValue(

            project,

            selected,

            event.target.value === ""
                ? null : Number(event.target.value),

            layer
        );
    });
};

[
    ["b-situation", "situation"],
    ["b-justification", "justification"],
    ["b-sources", "sources"]

].forEach(([id, field]) => {

    let before = null;

    $(id).onfocus = () => {

        before = snapshot();
    };

    $(id).oninput = event => {

        assessment()[field] = field === "sources"

            ? event.target.value.split("\n")

            : event.target.value;

        persist();
    };

    $(id).onblur = () => {

        if (before && before !== snapshot()) {

            remember(before);
        }

        before = null;
    };
});

function changeLayer(value) {

    if (dragSnapshot) return;

    layer = value;

    renderAll();
}

$("b-baseline-layer").onclick = () => changeLayer("baseline");

$("b-comparison-layer").onclick = () => changeLayer("comparison");

$("b-undo").onclick = () => restore(undoStack, redoStack);

$("b-redo").onclick = () => restore(redoStack, undoStack);

// ======================================
// DIAGRAMME IM BEARBEITUNGSMODUS
// ======================================

function renderEditGraphics() {

    renderIndividualRadar(

        $("b-radar"),
        project,
        activePoint(),

        {

            layer,
            selected,
            editable: true,

            onSelect: selectCriterion,

            onStart: () => {

                dragSnapshot = snapshot();

                updateHistory();
            },

            onChange: (id, value) => {

                setIndividualValue(project, id, value, layer);

                persist();

                renderAssessment();

                renderEditGraphics();
            },

            onEnd: () => {

                if (
                    dragSnapshot &&
                    dragSnapshot !== snapshot()
                ) {

                    remember(dragSnapshot);
                }

                dragSnapshot = null;

                updateHistory();
            }
        }
    );

    renderIndividualTriangle(
        $("b-triangle"), project, activePoint()
    );

    const baseCount = CRITERIA.filter(c =>

        Number.isFinite(project.baselineAssessments[c.id].value)

    ).length;

    const currentCount = CRITERIA.filter(c =>

        Number.isFinite(activePoint().assessments[c.id].value)

    ).length;

    const pairs = CRITERIA.filter(c =>

        Number.isFinite(
            calculateDevelopment(project, activePoint(), c.id)
        )

    ).length;

    $("b-progress").textContent =

        `Ausgang: ${baseCount}/${CRITERIA.length} · ` +

        `Untersuchung: ${currentCount}/${CRITERIA.length} · ` +

        `Vergleichbar: ${pairs}/${CRITERIA.length}`;
}

// ======================================
// PROJEKTEINSTELLUNGEN UND ZEITACHSE
// ======================================

$("b-destination").oninput = event => {

    project.destination = event.target.value;

    persist();
};

function readYear(input) {

    if (input.value === "") return null;

    const value = Number(input.value);

    return Number.isSafeInteger(value) ? value : NaN;
}

function updateYears() {

    const base = readYear($("b-baseline-year"));

    const current = readYear($("b-comparison-year"));

    const others = project.timepoints.filter(
        p => p.id !== project.activeTimepointId
    );

    const invalid =

        Number.isNaN(base) ||

        Number.isNaN(current) ||

        (
            current !== null &&
            others.some(p => p.year === current)
        ) ||

        (
            base !== null &&
            current !== null &&
            current <= base
        ) ||

        (
            base !== null &&
            others.some(p => p.year !== null && p.year <= base)
        );

    if (invalid) {

        alert("Bitte überprüfe die Jahresfolge.");

        renderAll();

        return;
    }

    changeProject(() => {

        project.baselineYear = base;

        activePoint().year = current;
    });
}

$("b-baseline-year").onchange = updateYears;

$("b-comparison-year").onchange = updateYears;

function sortedPoints() {

    return [...project.timepoints].sort(

        (a, b) => (a.year ?? Infinity) - (b.year ?? Infinity)
    );
}

function renderTimeline() {

    const container = $("b-years");

    container.replaceChildren();

    sortedPoints().forEach(point => {

        const node = button(

            String(point.year ?? "Ohne Jahreszahl"),

            () => {

                project.activeTimepointId = point.id;

                layer = "comparison";

                persist();

                renderAll();
            }
        );

        node.classList.toggle(
            "b-active",
            point.id === project.activeTimepointId
        );

        container.appendChild(node);
    });

    $("b-delete-year").disabled = project.timepoints.length <= 1;

    const select = $("b-presentation-year");

    const previous = select.value;

    select.replaceChildren();

    sortedPoints().forEach(point => {

        select.appendChild(new Option(

            String(point.year ?? "Ohne Jahreszahl"),

            point.id
        ));
    });

    select.value = project.timepoints.some(p => p.id === previous)

        ? previous

        : project.activeTimepointId;
}

$("b-add-year").onclick = () => {

    const year = readYear($("b-new-year"));

    if (
        !Number.isSafeInteger(year) ||

        (
            project.baselineYear !== null &&
            year <= project.baselineYear
        ) ||

        project.timepoints.some(p => p.year === year)
    ) {

        alert("Bitte gib ein gültiges, neues Untersuchungsjahr ein.");

        return;
    }

    changeProject(() => {

        const point = createIndividualTimepoint(year);

        if ($("b-copy-year").checked) {

            const previous = sortedPoints()

                .filter(p => p.year !== null && p.year < year)

                .pop();

            if (previous) {

                point.assessments = JSON.parse(
                    JSON.stringify(previous.assessments)
                );
            }
        }

        project.timepoints.push(point);

        project.activeTimepointId = point.id;

        layer = "comparison";

        $("b-new-year").value = "";
    });
};

$("b-delete-year").onclick = () => {

    if (project.timepoints.length <= 1) return;

    if (!confirm("Dieses Untersuchungsjahr wirklich löschen?")) return;

    changeProject(() => {

        project.timepoints = project.timepoints.filter(

            p => p.id !== project.activeTimepointId
        );

        project.activeTimepointId = sortedPoints()[0].id;
    });
};

// ======================================
// ANIMATION
// ======================================

function animationPoints() {

    const points = sortedPoints().filter(
        p => Number.isInteger(p.year)
    );

    if (Number.isInteger(project.baselineYear)) {

        points.unshift({

            id: "baseline",

            year: project.baselineYear,

            assessments: project.baselineAssessments
        });
    }

    return points;
}

function renderAnimation() {

    const points = animationPoints();

    if (points.length < 2) {

        $("b-animation-year").textContent =
            "Mindestens zwei Zeitpunkte erforderlich";

        $("b-animation-status").textContent =
            "Lege weitere Untersuchungsjahre fest.";

        $("b-play").disabled = true;

        $("b-animation-radar").replaceChildren();
        $("b-animation-triangle").replaceChildren();

        return;
    }

    $("b-play").disabled = false;

    const first = points[0].year;

    const last = points[points.length - 1].year;

    const year = first + (last - first) * animationPosition;

    let left = points[0];
    let right = points[points.length - 1];

    for (let i = 0; i < points.length - 1; i++) {

        if (year >= points[i].year && year <= points[i + 1].year) {

            left = points[i];

            right = points[i + 1];

            break;
        }
    }

    const exact = points.find(p => Math.abs(p.year - year) < 1e-7);

    let preview = exact;

    if (!preview) {

        const t = (year - left.year) / (right.year - left.year);

        preview = {

            year,

            assessments: Object.fromEntries(

                CRITERIA.map(c => {

                    const a = left.assessments[c.id].value;
                    const b = right.assessments[c.id].value;

                    return [c.id, {

                        value: Number.isFinite(a) && Number.isFinite(b)

                            ? a + (b - a) * t

                            : null
                    }];
                })
            )
        };
    }

    $("b-animation-year").textContent =

        "Jahr " + Math.floor(year + 1e-7);

    $("b-animation-status").textContent =

        exact

            ? "Festgelegter Untersuchungszeitpunkt"

            : "Interpolierte Zwischenwerte – keine erhobenen Bewertungen";

    $("b-animation-slider").value =
        Math.round(animationPosition * 1000);

    renderIndividualRadar(
        $("b-animation-radar"), project, preview
    );

    renderIndividualTriangle(
        $("b-animation-triangle"), project, preview
    );

    if (!exact) {

        $("b-animation-radar")
            .querySelectorAll("title")
            .forEach(node => node.remove());

        $("b-animation-triangle")
            .querySelectorAll("text")
            .forEach(node => {

                if (/^[+-]?\d+,\d$/.test(node.textContent)) {

                    node.remove();
                }
            });
    }
}

function stopAnimation() {

    playing = false;

    previousFrame = null;

    cancelAnimationFrame(frameId);

    $("b-play").textContent = "Abspielen";
}

function animate(now) {

    if (!playing) return;

    if (previousFrame !== null) {

        animationPosition = Math.min(

            1,

            animationPosition +

            (now - previousFrame) / 12000 *

            Number($("b-speed").value)
        );
    }

    previousFrame = now;

    renderAnimation();

    if (animationPosition >= 1) {

        stopAnimation();

        return;
    }

    frameId = requestAnimationFrame(animate);
}

$("b-play").onclick = () => {

    if (playing) {

        stopAnimation();

        return;
    }

    if (animationPosition >= 1) animationPosition = 0;

    playing = true;

    previousFrame = null;

    $("b-play").textContent = "Pause";

    frameId = requestAnimationFrame(animate);
};

$("b-animation-slider").oninput = event => {

    stopAnimation();

    animationPosition = Number(event.target.value) / 1000;

    renderAnimation();
};

$("b-animation-start").onclick = () => {

    stopAnimation();

    animationPosition = 0;

    renderAnimation();
};

$("b-animation-end").onclick = () => {

    stopAnimation();

    animationPosition = 1;

    renderAnimation();
};

// ======================================
// VERLAUFSANALYSE
// ======================================

function renderChart() {

    const type = $("b-chart-type").value;

    $("b-chart-criterion").hidden = type !== "criterion";

    renderIndividualChart(

        $("b-chart"),

        project,

        type,

        $("b-chart-criterion").value
    );
}

$("b-chart-type").onchange = renderChart;

$("b-chart-criterion").onchange = renderChart;

// ======================================
// PRÄSENTATION
// ======================================

function renderPresentation() {

    const point = project.timepoints.find(

        p => p.id === $("b-presentation-year").value

    ) || activePoint();

    $("b-presentation-title").textContent =

        (project.destination || "Unbenannte Destination") +

        " · " + (point.year ?? "Ohne Jahreszahl");

    const svg = $("b-presentation-radar");

    renderIndividualRadar(svg, project, point);

    renderIndividualTriangle(

        $("b-presentation-triangle"), project, point
    );

    const selectedIds = Array.from(

        $("b-presentation-selection")
            .querySelectorAll("input:checked")

    ).map(input => input.value);

    const notes = $("b-presentation-notes");

    notes.replaceChildren();

    const entries = [];

    CRITERIA.forEach((criterion, index) => {

        if (!selectedIds.includes(criterion.id)) return;

        const base = project.baselineAssessments[criterion.id];

        const current = point.assessments[criterion.id];

        const texts = [];

        if ($("b-show-base").checked && base.situation.trim()) {

            texts.push(["Ausgang", base.situation]);
        }

        if ($("b-show-current").checked && current.situation.trim()) {

            texts.push(["Situation", current.situation]);
        }

        if ($("b-show-reasons").checked) {

            if (base.justification.trim()) {

                texts.push(["Ausgangsbegründung", base.justification]);
            }

            if (current.justification.trim()) {

                texts.push(["Begründung", current.justification]);
            }
        }

        if (!texts.length) return;

        const color = DIMENSIONS.find(
            d => d.id === criterion.dimension
        ).color;

        const card = document.createElement("article");

        card.className = "b-note";

        card.style.borderLeftColor = color;

        const heading = document.createElement("h3");

        heading.textContent = criterion.name;

        card.appendChild(heading);

        texts.forEach(([label, text]) => {

            const title = document.createElement("strong");

            title.textContent = label;

            const paragraph = document.createElement("p");

            paragraph.textContent = text;

            card.append(title, paragraph);
        });

        notes.appendChild(card);

        const a = (-90 + (index + 0.5) * 360 / CRITERIA.length) * Math.PI / 180;

        const value = current.value;

        const radius = 220 + (value ?? 0) * 30;

        entries.push({

            criterion,
            texts,
            color,

            difference: calculateDevelopment(
                project, point, criterion.id
            ),

            side: Math.cos(a) < 0 ? "left" : "right",

            x: 400 + radius * Math.cos(a),

            y: 400 + radius * Math.sin(a),

            outerX: 400 + 390 * Math.cos(a),

            outerY: 400 + 390 * Math.sin(a)
        });
    });

    if (!entries.length) return;

    const left = entries.filter(e => e.side === "left")
        .sort((a, b) => a.y - b.y);

    const right = entries.filter(e => e.side === "right")
        .sort((a, b) => a.y - b.y);

    const height = Math.max(
        1020,
        Math.max(left.length, right.length) * 175 + 60
    );

    svg.setAttribute(

        "viewBox",

        `-650 ${400 - height / 2} 2100 ${height}`
    );

    const lines = svgNode("g");

    const boxes = svgNode("g");

    function renderSide(items, isLeft) {

        items.forEach((entry, index) => {

            const x = isLeft ? -630 : 1110;

            const y = 400 - items.length * 175 / 2 + index * 175;

            const edge = isLeft ? x + 320 : x;

            const lane = isLeft ? -210 - index * 5 : 1010 + index * 5;

            lines.appendChild(svgNode("polyline", {

                points: [

                    `${entry.x},${entry.y}`,

                    `${entry.outerX},${entry.outerY}`,

                    `${lane},${entry.outerY}`,

                    `${lane},${y + 75}`,

                    `${edge},${y + 75}`

                ].join(" "),

                fill: "none",

                stroke: entry.color,

                "stroke-width": 2
            }));

            boxes.appendChild(svgNode("rect", {

                x,
                y,
                width: 320,
                height: 150,
                rx: 8,
                fill: "#ffffff",
                stroke: entry.color
            }));

            const heading = entry.criterion.name;

            const words = heading.split(" ");

            const headingLines = [];

            let current = "";

            words.forEach(word => {

                if ((current + " " + word).length > 34 && current) {

                    headingLines.push(current);

                    current = word;

                } else {

                    current += (current ? " " : "") + word;
                }
            });

            if (current) headingLines.push(current);

            let textY = y + 23;

            headingLines.forEach(text => {

                boxes.appendChild(svgNode("text", {

                    x: x + 12,
                    y: textY,
                    "font-size": 15,
                    "font-weight": 700,
                    fill: entry.color

                }, text));

                textY += 18;
            });

            boxes.appendChild(svgNode("text", {

                x: x + 12,
                y: textY,
                "font-size": 14,
                "font-weight": 600,
                fill: "#444444"

            }, "Entwicklung: " + scoreText(entry.difference)));

            textY += 20;

            const content = entry.texts.map(
                ([label, text]) => label + ": " + text
            ).join(" · ").replace(/\s+/g, " ");

            const shortened = content.length > 125

                ? content.slice(0, 124) + "…"

                : content;

            const chunks = shortened.match(/.{1,38}/g) || [];

            chunks.slice(0, 4).forEach(text => {

                boxes.appendChild(svgNode("text", {

                    x: x + 12,
                    y: textY,
                    "font-size": 13,
                    fill: "#333333"

                }, text));

                textY += 16;
            });
        });
    }

    renderSide(left, true);
    renderSide(right, false);

    svg.append(lines, boxes);

    // Beschriftungen mit weißem Hintergrund
    // über den Verbindungslinien halten.

    Array.from(svg.children)

        .filter(node => node.tagName.toLowerCase() === "text")

        .forEach(node => svg.insertBefore(node, boxes));
}

[
    "b-presentation-year",
    "b-show-base",
    "b-show-current",
    "b-show-reasons"

].forEach(id => $(id).onchange = renderPresentation);

// ======================================
// IMPORT UND EXPORT
// ======================================

$("b-import-file").onchange = async event => {

    const file = event.target.files[0];

    if (!file) return;

    try {

        const imported = await importIndividualProject(file);

        if (!confirm("Das aktuelle Individualprojekt ersetzen?")) {

            return;
        }

        stopAnimation();

        if (!saveIndividualProject(imported)) {

            throw new Error("Projekt konnte nicht gespeichert werden.");
        }

        project = imported;

        undoStack = [];
        redoStack = [];

        showMode("edit");

        renderAll();

        persist();

    } catch (error) {

        alert(error.message);

    } finally {

        event.target.value = "";
    }
};

function openExport() {

    if (mode === "animation") {

        alert("Bitte exportiere einen festen Untersuchungszeitpunkt.");

        return;
    }

    const dialog = document.createElement("dialog");

    dialog.innerHTML = `

        <h2>Darstellung exportieren</h2>

        <div class="field">

            <label>Dateiformat</label>

            <select id="b-export-format">

                <option value="png">PNG</option>
                <option value="svg">SVG</option>
                <option value="pdf">PDF – vollständige Analyse</option>

            </select>

        </div>

        <div class="field">

            <label>Darstellung</label>

            <select id="b-export-target">

                <option value="radar">HEFF-Modell</option>

                <option value="triangle">Nachhaltigkeitsdreieck</option>

                <option value="chart">Verlaufsdiagramm</option>

                <option value="presentation">Präsentation</option>

            </select>

        </div>

        <div class="b-controls">

            <button id="b-export-confirm">Exportieren</button>

            <button id="b-export-cancel">Schließen</button>

        </div>
    `;

    document.body.appendChild(dialog);

    $("b-export-target").value =

        mode === "presentation" ? "presentation" :

        mode === "chart" ? "chart" : "radar";

    $("b-export-cancel").onclick = () => dialog.close();

    $("b-export-confirm").onclick = async () => {

        $("b-export-confirm").disabled = true;

        try {

            renderEditGraphics();

            renderChart();

            renderPresentation();

            const target = $("b-export-target").value;

            const format = $("b-export-format").value;

            const ids = {

                radar: "b-radar",

                triangle: "b-triangle",

                chart: "b-chart",

                presentation: "b-presentation-radar"
            };

            const svg = $(ids[target]);

            const year = target === "presentation"

                ? project.timepoints.find(

                    p => p.id === $("b-presentation-year").value

                )?.year

                : activePoint().year;

            const subtitle = target === "chart"

                ? "Zeitliche Entwicklung"

                : `Ausgang: ${project.baselineYear ?? "–"} · ` +

                  `Untersuchung: ${year ?? "–"}`;

            if (format === "pdf") {

                dialog.close();

                printIndividualReport(project, [

                    { svg, subtitle }

                ]);

            } else {

                await exportIndividualGraphic(

                    svg, project, format, subtitle
                );

                dialog.close();
            }

        } catch (error) {

            alert(error.message);

        } finally {

            if ($("b-export-confirm")) {

                $("b-export-confirm").disabled = false;
            }
        }
    };

    dialog.addEventListener("close", () => dialog.remove());

    dialog.showModal();
}

// ======================================
// ANSICHTEN UND INITIALISIERUNG
// ======================================

function showMode(value) {

    if (dragSnapshot) return;

    stopAnimation();

    mode = value;

    ["edit", "animation", "chart", "presentation"]
        .forEach(name => {

            $(`b-${name}-view`).hidden = name !== mode;
        });

    document.querySelectorAll("[data-mode]")
        .forEach(node => {

            node.classList.toggle(

                "b-active",

                node.dataset.mode === mode
            );

            node.setAttribute(

                "aria-pressed",

                String(node.dataset.mode === mode)
            );
        });

    document.querySelector(".b-project-settings").hidden =
        mode !== "edit";

    document.querySelector(".intro").hidden = mode !== "edit";

    if (mode === "animation") {

        animationPosition = 0;

        renderAnimation();
    }

    if (mode === "chart") renderChart();

    if (mode === "presentation") renderPresentation();

    if (mode === "edit") renderAll();

    window.scrollTo(0, 0);
}

document.querySelectorAll("[data-mode]")
    .forEach(node => {

        node.onclick = () => showMode(node.dataset.mode);
    });

function renderAll() {

    $("b-destination").value = project.destination;

    $("b-baseline-year").value = project.baselineYear ?? "";

    $("b-comparison-year").value = activePoint().year ?? "";

    $("b-baseline-layer").classList.toggle(

        "b-active",

        layer === "baseline"
    );

    $("b-comparison-layer").classList.toggle(

        "b-active",

        layer === "comparison"
    );

    renderTimeline();

    renderAssessment();

    renderEditGraphics();

    updateHistory();
}

persist();

showMode("edit");

// Darstellung (Farben, Linienstärken) live anwenden

onStyleChange(() => {
    if ($("b-radar")) renderEditGraphics();
});
