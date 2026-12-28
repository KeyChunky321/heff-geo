
import { CRITERIA, DIMENSIONS, SCALE, CRITERIA_SET, SYMPTOM_SELECTION, CATEGORY_MODE, criteriaSetOf } from "./criteria.js";
import { SET_SYMPTOMS, SYMPTOMS, SYMPTOMS_NAME, STANDARD_NAME } from "./symptoms.js";
import { t } from "./t.js";

// Name des Kriterien-Sets eines Projekts (für PDF und Folien). Alte Projekte zählen als Standard-Set.
export function setLabelOf(project) {

    if (CATEGORY_MODE === "custom") return t("classes.customCategories");

    const { set, selection } = criteriaSetOf(project);

    return set === SET_SYMPTOMS ? t("model.symptomSetSelection", { SYMPTOMS_NAME: SYMPTOMS_NAME, selection: selection.length, SYMPTOMS: SYMPTOMS.length }) : STANDARD_NAME;
}

// Name des gerade aktiven Sets
export function activeSetLabel() {

    if (CATEGORY_MODE === "custom") return t("classes.customCategories");

    return CRITERIA_SET === SET_SYMPTOMS ? t("model.symptomSelectionCount", { SYMPTOMS_NAME: SYMPTOMS_NAME, SYMPTOM_SELECTION: SYMPTOM_SELECTION.length, SYMPTOMS: SYMPTOMS.length }) : STANDARD_NAME;
}

// Ist gerade das Symptom-Set aktiv?
export const symptomsActive = () => CATEGORY_MODE !== "custom" && CRITERIA_SET === SET_SYMPTOMS;

// Das Wort für die bewerteten Einheiten: „Symptome“ im Symptom-Set, sonst „Kriterien“ (Standard-Set bleibt unverändert).
export const unitWord = () => symptomsActive() ? t("model.symptoms") : t("model.criteria");

// Einzahl dazu: „Symptom“ oder „Kriterium“
export const unitWordSingular = () => symptomsActive() ? t("model.symptom") : t("graphics.criterion");

// Kontext für Texte, die es für Kriterien und für Symptome gibt (i18next: Schlüssel_symptoms)
export const unitContext = () => symptomsActive() ? "symptoms" : undefined;

// Kurzer Hinweis für die Datenabdeckung einer Dimension, zum Beispiel „2/5“ (Standard-Set) oder „2 von 7“ (Symptom-Set).
export const lowCoverageHint = () => symptomsActive()
    ? t("model.lowCoverageCount", { MIN_COVERAGE: MIN_COVERAGE })
    : t("model.lowCoverageStandardCount", { min: MIN_COVERAGE });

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
    const list = names.length > 1 ? names.slice(0, -1).join(", ") + " " + t("model.and") + " " + names.at(-1) : names[0];

    // Symptom-Set: gezählt werden die bewerteten Symptome je Dimension (nicht „von 5“, die Zahl ist frei wählbar).
    if (CRITERIA_SET === SET_SYMPTOMS) {
        return t("model.lowCoverageListCriteria", { list: list, MIN_COVERAGE: MIN_COVERAGE });
    }

    return t("model.lowCoverageListSymptoms", { list: list, MIN_COVERAGE: MIN_COVERAGE });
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

// Fehlende Einträge für das aktive Kriterien-Set ergänzen (nie etwas löschen, auch nicht für das andere Set).
export function ensureCriteria(project) {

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

// options.criteriaSet / options.symptomSelection: Set des neuen Projekts (ohne Angabe: Standard-Set).
export function createProject(options = {}) {
    const firstTimepoint = createTimepoint();

    const baselineNotes = {};

    CRITERIA.forEach(criterion => {
        baselineNotes[criterion.id] = "";
    });

    return {
        version: 1,
        id: newId(),
        mode: "relative",
        criteriaSet: options.criteriaSet === SET_SYMPTOMS ? SET_SYMPTOMS : "standard",
        symptomSelection: options.criteriaSet === SET_SYMPTOMS ? [...(options.symptomSelection ?? [])] : [],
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
            timepoint.assessments?.[criterion.id]?.value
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
