// Beispielprojekt: ein erfundenes Beispiel, damit Schülerinnen und Schüler sofort ein ausgefülltes Ergebnis sehen,
// bevor sie ihre eigene Destination bewerten. Alles darin ist ausgedacht (Insel, Zahlen, Quellen).
//
// Das Beispiel geht denselben Weg wie „Projekt öffnen“ (importProject prüft und bereinigt es), ersetzt also das aktuelle
// Projekt erst nach Rückfrage und lädt danach die Seite neu.

import { translate } from "./pdf-writer.js";
import { importProject } from "./export.js";
import { peekProject, saveProject } from "./storage.js";

const NOTE = "Beispielquelle (erfunden): ";

// Je Kriterium: Ausgangssituation 1990, dann Untersuchungsjahr 2005 (Wert, Begründung) und 2025 (Wert, Situation, Begründung, Quellen)
const ROWS = {
    E1: ["Fischerei und Landwirtschaft bieten Arbeit, aber nur wenig.",
        [2, "Neue Stellen in Hotels, der Tourismus wächst."],
        [3, "Viele Einheimische arbeiten in Hotels und Restaurants, im Winter sind viele ohne Arbeit.", "Mehr Arbeitsplätze als 1990, aber stark von der Saison abhängig. Deshalb +3 und nicht mehr.", [NOTE + "Statistisches Amt Sonnenhorn, Jahresbericht 2025"]]],
    E2: ["Das Geld aus Fischerei und Handel bleibt fast ganz auf der Insel.",
        [1, "Einnahmen bleiben noch überwiegend vor Ort."],
        [-1, "Ein großer Teil der Einnahmen geht an auswärtige Hotelketten und Reiseveranstalter.", "Seit 2005 fließt mehr Geld ab, deshalb leicht negativ.", []]],
    E3: ["Vielfältige Wirtschaft: Fischerei, Landwirtschaft, kleines Handwerk.",
        [-1, "Landwirtschaft nimmt ab, Tourismus gewinnt an Gewicht."],
        [-3, "Landwirtschaft und Fischerei sind fast verschwunden, fast alles hängt am Tourismus.", "Sehr einseitige Wirtschaft, bei einer Krise bricht fast alles weg.", []]],
    E4: ["Schmale Straßen, ein kleiner Hafen, kein Flughafen.",
        [2, "Neuer Hafen und bessere Straßen."],
        [3, "Flughafen, ausgebaute Straßen und Häfen. Auch die Einheimischen nutzen sie.", "Die Investitionen helfen auch den Einheimischen, deshalb +3.", []]],
    E5: ["Preise und Einkommen sind niedrig, aber im Gleichgewicht.",
        [-1, "Mieten steigen leicht."],
        [-4, "Mieten und Lebensmittel sind stark gestiegen, die Löhne kaum.", "Die Kaufkraft der Einheimischen sinkt deutlich, deshalb -4.", [NOTE + "Statistisches Amt Sonnenhorn, Preisbericht 2025"]]],
    O1: ["Küstenwälder und Brutplätze von Seevögeln sind weitgehend unberührt.",
        [-1, "Erste Hotelbauten an der Küste."],
        [-3, "Küstenwälder und Brutplätze sind durch Hotelbauten kleiner geworden.", "Lebensräume gehen verloren, deshalb -3.", [NOTE + "Naturschutzbund Sonnenhorn, Bericht 2024"]]],
    O2: ["Die Küste ist fast unbebaut.",
        [-2, "Neue Hotelanlagen am Strand."],
        [-4, "Fast die ganze Küste ist bebaut.", "Sehr hoher Flächenverbrauch an der Küste, deshalb -4.", [NOTE + "Naturschutzbund Sonnenhorn, Bericht 2024"]]],
    O3: ["Das Trinkwasser reicht das ganze Jahr.",
        [-1, "Im Sommer wird das Wasser knapper."],
        [-3, "Im Sommer fehlt Trinkwasser, es wird teilweise per Schiff geliefert.", "Gäste verbrauchen deutlich mehr Wasser als Einheimische, deshalb -3.", [NOTE + "Wasserwerk Sonnenhorn, Verbrauchsstatistik 2025"]]],
    O4: ["Sauberes Meer, kaum Abfall.",
        [-1, "Mehr Müll am Strand im Sommer."],
        [-2, "In der Hochsaison gibt es mehr Abwasser und Müll, Strände werden manchmal gesperrt.", "Spürbare Belastung, aber meist nur im Sommer, deshalb -2.", []]],
    O5: ["Wenig Verkehr, geringer Ausstoß von Treibhausgasen.",
        [0, "Noch kaum Flugverkehr."],
        [-3, "Die meisten Gäste reisen mit dem Flugzeug an.", "Die Anreise verursacht hohe Emissionen, deshalb -3.", []]],
    S1: ["Ruhiges Leben, schlechte medizinische Versorgung.",
        [1, "Erste Arztpraxis eröffnet."],
        [-1, "Lärm und Verkehr in der Hauptsaison, dafür bessere medizinische Versorgung.", "Vor- und Nachteile gleichen sich fast aus, leicht negativ.", []]],
    S2: ["Traditionelle Feste und der Inseldialekt prägen den Alltag.",
        [-1, "Feste werden für Gäste vorgeführt."],
        [-3, "Feste werden für Gäste verkürzt, der Dialekt wird seltener gesprochen.", "Die Kultur wird zur Show für Gäste, deshalb -3.", []]],
    S3: ["Kaum Kontakt zu Menschen von außerhalb.",
        [1, "Erste Begegnungen mit Gästen."],
        [2, "Begegnungen mit Gästen, neue Sprachkenntnisse, Austausch in Vereinen.", "Viele Kontakte und Sprachkenntnisse, deshalb +2.", []]],
    S4: ["Wenige Arbeitsplätze, aber meist mit festen Verträgen.",
        [0, "Noch wenig Veränderung."],
        [-2, "Viele Saisonkräfte arbeiten für niedrige Löhne und ohne feste Verträge.", "Die Arbeitsbedingungen sind schlechter als 1990, deshalb -2.", []]],
    S5: ["Enge Dorfgemeinschaften mit vielen Vereinen.",
        [0, "Noch wenig Veränderung."],
        [-2, "Zweitwohnungen verdrängen Familien aus den Dörfern, Vereine verlieren Mitglieder.", "Der Zusammenhalt nimmt ab, deshalb -2.", []]]
};

const ORDER = ["E1", "E2", "E3", "E4", "E5", "O1", "O2", "O3", "O4", "O5", "S1", "S2", "S3", "S4", "S5"];

export function createExampleProject() {

    const baselineNotes = {};
    const t2005 = { id: "beispiel-2005", year: 2005, title: "", assessments: {} };
    const t2025 = { id: "beispiel-2025", year: 2025, title: "", assessments: {} };

    ORDER.forEach(id => {

        const [baseline, early, late] = ROWS[id];

        baselineNotes[id] = translate(baseline);

        t2005.assessments[id] = { value: early[0], situation: "", justification: translate(early[1]), sources: [] };
        t2025.assessments[id] = { value: late[0], situation: translate(late[1]), justification: translate(late[2]),
            sources: late[3].map(source => `${translate(NOTE.trim())} ${source.slice(NOTE.length)}`) };
    });

    return {
        version: 1,
        mode: "relative",
        criteriaSet: "standard",
        symptomSelection: [],
        destination: translate("Sonnenhorn (erfundene Beispielinsel)"),
        description: translate("Erfundenes Beispiel zum Ausprobieren: Alle Angaben sind ausgedacht."),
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
            "Beispielprojekt laden?\n\n" +
            "Dein aktuelles Projekt wird durch ein erfundenes Beispiel ersetzt.\n\n" +
            "Dein bisheriger Stand bleibt in diesem Browser gespeichert und kann wiederhergestellt werden."
        )) return;

        button.disabled = true;

        try {

            const file = new File([JSON.stringify(createExampleProject())], "beispiel-sonnenhorn.json", { type: "application/json" });
            const project = await importProject(file);

            const previous = peekProject();

            if (hasContent(previous) && previous.destination !== project.destination) {
                localStorage.setItem(BACKUP, JSON.stringify(previous));
            }

            if (!saveProject(project)) throw new Error("Das Beispiel konnte nicht gespeichert werden.");

            window.location.reload();

        } catch (error) {

            show("Das Beispiel konnte nicht geladen werden: " + error.message, true);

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
    button.textContent = "Beispielprojekt laden";
    button.title = "Ein erfundenes, ausgefülltes Beispiel ansehen";

    button.addEventListener("click", start(button));

    help.append(button);

    let backup = null;
    try { backup = JSON.parse(localStorage.getItem(BACKUP)); } catch { /* kein gespeicherter Stand */ }

    if (backup) {

        const restore = document.createElement("button");

        restore.type = "button";
        restore.className = "example-project-button";
        restore.textContent = "Vorherigen Stand wiederherstellen";

        restore.addEventListener("click", () => {
            if (document.documentElement.dataset.collabRole === "view") return;
            if (!window.confirm("Vorherigen Stand wiederherstellen? Der jetzige Stand wird ersetzt.")) return;
            if (!saveProject(backup)) return;
            localStorage.removeItem(BACKUP);
            window.location.reload();
        });

        help.append(restore);
    }
}
