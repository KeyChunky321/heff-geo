
import { CRITERIA } from "./criteria.js";

const assessment = document.getElementById("assessment");

function cleanAssessment() {

    if (!assessment) return;

    // Alte dauerhaft sichtbare Definitionen entfernen.

    const descriptions = CRITERIA.map(
        criterion => criterion.description.trim()
    );

    assessment.querySelectorAll("p").forEach(paragraph => {

        if (paragraph.closest("#assessment-method-guide")) {
            return;
        }

        if (descriptions.includes(paragraph.textContent.trim())) {
            paragraph.remove();
        }
    });

    // Alte Bewertungshilfen entfernen.

    assessment.querySelectorAll(
        "h2, h3, h4, h5, strong, b"
    ).forEach(heading => {

        if (heading.closest("#assessment-method-guide")) {
            return;
        }

        if (heading.textContent.trim() !== "Bewertungshilfen") {
            return;
        }

        let next = heading.nextElementSibling;

        if (!next && heading.parentElement.tagName === "P") {
            next = heading.parentElement.nextElementSibling;
        }

        if (next && next.tagName === "UL") {
            next.remove();
        }

        if (
            heading.parentElement.tagName === "P" &&
            heading.parentElement.textContent.trim() === "Bewertungshilfen"
        ) {
            heading.parentElement.remove();
        } else {
            heading.remove();
        }
    });

    // Alte Aufzählungen auch bei abweichendem HTML entfernen.

    assessment.querySelectorAll("ul").forEach(list => {

        if (list.closest("#assessment-method-guide")) {
            return;
        }

        const items = Array.from(
            list.querySelectorAll("li")
        ).map(item => item.textContent.trim());

        const oldList = CRITERIA.some(criterion =>

            items.length === criterion.aspects.length &&

            criterion.aspects.every(
                aspect => items.includes(aspect.trim())
            )
        );

        if (oldList) {
            list.remove();
        }
    });
}

// Bei jedem Kriterienwechsel automatisch aktualisieren.

if (assessment) {

    const observer = new MutationObserver(cleanAssessment);

    observer.observe(assessment, {
        childList: true,
        subtree: true
    });

    cleanAssessment();
}
