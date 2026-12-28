
import {

    exportProject,
    importProject

} from "./export.js";

import {

    loadProject,
    saveProject

} from "./storage.js";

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

exportButton.textContent =
    "Projekt speichern";

exportButton.title =
    "Vollständige Analyse als HEFF-Datei speichern";

// Projekt importieren

const importButton =
    document.createElement("button");

importButton.type = "button";

importButton.textContent =
    "Projekt öffnen";

importButton.title =
    "Eine gespeicherte HEFF-Datei öffnen";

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

// Design

const styles =
    document.createElement("style");

styles.textContent = `

    #project-file-controls {

        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;

    }

    #project-file-controls button {

        min-height: 40px;
        font-size: 13px;
        font-weight: 500;
        white-space: nowrap;

    }

    #project-file-controls button:hover {

        background: #eef1f5;

    }

    #project-file-controls button:disabled {

        opacity: 0.4;
        cursor: not-allowed;

    }

    #project-file-message {

        padding: 12px 5%;
        background: #eaf3ed;
        color: #29864f;
        font-size: 14px;
        border-bottom: 1px solid #dfe3e8;

    }

    #project-file-message.error {

        background: #fbecec;
        color: #c74444;

    }

    @media (max-width: 900px) {

        #project-file-controls {

            gap: 6px;

        }

        #project-file-controls button {

            font-size: 12px;
            padding: 8px 10px;

        }
    }
`;

document.head.appendChild(styles);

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

// Speicherstatus überprüfen

function storageHasError() {

    return document

        .getElementById("save-status")

        .classList.contains("save-error");
}

// Export

exportButton.addEventListener("click", () => {

    if (storageHasError()) {

        showMessage(

            "Der aktuelle Projektstand konnte " +
            "nicht gespeichert werden. " +
            "Ein sicherer Export ist momentan " +
            "nicht möglich.",

            true
        );

        return;
    }

    try {

        const project = loadProject();

        exportProject(project);

        showMessage(
            "Der Projektexport wurde gestartet."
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
                "Unbenannte Destination";

            const confirmed = window.confirm(

                "Projekt öffnen?\n\n" +

                "Destination: " +
                destination +

                "\nUntersuchungszeitpunkte: " +
                imported.timepoints.length +

                "\n\nDas aktuelle Projekt wird " +
                "durch die importierte Datei ersetzt.\n\n" +

                "Speichere dein bisheriges Projekt " +
                "vorher als Datei, wenn du es " +
                "behalten möchtest."
            );

            if (!confirmed) return;

            const success =
                saveProject(imported);

            if (!success) {

                throw new Error(

                    "Das importierte Projekt konnte " +
                    "nicht gespeichert werden."
                );
            }

            // Website neu laden, damit sämtliche
            // Ansichten das neue Projekt übernehmen.

            window.location.reload();

        } catch (error) {

            showMessage(

                "Import fehlgeschlagen: " +
                error.message,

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
