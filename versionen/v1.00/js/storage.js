
import { createProject } from "./model.js";

const STORAGE_KEY = "heff-project-v1";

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

        return project;

    } catch (error) {

        console.error("Laden fehlgeschlagen:", error);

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
