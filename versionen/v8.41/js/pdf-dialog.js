import { locale } from "./locale.js";
import { createStyleSheet } from "./dom-style.js";

import { peekProject } from "./storage.js";
import { createChecklist } from "./export-checklist.js";

import { CATEGORY_MODE, CRITERIA } from "./criteria.js";

import { comparisonPlan, withSet } from "./set-compare.js";

import { unitContext } from "./model.js";

import {
    loadIndividualProject
} from "./individual/individual-storage.js";

import { downloadPDFReport } from "./pdf-report.js";
import { t } from "./t.js";

const individual =
    document.body.dataset.modelVariant === "B";

const variant = (individual ? "B" : "A") +
    (CATEGORY_MODE === "custom" ? "-custom" : "");

const ANALYSIS = CATEGORY_MODE === "custom"
    ? t("graphics.analysis")
    : t("pdf.tourismImpactAnalysis");

let comparisonProjects = [];

export function openPDFDialog(projects, entries = []) {

    // Bei mehreren Projekten nur mit demselben Kriterien-Set: sonst eine Meldung und kein Dialog (es wird nichts verändert).
    const plan = projects.length > 1 ? comparisonPlan(projects, { individual }) : null;

    if (plan && !plan.ok) {

        alert(plan.reason);

        return;
    }

    const dialog = document.createElement("dialog");

    // Hinweis, wenn noch nichts bewertet ist: der Bericht bestünde nur aus leeren Feldern.

    // Gezählt werden nur Bewertungen der Kriterien, die der Bericht verwendet (bei mehreren Projekten die des Vergleichs).
    const countedIds = new Set((plan?.criteria ?? CRITERIA).map(item => item.id));

    const ratedCount = projects.reduce((sum, project) =>
        sum + (project.timepoints ?? []).reduce((inner, timepoint) =>
            inner + Object.entries(timepoint.assessments ?? {})

                .filter(([id, assessment]) => countedIds.has(id) && Number.isInteger(assessment?.value)).length, 0), 0);

    dialog.id = "heff-pdf-dialog";

    dialog.setAttribute("aria-labelledby", "heff-pdf-title");

    dialog.innerHTML = `
        <div class="heff-pdf-heading">

            <h2 id="heff-pdf-title">${t("graphicExport.exportAnalysis")}</h2>

            <button type="button"
                    data-action="close"
                    aria-label="${t("teacher.close")}">×</button>

        </div>

        ${ratedCount === 0
            ? `<p class="heff-pdf-note" role="note">${t("pdf.noRatings", { context: plan ? (plan.set === "symptoms" ? "symptoms" : undefined) : unitContext() })}</p>`
            : ""}

        <p class="heff-pdf-description">
            ${t("pdf.fullReport")}
        </p>

        <div data-checklist></div>
        <div class="field">

            <label for="heff-report-title">
                ${t("pdf.investigationTitle")}
            </label>

            <input id="heff-report-title"
                   type="text">

        </div>

        <div class="field">

            <label for="heff-report-author">
                ${t("pdf.authorOptional")}
            </label>

            <input id="heff-report-author"
                   type="text"
                   placeholder="${t("imprint.fullName")}">

        </div>

        <div class="field">

            <label for="heff-report-institution">
                ${t("pdf.schoolInstitutionOptional")}
            </label>

            <input id="heff-report-institution"
                   type="text"
                   placeholder="${t("pdf.institutionName")}">

        </div>

        <div class="field">

            <label for="heff-report-summary">
                ${t("pdf.concludingSummaryOptional")}
            </label>

            <textarea id="heff-report-summary"
                      rows="5"
                      placeholder="${t("pdf.conclusionPlaceholder")}"></textarea>

        </div>

        <div class="heff-pdf-date">

            <span>${t("pdf.dateCreated")}</span>

            <strong data-report-date></strong>

        </div>

        <div class="heff-pdf-included">

            <p>${t("pdf.allYearsStudied")}</p>

            <p>${t("pdf.includesCharts")}</p>

            <p>${t("pdf.developmentOverTime")}</p>

            <p>${t("pdf.ratingsAndJustifications")}</p>

            <p>${t("pdf.includesSources")}</p>

            <p>${t("pdf.includesMethod")}</p>

        </div>

        <p class="heff-pdf-description">
            ${t("pdf.createdLocally")}
        </p>

        <p data-report-error role="alert"></p>

        <button type="button"
                data-action="export"
                class="heff-pdf-confirm">

            ${t("pdf.createPdf")}

        </button>
    `;

    document.body.appendChild(dialog);

    const title = dialog.querySelector("#heff-report-title");

    const author = dialog.querySelector("#heff-report-author");

    const institution = dialog.querySelector(
        "#heff-report-institution"
    );

    const summary = dialog.querySelector("#heff-report-summary");

    const error = dialog.querySelector("[data-report-error]");

    const confirm = dialog.querySelector("[data-action='export']");

    title.value = projects.length > 1

        ? ANALYSIS + " – " + t("pdf.comparison")

        : ANALYSIS + " – " +
            (projects[0].destination || t("home.destination"));

    dialog.querySelector("[data-report-date]").textContent =

        new Date().toLocaleDateString(locale());

    dialog.querySelector("[data-action='close']").onclick = () => {

        dialog.close();
    };

    dialog.addEventListener("close", () => dialog.remove());

    confirm.onclick = async () => {

        error.textContent = "";

        confirm.disabled = true;

        confirm.textContent = t("pdf.creatingPdf");

        try {

            await withSet(plan, () => downloadPDFReport(

                projects,

                {

                    title: title.value.trim(),

                    author: author.value.trim(),

                    institution: institution.value.trim(),

                    summary: summary.value.trim()

                },

                entries

            ));

            dialog.close();

        } catch (exception) {

            error.textContent =
                exception.message || t("pdf.creationFailed");

        } finally {

            confirm.disabled = false;

            confirm.textContent = t("pdf.createPdf");
        }
    };

    // Prüfliste (nur für den Standardmodell-Bericht)
    const slot = dialog.querySelector("[data-checklist]");

    if (slot && projects.every(project => project.mode !== "individual")) {
slot.replaceWith(withSet(plan, () => createChecklist(projects)));
    } else {
        slot?.remove();
    }

    dialog.showModal();
}

export function openCurrentPDF() {

    try {

        const project = individual
            ? loadIndividualProject()
            : peekProject();

        openPDFDialog([project]);

    } catch (error) {

        alert(error.message);
    }
}

function getLibrary() {

    const raw = localStorage.getItem(
        "heff-destination-library-" + variant + "-v1"
    );

    const projects = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(projects)) {

        throw new Error(t("pdf.libraryInvalid"));
    }

    return projects;
}

// Auswahl aus der Projektbibliothek übernehmen.

function rememberComparison(dialog) {

    const library = getLibrary();

    const rows = Array.from(
        dialog.querySelectorAll(".heff-library-row")
    );

    if (rows.length !== library.length) {

        comparisonProjects = [];

        return;
    }

    comparisonProjects = rows

        .map((row, index) => ({

            checked: row.querySelector(
                "input[type='checkbox']"
            )?.checked,

            project: library[index]
        }))

        .filter(entry => entry.checked)

        .map(entry => entry.project);
}

// Vollständigen Vergleichsbericht öffnen.

function openComparisonPDF(dialog) {

    try {

        if (comparisonProjects.length < 2) {

            throw new Error(
                t("pdf.reopenComparison")
            );
        }

        const controls = dialog.querySelectorAll(
            ".heff-library-controls"
        );

        const selects = Array.from(
            controls[1]?.querySelectorAll("select") || []
        );

        if (selects.length !== comparisonProjects.length) {

            throw new Error(
                t("pdf.yearsUnclear")
            );
        }

        const entries = comparisonProjects.map((project, index) => {

            const point = project.timepoints.find(
                p => p.id === selects[index].value
            );

            if (!point) {

                throw new Error(
                    t("pdf.timepointMissing")
                );
            }

            return { project, point };
        });

        openPDFDialog(comparisonProjects, entries);

    } catch (error) {

        alert(error.message);
    }
}

// Vorhandene Exportaktionen abfangen.
// Die ursprünglichen Projektfunktionen bleiben unverändert.

document.addEventListener("click", event => {

    const button = event.target.closest?.("button");

    if (!button) return;

    const label = button.textContent
        .replace(/\s+/g, " ")
        .trim();
    const { action } = button.dataset;

    const libraryDialog = button.closest(
        ".heff-library-dialog"
    );

    if (
        libraryDialog &&
        action === "compare-selected"
    ) {

        try {

            rememberComparison(libraryDialog);

        } catch (error) {

            comparisonProjects = [];

            console.error(error);
        }

        return;
    }

    if (
        libraryDialog &&
        action === "comparison-export"
    ) {

        event.preventDefault();

        event.stopImmediatePropagation();

        openComparisonPDF(libraryDialog);

        return;
    }

    if (
        libraryDialog &&
        ["PNG", "SVG"].includes(label)
    ) {

        event.preventDefault();

        event.stopImmediatePropagation();

        return;
    }

    if (
        individual &&
        button.closest(".header") &&
        (
            label === "Darstellung exportieren" || // i18n-ok: Individualmodell
            label === "Analyse exportieren" // i18n-ok: Individualmodell
        )
    ) {

        event.preventDefault();

        event.stopImmediatePropagation();

        openCurrentPDF();
    }

}, true);

// Nicht mehr benötigte Exportoptionen entfernen.

function updateComparisonDialog(dialog) {

    if (!dialog.matches(".heff-library-dialog")) return;

    const heading = dialog.querySelector("h2");

    if (heading?.textContent.trim() !== t("destinations.comparisonOfDestinations")) {

        return;
    }

    dialog.querySelectorAll("button").forEach(button => {

        if (["PNG", "SVG"].includes(button.textContent.trim())) {

            button.remove();

        } else if (button.dataset.action === "comparison-export") {

            button.textContent = t("pdf.exportComparison");
        }
    });
}

function updateHeader() {

    if (!individual) return;

    document.querySelectorAll(".header button")
        .forEach(button => {

            if (
                button.textContent.trim() ===
                "Darstellung exportieren" // i18n-ok: Individualmodell
            ) {

                button.textContent = t("graphicExport.exportAnalysis");
                button.dataset.feature = "export-pdf";
            }
        });
}

updateHeader();

// Beobachtet nur neu hinzugefügte Dialoge,
// nicht die Diagramme oder Animationen.

const observer = new MutationObserver(records => {

    records.forEach(record => {

        record.addedNodes.forEach(node => {

            if (
                node instanceof HTMLDialogElement &&
                node.classList.contains("heff-library-dialog")
            ) {

                updateComparisonDialog(node);
            }
        });
    });
});

observer.observe(document.body, {
    childList: true
});

const style = createStyleSheet();

style.textContent = `

    #heff-pdf-dialog {

        width: min(520px, calc(100% - 32px));

        max-height: 90dvh;

        overflow: auto;

        padding: 26px;

        border: 0;

        border-radius: min(16px, var(--radius-max));

        background: var(--surface);

        color: var(--text);

        box-shadow: 0 12px 50px rgba(0,0,0,.18);
    }

    #heff-pdf-dialog::backdrop {

        background: rgba(20,25,35,.45);
    }

    .heff-pdf-heading {

        display: flex;

        justify-content: space-between;

        align-items: center;

        gap: 15px;
    }

    .heff-pdf-heading h2 {

        margin: 0;
    }

    #heff-pdf-dialog .field {

        margin: 18px 0;
    }

    #heff-pdf-dialog label {

        display: block;

        margin-bottom: 7px;

        font-weight: 500;
    }

    #heff-pdf-dialog input,
    #heff-pdf-dialog textarea {

        width: 100%;

        box-sizing: border-box;

        font-family: inherit;

        font-size: 15px;

        padding: 12px;

        background: var(--field);

        border: 1px solid var(--border);

        border-radius: min(10px, var(--radius-max));
    }

    .heff-pdf-note {
        margin: 0 0 12px;
        padding: 8px 12px;
        border-left: 3px solid var(--accent);
        background: var(--accent-light);
        color: var(--text);
        font-size: 14px;
    }

    .heff-pdf-description {

        color: var(--muted);

        font-size: 14px;

        line-height: 1.5;
    }

    .heff-pdf-date {

        display: flex;

        justify-content: space-between;

        gap: 15px;

        padding: 14px 0;

        font-size: 14px;

        border-top: 1px solid var(--border);

        border-bottom: 1px solid var(--border);
    }

    .heff-pdf-included {

        padding: 12px 0;

        font-size: 14px;

        color: var(--text-2);
    }

    .heff-pdf-included p {

        margin: 7px 0;
    }

    #heff-pdf-dialog .heff-pdf-confirm {

        width: 100%;

        padding: 14px;

        border-radius: min(999px, var(--radius-max));

        background: var(--accent) !important;

        color: var(--on-accent) !important;

        font-weight: 600;
    }

    #heff-pdf-dialog .heff-pdf-confirm * {

        color: var(--on-accent) !important;
    }

    #heff-pdf-dialog [data-report-error] {

        color: var(--bad-text);

        font-size: 14px;
    }

    #heff-pdf-dialog button:disabled {

        opacity: .6;
    }
`;

