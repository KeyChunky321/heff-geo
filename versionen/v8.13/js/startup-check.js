// Startdiagnose: zeigt am oberen Rand, welche Datei fehlt oder welcher Fehler auftrat.
// Gemeinsam für alle Arbeitsseiten (Standardmodell, Individualmodell).
// Neue Skript-Datei im Projekt? Hier in REQUIRED_FILES eintragen.

const REQUIRED_FILES = ["js/admin.js", "js/animation.js", "js/chart.js", "js/class-config.js", "js/class-features.js", "js/class-set.js", "js/collab-core.js", "js/collab.js", "js/criteria-set-panel.js", "js/criteria.js", "js/design.js", "js/destinations.js", "js/diagram-design.js", "js/diagram-settings.js", "js/diagram-tools.js", "js/dom-style.js", "js/example-project.js", "js/export-checklist.js", "js/export.js", "js/features.js", "js/fullscreen-view.js", "js/generator.js", "js/group-compare.js", "js/graphic-export.js", "js/i18n.js", "js/i18n-words.js", "js/simple-pdf.js", "js/guide-content.js", "js/guide-render.js", "js/header-menu.js", "js/history.js", "js/icons.js", "js/individual-app.js", "js/individual-export.js", "js/individual-graphics-core.js", "js/individual-graphics.js", "js/individual-guard.js", "js/individual-model.js", "js/individual-storage.js", "js/individual-style.js", "js/individual-triangle.js", "js/info-pages.js", "js/labels.js", "js/methodology.js", "js/model.js", "js/navigation.js", "js/net-chart.js", "js/net-export.js", "js/page-index.js", "js/page-individual.js", "js/pdf-dialog.js", "js/pdf-report-render.js", "js/pdf-report.js", "js/pdf-writer.js", "js/presentation-pdf.js", "js/presentation.js", "js/project-files.js", "js/qr-code.js", "js/radar.js", "js/server-config.js", "js/set-compare.js", "js/shared.js", "js/site-map.js", "js/site-nav.js", "js/storage.js", "js/svg-raster.js", "js/symptoms.js", "js/terminology.js", "js/timeline.js", "js/tooltips.js", "js/tour-steps.js", "js/tour.js", "js/triangle.js", "js/view.js", "js/writing-aids.js", "js/zip-writer.js", "script.js", "style.css"];

let diagnosing = false;

async function showStartupError(text) {

    const box = document.getElementById("startup-error");

    if (diagnosing || !box) return;

    diagnosing = true;

    const missing = [];

    await Promise.all(REQUIRED_FILES.map(async path => {

        try {

            const response = await fetch(path, { method: "HEAD", cache: "no-store" });

            if (!response.ok) missing.push(path);

        } catch {
            missing.push(path);
        }
    }));

    box.textContent = missing.length
        ? "Es fehlen Dateien: " + missing.join(", ") +
            ". Bitte den gesamten Projektordner ersetzen (js/ muss alle Dateien enthalten) und mit Strg+F5 neu laden."
        : text + " Bitte mit Strg+F5 neu laden. Besteht der Fehler weiter, hilft die Browser-Konsole (F12).";

    box.hidden = false;
}

window.addEventListener("error", event => {
    showStartupError("Fehler beim Start: " + event.message + ".");
});

window.addEventListener("unhandledrejection", event => {
    showStartupError("Fehler beim Start: " + event.reason + ".");
});

// Ein Skript, das nicht geladen werden kann (fehlende Datei), löst kein „error“-Ereignis am Fenster aus,
// sondern nur am Skript-Element. Früher fing ein onerror-Attribut das ab; die Sicherheitsrichtlinie
// erlaubt solche Attribute nicht, deshalb hier in der Erfassungsphase.
window.addEventListener("error", event => {
    if (event.target instanceof HTMLScriptElement) {
        showStartupError("Ein Skript konnte nicht geladen werden.");
    }
}, true);
