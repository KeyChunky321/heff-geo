// Vergleich von Projekten mit verschiedenen Kriterien-Sets (Bibliothek „Meine Destinationen“, PDF-Bericht).
//
// Verglichen werden darf nur zwischen Projekten mit demselben Set. Beim Standard-Set sind das immer die
// 15 Kriterien. Beim Symptom-Set werden die Symptome verglichen, die in allen Projekten ausgewählt sind.
// Das Individualmodell und „Eigene Kategorien“ kennen keine Sets: Dort bleibt alles unverändert (noSwitch).
//
// comparisonPlan() ändert nichts. withSet() setzt das Set des Vergleichs nur so lange, wie die übergebene
// Funktion läuft, und stellt danach das aktive Set wieder her.

import { CATEGORY_MODE, CRITERIA, CRITERIA_SET, DIMENSIONS, MIN_SYMPTOMS, STANDARD_CRITERIA, SYMPTOM_SELECTION, criteriaSetOf, syncCriteria } from "./criteria.js";
import { SET_SYMPTOMS, SYMPTOMS, setName, symptomCriteria } from "./symptoms.js";

const defaultName = project => project?.destination || "Unbenannte Destination";

// { ok, set, selection, criteria, note, reason, noSwitch }
//   ok        false, wenn nicht verglichen werden kann (reason sagt warum; es wurde nichts verändert)
//   set       „standard“ oder „symptoms“
//   selection gemeinsame Symptome (leer beim Standard-Set)
//   criteria  die Kriterien, die der Vergleich verwendet
//   note      Hinweis für die Anzeige (z. B. abweichende Auswahlen), sonst ""
//   noSwitch  true: Individualmodell oder „Eigene Kategorien“, das Set wird nie umgestellt
export function comparisonPlan(projects, { individual = false, name = defaultName } = {}) {

    const list = Array.isArray(projects) ? projects : [];

    if (individual || CATEGORY_MODE === "custom" || !list.length) {
        return { ok: true, set: CRITERIA_SET, selection: SYMPTOM_SELECTION.slice(), criteria: CRITERIA, note: "", reason: "", noSwitch: true };
    }

    const sets = list.map(criteriaSetOf);
    const first = sets[0].set;

    if (sets.some(item => item.set !== first)) {

        const lines = list.map((project, index) => `„${name(project)}“ (${setName(sets[index].set)})`).join(", ");

        return {
            ok: false, set: first, selection: [], criteria: [], note: "", noSwitch: false,
            reason: `Diese Projekte nutzen verschiedene Kriterien-Sets und lassen sich deshalb nicht vergleichen: ${lines}. `
                + "Es wurde nichts verändert. Wähle Projekte mit demselben Set."
        };
    }

    if (first !== SET_SYMPTOMS) {
        return { ok: true, set: first, selection: [], criteria: STANDARD_CRITERIA, note: "", reason: "", noSwitch: false };
    }

    const common = SYMPTOMS.map(item => item.id).filter(id => sets.every(item => item.selection.includes(id)));

    if (common.length < MIN_SYMPTOMS) {
        return {
            ok: false, set: first, selection: common, criteria: [], note: "", noSwitch: false,
            reason: `Diese Projekte haben nur ${common.length} gemeinsame${common.length === 1 ? "s" : ""} Symptom${common.length === 1 ? "" : "e"}; `
                + `für einen Vergleich sind mindestens ${MIN_SYMPTOMS} nötig. Es wurde nichts verändert. `
                + "Ergänze in den Projekten gemeinsame Symptome in der Auswahl."
        };
    }

    const different = sets.some(item => item.selection.length !== common.length);

    return {
        ok: true, set: first, selection: common, noSwitch: false, reason: "",
        criteria: symptomCriteria(common, DIMENSIONS.map(item => item.id)),
        note: different ? `Die Auswahlen der Symptome unterscheiden sich. Verglichen werden die ${common.length} Symptome, die in allen Projekten ausgewählt sind.` : ""
    };
}

// Führt fn mit dem Set des Vergleichs aus (synchron oder als Promise) und stellt danach das aktive Set wieder her.
export function withSet(plan, fn) {

    if (!plan || plan.noSwitch || !plan.ok) return fn();

    const previous = { criteriaSet: CRITERIA_SET, symptomSelection: SYMPTOM_SELECTION.slice() };
    const restore = () => { syncCriteria(previous); };

    let pending = false;

    try {

        syncCriteria({ criteriaSet: plan.set, symptomSelection: plan.selection });

        const result = fn();

        if (result && typeof result.then === "function") {
            pending = true;
            return result.finally(restore);
        }

        return result;

    } finally {

        if (!pending) restore();
    }
}
