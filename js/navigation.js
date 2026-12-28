
import { CRITERIA } from "./criteria.js";

import {
    createCriterionGuide,
    createElement
} from "./methodology.js";
import { t } from "./t.js";

// Dieses Modul stellt nur noch die Bewertungshilfe im Bewertungsbereich bereit.
// Hauptmenü und Informationsseiten: site-nav.js und info-pages.js.

// ========================================
// BEWERTUNGSHILFE IM SPLITSCREEN
// ========================================

const assessment = document.getElementById("assessment");

let guideOpen = false;
let lastCriterionId = null;

// Aktuell ausgewähltes Kriterium ermitteln.
// script.js trägt es bei jedem Wechsel in data-criterion-id des Bewertungsbereichs ein.
// (Früher wurde es aus Farbe und Strichstärke der SVG-Punkte erraten; das brach, sobald
// sich die Darstellung der Punkte änderte, und die Bewertungshilfe verschwand.)

function getSelectedCriterion() {

    const id = assessment.dataset.criterionId;

    return CRITERIA.find(criterion => criterion.id === id) ?? null;
}

// Informationssymbol erstellen

function createInfoIcon() {

    const icon = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("width", "19");
    icon.setAttribute("height", "19");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "1.7");
    icon.setAttribute("aria-hidden", "true");

    icon.innerHTML = `
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 11 V17"/>
        <circle cx="12" cy="7.5" r="0.7"
                fill="currentColor"/>
    `;

    return icon;
}

function updateAssessmentGuide() {

    const criterion = getSelectedCriterion();

    const scoreInput = document.getElementById("score");

    const existing = assessment.querySelector(
        "#assessment-method-guide"
    );

    if (!criterion || !scoreInput) {

        existing?.remove();

        return;
    }

    if (existing?.dataset.criterionId === criterion.id) {

        return;
    }

    existing?.remove();

    if (lastCriterionId !== criterion.id) {

        guideOpen = false;
        lastCriterionId = criterion.id;
    }

    const details = document.createElement("details");

    details.id = "assessment-method-guide";

    details.dataset.criterionId = criterion.id;

    details.open = guideOpen;

    const summary = document.createElement("summary");

    summary.append(

        createInfoIcon(),

        createElement("span", t("classes.ratingHelp")),

        createElement(
            "span",
            "⌄",
            "guide-chevron"
        )
    );

    details.append(

        summary,

        createCriterionGuide(criterion.id)
    );

    details.addEventListener("toggle", () => {

        guideOpen = details.open;
    });

    // Möglichst direkt unter der Bewertung
    // und vor den Notizfeldern platzieren.

    const scoreField = scoreInput.closest(".field");

    if (
        scoreField &&
        assessment.contains(scoreField)
    ) {

        scoreField.after(details);

    } else {

        const baselineInput =
            document.getElementById("baseline-note");

        const baselineLabel =
            assessment.querySelector(
                "label[for='baseline-note']"
            );

        if (baselineLabel) {

            baselineLabel.before(details);

        } else if (baselineInput) {

            baselineInput.before(details);

        } else {

            assessment.appendChild(details);
        }
    }
}

// Automatisch bei Kriterienwechsel aktualisieren

let scheduled = false;

function scheduleGuideUpdate() {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {

        scheduled = false;

        updateAssessmentGuide();
    });
}

const observer = new MutationObserver(
    scheduleGuideUpdate
);

observer.observe(assessment, {

    childList: true,
    subtree: true
});

observer.observe(

    document.getElementById("radar"),

    {
        childList: true,
        subtree: true
    }
);

updateAssessmentGuide();

// Das Aussehen der Bewertungshilfe (#assessment-method-guide, .method-*) steht in style.css.
