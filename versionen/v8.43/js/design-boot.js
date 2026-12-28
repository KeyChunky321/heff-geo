// Setzt das gewählte Design, bevor die Seite gezeichnet wird (sonst blitzt kurz das falsche Design auf).
// Klassisches Skript im <head>, damit es vor den Stylesheets läuft. Auswahl und Speichern: js/design-choice.js.
(function () {

    var design = "atlas";      // Startdesign

    try {
        var saved = localStorage.getItem("heff-design");
        if (["atlas", "wegweiser", "klassisch", "tafel", "minimal"].indexOf(saved) !== -1) design = saved;
    } catch (error) { /* Speicher gesperrt: Startdesign */ }

    document.documentElement.setAttribute("data-design", design);
})();
