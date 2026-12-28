// Wächter für das Individualmodell: Ist es in js/features.js ausgeschaltet, wird zum Standardmodell
// umgeleitet. Bis dahin bleibt die Seite unsichtbar (siehe style.css: body[data-model-variant="B"]).

import { FEATURES } from "../features.js";

if (FEATURES.individualModel) {
    document.body.classList.add("individual-enabled");
} else {
    location.replace("./index.html");
}
