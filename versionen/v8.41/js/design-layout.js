// Seitenaufbau der Startseite je Design.
//
// Wegweiser und Tafel zeigen Destination und Jahre im Titelbereich, über den Reitern. Klassisch zeigt sie in einem
// eigenen Kasten darunter. Das Element wird wirklich verschoben (nicht nur optisch), damit Tastatur und
// Screenreader dieselbe Reihenfolge haben wie der Bildschirm. #settings-anchor merkt sich den ursprünglichen Platz.

import { currentDesign, onDesignChange } from "./design-choice.js";

const band = document.querySelector(".page-band");
const settings = document.querySelector(".project-settings");
const anchor = document.getElementById("settings-anchor");

function arrange() {

    if (currentDesign() === "klassisch") {
        if (settings.nextElementSibling !== anchor) anchor.before(settings);
    } else if (settings.parentElement !== band) {
        band.append(settings);
    }
}

if (band && settings && anchor) {

    onDesignChange(arrange);
    arrange();
}
