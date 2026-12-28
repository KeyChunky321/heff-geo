// Startdiagnose: zeigt am oberen Rand, welche Datei fehlt oder welcher Fehler auftrat.
// Gemeinsam für alle Arbeitsseiten (Standardmodell, Individualmodell).
// Neue Skript-Datei im Projekt? Hier in REQUIRED_FILES eintragen.

const REQUIRED_FILES = ["js/admin.js", "js/animation.js", "js/apply-i18n.js", "js/chart.js", "js/class-config.js", "js/class-features.js", "js/class-set.js", "js/collab-core.js", "js/collab.js", "js/criteria-list.js", "js/criteria-set-panel.js", "js/criteria.js", "js/default-names.js", "js/design-boot.js", "js/design-choice.js", "js/design-layout.js", "js/design.js", "js/destinations.js", "js/diagram-design.js", "js/diagram-settings.js", "js/diagram-tools.js", "js/dom-style.js", "js/dropdown-menu.js", "js/escape.js", "js/example-project.js", "js/export-checklist.js", "js/export.js", "js/features.js", "js/fullscreen-view.js", "js/generator.js", "js/graphic-export.js", "js/group-compare.js", "js/guide-content.js", "js/guide-render.js", "js/header-menu.js", "js/history.js", "js/i18next.js", "js/icons.js", "js/individual/individual-app.js", "js/individual/individual-export.js", "js/individual/individual-graphics-core.js", "js/individual/individual-graphics.js", "js/individual/individual-guard.js", "js/individual/individual-model.js", "js/individual/individual-storage.js", "js/individual/individual-style.js", "js/individual/individual-triangle.js", "js/individual/terminology.js", "js/info-pages.js", "js/label-lookup.js", "js/labels.js", "js/lang-de.js", "js/lang-en.js", "js/lang-es.js", "js/language.js", "js/locale.js", "js/methodology.js", "js/model.js", "js/navigation.js", "js/net-chart.js", "js/net-export.js", "js/page-index.js", "js/page-individual.js", "js/page-language.js", "js/pdf-dialog.js", "js/pdf-report-render.js", "js/pdf-report.js", "js/pdf-writer.js", "js/presentation-pdf.js", "js/presentation-show.js", "js/presentation.js", "js/project-files.js", "js/qr-code.js", "js/radar-labels.js", "js/radar.js", "js/server-config.js", "js/set-compare.js", "js/settings-collapse.js", "js/shared.js", "js/simple-pdf.js", "js/site-map.js", "js/site-nav.js", "js/storage.js", "js/submission-view.js", "js/svg-raster.js", "js/symptoms.js", "js/t.js", "js/timeline.js", "js/tooltips.js", "js/tour-steps.js", "js/tour.js", "js/triangle.js", "js/view.js", "js/writing-aids.js", "js/zip-writer.js", "script.js", "style.css"];

let diagnosing = false;

// Texte aus den Sprachdateien. Fehlt gerade dort etwas, bleibt die deutsche Ersatzfassung.
async function message(key, fallback, values) {
    try {
        const { t } = await import("./t.js");
        return t(key, values);
    } catch {
        return fallback;
    }
}

async function showStartupError(describe) {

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

    const files = missing.join(", ");

    box.textContent = missing.length
        ? await message("startup.missingFiles", `Es fehlen Dateien: ${files}. Bitte den gesamten Projektordner ersetzen (js/ muss alle Dateien enthalten) und mit Strg+F5 neu laden.`, { files }) // i18n-ok: Ersatzfassung
        : `${await describe()} ${await message("startup.reload", "Bitte mit Strg+F5 neu laden. Besteht der Fehler weiter, hilft die Browser-Konsole (F12).")}`; // i18n-ok: Ersatzfassung

    box.hidden = false;
}

window.addEventListener("error", event => {
    showStartupError(() => message("startup.failed", `Fehler beim Start: ${event.message}.`, { message: String(event.message) })); // i18n-ok: Ersatzfassung
});

window.addEventListener("unhandledrejection", event => {
    showStartupError(() => message("startup.failed", `Fehler beim Start: ${event.reason}.`, { message: String(event.reason) })); // i18n-ok: Ersatzfassung
});

// Ein Skript, das nicht geladen werden kann (fehlende Datei), löst kein „error“-Ereignis am Fenster aus,
// sondern nur am Skript-Element. Früher fing ein onerror-Attribut das ab; die Sicherheitsrichtlinie
// erlaubt solche Attribute nicht, deshalb hier in der Erfassungsphase.
window.addEventListener("error", event => {
    if (event.target instanceof HTMLScriptElement) {
        showStartupError(() => message("startup.scriptNotLoaded", "Ein Skript konnte nicht geladen werden.")); // i18n-ok: Ersatzfassung
    }
}, true);
