
import { CRITERIA, DIMENSIONS, SCALE } from "./criteria.js";

// Datenabdeckung: Werden in einer Dimension weniger als MIN_COVERAGE ihrer fünf Kriterien bewertet,
// gibt es zwar einen Mittelwert, er ist aber wenig belastbar. Die Berechnung bleibt unverändert,
// die Oberfläche weist nur darauf hin.

export const MIN_COVERAGE = 3;

export function hasLowCoverage(result) {
    return result.assessed > 0 && result.assessed < MIN_COVERAGE;
}

// Hinweistext für ein Ergebnis von calculateAllDimensions (leer, wenn alles ausreicht).

export function coverageNote(results) {

    const low = results.filter(hasLowCoverage);

    if (!low.length) return "";

    const names = low.map(result => result.name);
    const list = names.length > 1 ? names.slice(0, -1).join(", ") + " und " + names.at(-1) : names[0];

    return `Geringe Datenabdeckung bei ${list}: weniger als ${MIN_COVERAGE} von 5 Kriterien sind bewertet. Der Mittelwert ist dort nur eingeschränkt aussagekräftig.`;
}

// Eindeutige Kennung. crypto.randomUUID gibt es nur in sicheren Kontexten (https, localhost);
// auf einem Testserver im Netzwerk (http) fehlt es, dann greift der Ersatz.

export function newId() {

    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

    const bytes = crypto.getRandomValues(new Uint8Array(16));

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");

    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function createAssessment() {
    return {
        value: null,
        situation: "",
        justification: "",
        sources: []
    };
}

export function createTimepoint(year = null) {
    const assessments = {};

    CRITERIA.forEach(criterion => {
        assessments[criterion.id] = createAssessment();
    });

    return {
        id: newId(),
        year: year,
        title: "",
        assessments: assessments
    };
}

export function createProject() {
    const firstTimepoint = createTimepoint();

    const baselineNotes = {};

    CRITERIA.forEach(criterion => {
        baselineNotes[criterion.id] = "";
    });

    return {
        version: 1,
        id: newId(),
        mode: "relative",
        destination: "",
        description: "",
        baselineYear: null,
        baselineNotes: baselineNotes,
        timepoints: [firstTimepoint],
        activeTimepointId: firstTimepoint.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

export function getActiveTimepoint(project) {
    return project.timepoints.find(
        timepoint => timepoint.id === project.activeTimepointId
    );
}

export function setAssessmentValue(
    project,
    timepointId,
    criterionId,
    value
) {
    const timepoint = project.timepoints.find(
        item => item.id === timepointId
    );

    if (!timepoint || !timepoint.assessments[criterionId]) {
        return false;
    }

    if (
        value !== null &&
        (
            !Number.isInteger(value) ||
            value < SCALE.min ||
            value > SCALE.max
        )
    ) {
        return false;
    }

    timepoint.assessments[criterionId].value = value;
    project.updatedAt = new Date().toISOString();

    return true;
}

export function calculateDimension(
    timepoint,
    dimensionId
) {
    const criteria = CRITERIA.filter(
        criterion => criterion.dimension === dimensionId
    );

    const values = criteria
        .map(criterion =>
            timepoint.assessments[criterion.id].value
        )
        .filter(value => Number.isFinite(value));

    const average = values.length > 0
        ? values.reduce((sum, value) => sum + value, 0)
            / values.length
        : null;

    return {
        average: average,
        assessed: values.length,
        total: criteria.length
    };
}

export function calculateAllDimensions(timepoint) {
    return DIMENSIONS.map(dimension => ({
        id: dimension.id,
        name: dimension.name,
        ...calculateDimension(timepoint, dimension.id)
    }));
}
