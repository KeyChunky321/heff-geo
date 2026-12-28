// Beispielprojekt: ein erfundenes Beispiel, damit Schülerinnen und Schüler sofort ein ausgefülltes Ergebnis sehen,
// bevor sie ihre eigene Destination bewerten. Alles darin ist ausgedacht (Insel, Zahlen, Quellen).
//
// Das Beispiel geht denselben Weg wie „Projekt öffnen“ (importProject prüft und bereinigt es), ersetzt also das aktuelle
// Projekt erst nach Rückfrage und lädt danach die Seite neu.

import { importProject } from "./export.js";
import { peekProject, saveProject } from "./storage.js";
import { t } from "./t.js";

// Je Kriterium: Ausgangssituation 1990, dann Untersuchungsjahr 2005 (Wert, Begründung) und 2025 (Wert, Situation, Begründung, Quellen)
const ROWS = {
    E1: [t("example.E1Baseline"),
        [2, t("example.E1Early")],
        [3, t("example.E1Situation"), t("example.E1Justification"), [t("example.sourceNote") + " " + t("example.sourceAnnualReport")]]],
    E2: [t("example.E2Baseline"),
        [1, t("example.E2Early")],
        [-1, t("example.E2Situation"), t("example.E2Justification"), []]],
    E3: [t("example.E3Baseline"),
        [-1, t("example.E3Early")],
        [-3, t("example.E3Situation"), t("example.E3Justification"), []]],
    E4: [t("example.E4Baseline"),
        [2, t("example.E4Early")],
        [3, t("example.E4Situation"), t("example.E4Justification"), []]],
    E5: [t("example.E5Baseline"),
        [-1, t("example.E5Early")],
        [-4, t("example.E5Situation"), t("example.E5Justification"), [t("example.sourceNote") + " " + t("example.sourcePriceReport")]]],
    O1: [t("example.O1Baseline"),
        [-1, t("example.O1Early")],
        [-3, t("example.O1Situation"), t("example.O1Justification"), [t("example.sourceNote") + " " + t("example.sourceNature2024")]]],
    O2: [t("example.O2Baseline"),
        [-2, t("example.O2Early")],
        [-4, t("example.O2Situation"), t("example.O2Justification"), [t("example.sourceNote") + " " + t("example.sourceNatureReport")]]],
    O3: [t("example.O3Baseline"),
        [-1, t("example.O3Early")],
        [-3, t("example.O3Situation"), t("example.O3Justification"), [t("example.sourceNote") + " " + t("example.sourceWaterworks")]]],
    O4: [t("example.O4Baseline"),
        [-1, t("example.O4Early")],
        [-2, t("example.O4Situation"), t("example.O4Justification"), []]],
    O5: [t("example.O5Baseline"),
        [0, t("example.O5Early")],
        [-3, t("example.O5Situation"), t("example.O5Justification"), []]],
    S1: [t("example.S1Baseline"),
        [1, t("example.S1Early")],
        [-1, t("example.S1Situation"), t("example.S1Justification"), []]],
    S2: [t("example.S2Baseline"),
        [-1, t("example.S2Early")],
        [-3, t("example.S2Situation"), t("example.S2Justification"), []]],
    S3: [t("example.S3Baseline"),
        [1, t("example.S3Early")],
        [2, t("example.S3Situation"), t("example.S3Justification"), []]],
    S4: [t("example.S4Baseline"),
        [0, t("example.S4Early")],
        [-2, t("example.S4Situation"), t("example.S4Justification"), []]],
    S5: [t("example.S5Baseline"),
        [0, t("example.S5Early")],
        [-2, t("example.S5Situation"), t("example.S5Justification"), []]]
};

const ORDER = ["E1", "E2", "E3", "E4", "E5", "O1", "O2", "O3", "O4", "O5", "S1", "S2", "S3", "S4", "S5"];

export function createExampleProject() {

    const baselineNotes = {};
    const t2005 = { id: "beispiel-2005", year: 2005, title: "", assessments: {} };
    const t2025 = { id: "beispiel-2025", year: 2025, title: "", assessments: {} };

    ORDER.forEach(id => {

        const [baseline, early, late] = ROWS[id];

        baselineNotes[id] = baseline;

        t2005.assessments[id] = { value: early[0], situation: "", justification: early[1], sources: [] };
        t2025.assessments[id] = { value: late[0], situation: late[1], justification: late[2],
            sources: late[3] };
    });

    return {
        version: 1,
        mode: "relative",
        criteriaSet: "standard",
        symptomSelection: [],
        destination: t("example.islandName"),
        description: t("example.fictionalNotice"),
        baselineYear: 1990,
        baselineNotes,
        timepoints: [t2005, t2025],
        activeTimepointId: t2025.id
    };
}

// Hat der Nutzer schon etwas eingetragen? Dann fragen wir vor dem Ersetzen nach.
function hasContent(project) {

    if (project.destination?.trim()) return true;

    return project.timepoints.some(timepoint => Object.values(timepoint.assessments ?? {}).some(
        item => item.value !== null || item.situation || item.justification || item.sources?.length
    ));
}

function start(button) {

    const status = document.getElementById("project-file-message");

    const show = (text, error) => {

        if (!status) return;

        status.textContent = text;
        status.classList.toggle("error", error);
        status.hidden = false;
    };

    return async () => {

        if (document.querySelector('[data-collab-role="view"]') || document.documentElement.dataset.collabRole === "view") return;

        if (hasContent(peekProject()) && !window.confirm(
            t("example.confirmReplace") + "\n\n" +
            t("example.previousKept")
        )) return;

        button.disabled = true;

        try {

            const file = new File([JSON.stringify(createExampleProject())], "beispiel-sonnenhorn.json", { type: "application/json" });
            const project = await importProject(file);

            const previous = peekProject();

            if (hasContent(previous) && previous.destination !== project.destination) {
                localStorage.setItem(BACKUP, JSON.stringify(previous));
            }

            if (!saveProject(project)) throw new Error(t("example.saveFailed"));

            window.location.reload();

        } catch (error) {

            show(t("example.loadFailed", { message: error.message }), true);

            button.disabled = false;
        }
    };
}

const BACKUP = "heff-project-before-example";

const help = document.querySelector(".page-help");

if (help) {

    const button = document.createElement("button");

    button.type = "button";
    button.id = "example-project-button";
    button.className = "example-project-button";
    button.textContent = t("example.loadExampleProject");
    button.title = t("example.openSample");

    button.addEventListener("click", start(button));

    help.append(button);

    let backup = null;
    try { backup = JSON.parse(localStorage.getItem(BACKUP)); } catch { /* kein gespeicherter Stand */ }

    if (backup) {

        const restore = document.createElement("button");

        restore.type = "button";
        restore.className = "example-project-button";
        restore.textContent = t("example.restorePreviousState");

        restore.addEventListener("click", () => {
            if (document.documentElement.dataset.collabRole === "view") return;
            if (!window.confirm(t("example.confirmRestore"))) return;
            if (!saveProject(backup)) return;
            localStorage.removeItem(BACKUP);
            window.location.reload();
        });

        help.append(restore);
    }
}
