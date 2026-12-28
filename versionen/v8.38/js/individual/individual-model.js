
import { CRITERIA, DIMENSIONS } from "../criteria.js";

export const INDIVIDUAL_SCALE = {
    min: -5,
    max: 5,
    step: 1
};

export const DEVELOPMENT_SCALE = {
    min: -10,
    max: 10
};

function createAssessment() {

    return {
        value: null,
        situation: "",
        justification: "",
        sources: []
    };
}

function createAssessments() {

    return Object.fromEntries(

        CRITERIA.map(criterion => [

            criterion.id,
            createAssessment()

        ])
    );
}

export function createIndividualTimepoint(year = null) {

    return {

        id: crypto.randomUUID(),
        year,
        title: "",
        assessments: createAssessments()

    };
}

export function createIndividualProject() {

    const first = createIndividualTimepoint();

    return {

        version: 1,
        id: crypto.randomUUID(),

        mode: "individual",

        destination: "",
        description: "",

        baselineYear: null,

        baselineAssessments: createAssessments(),

        timepoints: [first],

        activeTimepointId: first.id,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

export function getIndividualActiveTimepoint(project) {

    return project.timepoints.find(

        point => point.id === project.activeTimepointId

    );
}

export function isValidScore(value) {

    return value === null || (

        Number.isInteger(value) &&
        value >= -5 &&
        value <= 5

    );
}

export function setIndividualValue(
    project,
    criterionId,
    value,
    layer = "comparison"
) {

    if (!isValidScore(value)) {

        throw new Error("Ungültiger Bewertungswert.");
    }

    if (!CRITERIA.some(item => item.id === criterionId)) {

        throw new Error("Unbekanntes Kriterium.");
    }

    if (layer === "baseline") {

        project.baselineAssessments[criterionId].value =
            value;

    } else if (layer === "comparison") {

        const point = getIndividualActiveTimepoint(project);

        if (!point) {

            throw new Error("Kein Untersuchungsjahr ausgewählt.");
        }

        point.assessments[criterionId].value = value;

    } else {

        throw new Error("Unbekannte Bewertungsebene.");
    }

    project.updatedAt = new Date().toISOString();
}

export function calculateDevelopment(
    project,
    timepoint,
    criterionId
) {

    const baseline =
        project.baselineAssessments[criterionId]?.value;

    const comparison =
        timepoint.assessments[criterionId]?.value;

    if (

        !Number.isFinite(baseline) ||
        !Number.isFinite(comparison)

    ) {

        return null;
    }

    return comparison - baseline;
}

export function calculateIndividualDimension(
    project,
    timepoint,
    dimensionId
) {

    const criteria = CRITERIA.filter(

        criterion => criterion.dimension === dimensionId

    );

    const values = criteria.map(

        criterion => calculateDevelopment(
            project,
            timepoint,
            criterion.id
        )

    ).filter(Number.isFinite);

    const average = values.length

        ? values.reduce((sum, value) => sum + value, 0)
            / values.length

        : null;

    return {

        average,
        assessed: values.length,
        total: criteria.length

    };
}

export function calculateIndividualDimensions(
    project,
    timepoint
) {

    return DIMENSIONS.map(dimension => ({

        id: dimension.id,
        name: dimension.name,

        ...calculateIndividualDimension(
            project,
            timepoint,
            dimension.id
        )

    }));
}
