
import { CRITERIA, DIMENSIONS, syncCriteria } from "./js/criteria.js";

import {
    createProject,
    ensureCriteria,
    getActiveTimepoint,
    setAssessmentValue,
    calculateAllDimensions,
    coverageNote,
    unitWordSingular
} from "./js/model.js";

import { renderRadar, renderRadarKey } from "./js/radar.js";
import { renderTriangle } from "./js/triangle.js";
import { onStyleChange } from "./js/diagram-settings.js";

import {
    scheduleSave,
    loadProject,
    clearSavedProject
} from "./js/storage.js";

import {
    recordChange,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory
} from "./js/history.js";

import {
    addTimepoint,
    selectTimepoint,
    deleteTimepoint,
    renderTimeline
} from "./js/timeline.js";

import {
    createAnimation
} from "./js/animation.js";

import { forcedSet } from "./js/class-set.js";

const project = loadProject();

let selectedCriterionId = CRITERIA[0].id;
let activeDrag = null;
let previewMode = false;
let animation = null;

const radar = document.getElementById("radar");
const assessment = document.getElementById("assessment");
const triangle = document.getElementById("triangle");
const timeline = document.getElementById("timeline");

const undoButton = document.getElementById("undo-button");
const redoButton = document.getElementById("redo-button");

const destinationInput = document.getElementById("destination");
const baselineInput = document.getElementById("baseline-year");
const comparisonInput = document.getElementById("comparison-year");

// Animationselement erstellen

const animationContainer =
    document.createElement("div");

animationContainer.id = "animation";

timeline.after(animationContainer);

// Zurücksetzen-Schaltfläche erstellen

const resetButton = document.createElement("button");

resetButton.id = "reset-project";
resetButton.type = "button";
resetButton.textContent = "Projekt zurücksetzen";

document.querySelector(".header")
    .appendChild(resetButton);

// Automatische Speicherung (gebündelt, siehe js/storage.js)

function showSaveResult(success) {

    const status =
        document.getElementById("save-status");

    if (!status) return;

    status.textContent = success
        ? "Automatisch gespeichert"
        : "Speichern im Browser fehlgeschlagen – bitte das Projekt als Datei sichern";

    status.classList.toggle(
        "save-error",
        !success
    );
}

function persistProject() {

    scheduleSave(project, showSaveResult);
}

// Diagramme aktualisieren

function updateRadar() {

    radar.style.pointerEvents = "auto";

    renderRadar(
        radar,
        getActiveTimepoint(project),
        changeValue,
        selectCriterion,
        selectedCriterionId,
        startDrag,
        endDrag
    );

    renderRadarKey(
        document.getElementById("radar-key"),
        selectCriterion,
        selectedCriterionId
    );

    renderTriangle(
        triangle,
        getActiveTimepoint(project)
    );

    updateCoverageNote(getActiveTimepoint(project));
}

// Hinweis bei geringer Datenabdeckung unter dem Nachhaltigkeitsdreieck

function updateCoverageNote(timepoint) {

    const note = document.getElementById("coverage-note");

    if (!note) return;

    note.textContent = coverageNote(calculateAllDimensions(timepoint));

    note.hidden = !note.textContent;
}

// Bewertungen verändern

function changeValue(criterionId, value) {

    if (previewMode) return;

    const timepoint = getActiveTimepoint(project);

    const previousValue =
        timepoint.assessments[criterionId].value;

    if (previousValue === value) return;

    const success = setAssessmentValue(
        project,
        timepoint.id,
        criterionId,
        value
    );

    if (!success) return;

    if (!activeDrag) {

        recordChange({
            timepointId: timepoint.id,
            criterionId: criterionId,
            before: previousValue,
            after: value
        });
    }

    updateRadar();

    const field = document.getElementById("score");

    if (field && criterionId === selectedCriterionId) {

        field.value = value === null
            ? ""
            : String(value);
    }

    updateHistoryButtons();
    persistProject();
}

// Kriterium auswählen

function selectCriterion(criterionId) {

    if (previewMode) return;

    selectedCriterionId = criterionId;

    updateRadar();
    updateAssessment();
}

// Bewertungsbereich

// Eigene Kategorien stammen aus dem Browser-Speicher oder aus Projektdateien:
// Text darf nie als HTML interpretiert werden.
function escapeHtml(text) {

    return String(text ?? "").replace(
        /[&<>"']/g,
        character => "&#" + character.charCodeAt(0) + ";"
    );
}

function updateAssessment() {

    const criterion = CRITERIA.find(
        item => item.id === selectedCriterionId
    );

    const timepoint = getActiveTimepoint(project);

    const current =
        timepoint.assessments[criterion.id];

    // Auswahlliste für das Kriterium: Alternative zum Anklicken der Punkte im Diagramm
    // (nötig für Tastatur, Screenreader und die kleinen Punkte auf dem Smartphone).
    const criterionOptions = DIMENSIONS.map(dimension => `
        <optgroup label="${escapeHtml(dimension.name)}">
            ${CRITERIA.filter(item => item.dimension === dimension.id).map(item => `
                <option value="${escapeHtml(item.id)}"${item.id === criterion.id ? " selected" : ""}>
                    ${escapeHtml(item.name)}
                </option>`).join("")}
        </optgroup>`).join("");

    // Das gewählte Kriterium steht am Bewertungsbereich: darauf stützt sich die Bewertungshilfe (js/navigation.js).
    assessment.dataset.criterionId = criterion.id;

    assessment.innerHTML = `

<label for="criterion-select">${unitWordSingular()} auswählen</label>

        <select id="criterion-select">${criterionOptions}</select>

        <p class="assessment-context">
            ${escapeHtml(criterion.id)} ·
            ${escapeHtml(timepoint.year == null ? "Ohne Jahreszahl" : "Untersuchungsjahr " + timepoint.year)}
            ${project.baselineYear != null && project.baselineYear !== "" && timepoint.year != null ? escapeHtml("(gegenüber dem Ausgangsjahr " + project.baselineYear + ")") : ""}
        </p>

        <h3>${escapeHtml(criterion.name)}</h3>

        ${criterion.hint ? `<p class="criterion-hint${criterion.ambiguous ? " ambiguous" : ""}" id="criterion-hint">${escapeHtml(criterion.hint)}</p>` : ""}

        ${criterion.set === "symptoms" && criterion.description ? `<p class="criterion-description">${escapeHtml(criterion.description)}</p>` : ""}

        <label for="score">Bewertung</label>

        <select id="score">

            <option value="">Nicht bewertet</option>

            ${Array.from({ length: 11 }, (_, i) => {

                const value = i - 5;

                return `
                    <option value="${value}">
                        ${value > 0 ? "+" : ""}${value}
                    </option>
                `;

            }).join("")}

        </select>

        <label for="baseline-note">
            Ausgangssituation
        </label>

        <textarea id="baseline-note"></textarea>

        <label for="situation">
            Situation im Untersuchungsjahr
        </label>

        <textarea id="situation"></textarea>

        <label for="justification">
            Begründung der Bewertung${criterion.ambiguous ? " (hier bitte ausdrücklich begründen)" : ""}
        </label>

        <textarea id="justification"></textarea>

        <details class="phrase-help">
            <summary>Satzanfänge als Hilfe</summary>
            <p class="phrase-help-intro">Tippe einen Satzanfang an: Er wird in die Begründung eingefügt. Schreibe den Satz dann selbst zu Ende.</p>
            <div class="phrase-list">
                <button type="button" data-phrase="Im Vergleich zum Ausgangsjahr hat sich … verändert, weil …">Im Vergleich zum Ausgangsjahr …</button>
                <button type="button" data-phrase="Das zeigt sich daran, dass …">Das zeigt sich daran, dass …</button>
                <button type="button" data-phrase="Als Beleg dient …">Als Beleg dient …</button>
                <button type="button" data-phrase="Besonders betroffen sind …">Besonders betroffen sind …</button>
                <button type="button" data-phrase="Positiv wirkt sich aus, dass …">Positiv wirkt sich aus, dass …</button>
                <button type="button" data-phrase="Negativ wirkt sich aus, dass …">Negativ wirkt sich aus, dass …</button>
                <button type="button" data-phrase="Deshalb bewerte ich mit …, denn …">Deshalb bewerte ich mit …</button>
            </div>
        </details>

        <label for="sources">Quellen</label>

        <textarea id="sources" placeholder="Eine Quelle pro Zeile, z. B. Herausgeber, Titel, Jahr, Link"></textarea>

        <details class="source-helper">
            <summary>Quellenhilfe</summary>
            <p class="phrase-help-intro">Fülle die Felder aus: Die Quelle wird als eine Zeile unten in die Liste eingetragen. Titel oder Link genügt.</p>
            <label for="source-author">Autor oder Herausgeber</label>
            <input id="source-author" type="text" autocomplete="off">
            <label for="source-title">Titel</label>
            <input id="source-title" type="text" autocomplete="off">
            <label for="source-year">Jahr</label>
            <input id="source-year" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="z. B. 2024">
            <label for="source-url">Link (Webadresse)</label>
            <input id="source-url" type="url" autocomplete="off" placeholder="Adresse der Webseite">
            <label class="source-date-option"><input id="source-date" type="checkbox" checked> Abrufdatum anhängen (bei Webseiten üblich)</label>
            <button type="button" id="source-add">Quelle eintragen</button>
            <p id="source-message" class="source-message" role="status" hidden></p>
        </details>
    `;

    document.getElementById("criterion-select")
        .addEventListener("change", event => {
            selectCriterion(event.target.value);
        });

    const score = document.getElementById("score");

    score.value = current.value === null
        ? ""
        : String(current.value);

    score.addEventListener("change", () => {

        changeValue(
            criterion.id,
            score.value === ""
                ? null
                : Number(score.value)
        );
    });

    const baseline =
        document.getElementById("baseline-note");

    baseline.value =
        project.baselineNotes[criterion.id];

    baseline.addEventListener("input", () => {

        project.baselineNotes[criterion.id] =
            baseline.value;

        persistProject();
    });

    const situation =
        document.getElementById("situation");

    situation.value = current.situation;

    situation.addEventListener("input", () => {

        current.situation = situation.value;

        persistProject();
    });

    const justification =
        document.getElementById("justification");

    justification.value = current.justification;

    justification.addEventListener("input", () => {

        current.justification = justification.value;

        persistProject();
    });

    const sources = document.getElementById("sources");

    sources.value = current.sources.join("\n");

    sources.addEventListener("input", () => {

        current.sources = sources.value
            .split("\n")
            .filter(line => line.trim() !== "");

        persistProject();
    });
}

// Beginn einer Ziehbewegung

function startDrag(criterionId) {

    if (previewMode) return;

    const timepoint = getActiveTimepoint(project);

    activeDrag = {
        timepointId: timepoint.id,
        criterionId: criterionId,
        before: timepoint.assessments[criterionId].value
    };

    updateHistoryButtons();
}

// Ende einer Ziehbewegung

function endDrag(criterionId) {

    if (!activeDrag) return;

    const timepoint = project.timepoints.find(
        item => item.id === activeDrag.timepointId
    );

    const after =
        timepoint.assessments[criterionId].value;

    recordChange({
        ...activeDrag,
        after: after
    });

    activeDrag = null;

    updateHistoryButtons();
    persistProject();
}

// Rückgängig und Wiederholen

function updateHistoryButtons() {

    undoButton.disabled =
        previewMode || !!activeDrag || !canUndo();

    redoButton.disabled =
        previewMode || !!activeDrag || !canRedo();

    resetButton.disabled = !!activeDrag;

    animationContainer.inert = !!activeDrag;
}

function applyHistoryChange(change, value) {

    if (!change) return;

    const success = setAssessmentValue(
        project,
        change.timepointId,
        change.criterionId,
        value
    );

    if (!success) return;

    project.activeTimepointId = change.timepointId;

    selectedCriterionId = change.criterionId;

    refreshWorkspace();
    persistProject();
}

function handleUndo() {

    if (activeDrag || previewMode) return;

    const change = undo();

    if (change) {

        applyHistoryChange(
            change,
            change.before
        );
    }
}

function handleRedo() {

    if (activeDrag || previewMode) return;

    const change = redo();

    if (change) {

        applyHistoryChange(
            change,
            change.after
        );
    }
}

undoButton.addEventListener("click", handleUndo);
redoButton.addEventListener("click", handleRedo);

// Tastenkombinationen

document.addEventListener("keydown", event => {

    const target = event.target;

    if (
        target.matches?.("input, textarea, select") ||
        target.isContentEditable
    ) {
        return;
    }

    if (!(event.metaKey || event.ctrlKey)) return;

    if (event.key.toLowerCase() === "z") {

        event.preventDefault();

        if (event.shiftKey) {

            handleRedo();

        } else {

            handleUndo();
        }
    }
});

// Zeitliche Entwicklung

function updateTimeline() {

    renderTimeline(timeline, project, {

        add(year, copyPrevious) {

            if (activeDrag) return;

            addTimepoint(
                project,
                year,
                copyPrevious
            );

            refreshWorkspace();
            persistProject();
        },

        select(id) {

            if (activeDrag) return;

            if (selectTimepoint(project, id)) {

                refreshWorkspace();
                persistProject();
            }
        },

        remove(id) {

            if (activeDrag) return;

            if (deleteTimepoint(project, id)) {

                clearHistory();

                refreshWorkspace();
                persistProject();
            }
        }
    });
}

// Animationsvorschau

function showPreview(timepoint, showNumbers) {

    previewMode = true;

    radar.style.pointerEvents = "none";

    destinationInput.disabled = true;
    baselineInput.disabled = true;
    comparisonInput.disabled = true;

    renderRadar(
        radar,
        timepoint,
        () => {},
        () => {},
        null
    );

    renderTriangle(
        triangle,
        timepoint
    );

    // Keine interpolierten Zahlenwerte anzeigen

    if (!showNumbers) {

        radar.querySelectorAll("title")
            .forEach(node => node.remove());

        triangle.querySelectorAll("text")
            .forEach(node => {

                const content =
                    node.textContent.trim();

                if (/\d/.test(content)) {

                    node.style.visibility = "hidden";
                }
            });
    }

    if (assessment.dataset.mode !== "preview") {

        assessment.dataset.mode = "preview";

        assessment.innerHTML = `
            <h3>Animationsmodus</h3>

            <p>
                Beide Diagramme zeigen momentan
                die zeitliche Entwicklung.
            </p>

            <p>
                Die ursprünglichen Bewertungen
                bleiben unverändert gespeichert.
            </p>

            <p>
                Wähle einen Untersuchungszeitpunkt
                oder klicke auf
                „Zurück zur Bearbeitung“,
                um deine Analyse weiterzubearbeiten.
            </p>
        `;
    }

    updateHistoryButtons();
}

// Arbeitsbereich aktualisieren

// Änderungen anderer Personen (gemeinsame Bearbeitung, js/collab.js): Anzeige aktualisieren,
// ohne dass eine gerade laufende Eingabe oder ein Ziehen unterbrochen wird.

let pointerIsDown = false;

document.addEventListener("pointerdown", () => { pointerIsDown = true; }, true);
document.addEventListener("pointerup", () => { pointerIsDown = false; refreshAfterRemote(); }, true);
document.addEventListener("pointercancel", () => { pointerIsDown = false; refreshAfterRemote(); }, true);

let remoteRefreshWaiting = false;

function refreshAfterRemote() {

    if (!remoteRefreshWaiting || pointerIsDown) return;

    const active = document.activeElement;

    // Wird gerade getippt, erst nach dem Verlassen des Feldes aktualisieren
    if (active?.matches?.("textarea, input:not([type=checkbox]):not([type=radio]):not([type=range])") && active.closest("#assessment, .project-settings, #timeline-panel")) {
        active.addEventListener("blur", refreshAfterRemote, { once: true });
        return;
    }

    remoteRefreshWaiting = false;

    // Der verlaufsbasierte Rückgängig-Speicher würde sonst Änderungen anderer zurücknehmen
    clearHistory();

    refreshWorkspace();
}

window.addEventListener("heff:remote-change", () => {
    remoteRefreshWaiting = true;
    refreshAfterRemote();
});

function refreshWorkspace() {

    // Set oder Auswahl können sich geändert haben (zum Beispiel durch andere beim gemeinsamen Arbeiten)
    syncCriteria(project);
    ensureCriteria(project);

    if (!CRITERIA.some(item => item.id === selectedCriterionId)) selectedCriterionId = CRITERIA[0].id;

    previewMode = false;

    assessment.dataset.mode = "edit";

    destinationInput.disabled = false;
    baselineInput.disabled = false;
    comparisonInput.disabled = false;

    destinationInput.value =
        project.destination;

    baselineInput.value =
        project.baselineYear ?? "";

    comparisonInput.value =
        getActiveTimepoint(project).year ?? "";

    comparisonInput.setCustomValidity("");
    baselineInput.setCustomValidity("");

    updateRadar();
    updateAssessment();
    updateTimeline();
    updateHistoryButtons();

    animation?.refresh();
}

// Jahresänderung: Bewertungsbereich nicht neu aufbauen (sonst geht der erste Klick danach verloren),
// sondern nur die Kontextzeile, das Diagramm und die Zeitachse aktualisieren.
function refreshAfterYearChange() {

    const tp = getActiveTimepoint(project);
    const ctx = assessment.querySelector(".assessment-context");
    const crit = CRITERIA.find(item => item.id === selectedCriterionId);

    if (ctx && crit) {
        ctx.textContent = crit.id + " · " +
            (tp.year == null ? "Ohne Jahreszahl" : "Untersuchungsjahr " + tp.year) + " " +
            (project.baselineYear != null && project.baselineYear !== "" && tp.year != null
                ? "(gegenüber dem Ausgangsjahr " + project.baselineYear + ")" : "");
    }

    updateRadar();
    updateTimeline();
    updateHistoryButtons();
    animation?.refresh();
}

// Destination ändern

destinationInput.addEventListener("input", () => {

    project.destination = destinationInput.value;

    persistProject();
});

// Ausgangsjahr ändern

baselineInput.addEventListener("change", () => {

    baselineInput.setCustomValidity("");

    const year = baselineInput.value === ""
        ? null
        : Number(baselineInput.value);

    if (
        year !== null &&
        (
            !Number.isInteger(year) ||
            project.timepoints.some(
                item =>
                    item.year !== null &&
                    item.year <= year
            )
        )
    ) {

        baselineInput.setCustomValidity(
            "Das Ausgangsjahr muss vor allen Untersuchungsjahren liegen."
        );

        baselineInput.reportValidity();

        baselineInput.value =
            project.baselineYear ?? "";

        baselineInput.setCustomValidity("");

        return;
    }

    project.baselineYear = year;

    refreshAfterYearChange();
    persistProject();
});

// Untersuchungsjahr ändern

comparisonInput.addEventListener("change", () => {

    comparisonInput.setCustomValidity("");

    const timepoint = getActiveTimepoint(project);

    const year = comparisonInput.value === ""
        ? null
        : Number(comparisonInput.value);

    if (year !== null) {

        const duplicate = project.timepoints.some(
            item =>
                item.id !== timepoint.id &&
                item.year === year
        );

        const invalidBaseline =
            project.baselineYear !== null &&
            year <= project.baselineYear;

        if (
            duplicate ||
            invalidBaseline ||
            !Number.isInteger(year)
        ) {

            comparisonInput.setCustomValidity(
                "Bitte ein eindeutiges Jahr nach dem Ausgangsjahr eingeben."
            );

            comparisonInput.reportValidity();

            comparisonInput.value =
                timepoint.year ?? "";

            comparisonInput.setCustomValidity("");

            return;
        }
    }

    timepoint.year = year;

    refreshAfterYearChange();
    persistProject();
});

// Gesamtes Projekt zurücksetzen

resetButton.addEventListener("click", () => {

    if (activeDrag) return;

    const confirmed = window.confirm(

        "Gesamtes Projekt zurücksetzen?\n\n" +

        "Alle Bewertungen, Untersuchungsjahre, " +

        "Notizen und Quellen werden gelöscht.\n\n" +

        "Dieser Vorgang kann nicht rückgängig " +

        "gemacht werden."
    );

    if (!confirmed) return;

    animation?.pause();

    if (!clearSavedProject()) {

        window.alert(
            "Der gespeicherte Projektstand konnte nicht gelöscht werden."
        );

        return;
    }

    // Ein neues Projekt beginnt mit dem Standard-Set; eine Klasse mit festem Set behält ihres (siehe js/criteria-set-panel.js)
    const fixed = forcedSet();

    const emptyProject = createProject(fixed);

    Object.keys(project).forEach(key => {

        delete project[key];
    });

    Object.assign(project, emptyProject);

    syncCriteria(project);
    ensureCriteria(project);

    clearHistory();

    activeDrag = null;
    previewMode = false;

    selectedCriterionId = CRITERIA[0].id;

    refreshWorkspace();
    persistProject();
});

// Animation initialisieren

animation = createAnimation(
    animationContainer,
    project,
    {
        preview: showPreview,

        exit() {

            refreshWorkspace();
        }
    }
);

// Darstellung (Farben, Linienstärken) live anwenden

onStyleChange(() => {
    if (!previewMode) updateRadar();
});

// Website initialisieren

refreshWorkspace();
persistProject();
