
import {

    exportProject,
    importProject

} from "./export.js";

import {

    peekProject,
    saveProject

} from "./storage.js";
import { t } from "./t.js";

// Bedienelemente erstellen

const header =
    document.querySelector(".header");

const resetButton =
    document.getElementById("reset-project");

const controls =
    document.createElement("div");

controls.id = "project-file-controls";

// Projekt exportieren

const exportButton =
    document.createElement("button");

exportButton.type = "button";
exportButton.id = "project-save";
exportButton.dataset.feature = "project-files";

exportButton.textContent =
    t("home.saveProject");

exportButton.title =
    t("projectFiles.saveAnalysis");

// Projekt importieren

const importButton =
    document.createElement("button");

importButton.type = "button";
importButton.id = "project-open";
importButton.dataset.feature = "project-files";

importButton.textContent =
    t("projectFiles.openProject");

importButton.title =
    t("projectFiles.openSavedFile");

// Dateiauswahl

const fileInput =
    document.createElement("input");

fileInput.type = "file";

fileInput.accept =
    ".json,application/json";

fileInput.hidden = true;

// Statusmeldung

const message =
    document.createElement("div");

message.id = "project-file-message";

message.setAttribute(
    "role",
    "status"
);

message.hidden = true;

// Bedienelemente einfügen

controls.append(
    importButton,
    exportButton,
    fileInput
);

header.insertBefore(
    controls,
    resetButton
);

header.after(message);

// Aussehen von #project-file-controls und #project-file-message: siehe style.css

// Meldungen anzeigen

let messageTimer = null;

function showMessage(text, error = false) {

    clearTimeout(messageTimer);

    message.textContent = text;

    message.classList.toggle(
        "error",
        error
    );

    message.hidden = false;

    messageTimer = setTimeout(() => {

        message.hidden = true;

    }, 6000);
}

// Export: exportiert immer den aktuellen Stand aus dem Speicher der Seite.
// Das gilt auch, wenn der Browser-Speicher voll oder gesperrt ist: dann ist die Datei
// der einzige Weg, die Arbeit zu sichern.

exportButton.addEventListener("click", () => {

    try {

        const project = peekProject();

        exportProject(project);

        showMessage(
            t("projectFiles.exportStarted")
        );

    } catch (error) {

        showMessage(
            error.message,
            true
        );
    }
});

// Import starten

importButton.addEventListener("click", () => {

    fileInput.value = "";

    fileInput.click();
});

// Ausgewählte Datei importieren

fileInput.addEventListener(
    "change",
    async () => {

        const file = fileInput.files[0];

        if (!file) return;

        importButton.disabled = true;

        exportButton.disabled = true;

        try {

            const imported =
                await importProject(file);

            const destination =
                imported.destination ||
                t("chart.unnamedDestination");

            const confirmed = window.confirm(

                t("projectFiles.confirmOpen", { destination, total: imported.timepoints.length })
            );

            if (!confirmed) return;

            const success =
                saveProject(imported);

            if (!success) {

                throw new Error(

                    t("projectFiles.importedNotSaved")
                );
            }

            // Website neu laden, damit sämtliche
            // Ansichten das neue Projekt übernehmen.

            window.location.reload();

        } catch (error) {

            showMessage(

                t("projectFiles.importFailed", { message: error.message }),

                true
            );

        } finally {

            importButton.disabled = false;

            exportButton.disabled = false;

            fileInput.value = "";
        }
    }
);

// Während einer Ziehbewegung
// keine Dateien öffnen oder speichern

const animationContainer =
    document.getElementById("animation");

const observer =
    new MutationObserver(() => {

        const dragging =
            animationContainer.inert;

        importButton.disabled = dragging;

        exportButton.disabled = dragging;
    });

observer.observe(animationContainer, {

    attributes: true,

    attributeFilter: ["inert"]
});
