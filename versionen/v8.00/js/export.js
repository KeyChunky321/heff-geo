import { downloadBlob } from "./svg-raster.js";

import {
    CRITERIA,
    CATEGORY_MODE,
    STANDARD_CRITERIA,
    SCALE,
    criteriaSetOf
} from "./criteria.js";

import {
    SYMPTOMS,
    SET_SYMPTOMS,
    normalizeSelection,
    symptomCriteria
} from "./symptoms.js";

import {
    createProject
} from "./model.js";

// Dateiname erstellen

function createFilename(project) {

    const destination =
        project.destination.trim() ||
        "Unbenannte_Destination";

    const safeName = destination

        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")

        .replace(/\s+/g, "_")

        .slice(0, 100);

    return safeName + "_HEFF.json";
}

// Projekt als JSON-Datei exportieren

export function exportProject(project) {

    const data = JSON.stringify(
        project,
        null,
        2
    );

    const blob = new Blob(
        [data],
        {
            type: "application/json"
        }
    );

    downloadBlob(blob, createFilename(project));
}

// Welche Kriterien eine Projektdatei verlangt: die ihres eigenen Sets (alte Dateien ohne Angabe: Standard-Set).
// Bei „Eigene Kategorien“ gilt weiter die eigene Liste.
function fileCriteria(data) {

    if (CATEGORY_MODE === "custom") return CRITERIA;

    const { set, selection } = criteriaSetOf(data);

    return set === SET_SYMPTOMS ? symptomCriteria(selection) : STANDARD_CRITERIA;
}

// Bewertungen des anderen Sets bleiben beim Öffnen erhalten (bereinigt, ungültige Einträge entfallen).
function cleanOtherAssessment(entry) {

    if (!entry || typeof entry !== "object") return null;

    const value = entry.value;

    return {
        value: value === null || (Number.isInteger(value) && value >= SCALE.min && value <= SCALE.max) ? value ?? null : null,
        situation: isText(entry.situation) ? entry.situation : "",
        justification: isText(entry.justification) ? entry.justification : "",
        sources: Array.isArray(entry.sources) ? entry.sources.filter(isText) : []
    };
}

// Gültige Jahreszahl überprüfen

function isValidYear(year) {

    return year === null ||
        Number.isSafeInteger(year);
}

// Text überprüfen

function isText(value) {

    return typeof value === "string";
}

// Importierte Daten überprüfen

export function validateProject(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {

        throw new Error(
            "Die Datei enthält kein gültiges Projekt."
        );
    }

    if (data.version !== 1) {

        throw new Error(
            "Diese Projektversion wird nicht unterstützt."
        );
    }

    if (data.mode !== "relative") {

        throw new Error(
            "Dieser Modelltyp wird noch nicht unterstützt."
        );
    }

    if (!isText(data.destination)) {

        throw new Error(
            "Die Destination ist ungültig."
        );
    }

    if (!isValidYear(data.baselineYear)) {

        throw new Error(
            "Das Ausgangsjahr ist ungültig."
        );
    }

    if (
        !Array.isArray(data.timepoints) ||
        data.timepoints.length === 0
    ) {

        throw new Error(
            "Die Untersuchungszeitpunkte fehlen."
        );
    }

    if (
        !data.baselineNotes ||
        typeof data.baselineNotes !== "object"
    ) {

        throw new Error(
            "Die Ausgangssituation fehlt."
        );
    }

    const ids = new Set();

    const years = new Set();

    // Ausgangssituation überprüfen

    const required = fileCriteria(data);

    required.forEach(criterion => {

        if (
            !isText(
                data.baselineNotes[criterion.id]
            )
        ) {

            throw new Error(
                "Ungültige Ausgangssituation: " +
                criterion.id
            );
        }
    });

    // Untersuchungszeitpunkte überprüfen

    data.timepoints.forEach(timepoint => {

        if (
            !timepoint ||
            typeof timepoint !== "object"
        ) {

            throw new Error(
                "Ungültiger Untersuchungszeitpunkt."
            );
        }

        if (
            !isText(timepoint.id) ||
            !timepoint.id ||
            ids.has(timepoint.id)
        ) {

            throw new Error(
                "Ungültige oder doppelte Zeitpunkt-ID."
            );
        }

        ids.add(timepoint.id);

        if (!isValidYear(timepoint.year)) {

            throw new Error(
                "Ein Untersuchungsjahr ist ungültig."
            );
        }

        if (timepoint.year !== null) {

            if (years.has(timepoint.year)) {

                throw new Error(
                    "Ein Untersuchungsjahr ist doppelt vorhanden."
                );
            }

            years.add(timepoint.year);

            if (
                data.baselineYear !== null &&
                timepoint.year <= data.baselineYear
            ) {

                throw new Error(
                    "Ein Untersuchungsjahr liegt nicht " +
                    "nach dem Ausgangsjahr."
                );
            }
        }

        if (
            !timepoint.assessments ||
            typeof timepoint.assessments !== "object"
        ) {

            throw new Error(
                "Bewertungen fehlen."
            );
        }

        required.forEach(criterion => {

            const assessment =
                timepoint.assessments[criterion.id];

            if (
                !assessment ||
                typeof assessment !== "object"
            ) {

                throw new Error(
                    "Bewertung fehlt: " +
                    criterion.id
                );
            }

            const value = assessment.value;

            if (
                value !== null &&
                (
                    !Number.isInteger(value) ||
                    value < SCALE.min ||
                    value > SCALE.max
                )
            ) {

                throw new Error(
                    "Ungültiger Bewertungswert: " +
                    criterion.id
                );
            }

            if (
                !isText(assessment.situation) ||
                !isText(assessment.justification)
            ) {

                throw new Error(
                    "Ungültige Notizen: " +
                    criterion.id
                );
            }

            if (
                !Array.isArray(assessment.sources) ||
                !assessment.sources.every(isText)
            ) {

                throw new Error(
                    "Ungültige Quellen: " +
                    criterion.id
                );
            }
        });
    });

    if (!ids.has(data.activeTimepointId)) {

        throw new Error(
            "Der aktive Untersuchungszeitpunkt fehlt."
        );
    }

    return true;
}

// Importiertes Projekt sicher aufbauen

function normalizeProject(data) {

    const project = createProject();

    project.destination = data.destination;

    project.description =
        isText(data.description)
            ? data.description
            : "";

    project.baselineYear = data.baselineYear;

    const required = fileCriteria(data);
    const set = criteriaSetOf(data).set;

    project.criteriaSet = set;
    project.symptomSelection = normalizeSelection(data.symptomSelection);

    // Alle weiteren bekannten Kennungen (Standard-Set und Symptome) mitnehmen, sofern vorhanden
    const known = [...STANDARD_CRITERIA, ...SYMPTOMS].filter(item => !required.includes(item));

    project.baselineNotes = {};

    required.forEach(criterion => {

        project.baselineNotes[criterion.id] =
            data.baselineNotes[criterion.id];
    });

    known.forEach(criterion => {

        if (isText(data.baselineNotes[criterion.id])) project.baselineNotes[criterion.id] = data.baselineNotes[criterion.id];
    });

    project.timepoints = data.timepoints.map(
        timepoint => {

            const assessments = {};

            required.forEach(criterion => {

                const original =
                    timepoint.assessments[criterion.id];

                assessments[criterion.id] = {

                    value: original.value,

                    situation: original.situation,

                    justification:
                        original.justification,

                    sources: [...original.sources]
                };
            });

            known.forEach(criterion => {

                const other = cleanOtherAssessment(timepoint.assessments[criterion.id]);

                if (other) assessments[criterion.id] = other;
            });

            return {

                id: timepoint.id,

                year: timepoint.year,

                title: isText(timepoint.title)
                    ? timepoint.title
                    : "",

                assessments: assessments
            };
        }
    );

    project.activeTimepointId =
        data.activeTimepointId;

    if (isText(data.id) && data.id) {

        project.id = data.id;
    }

    if (isText(data.createdAt)) {

        project.createdAt = data.createdAt;
    }

    project.updatedAt =
        new Date().toISOString();

    return project;
}

// Projektdatei einlesen

export async function importProject(file) {

    if (!file) {

        throw new Error(
            "Es wurde keine Datei ausgewählt."
        );
    }

    // Maximale Dateigröße: 10 MB

    if (file.size > 10 * 1024 * 1024) {

        throw new Error(
            "Die Projektdatei ist zu groß."
        );
    }

    const content = await file.text();

    let data;

    try {

        data = JSON.parse(content);

    } catch {

        throw new Error(
            "Die Datei enthält kein gültiges JSON."
        );
    }

    validateProject(data);

    return normalizeProject(data);
}
