
import { loadProject } from "./storage.js";

import { CATEGORY_MODE } from "./criteria.js";

import {
    loadIndividualProject
} from "./individual-storage.js";

import { downloadPDFReport } from "./pdf-report.js";

const individual =
    document.body.dataset.modelVariant === "B";

const ANALYSIS = CATEGORY_MODE === "custom"
    ? "Analyse"
    : "Tourismusfolgenanalyse";

export function openPDFDialog(projects, entries = []) {

    const dialog = document.createElement("dialog");

    dialog.id = "heff-pdf-dialog";

    dialog.innerHTML = `
        <div class="heff-pdf-heading">

            <h2>Analyse exportieren</h2>

            <button type="button"
                    data-action="close"
                    aria-label="Schließen">×</button>

        </div>

        <p class="heff-pdf-description">
            Vollständiger wissenschaftlicher
            Untersuchungsbericht als PDF
        </p>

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

            await downloadPDFReport(

                projects,

                {
                    title: title.value.trim(),
                    author: author.value.trim(),
                    institution: institution.value.trim(),
                    summary: summary.value.trim()
                },

                entries
            );

            dialog.close();

        } catch (exception) {

            error.textContent =
                exception.message || "PDF-Erstellung fehlgeschlagen.";

        } finally {

            confirm.disabled = false;

            confirm.textContent = "PDF erstellen";
        }
    };

    dialog.showModal();
}

export function openCurrentPDF() {

    try {

        if (
            document.getElementById("save-status")
                ?.classList.contains("save-error")
        ) {

            throw new Error(
                "Das aktuelle Projekt konnte nicht gespeichert werden."
            );
        }

        const project = individual
            ? loadIndividualProject()
            : loadProject();

        openPDFDialog([project]);

    } catch (error) {

        alert(error.message);
    }
}

const style = document.createElement("style");

style.textContent = `

    #heff-pdf-dialog {

        width: min(520px, calc(100% - 32px));

        max-height: 90dvh;

        overflow: auto;

        padding: 26px;

        border: 1px solid var(--field-border);


        background: var(--surface);

        color: var(--text);

    }

    #heff-pdf-dialog::backdrop {

        background: var(--backdrop);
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

        background: var(--background);

        border: 1px solid var(--field-border);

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

        color: var(--text);
    }

    .heff-pdf-included p {

        margin: 7px 0;
    }

    #heff-pdf-dialog .heff-pdf-confirm {

        width: 100%;

        padding: 14px;


        background: var(--accent);

        color: var(--surface) !important;

        font-weight: 600;
    }

    #heff-pdf-dialog .heff-pdf-confirm * {

        color: var(--surface) !important;
    }

    #heff-pdf-dialog [data-report-error] {

        color: var(--danger);

        font-size: 14px;
    }

    #heff-pdf-dialog button:disabled {

        opacity: .6;
    }
`;

document.head.appendChild(style);
