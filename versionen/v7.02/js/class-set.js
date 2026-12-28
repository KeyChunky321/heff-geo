// Welches Kriterien-Set legt die Klasse der Lehrkraft fest? (nur lesen, ohne Seitenbezug)
//
// Ohne Klasse, ohne Server oder bei „Schüler wählen“ gibt es keine Vorgabe: forcedSet() liefert dann
// ein leeres Objekt, und das neue Projekt beginnt mit dem Standard-Set. Die Schüler wählen später selbst.

import { currentClass } from "./class-config.js";
import { SET_SYMPTOMS, SET_STANDARD, normalizeSelection } from "./symptoms.js";

// { criteriaSet, symptomSelection } für createProject() oder {}
export function forcedSet() {

    const config = currentClass();

    if (config?.criteriaSet === SET_SYMPTOMS) {
        return { criteriaSet: SET_SYMPTOMS, symptomSelection: normalizeSelection(config.symptomPreselection) };
    }

    return {};
}

// Gibt es eine feste Vorgabe der Klasse? („standard“, „symptoms“ oder null bei freier Wahl)
export function classSet() {

    const value = currentClass()?.criteriaSet;

    return value === SET_SYMPTOMS || value === SET_STANDARD ? value : null;
}

export const classPreselection = () => normalizeSelection(currentClass()?.symptomPreselection);
