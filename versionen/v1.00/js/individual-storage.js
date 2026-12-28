
import {
    createIndividualProject,
    isValidScore
} from "./individual-model.js";

import { CRITERIA } from "./criteria.js";

const STORAGE_KEY = "heff-individual-project-v1";

function validAssessments(assessments) {

    if (!assessments || typeof assessments !== "object") {

        return false;
    }

    return CRITERIA.every(criterion => {

        const item = assessments[criterion.id];

        return item &&

            isValidScore(item.value) &&

            typeof item.situation === "string" &&

            typeof item.justification === "string" &&

            Array.isArray(item.sources) &&

            item.sources.every(
                source => typeof source === "string"
            );
    });
}

function validProject(project) {

    return project &&

        project.version === 1 &&

        project.mode === "individual" &&

        typeof project.destination === "string" &&

        validAssessments(project.baselineAssessments) &&

        Array.isArray(project.timepoints) &&

        project.timepoints.length > 0 &&

        project.timepoints.every(
            point => validAssessments(point.assessments)
        ) &&

        project.timepoints.some(
            point => point.id === project.activeTimepointId
        );
}

export function loadIndividualProject() {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {

        return createIndividualProject();
    }

    const project = JSON.parse(saved);

    if (!validProject(project)) {

        throw new Error(
            "Das gespeicherte Individualprojekt ist ungültig."
        );
    }

    return project;
}

export function saveIndividualProject(project) {

    try {

        if (!validProject(project)) {

            return false;
        }

        project.updatedAt = new Date().toISOString();

        localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(project)

        );

        return true;

    } catch (error) {

        console.error(error);

        return false;
    }
}

export function clearIndividualProject() {

    localStorage.removeItem(STORAGE_KEY);
}
