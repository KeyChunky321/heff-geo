// Seitenaufbau der Startseite je Design.
//
// Wegweiser, Tafel und Minimal zeigen Destination und Jahre im Titelbereich, über den Reitern. Klassisch und Atlas zeigen sie in einem
// eigenen Kasten darunter. Das Element wird wirklich verschoben (nicht nur optisch), damit Tastatur und
// Screenreader dieselbe Reihenfolge haben wie der Bildschirm. #settings-anchor merkt sich den ursprünglichen Platz.

import { currentDesign, onDesignChange } from "./design-choice.js";

const band = document.querySelector(".page-band");
const settings = document.querySelector(".project-settings");
const anchor = document.getElementById("settings-anchor");

function arrange() {

    if (["klassisch", "atlas"].includes(currentDesign())) {
        if (settings.nextElementSibling !== anchor) anchor.before(settings);
    } else if (settings.parentElement !== band) {
        band.append(settings);
    }
}

if (band && settings && anchor) {

    onDesignChange(arrange);
    arrange();
}
