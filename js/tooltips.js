// Kurzbeschreibungen (Tooltips) für Schaltflächen.
// Der frühere „Hilfe“-Dialog (Funktionsübersicht) ist in die Bedienungsanleitung
// umgezogen (Abschnitt „Wo finde ich welche Funktion?“), damit es nur eine Hilfe gibt.

const TITLES = [
    [/^Bearbeitung/i, "Bewertungen eingeben und Punkte im Netzdiagramm verschieben"],
    [/^Animation/i, "Die Entwicklung über die Jahre als Animation abspielen"],
    [/^Verlaufsanalyse/i, "Verlauf einzelner Kriterien und Dimensionen als Liniendiagramm"],
    [/Projekt öffnen/i, "Eine gespeicherte HEFF-Projektdatei laden"],
    [/Projekt speichern/i, "Das gesamte Projekt als HEFF-Datei herunterladen"],
    [/Analyse exportieren/i, "Vollständigen Bericht als PDF erstellen"],
    [/Zurücksetzen/i, "Alle Eingaben dieses Projekts löschen"],
    [/Destinationen/i, "Gespeicherte Destinationen verwalten und vergleichen"],
    [/Bewertungshilfe/i, "Erklärungen zur Bewertung des gewählten Kriteriums"]
];

function applyTitles() {
    document.querySelectorAll("button").forEach(button => {
        if (button.title) return;
        const label = button.textContent.replace(/\s+/g, " ").trim();
        const match = TITLES.find(([pattern]) => pattern.test(label));
        if (match) button.title = match[1];
    });
}

let scheduled = false;

new MutationObserver(() => {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {
        scheduled = false;
        applyTitles();
    });

}).observe(document.body, { childList: true, subtree: true });

applyTitles();
