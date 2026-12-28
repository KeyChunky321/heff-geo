import { t } from "./t.js";
// Inhalte der Rundgänge. Schritte, deren Element auf der Seite nicht sichtbar ist
// (zum Beispiel weil die Lehrkraft die Funktion ausgeblendet hat), werden automatisch übersprungen.

// Startseite: nur das, was für die erste Bewertung nötig ist
export const INDEX_STEPS = [
    {
        selector: ".project-settings",
        title: t("tourSteps.stepDestination"),
        text: t("tourSteps.enterDestination")
    },
    {
        selector: "#radar",
        title: t("tourSteps.stepRadar"),
        text: t("tourSteps.radarText")
    },
    {
        selector: "#assessment",
        title: t("tourSteps.stepRating"),
        text: t("tourSteps.ratingText")
    },
    {
        selector: ".heff-guide-button",
        title: t("tourSteps.stepRatingHelp"),
        text: t("tourSteps.helpText")
    },
    {
        selector: ".header",
        title: t("tourSteps.stepSave"),
        text: t("tourSteps.saveText")
    }
];

// Der Rest, auf Wunsch über „Weitere Funktionen zeigen“ am Ende des Rundgangs
export const INDEX_MORE = [
    {
        selector: "#analysis-progress",
        title: t("tourSteps.stepProgress"),
        text: t("tourSteps.progressText")
    },
    {
        selector: "#triangle-panel",
        title: t("tourSteps.stepTriangle"),
        text: t("tourSteps.triangleText")
    },
    {
        selector: "#timeline-panel",
        title: t("tourSteps.stepTimeline"),
        text: t("tourSteps.timelineText")
    },
    {
        selector: ".mode-navigation",
        title: t("tourSteps.stepViews"),
        text: t("tourSteps.viewsText")
    },
    {
        selector: ".diagram-tools",
        title: t("tourSteps.stepNetCharts"),
        text: t("tourSteps.appearanceText")
    },
    {
        selector: ".site-header",
        title: t("tourSteps.welcome"),
        text: t("tourSteps.switchModel")
    }
];

export const GENERATOR_STEPS = [
    {
        selector: ".gen-bar",
        title: t("tourSteps.yourCharts"),
        text: t("tourSteps.manageChartsText")
    },
    {
        selector: ".gen-card",
        title: t("tourSteps.dragPoints"),
        text: t("tourSteps.dragText")
    },
    {
        selector: "#side",
        title: t("tourSteps.settings"),
        text: t("tourSteps.menuText")
    },
    {
        selector: "#g-charts",
        title: t("tourSteps.chooseView"),
        text: t("tourSteps.showAllText")
    },
    {
        selector: "#exportb",
        title: t("tourSteps.export"),
        text: t("tourSteps.exportText")
    }
];
