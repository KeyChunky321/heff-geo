
import { createProject, createAssessment } from "./model.js";
import { CRITERIA, CATEGORY_MODE } from "./criteria.js";

const STORAGE_KEY = CATEGORY_MODE === "custom"
    ? "heff-project-custom-v1"
    : "heff-project-v1";

// Fehlende Kriterien (z. B. nach Änderung der Kategorien) ergänzen.

function complete(project) {

    project.baselineNotes ??= {};

    CRITERIA.forEach(criterion => {
        project.baselineNotes[criterion.id] ??= "";
    });

    project.timepoints.forEach(timepoint => {

        timepoint.assessments ??= {};

        CRITERIA.forEach(criterion => {
            timepoint.assessments[criterion.id] ??= createAssessment();
        });
    });

    return project;
}

// Zuletzt geladenes oder gespeichertes Projekt (Objekt im Speicher).
// Wer das Projekt nur lesen will, nimmt peekProject(): das spart das erneute Einlesen
// des gesamten Projekts bei jedem Tastendruck.

let live = null;

let pending = null;
let timer = null;
let onResult = null;

const SAVE_DELAY = 300;

export function saveProject(project) {

    // Ein ausdrückliches Speichern gilt als neuester Stand: ein noch wartendes, gebündeltes
    // Speichern (auch eines anderen Projektobjekts, etwa vor dem Import einer Datei) darf
    // dieses Ergebnis später nicht mehr überschreiben.

    clearTimeout(timer);
    pending = null;

    try {

        project.updatedAt = new Date().toISOString();

        const data = JSON.stringify(project);

        localStorage.setItem(STORAGE_KEY, data);

        live = project;

        return true;

    } catch (error) {

        console.error("Speichern fehlgeschlagen:", error);

        return false;
    }
}

// Gebündeltes Speichern für häufige Änderungen (Tippen, Ziehen eines Punktes):
// geschrieben wird kurz nach der letzten Änderung. Vor jedem lesenden Zugriff über
// loadProject(), beim Ausblenden des Tabs und beim Verlassen der Seite wird sofort geschrieben.
// callback(true|false) meldet das Ergebnis.

export function scheduleSave(project, callback) {

    live = project;
    pending = project;
    onResult = callback || onResult;

    clearTimeout(timer);

    timer = setTimeout(flushPendingSave, SAVE_DELAY);
}

export function flushPendingSave() {

    clearTimeout(timer);

    if (!pending) return true;

    const project = pending;

    pending = null;

    const success = saveProject(project);

    onResult?.(success);

    return success;
}

// Beim Verlassen oder Ausblenden darf keine Änderung verloren gehen.

window.addEventListener("pagehide", flushPendingSave);

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPendingSave();
});

// Aktueller Stand zum Lesen: das Objekt im Speicher, ohne Parsen. Nicht verändern.

export function peekProject() {
    return live ?? loadProject();
}

export function loadProject() {

    // Ausstehende Änderungen zuerst schreiben, damit hier nie ein älterer Stand gelesen wird.

    flushPendingSave();

    try {

        const data = localStorage.getItem(STORAGE_KEY);

        if (!data) {
            live = createProject();
            return live;
        }

        const project = JSON.parse(data);

        if (
            project.version !== 1 ||
            !Array.isArray(project.timepoints) ||
            project.timepoints.length === 0
        ) {
            throw new Error("Ungültige Projektdatei");
        }

        live = complete(project);

        return live;

    } catch (error) {

        console.error("Laden fehlgeschlagen:", error);

        // Defekte Daten sichern, bevor sie überschrieben werden.

        try {

            const raw = localStorage.getItem(STORAGE_KEY);

            if (raw) {
                localStorage.setItem(STORAGE_KEY + "-defekt", raw);
            }

        } catch {
            // Sicherung nicht möglich.
        }

        live = createProject();

        return live;
    }
}

export function clearSavedProject() {

    clearTimeout(timer);
    pending = null;
    live = null;

    try {

        localStorage.removeItem(STORAGE_KEY);

        return true;

    } catch (error) {

        console.error("Löschen fehlgeschlagen:", error);

        return false;
    }
}
