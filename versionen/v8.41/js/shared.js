
// Die Begriffsanpassung (js/terminology.js) betrifft nur das ausgeschaltete Individualmodell;
// im Standardmodell stehen die Begriffe bereits im Quelltext richtig. Sie ersetzte sonst bei
// jeder Änderung den Text der ganzen Seite.
if (document.body.dataset.modelVariant === "B") {
    await import("./individual/terminology.js");
}

import "./destinations.js";
import "./design.js";
import "./diagram-design.js";
import "./pdf-dialog.js";