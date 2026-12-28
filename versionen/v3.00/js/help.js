// Hilfe: Funktionsübersicht und Kurzbeschreibungen (Tooltips) für alle Schaltflächen.

const header = document.querySelector(".header");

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

const GUIDE = [
    ["Ansichten (Reiter oben)", [
        "Bearbeitungsmodus: Bewertungen eingeben, Punkte verschieben, Zeitpunkte anlegen.",
        "Animationsmodus: die Entwicklung zwischen den Untersuchungsjahren abspielen.",
        "Verlaufsanalyse: ausgewählte Kriterien über die Jahre vergleichen."]],
    ["Projekt (Kopfzeile)", [
        "Projekt öffnen / speichern: Analyse als Datei sichern und wieder laden.",
        "Analyse exportieren: wissenschaftlicher Bericht als PDF.",
        "Zurücksetzen: löscht alle Eingaben (vorher speichern)."]],
    ["Diagramm (über dem Netzdiagramm)", [
        "Kategorien: eigene Kriterien statt der Tourismusfolgen verwenden.",
        "Darstellung anpassen: Farben und Linienstärken ändern.",
        "Grafik exportieren: Netzdiagramm, Dreieck, Verlauf, Präsentation als PNG oder SVG, Daten als CSV, Animation als Video.",
        "Pfeile: Änderungen rückgängig machen oder wiederholen."]],
    ["Menü (Symbol oben links)", [
        "Wechsel zwischen Standardmodell, Individualmodell und eigenen Netzdiagrammen.",
        "Außerdem: Anleitung, Methodik, Kriterien und rechtliche Hinweise."]]
];

function applyTitles() {
    document.querySelectorAll("button").forEach(button => {
        if (button.title) return;
        const label = button.textContent.replace(/\s+/g, " ").trim();
        const match = TITLES.find(([pattern]) => pattern.test(label));
        if (match) button.title = match[1];
    });
}

function openGuide() {
    document.getElementById("heff-help-dialog")?.remove();
    const dialog = document.createElement("dialog");
    dialog.id = "heff-help-dialog";
    dialog.className = "heff-tool-dialog";
    const heading = document.createElement("div");
    heading.className = "heff-tool-heading";
    const title = document.createElement("h2");
    title.textContent = "Funktionsübersicht";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Schließen";
    close.onclick = () => dialog.close();
    heading.append(title, close);
    dialog.append(heading);
    GUIDE.forEach(([name, items]) => {
        const h = document.createElement("h3");
        h.textContent = name;
        const list = document.createElement("ul");
        items.forEach(text => list.append(Object.assign(document.createElement("li"), { textContent: text })));
        dialog.append(h, list);
    });
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
}

if (header) {
    const help = Object.assign(document.createElement("button"), {
        type: "button", id: "heff-help-button", textContent: "Hilfe", title: "Wo liegt welche Funktion?"
    });
    help.onclick = openGuide;
    header.append(help);
    new MutationObserver(applyTitles).observe(document.body, { childList: true, subtree: true });
    applyTitles();
}
