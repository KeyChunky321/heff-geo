import { createStyleSheet } from "./dom-style.js";

import {
    CRITERIA,
    DIMENSIONS,
    screenColor
} from "./criteria.js";

import {
    DENSE_LABELS,
    renderRadar
} from "./radar.js";

import {
    renderTriangle
} from "./triangle.js";

import {
    peekProject
} from "./storage.js";

import {
    calculateAllDimensions,
    coverageNote,
    setLabelOf,
    symptomsActive,
    unitContext
} from "./model.js";

import { downloadSlidesPdf } from "./presentation-pdf.js";
import { openShow } from "./presentation-show.js";
import { t } from "./t.js";

const SVG_NS =
    "http://www.w3.org/2000/svg";

const navigation =
    document.querySelector(".mode-navigation");

const editButton =
    document.getElementById("edit-mode-button");

const animationButton =
    document.getElementById("animation-mode-button");

const chartButton =
    document.getElementById("chart-mode-button");

const animationContainer =
    document.getElementById("animation");

const presentationButton =
    document.createElement("button");

presentationButton.type = "button";
presentationButton.dataset.feature = "tab-presentation";

presentationButton.textContent =
    t("classes.presentation");

presentationButton.setAttribute(
    "aria-pressed",
    "false"
);

navigation.appendChild(presentationButton);

const view =
    document.createElement("section");

view.id = "presentation-view";

view.hidden = true;

navigation.after(view);

view.innerHTML = `

    <section class="panel">

        <h2>${t("presentation.setUpPresentation")}</h2>

        <div class="presentation-settings">

            <div class="field">

                <label for="presentation-year">
                    ${t("timeline.studyYear")}
                </label>

                <select id="presentation-year">
                </select>

            </div>

            <div class="field">

                <label for="presentation-selection">
                    ${t("presentation.selectionOfNotes")}
                </label>

                <select id="presentation-selection">

                    <option value="auto">
                        ${t("presentation.allExistingNotes")}
                    </option>

                    <option value="manual">
                        ${t("presentation.chooseIndividually", { context: unitContext() })}
                    </option>

                    <option value="none">
                        ${t("presentation.chartOnly")}
                    </option>

                </select>

                <p id="presentation-many-hint" class="presentation-hint" hidden></p>

            </div>

        </div>

        <h3>${t("presentation.informationToShow")}</h3>

        <div class="presentation-information">

            <label class="presentation-checkbox">

                <input id="presentation-baseline"
                       type="checkbox"
                       checked>

                ${t("pdf.initialSituation")}

            </label>

            <label class="presentation-checkbox">

                <input id="presentation-situation"
                       type="checkbox"
                       checked>

                ${t("pdf.situationInYear")}

            </label>

            <label class="presentation-checkbox">

                <input id="presentation-justification"
                       type="checkbox"
                       checked>

                ${t("pdf.justificationHeading")}

            </label>

        </div>

        <details id="presentation-manual" hidden>

            <summary>
                ${t("presentation.chooseIndividually", { context: unitContext() })}
            </summary>

            <div class="presentation-actions">

                <button id="presentation-all">
                    ${t("presentation.selectAll")}
                </button>

                <button id="presentation-none">
                    ${t("presentation.clearSelection")}
                </button>

            </div>

            <div id="presentation-options"></div>

        </details>

        <hr class="presentation-divider">

        <div class="presentation-export">
            <button id="presentation-start" type="button" class="button-primary">
                ${t("presentation.startShow")}
            </button>
            <button id="presentation-pdf" type="button">
                ${t("presentation.saveAsDeck")}
            </button>
            <span id="presentation-pdf-status"
                  role="status"></span>
        </div>

        <p class="presentation-hint">${t("presentation.showHint")}</p>

        <label class="presentation-checkbox">

            <input id="presentation-show-triangle"
                   type="checkbox"
                   checked>

            ${t("presentation.showSustainabilityTriangle")}

        </label>

    </section>

    <section class="panel"
             id="presentation-output">

        <h2 id="presentation-title"></h2>

        <p id="presentation-subtitle"></p>

        <svg id="presentation-radar"
             role="img"
             aria-label="${t("presentation.heffPresentationChart")}">

        </svg>

        <p id="presentation-summary"
           class="hint"></p>

        <div id="presentation-note-list"></div>

        <div id="presentation-triangle-panel">

            <h3>
                ${t("rating.triangle")}
            </h3>

            <svg id="presentation-triangle"
                 role="img"
                 aria-label="${t("rating.triangle")}"
                 viewBox="0 0 400 400">
            </svg>

            <p id="presentation-coverage-note"
               class="coverage-note"
               role="note"
               hidden></p>

        </div>

        <p class="hint">

            ${t("presentation.greyReferenceLine")}

        </p>

    </section>
`;

const yearSelect =
    view.querySelector("#presentation-year");

const selectionSelect =
    view.querySelector("#presentation-selection");

const manualPanel =
    view.querySelector("#presentation-manual");

const baselineCheckbox =
    view.querySelector("#presentation-baseline");

const situationCheckbox =
    view.querySelector("#presentation-situation");

const justificationCheckbox =
    view.querySelector("#presentation-justification");

const options =
    view.querySelector("#presentation-options");

const radar =
    view.querySelector("#presentation-radar");

const triangle =
    view.querySelector("#presentation-triangle");

const title =
    view.querySelector("#presentation-title");

const subtitle =
    view.querySelector("#presentation-subtitle");

const noteList =
    view.querySelector("#presentation-note-list");

const summary =
    view.querySelector("#presentation-summary");

const trianglePanel =
    view.querySelector("#presentation-triangle-panel");

const triangleCheckbox =
    view.querySelector("#presentation-show-triangle");

let project = null;

let selectedYearId = null;

let selectedCriteria = new Set();

let previousProjectId = null;

// SVG-Element erstellen

function svgElement(
    tag,
    attributes = {},
    content = ""
) {

    const node =
        document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(
        ([key, value]) => {

            node.setAttribute(key, value);
        }
    );

    node.textContent = content;

    return node;
}

// Untersuchungszeitpunkt

function getTimepoint() {

    return project.timepoints.find(
        item => item.id === selectedYearId
    );
}

// Bewertung formatieren

function formatScore(value) {

    if (!Number.isFinite(value)) {

        return t("design.notRated");
    }

    return (value > 0 ? "+" : "") + value;
}

// Vorhandene Informationen sammeln

function getNotes(criterionId) {

    const timepoint = getTimepoint();

    if (!timepoint) return [];

    const assessment =
        timepoint.assessments[criterionId];

    const notes = [];

    const baseline =
        project.baselineNotes[criterionId] || "";

    if (
        baselineCheckbox.checked &&
        baseline.trim()
    ) {

        notes.push({

            label:
                t("pdf.initialSituation") +

                (project.baselineYear !== null
                    ? " · " + project.baselineYear
                    : ""),

            shortLabel: t("presentation.start"),

            text: baseline.trim()
        });
    }

    if (
        situationCheckbox.checked &&
        assessment.situation.trim()
    ) {

        notes.push({

            label:
                t("pdf.situation") +

                (timepoint.year !== null
                    ? " · " + timepoint.year
                    : ""),

            shortLabel: t("pdf.situation"),

            text: assessment.situation.trim()
        });
    }

    if (
        justificationCheckbox.checked &&
        assessment.justification.trim()
    ) {

        notes.push({

            label: t("pdf.justification"),

            shortLabel: t("pdf.justification"),

            text: assessment.justification.trim()
        });
    }

    return notes;
}

// Text kürzen

function shorten(text, maxLength = 85) {

    const clean =
        text.replace(/\s+/g, " ").trim();

    if (clean.length <= maxLength) {

        return clean;
    }

    return clean.slice(
        0,
        maxLength - 1
    ).trim() + "…";
}

// Text anhand der tatsächlichen Breite umbrechen

const canvas =
    document.createElement("canvas");

const context =
    canvas.getContext("2d");

function wrapText(
    text,
    maxWidth,
    fontSize = 15,
    bold = false
) {

    context.font =

        (bold ? "bold " : "") +

        fontSize + "px Arial";

    const lines = [];

    let current = "";

    for (const character of text) {

        const next = current + character;

        if (
            current &&
            context.measureText(next).width > maxWidth
        ) {

            const lastSpace =
                current.lastIndexOf(" ");

            if (lastSpace > 0) {

                lines.push(
                    current.slice(0, lastSpace)
                );

                current =

                    current.slice(lastSpace + 1) +

                    character;

            } else {

                lines.push(current);

                current = character;
            }

        } else {

            current = next;
        }
    }

    if (current.trim()) {

        lines.push(current.trim());
    }

    return lines;
}

// Manuelle Auswahl

function renderOptions() {

    options.replaceChildren();

    // Viele Achsen (z. B. alle 50 Symptome): Alle Anmerkungen machen die Seite sehr lang und auf dem Smartphone klein.
    const manyHint = view.querySelector("#presentation-many-hint");

    if (manyHint) {

        manyHint.hidden = !(CRITERIA.length > DENSE_LABELS && selectionSelect.value === "auto");

        manyHint.textContent = t("presentation.longHint", { total: CRITERIA.length, context: unitContext() });
    }

    manualPanel.hidden =
        selectionSelect.value !== "manual";

    DIMENSIONS.forEach(dimension => {

        const group =
            document.createElement("div");

        const heading =
            document.createElement("h4");

        heading.textContent = dimension.name;

        heading.style.color = screenColor(dimension.color, dimension.color);

        group.appendChild(heading);

        CRITERIA.filter(

            criterion =>
                criterion.dimension === dimension.id

        ).forEach(criterion => {

            const label =
                document.createElement("label");

            label.className =
                "presentation-checkbox";

            const checkbox =
                document.createElement("input");

            checkbox.type = "checkbox";

            checkbox.checked =
                selectedCriteria.has(criterion.id);

            const text =
                document.createElement("span");

            const count =
                getNotes(criterion.id).length;

            text.textContent =

                criterion.name +

                (count === 0
                    ? ` · ${t("presentation.noNote")}`
                    : "");

            checkbox.disabled = count === 0;

            checkbox.addEventListener(
                "change",
                () => {

                    if (checkbox.checked) {

                        selectedCriteria.add(
                            criterion.id
                        );

                    } else {

                        selectedCriteria.delete(
                            criterion.id
                        );
                    }

                    renderPresentation();
                }
            );

            label.append(checkbox, text);

            group.appendChild(label);
        });

        options.appendChild(group);
    });
}

// Vollständige Anmerkungen unter dem Kreis

function renderFullNotes(entries) {

    noteList.replaceChildren();

    entries.forEach(entry => {

        const article =
            document.createElement("article");

        article.className =
            "presentation-note";

        article.style.borderLeftColor =
            screenColor(entry.color, entry.color);

        const heading =
            document.createElement("h4");

        heading.textContent =
            entry.criterion.name;

        heading.style.color = screenColor(entry.color, entry.color);

        const score =
            document.createElement("strong");

        score.textContent =
            formatScore(entry.value);

        score.className =
            "presentation-score";

        article.append(heading, score);

        entry.notes.forEach(note => {

            const section =
                document.createElement("div");

            section.className =
                "presentation-note-section";

            const label =
                document.createElement("strong");

            label.textContent = note.label;

            const paragraph =
                document.createElement("p");

            paragraph.textContent = note.text;

            section.append(label, paragraph);

            article.appendChild(section);
        });

        noteList.appendChild(article);
    });
}

// Anmerkungsboxen vorbereiten

function prepareBox(entry) {

    const width = 320;

    const headingLines = wrapText(

        entry.criterion.name,

        width - 28,

        17,

        true
    );

    const sections = entry.notes.map(note => ({

        label: note.shortLabel,

        lines: wrapText(

            shorten(note.text),

            width - 28,

            15
        )
    }));

    let height =

        32 +

        headingLines.length * 21 +

        25;

    sections.forEach(section => {

        height +=

            23 +

            section.lines.length * 18 +

            10;
    });

    return {

        ...entry,

        headingLines,

        sections,

        height,

        width
    };
}

// Boxen ohne Überlagerung anordnen

function positionBoxes(items) {

    const gap = 20;

    const totalHeight = items.reduce(

        (sum, item) => sum + item.height,

        0

    ) + Math.max(0, items.length - 1) * gap;

    let currentY =
        400 - totalHeight / 2;

    items.forEach(item => {

        item.boxY = currentY;

        currentY += item.height + gap;
    });

    return totalHeight;
}

// Anmerkungen mit Verbindungslinien

function renderAnnotations(entries) {

    if (entries.length === 0) return;

    const boxes = entries.map(prepareBox);

    const left = boxes

        .filter(item => item.side === "left")

        .sort((a, b) => a.anchorY - b.anchorY);

    const right = boxes

        .filter(item => item.side === "right")

        .sort((a, b) => a.anchorY - b.anchorY);

    const leftHeight = positionBoxes(left);

    const rightHeight = positionBoxes(right);

    const height = Math.max(

        1000,

        leftHeight + 80,

        rightHeight + 80
    );

    const top =
        400 - height / 2;

    radar.setAttribute(

        "viewBox",

        `-610 ${top} 2020 ${height}`
    );

    const lineLayer =
        svgElement("g");

    const boxLayer =
        svgElement("g");

    function renderSide(items, isLeft) {

        items.forEach((entry, index) => {

            const boxX = isLeft
                ? -590
                : 1070;

            const boxY = entry.boxY;

            const edgeX = isLeft

                ? boxX + entry.width

                : boxX;

            const laneX = isLeft

                ? -175 - index * 9

                : 975 + index * 9;

            const targetY =

                boxY + entry.height / 2;

            // Die Linien beginnen außerhalb
            // des Beschriftungsbereichs.

            const startX = isLeft
                ? -150
                : 950;

            lineLayer.appendChild(

                svgElement("polyline", {

                    points:

                        `${startX},${entry.anchorY} ` +

                        `${laneX},${entry.anchorY} ` +

                        `${laneX},${targetY} ` +

                        `${edgeX},${targetY}`,

                    fill: "none",

                    stroke: entry.color,

                    "stroke-width": 2,

                    "stroke-linejoin": "round",

                    "stroke-opacity": 0.8
                })
            );

            // Farbige Zuordnungsmarkierung

            lineLayer.appendChild(

                svgElement("circle", {

                    cx: startX,

                    cy: entry.anchorY,

                    r: 5,

                    fill: entry.color
                })
            );

            // Anmerkungsbox

            boxLayer.appendChild(

                svgElement("rect", {

                    x: boxX,

                    y: boxY,

                    width: entry.width,

                    height: entry.height,

                    rx: 10,

                    fill: "#ffffff",

                    stroke: entry.color,

                    "stroke-width": 1.8
                })
            );

            let textY = boxY + 24;

            entry.headingLines.forEach(line => {

                boxLayer.appendChild(

                    svgElement("text", {

                        x: boxX + 14,

                        y: textY,

                        "font-family": "Arial",

                        "font-size": 17,

                        "font-weight": 700,

                        fill: entry.color

                    }, line)
                );

                textY += 21;
            });

            boxLayer.appendChild(

                svgElement("text", {

                    x: boxX + 14,

                    y: textY,

                    "font-size": 16,

                    "font-weight": 700,

                    fill: entry.value > 0

                        ? "#29864f"

                        : entry.value < 0

                            ? "#c74444"

                            : "#555555"

                }, formatScore(entry.value))
            );

            textY += 28;

            entry.sections.forEach(section => {

                boxLayer.appendChild(

                    svgElement("text", {

                        x: boxX + 14,

                        y: textY,

                        "font-size": 15,

                        "font-weight": 700,

                        fill: "#555555"

                    }, section.label)
                );

                textY += 21;

                section.lines.forEach(line => {

                    boxLayer.appendChild(

                        svgElement("text", {

                            x: boxX + 14,

                            y: textY,

                            "font-family": "Arial",

                            "font-size": 15,

                            fill: "#333333"

                        }, line)
                    );

                    textY += 18;
                });

                textY += 12;
            });
        });
    }

    renderSide(left, true);

    renderSide(right, false);

    radar.append(lineLayer, boxLayer);
}

// Präsentation aktualisieren

function renderPresentation() {

    const timepoint = getTimepoint();

    if (!timepoint) return;

    title.textContent =

        project.destination ||

        t("chart.unnamedDestination");

    subtitle.textContent =

        t("presentation.baselineAndStudyYear", { festgelegt: project.baselineYear ?? t("pdf.notSet"), festgelegt2: timepoint.year ?? t("pdf.notSet") }) +

        " · " + t("presentation.criteriaSet") + " " + setLabelOf(project);

    renderRadar(

        radar,

        timepoint,

        () => {},

        () => {},

        null
    );

    radar.style.pointerEvents = "none";

    renderTriangle(

        triangle,

        timepoint
    );

    {
        const note = view.querySelector("#presentation-coverage-note");

        note.textContent = coverageNote(calculateAllDimensions(timepoint));

        note.hidden = !note.textContent;
    }

    trianglePanel.hidden =
        !triangleCheckbox.checked;

    const entries = [];

    CRITERIA.forEach((criterion, index) => {

        if (selectionSelect.value === "none") {

            return;
        }

        if (

            selectionSelect.value === "manual" &&

            !selectedCriteria.has(criterion.id)

        ) {

            return;
        }

        const notes = getNotes(criterion.id);

        if (notes.length === 0) return;

        const value =
            timepoint.assessments[
                criterion.id
            ].value;

        const angle =

            (-90 + (index + 0.5) * 360 / CRITERIA.length) *

            Math.PI / 180;

        const dimension = DIMENSIONS.find(

            item => item.id === criterion.dimension
        );

        entries.push({

            criterion,

            notes,

            value,

            color: dimension.color,

            side: Math.cos(angle) < 0

                ? "left"

                : "right",

            anchorY:

                400 +

                395 * Math.sin(angle)
        });
    });

    renderAnnotations(entries);

    renderFullNotes(entries);

    summary.textContent = entries.length > 0

        ? t("presentation.notesShown", { count: entries.length, context: unitContext() })

        : t("presentation.noNotesShown");
}

// Projekt laden

function updateProject() {

    project = peekProject();

    if (previousProjectId !== project.id) {

        selectedCriteria = new Set(

            CRITERIA.map(item => item.id)
        );

        selectedYearId = null;

        previousProjectId = project.id;

        selectionSelect.value = "auto";

        baselineCheckbox.checked = true;

        situationCheckbox.checked = true;

        justificationCheckbox.checked = true;
    }

    yearSelect.replaceChildren();

    const points = [...project.timepoints]

        .sort((a, b) =>

            (a.year ?? Infinity) -

            (b.year ?? Infinity)
        );

    if (!points.some(

        item => item.id === selectedYearId

    )) {

        selectedYearId =
            project.activeTimepointId;
    }

    points.forEach(point => {

        const option =
            document.createElement("option");

        option.value = point.id;

        option.textContent =
            point.year ?? t("timeline.noYear");

        yearSelect.appendChild(option);
    });

    yearSelect.value = selectedYearId;

    renderOptions();

    renderPresentation();
}

// Präsentationsmodus öffnen

function showPresentation() {

    if (animationContainer.inert) return;

    editButton.click();

    document.body.dataset.view = "presentation";

    document.querySelector(".intro")
        .classList.add("intro-compact");

    document.querySelector(".project-settings")
        .hidden = true;

    document.querySelector(".workspace")
        .hidden = true;

    document.getElementById("triangle-panel")
        .hidden = true;

    document.getElementById("timeline-panel")
        .hidden = true;

    document.getElementById("animation-view")
        .hidden = true;

    document.getElementById("chart-view")
        .hidden = true;

    navigation.querySelectorAll("button")

        .forEach(button => {

            button.setAttribute(
                "aria-pressed",
                "false"
            );
        });

    presentationButton.setAttribute(

        "aria-pressed",

        "true"
    );

    view.hidden = false;

    updateProject();

    window.scrollTo(0, 0);
}

function hidePresentation() {

    view.hidden = true;

    presentationButton.setAttribute(

        "aria-pressed",

        "false"
    );
}

// Navigation

presentationButton.addEventListener(

    "click",

    showPresentation
);

[

    editButton,

    animationButton,

    chartButton

].forEach(button => {

    button.addEventListener("click", () => {

        if (

            button.getAttribute("aria-pressed")

            === "true"

        ) {

            hidePresentation();
        }
    });
});

// Untersuchungsjahr wechseln

yearSelect.addEventListener("change", () => {

    selectedYearId = yearSelect.value;

    renderOptions();

    renderPresentation();
});

// Einstellungen aktualisieren

[

    selectionSelect,

    baselineCheckbox,

    situationCheckbox,

    justificationCheckbox

].forEach(control => {

    control.addEventListener("change", () => {

        renderOptions();

        renderPresentation();
    });
});

// Kriterien mit Anmerkungen, wie sie die Vorschau zeigt (für Vortrag und Foliensatz)

function selectedEntries(timepoint) {

    return selectionSelect.value === "none" ? [] : CRITERIA
        .filter(criterion => selectionSelect.value === "auto" || selectedCriteria.has(criterion.id))
        .map(criterion => ({
            criterion,
            value: timepoint.assessments[criterion.id].value,
            color: DIMENSIONS.find(item => item.id === criterion.dimension).color,
            notes: getNotes(criterion.id)
        }))
        .filter(entry => entry.notes.length > 0);
}

// Vortrag für den Beamer: ein Kriterium pro Ansicht (js/presentation-show.js)

view.querySelector("#presentation-start").addEventListener("click", event => {

    const timepoint = getTimepoint();

    if (!timepoint) return;

    openShow({
        title: title.textContent,
        subtitle: subtitle.textContent,
        timepoint,
        entries: selectedEntries(timepoint),
        triangle: triangleCheckbox.checked ? triangle : null,
        opener: event.currentTarget
    });
});

// Foliensatz als PDF: gleiche Auswahl wie die Vorschau (Jahr, Anmerkungen, Dreieck)

view.querySelector("#presentation-pdf").addEventListener("click", async event => {

    const exportButton = event.currentTarget;
    const status = view.querySelector("#presentation-pdf-status");
    const timepoint = getTimepoint();

    if (!timepoint) return;

    exportButton.disabled = true;
    status.textContent = t("presentation.creatingSlideDeck");

    try {

        await downloadSlidesPdf({
            project,
            timepoint,
            entries: selectedEntries(timepoint),
            showTriangle: triangleCheckbox.checked
        });

        status.textContent = "";

    } catch (error) {

        console.error(error);

        status.textContent = t("presentation.creationFailed");
    }

    exportButton.disabled = false;
});

triangleCheckbox.addEventListener(

    "change",

    renderPresentation
);

// Manuelle Auswahl

view.querySelector("#presentation-all")

    .addEventListener("click", () => {

        selectedCriteria = new Set(

            CRITERIA.map(item => item.id)
        );

        renderOptions();

        renderPresentation();
    });

view.querySelector("#presentation-none")

    .addEventListener("click", () => {

        selectedCriteria.clear();

        renderOptions();

        renderPresentation();
    });

// Zurücksetzen

document.getElementById("reset-project")

    .addEventListener("click", () => {

        if (!view.hidden) {

            editButton.click();

            hidePresentation();
        }
    });

// Ziehbewegungen berücksichtigen

const observer = new MutationObserver(() => {

    presentationButton.disabled =
        animationContainer.inert;
});

observer.observe(animationContainer, {

    attributes: true,

    attributeFilter: ["inert"]
});

// Design

const styles =
    createStyleSheet();

styles.textContent = `

    .presentation-settings {

        display: grid;

        grid-template-columns: 1fr 2fr;

        gap: 16px;

        margin-bottom: 20px;
    }

    .presentation-information {

        display: flex;

        flex-wrap: wrap;

        gap: 8px 24px;
    }

    .presentation-divider {

        border: none;

        border-top: 1px solid var(--line);

        margin: 20px 0 10px;
    }

    #presentation-view details {

        border-top: 1px solid var(--line);

        padding-top: 15px;

        margin-top: 15px;
    }

    #presentation-view summary {

        cursor: pointer;

        font-weight: 600;

        padding: 10px 0;
    }

    .presentation-actions {

        display: flex;

        flex-wrap: wrap;

        gap: 8px;

        margin: 12px 0;
    }

    #presentation-options {

        display: grid;

        grid-template-columns: repeat(3, 1fr);

        gap: 16px;
    }

    .presentation-checkbox {

        display: flex;

        align-items: center;

        gap: 9px;

        min-height: 42px;

        font-weight: 400;

        cursor: pointer;
    }

    .presentation-checkbox input {

        width: 19px;

        height: 19px;

        flex-shrink: 0;

        accent-color: var(--accent);
    }

    #presentation-output {

        text-align: center;
    }

    #presentation-title {

        font-size: 30px;

        margin-bottom: 5px;
    }

    #presentation-subtitle {

        color: var(--muted);
    }

    #presentation-radar {

        display: block;

        width: 100%;

        max-width: 1600px;

        margin: 20px auto;
    }

    #presentation-note-list {

        display: grid;

        grid-template-columns:

            repeat(auto-fit, minmax(260px, 1fr));

        gap: 14px;

        text-align: left;
    }

    .presentation-note {

        padding: 18px;

        background: var(--soft);

        border-left: 4px solid;

        border-radius: min(8px, var(--radius-max));

        overflow-wrap: anywhere;
    }

    .presentation-note h4 {

        margin: 0 0 8px;

        font-size: 16px;
    }

    .presentation-score {

        font-size: 20px;
    }

    .presentation-note-section {

        border-top: 1px solid var(--line);

        margin-top: 14px;

        padding-top: 12px;
    }

    .presentation-note-section strong {

        font-size: 12px;

        color: var(--muted);
    }

    .presentation-note p {

        white-space: pre-wrap;

        line-height: 1.5;

        margin: 6px 0 0;
    }

    #presentation-triangle-panel {

        margin-top: 30px;
    }

    #presentation-triangle {

        width: 100%;

        max-width: 400px;
    }

    @media (max-width: 900px) {

        #presentation-options {

            grid-template-columns: 1fr;
        }

        .presentation-settings {

            grid-template-columns: 1fr;
        }

        .mode-navigation button {

            font-size: 12px;

            padding: 10px 4px;
        }
    }

    @media (max-width: 600px) {

        .mode-navigation {

            display: grid;

            grid-template-columns: 1fr 1fr;
        }

        #presentation-note-list {

            grid-template-columns: 1fr;
        }
    }
`;

