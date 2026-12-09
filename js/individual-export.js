
import { download } from "./export.js";
import { CRITERIA } from "./criteria.js";

import { isValidScore } from "./individual-model.js";

function filename(project, extension) {

    const name = (project.destination || "Analyse")
        .replace(/[^\p{L}\p{N}-]+/gu, "-");

    return `HEFF-Individual-${name}.${extension}`;
}

export function exportIndividualProject(project) {

    download(

        new Blob(
            [JSON.stringify(project, null, 2)],
            { type: "application/json" }
        ),

        filename(project, "json")
    );
}

function validYear(value) {

    return value === null || Number.isSafeInteger(value);
}

function normalizeAssessments(data) {

    if (!data || typeof data !== "object") {

        throw new Error("Bewertungsdaten fehlen.");
    }

    return Object.fromEntries(CRITERIA.map(criterion => {

        const a = data[criterion.id];

        if (
            !a ||
            !isValidScore(a.value) ||
            typeof a.situation !== "string" ||
            typeof a.justification !== "string" ||
            !Array.isArray(a.sources) ||
            !a.sources.every(s => typeof s === "string")
        ) {

            throw new Error(
                "Ungültige Bewertung: " + criterion.name
            );
        }

        return [criterion.id, {

            value: a.value,
            situation: a.situation,
            justification: a.justification,
            sources: [...a.sources]
        }];
    }));
}

export async function importIndividualProject(file) {

    if (file.size > 10 * 1024 * 1024) {

        throw new Error("Die Projektdatei ist zu groß.");
    }

    const data = JSON.parse(await file.text());

    if (
        data?.mode !== "individual" ||
        data.version !== 1 ||
        typeof data.destination !== "string" ||
        !validYear(data.baselineYear) ||
        !Array.isArray(data.timepoints) ||
        !data.timepoints.length
    ) {

        throw new Error(
            "Keine gültige HEFF-Individualprojektdatei."
        );
    }

    const ids = new Set();
    const years = new Set();

    const timepoints = data.timepoints.map(point => {

        if (
            typeof point.id !== "string" ||
            !point.id ||
            ids.has(point.id) ||
            !validYear(point.year)
        ) {

            throw new Error("Ungültiger Untersuchungszeitpunkt.");
        }

        ids.add(point.id);

        if (point.year !== null) {

            if (
                years.has(point.year) ||
                (
                    data.baselineYear !== null &&
                    point.year <= data.baselineYear
                )
            ) {

                throw new Error("Ungültige Jahresfolge.");
            }

            years.add(point.year);
        }

        return {

            id: point.id,
            year: point.year,

            title: typeof point.title === "string"
                ? point.title : "",

            assessments: normalizeAssessments(
                point.assessments
            )
        };
    });

    if (!ids.has(data.activeTimepointId)) {

        throw new Error("Aktiver Untersuchungszeitpunkt fehlt.");
    }

    return {

        version: 1,
        mode: "individual",

        id: crypto.randomUUID(),

        destination: data.destination,

        description: typeof data.description === "string"
            ? data.description : "",

        baselineYear: data.baselineYear,

        baselineAssessments: normalizeAssessments(
            data.baselineAssessments
        ),

        timepoints,

        activeTimepointId: data.activeTimepointId,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}
