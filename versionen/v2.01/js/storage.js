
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

export function saveProject(project) {

    try {

        project.updatedAt = new Date().toISOString();

        const data = JSON.stringify(project);

        localStorage.setItem(STORAGE_KEY, data);

        return true;

    } catch (error) {

        console.error("Speichern fehlgeschlagen:", error);

        return false;
    }
}

export function loadProject() {

    try {

        const data = localStorage.getItem(STORAGE_KEY);

        if (!data) {
            return createProject();
        }

        const project = JSON.parse(data);

        if (
            project.version !== 1 ||
            !Array.isArray(project.timepoints) ||
            project.timepoints.length === 0
        ) {
            throw new Error("Ungültige Projektdatei");
        }

        return complete(project);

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

        return createProject();
    }
}

export function clearSavedProject() {

    try {

        localStorage.removeItem(STORAGE_KEY);

        return true;

    } catch (error) {

        console.error("Löschen fehlgeschlagen:", error);

        return false;
    }
}
