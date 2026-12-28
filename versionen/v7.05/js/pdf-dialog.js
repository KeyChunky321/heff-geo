import { createStyleSheet } from "./dom-style.js";

import { peekProject } from "./storage.js";
import { createChecklist } from "./export-checklist.js";

import { CATEGORY_MODE, CRITERIA } from "./criteria.js";

import { comparisonPlan, withSet } from "./set-compare.js";

import { unitWord } from "./model.js";

import {
    loadIndividualProject
} from "./individual-storage.js";

import { downloadPDFReport } from "./pdf-report.js";

const individual =
    document.body.dataset.modelVariant === "B";

const variant = (individual ? "B" : "A") +
    (CATEGORY_MODE === "custom" ? "-custom" : "");

const ANALYSIS = CATEGORY_MODE === "custom"
    ? "Analyse"
    : "Tourismusfolgenanalyse";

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

            <h2 id="heff-pdf-title">Analyse exportieren</h2>

            <button type="button"
                    data-action="close"
                    aria-label="Schließen">×</button>

        </div>

        ${ratedCount === 0
            ? `<p class="heff-pdf-note" role="note">Es sind noch keine ${plan ? (plan.set === "symptoms" ? "Symptome" : "Kriterien") : unitWord()} bewertet. Der Bericht enthält dann nur die Gliederung mit leeren Feldern.</p>`
            : ""}

        <p class="heff-pdf-description">
            Vollständiger wissenschaftlicher
            Untersuchungsbericht als PDF
        </p>

        <div data-checklist></div>
        <div class="field">

            <label for="heff-report-title">
                Titel der Untersuchung
            </label>

            <input id="heff-report-title"
                   type="text">

        </div>

        <div class="field">

            <label for="heff-report-author">
                Verfasser (optional)
            </label>

            <input id="heff-report-author"
                   type="text"
                   placeholder="Vor- und Nachname">

        </div>

        <div class="field">

            <label for="heff-report-institution">
                Schule / Institution (optional)
            </label>

            <input id="heff-report-institution"
                   type="text"
                   placeholder="Name der Institution">

        </div>

        <div class="field">

            <label for="heff-report-summary">
                Abschließende Zusammenfassung (optional)
            </label>

            <textarea id="heff-report-summary"
                      rows="5"
                      placeholder="Fazit der Untersuchung …"></textarea>

        </div>

        <div class="heff-pdf-date">

            <span>Erstellungsdatum</span>

            <strong data-report-date></strong>

        </div>

        <div class="heff-pdf-included">

            <p>✓ Sämtliche Untersuchungsjahre</p>

            <p>✓ Kreisdiagramme und Nachhaltigkeitsdreiecke</p>

            <p>✓ Zeitliche Entwicklung</p>

            <p>✓ Bewertungen und Begründungen</p>

            <p>✓ Nummeriertes Quellenverzeichnis</p>

            <p>✓ Methodische Grundlagen</p>

        </div>

        <p class="heff-pdf-description">
            Das PDF wird lokal auf deinem Gerät erstellt und direkt als Datei
            heruntergeladen. Bei vielen Untersuchungsjahren kann das einen Moment dauern.
        </p>

        <p data-report-error role="alert"></p>

        <button type="button"
                data-action="export"
                class="heff-pdf-confirm">

            PDF erstellen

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

        ? ANALYSIS + " – Vergleich"

        : ANALYSIS + " – " +
            (projects[0].destination || "Destination");

    dialog.querySelector("[data-report-date]").textContent =

        new Date().toLocaleDateString("de-DE");

    dialog.querySelector("[data-action='close']").onclick = () => {

        dialog.close();
    };

    dialog.addEventListener("close", () => dialog.remove());

    confirm.onclick = async () => {

        error.textContent = "";

        confirm.disabled = true;

        confirm.textContent = "PDF wird erstellt …";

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
                exception.message || "PDF-Erstellung fehlgeschlagen.";

        } finally {

            confirm.disabled = false;

            confirm.textContent = "PDF erstellen";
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

        throw new Error("Die Projektbibliothek ist ungültig.");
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
                "Bitte öffne den Destinationsvergleich erneut."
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
                "Die Untersuchungsjahre konnten nicht eindeutig zugeordnet werden."
            );
        }

        const entries = comparisonProjects.map((project, index) => {

            const point = project.timepoints.find(
                p => p.id === selects[index].value
            );

            if (!point) {

                throw new Error(
                    "Ein Untersuchungszeitpunkt konnte nicht gefunden werden."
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

    const libraryDialog = button.closest(
        ".heff-library-dialog"
    );

    if (
        libraryDialog &&
        label === "Ausgewählte Destinationen vergleichen"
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
        (
            label === "PDF / Drucken" ||
            label === "Vergleich exportieren"
        )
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
            label === "Darstellung exportieren" ||
            label === "Analyse exportieren"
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

    if (heading?.textContent.trim() !== "Destinationsvergleich") {

        return;
    }

    dialog.querySelectorAll("button").forEach(button => {

        const label = button.textContent.trim();

        if (["PNG", "SVG"].includes(label)) {

            button.remove();

        } else if (label === "PDF / Drucken") {

            button.textContent = "Vergleich exportieren";
        }
    });
}

function updateHeader() {

    if (!individual) return;

    document.querySelectorAll(".header button")
        .forEach(button => {

            if (
                button.textContent.trim() ===
                "Darstellung exportieren"
            ) {

                button.textContent = "Analyse exportieren";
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

        border-radius: 16px;

        background: #FFFFFF;

        color: #243247;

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

        background: #F1F3F6;

        border: 1px solid #DCE1E7;

        border-radius: 10px;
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

        color: #64748B;

        font-size: 14px;

        line-height: 1.5;
    }

    .heff-pdf-date {

        display: flex;

        justify-content: space-between;

        gap: 15px;

        padding: 14px 0;

        font-size: 14px;

        border-top: 1px solid #DCE1E7;

        border-bottom: 1px solid #DCE1E7;
    }

    .heff-pdf-included {

        padding: 12px 0;

        font-size: 14px;

        color: #475569;
    }

    .heff-pdf-included p {

        margin: 7px 0;
    }

    #heff-pdf-dialog .heff-pdf-confirm {

        width: 100%;

        padding: 14px;

        border-radius: 999px;

        background: #3869A5 !important;

        color: #FFFFFF !important;

        font-weight: 600;
    }

    #heff-pdf-dialog .heff-pdf-confirm * {

        color: #FFFFFF !important;
    }

    #heff-pdf-dialog [data-report-error] {

        color: #B82E2E;

        font-size: 14px;
    }

    #heff-pdf-dialog button:disabled {

        opacity: .6;
    }
`;

