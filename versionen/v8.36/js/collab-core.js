// Gemeinsame Bearbeitung: Änderungen am Projekt als kleine Einzeländerungen („Ops“).
//
// Dieses Modul wird vom Browser und vom Server benutzt und kennt weder Seite noch Netzwerk.
// Eine Op ändert genau ein Feld des Projekts, zum Beispiel
//     { p: ["timepoints", "abc", "assessments", "E1", "value"], v: 3 }
// oder entfernt einen Zeitpunkt: { p: ["timepoints", "abc"], d: true }.
// Wer zuletzt kommt, gewinnt pro Feld: Bearbeiten zwei Personen verschiedene Felder, gehen beide
// Änderungen ein; bearbeiten sie dasselbe Feld, gilt die spätere. Nicht synchronisiert werden
// Ansichtszustände (zum Beispiel der gerade gewählte Zeitpunkt).

import { SYMPTOM_IDS, SET_STANDARD, SET_SYMPTOMS } from "./symptoms.js";

const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
const KEY = /^[A-Za-z0-9_-]{1,64}$/;

export const LIMITS = { text: 20000, title: 200, destination: 200, description: 5000, sources: 50, source: 2000, opsPerRequest: 500 };

// ----------------------------------------
// Vergleichen: aus zwei Projektständen die Ops berechnen
// ----------------------------------------

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function diffProject(before, after) {

    const ops = [];

    for (const key of ["destination", "description", "baselineYear"]) {
        if (!same(before[key], after[key])) ops.push({ p: [key], v: after[key] ?? null });
    }

    // Kriterien-Set und Auswahl gelten für das ganze Projekt. Fehlende Angaben (alte Projekte) zählen als Standard-Set.
    if ((before.criteriaSet ?? SET_STANDARD) !== (after.criteriaSet ?? SET_STANDARD)) ops.push({ p: ["criteriaSet"], v: after.criteriaSet ?? SET_STANDARD });
    if (!same(before.symptomSelection ?? [], after.symptomSelection ?? [])) ops.push({ p: ["symptomSelection"], v: [...(after.symptomSelection ?? [])] });

    const keys = new Set([...Object.keys(before.baselineNotes ?? {}), ...Object.keys(after.baselineNotes ?? {})]);

    for (const key of keys) {
        if (before.baselineNotes?.[key] !== after.baselineNotes?.[key]) ops.push({ p: ["baselineNotes", key], v: after.baselineNotes?.[key] ?? "" });
    }

    const was = new Map((before.timepoints ?? []).map(tp => [tp.id, tp]));
    const now = new Map((after.timepoints ?? []).map(tp => [tp.id, tp]));

    for (const id of was.keys()) {
        if (!now.has(id)) ops.push({ p: ["timepoints", id], d: true });
    }

    for (const [id, tp] of now) {

        const old = was.get(id);

        if (!old) {
            ops.push({ p: ["timepoints", id], v: structuredClone(tp) });
            continue;
        }

        for (const key of ["year", "title"]) {
            if (!same(old[key], tp[key])) ops.push({ p: ["timepoints", id, key], v: tp[key] ?? (key === "title" ? "" : null) });
        }

        const criteria = new Set([...Object.keys(old.assessments ?? {}), ...Object.keys(tp.assessments ?? {})]);

        for (const cid of criteria) {

            const a = old.assessments?.[cid] ?? {};
            const b = tp.assessments?.[cid];

            if (!b) continue;

            for (const field of ["value", "situation", "justification", "sources"]) {
                if (!same(a[field], b[field])) ops.push({ p: ["timepoints", id, "assessments", cid, field], v: structuredClone(b[field] ?? (field === "value" ? null : field === "sources" ? [] : "")) });
            }
        }
    }

    return ops;
}

// ----------------------------------------
// Prüfen: nur bekannte Felder mit gültigen Werten
// ----------------------------------------

const isInt = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const isText = (value, max) => typeof value === "string" && value.length <= max;
const isYear = value => value === null || isInt(value, -100000, 100000);
const isValue = value => value === null || isInt(value, -5, 5);
const isSources = value => Array.isArray(value) && value.length <= LIMITS.sources && value.every(item => isText(item, LIMITS.source));

const validSelection = value => Array.isArray(value) && value.length <= SYMPTOM_IDS.length &&
    new Set(value).size === value.length && value.every(id => SYMPTOM_IDS.includes(id));

function validAssessment(assessment) {
    return assessment && typeof assessment === "object" &&
        isValue(assessment.value) && isText(assessment.situation ?? "", LIMITS.text) &&
        isText(assessment.justification ?? "", LIMITS.text) && isSources(assessment.sources ?? []);
}

function validTimepoint(id, tp) {

    if (!tp || typeof tp !== "object" || tp.id !== id || !isYear(tp.year ?? null) || !isText(tp.title ?? "", LIMITS.title)) return false;

    const entries = Object.entries(tp.assessments ?? {});

    return entries.length <= 200 && entries.every(([cid, assessment]) => KEY.test(cid) && !FORBIDDEN.has(cid) && validAssessment(assessment));
}

export function validateOp(op) {

    if (!op || typeof op !== "object" || !Array.isArray(op.p) || op.p.length < 1 || op.p.length > 6) return "invalidChange";

    if (!op.p.every(part => typeof part === "string" && KEY.test(part) && !FORBIDDEN.has(part))) return "invalidPath";

    const [a, b, c, d, e] = op.p;
    const v = op.v;

    if (op.d === true) return op.p.length === 2 && a === "timepoints" ? null : "onlyPointsInTimeCan";

    if (op.p.length === 1) {
        if (a === "destination") return isText(v, LIMITS.destination) ? null : "invalidName";
        if (a === "description") return isText(v, LIMITS.description) ? null : "invalidDescription";
        if (a === "baselineYear") return isYear(v) ? null : "invalidYear";
        if (a === "criteriaSet") return v === SET_STANDARD || v === SET_SYMPTOMS ? null : "invalidCriteriaSet";
        if (a === "symptomSelection") return validSelection(v) ? null : "invalidSymptomSelection";
    }

    if (op.p.length === 2) {
        if (a === "baselineNotes") return isText(v, LIMITS.text) ? null : "invalidText";
        if (a === "timepoints") return validTimepoint(b, v) ? null : "invalidPointInTime";
    }

    if (a === "timepoints" && op.p.length === 3) {
        if (c === "year") return isYear(v) ? null : "invalidYear";
        if (c === "title") return isText(v, LIMITS.title) ? null : "invalidTitle";
    }

    if (a === "timepoints" && c === "assessments" && op.p.length === 5) {
        if (e === "value") return isValue(v) ? null : "invalidValue";
        if (e === "situation" || e === "justification") return isText(v, LIMITS.text) ? null : "invalidText";
        if (e === "sources") return isSources(v) ? null : "invalidSources";
    }

    return "unknownField";
}

export function validateOps(ops) {

    if (!Array.isArray(ops) || !ops.length) return "noChanges";
    if (ops.length > LIMITS.opsPerRequest) return "tooManyChangesAtOnce";

    for (const op of ops) {
        const error = validateOp(op);
        if (error) return error;
    }

    return null;
}

// ----------------------------------------
// Anwenden
// ----------------------------------------

// Nur bekannte Felder eines Zeitpunkts übernehmen (unbekannte Zusatzfelder aus fremden Daten fallen weg).

export function cleanTimepoint(tp) {

    const assessments = {};

    for (const [cid, a] of Object.entries(tp.assessments ?? {})) {
        assessments[cid] = {
            value: a.value ?? null,
            situation: a.situation ?? "",
            justification: a.justification ?? "",
            sources: [...(a.sources ?? [])]
        };
    }

    return { id: tp.id, year: tp.year ?? null, title: tp.title ?? "", assessments };
}

export function applyOps(project, ops) {

    project.baselineNotes ??= {};
    project.timepoints ??= [];

    for (const op of ops) {

        const [a, b, c, d] = op.p;

        if (op.p.length === 1) {
            project[a] = op.v;

        } else if (a === "baselineNotes") {
            project.baselineNotes[b] = op.v;

        } else if (a === "timepoints") {

            const index = project.timepoints.findIndex(tp => tp.id === b);

            if (op.p.length === 2) {

                if (op.d) {
                    if (index >= 0) project.timepoints.splice(index, 1);
                } else if (index >= 0) {
                    project.timepoints[index] = cleanTimepoint(op.v);
                } else {
                    project.timepoints.push(cleanTimepoint(op.v));
                }

                continue;
            }

            // Änderung an einem Zeitpunkt, der inzwischen entfernt wurde: ignorieren

            if (index < 0) continue;

            const timepoint = project.timepoints[index];

            if (op.p.length === 3) {
                timepoint[c] = op.v;
            } else {
                timepoint.assessments ??= {};
                timepoint.assessments[d] ??= { value: null, situation: "", justification: "", sources: [] };
                timepoint.assessments[d][op.p[4]] = structuredClone(op.v);
            }
        }
    }

    return project;
}

// Hält die Ansicht gültig: aktiver Zeitpunkt muss existieren.

export function repairView(project) {

    if (!project.timepoints.length) return false;

    if (!project.timepoints.some(tp => tp.id === project.activeTimepointId)) {
        project.activeTimepointId = project.timepoints.at(-1).id;
    }

    return true;
}

// Zusammenfassung, welche Bereiche betroffen sind (für die Aktualisierung der Oberfläche)

export function describeOps(ops) {

    return {
        timepoints: ops.some(op => op.p[0] === "timepoints" && op.p.length <= 3),
        project: ops.some(op => op.p.length === 1 || op.p[0] === "baselineNotes"),
        assessments: ops.some(op => op.p[0] === "timepoints" && op.p.length >= 5)
    };
}
