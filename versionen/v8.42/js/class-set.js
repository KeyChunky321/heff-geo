// Welches Kriterien-Set legt die Klasse der Lehrkraft fest? (nur lesen, ohne Seitenbezug)
//
// Ohne Klasse, ohne Server oder bei „Schüler wählen“ gibt es keine Vorgabe: forcedSet() liefert dann
// ein leeres Objekt, und das neue Projekt beginnt mit dem Standard-Set. Die Schüler wählen später selbst.
//
// Wo wird die Vorgabe angewendet?
//   - Neues Projekt über „Projekt zurücksetzen“ (script.js) und „Neue Destination“ (js/destinations.js):
//     createProject(forcedSet()). Beide laden danach neu bzw. stellen die Kriterien sofort um.
//   - Beim Laden der Seite (js/criteria-set-panel.js, enforce()): Hat die Klasse ein Set festgelegt und das
//     Projekt nutzt ein anderes, wird umgestellt. Bewertungen beider Sets bleiben im Projekt (kein Datenverlust).
//     Das gilt auch für ein erstes Projekt ohne gespeicherten Stand (js/storage.js) und für importierte
//     Projektdateien (js/export.js): Eine Datei behält ihr eigenes Set (Dateien ohne Angabe = Standard-Set),
//     erst enforce() stellt auf das Set der Klasse um. So ändert ein Import nie still den Inhalt einer Datei,
//     und die Kriterien sind beim Laden nie widersprüchlich zum gespeicherten Projekt.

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
