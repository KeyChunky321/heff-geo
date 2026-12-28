import { t } from "./t.js";
import { labelMap } from "./label-lookup.js";
// Kurzbeschreibungen (Tooltips) für Schaltflächen.
// Der frühere „Hilfe“-Dialog (Funktionsübersicht) ist in die Bedienungsanleitung
// umgezogen (Abschnitt „Wo finde ich welche Funktion?“), damit es nur eine Hilfe gibt.

const titleFor = labelMap([
    [t("tooltips.editModeHint"), ["home.editMode"]],
    [t("tooltips.animationHint"), ["home.animationMode", "graphics.animation"]],
    [t("tooltips.trendHint"), ["classes.trendAnalysis"]],
    [t("tooltips.openProjectHint"), ["projectFiles.openProject"]],
    [t("tooltips.saveProjectHint"), ["home.saveProject"]],
    [t("tooltips.reportHint"), ["classes.featurePdfExport", "graphicExport.exportAnalysis"]],
    [t("tooltips.resetHint"), ["home.resetProject"]],
    [t("tooltips.destinationsHint"), ["classes.myDestinations"]],
    [t("tooltips.ratingHelpHint"), ["classes.ratingHelp", "design.openRatingHelp"]]
]);

function applyTitles() {
    document.querySelectorAll("button").forEach(button => {
        if (button.title) return;
        const title = titleFor(button.textContent);
        if (title) button.title = title;
    });
}

let scheduled = false;

new MutationObserver(() => {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {
        scheduled = false;
        applyTitles();
    });

}).observe(document.body, { childList: true, subtree: true });

applyTitles();
