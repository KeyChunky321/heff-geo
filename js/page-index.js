// Startet das Standardmodell: lädt alle Bausteine der Seite index.html.
// (Früher stand dieser Block in der HTML-Seite; die Sicherheitsrichtlinie erlaubt keine eingebetteten Skripte.)


import "./site-nav.js";

import "./view.js";

import "./project-files.js";

import "./presentation.js";


import "./labels.js";

import "./graphic-export.js";

import "./navigation.js";

import "./shared.js";

import "./collab.js";

// Auswahl des Kriterien-Sets (Standard-Set oder Symptome des globalen Wandels)
import "./criteria-set-panel.js";

// Ausgefüllte Angaben auf dem Smartphone einklappen
import "./settings-collapse.js";

// Titelbereich je nach Design
import "./design-layout.js";

// Kopfzeile: häufige Aktionen sichtbar, seltene im Menü „Mehr“
import "./header-menu.js";

// Satzanfänge und Quellenhilfe im Bewertungsformular, Vollbild-Ansicht, Beispielprojekt
import "./writing-aids.js";
import "./fullscreen-view.js";
import "./example-project.js";


for (const name of ["diagram-tools", "tooltips"]) {
    import("./" + name + ".js").catch(error => console.error(name, error));
}

// Rundgang beim ersten Besuch
import { initTour } from "./tour.js";
import { INDEX_STEPS, INDEX_MORE } from "./tour-steps.js";

initTour({ key: "index", steps: INDEX_STEPS, more: INDEX_MORE });
