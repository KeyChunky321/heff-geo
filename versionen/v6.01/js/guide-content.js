// Inhalt der Bedienungsanleitung – EINZIGE QUELLE.
//
// Aus dieser Datei entstehen
//   1. die Seite anleitung.html (über js/info-pages.js) und
//   2. das PDF downloads/HEFF-Bedienungsanleitung.pdf (über tools/build-guide-pdf.mjs).
//
// Texte nur hier ändern, danach das PDF neu erzeugen:  npm run build:guide
// Ob das PDF noch zum Text passt, prüft:               npm run check:guide
//
// Die Datei enthält bewusst nur Daten und keinen Browser-Code,
// damit sie auch außerhalb des Browsers (Node) gelesen werden kann.
//
// Auszeichnung in Texten: **fett** für Namen von Schaltflächen und Reitern.
// Platzhalter in geschweiften Klammern, z. B. {criteriaCount}, werden beim Ausgeben ersetzt.

export const GUIDE = {

    title: "Bedienungsanleitung",

    subtitle: "HEFF-Modell – Interaktive Tourismusfolgenanalyse",

    sections: [

        {
            id: "analyse-erstellen",
            heading: "Eine Analyse erstellen",
            blocks: [
                {
                    type: "ol",
                    items: [
                        "Trage den Namen der Destination ein.",
                        "Lege ein geeignetes Ausgangsjahr fest.",
                        "Bestimme das Untersuchungsjahr.",
                        "Wähle eines der {criteriaCount} Bewertungskriterien aus.",
                        "Untersuche die Ausgangssituation und die Situation im Untersuchungsjahr.",
                        "Lege einen Bewertungswert zwischen −5 und +5 fest.",
                        "Begründe deine Bewertung und dokumentiere deine Quellen.",
                        "Wiederhole diesen Vorgang für die übrigen Kriterien."
                    ]
                }
            ]
        },

        {
            id: "zeitliche-entwicklung",
            heading: "Zeitliche Entwicklung",
            blocks: [
                {
                    type: "p",
                    text: "Über die Zeitachsenfunktion können weitere Untersuchungsjahre ergänzt werden. Im Animationsmodus und in der Verlaufsanalyse lassen sich die Entwicklungen visualisieren."
                }
            ]
        },

        {
            id: "praesentationsmodus",
            heading: "Präsentationsmodus",
            blocks: [
                {
                    type: "p",
                    text: "Im Präsentationsmodus kannst du deine Anmerkungen direkt mit dem HEFF-Diagramm verbinden. Vorhandene Notizen werden automatisch angezeigt und können individuell ausgeblendet werden."
                }
            ]
        },

        {
            id: "projekte-speichern",
            heading: "Projekte speichern",
            blocks: [
                {
                    type: "p",
                    text: "Dein Projekt wird lokal im Browser gespeichert. Über **Projekt speichern** kannst du zusätzlich eine JSON-Datei sichern und später wieder öffnen."
                }
            ]
        },

        {
            id: "darstellungen-exportieren",
            heading: "Darstellungen exportieren",
            blocks: [
                {
                    type: "p",
                    text: "Über **Grafik exportieren** speicherst du eine einzelne Grafik als PNG oder SVG. Im selben Fenster lädst du mit **Alle Grafiken als ZIP** sämtliche Netzdiagramme, Dreiecke und das Verlaufsdiagramm mit einem Klick herunter: jede Grafik bleibt eine eigene Datei, gesammelt in einer ZIP-Datei. Über **Analyse exportieren** erzeugst du den Bericht als fertige PDF-Datei, die direkt heruntergeladen wird. Ein Druckfenster ist dafür nicht nötig."
                }
            ]
        },

        {
            id: "eigene-netzdiagramme",
            heading: "Eigene Netzdiagramme",
            blocks: [
                {
                    type: "p",
                    text: "Auf der Seite **Eigene Netzdiagramme** gestaltest du frei benannte Netzdiagramme, zum Beispiel für verschiedene Zeitpunkte oder Szenarien. Alle Diagramme bleiben in deinem Browser gespeichert."
                },
                {
                    type: "ul",
                    items: [
                        "**Mehrere Diagramme**: Mit **Neues Diagramm** legst du ein weiteres Diagramm an (gleiche Darstellung, Werte in der Mitte), mit **Duplizieren** kopierst du ein Diagramm samt Werten. Jedes Diagramm hat eine eigene Bezeichnung, eigene Werte und eigene Einstellungen.",
                        "**Ansicht**: Unter **Diagramme und Ansicht** im Menü rechts stellst du ein, ob alle Diagramme **untereinander** erscheinen oder immer nur **eines** mit Auswahl per Dropdown.",
                        "**Einstellungen**: Das Menü rechts gilt immer für das Diagramm mit blauem Rahmen. Ein Klick auf ein Diagramm oder auf **Einstellungen** wählt es aus. **Darstellung auf alle Diagramme übertragen** gleicht Farben, Linien und Schrift an; Werte und Namen bleiben unverändert.",
                        "**Ausgangslage**: Der Kreis der Ausgangslage wird standardmäßig mit dickerer Linie hervorgehoben. Unter **Ausgangslage** im Menü rechts kannst du die Hervorhebung ausschalten oder die Linienstärke ändern.",
                        "**Sektoren**: Unter **Sektoren** im Menü rechts teilst du den Kreis in farbige Bereiche. Du legst Anzahl, Namen, Farben und die Zahl der Kategorien je Sektor fest.",
                        "**Verbindungslinien**: Die Linien folgen dem Kreis. Sind alle Werte maximal, liegt die Linie genau auf dem äußeren Kreis. Alternativ gibt es gerade Verbindungen.",
                        "**Speichern**: **Als PNG** und **Als SVG** speichern das gewählte Diagramm, **Alle Grafiken (ZIP)** alle Diagramme als einzelne Dateien, **PDF erstellen** ein Dokument mit einer Seite je Diagramm."
                    ]
                }
            ]
        },

        {
            id: "bewertungshilfe",
            heading: "Bewertungshilfe",
            blocks: [
                {
                    type: "p",
                    text: "Unter der Auswahl der Bewertung findest du die **Bewertungshilfe**. Sie zeigt zum gewählten Kriterium passende Indikatoren, Bewertungsbeispiele von +5 bis −5 und Vorschläge für Datenquellen. Über **Bewertungshilfe öffnen** erscheint sie neben dem Diagramm, sodass du beim Bewerten weiterarbeiten kannst."
                }
            ]
        },

        {
            id: "funktionsuebersicht",
            heading: "Wo finde ich welche Funktion?",
            blocks: [
                {
                    type: "h3",
                    text: "Hauptnavigation (oben auf jeder Seite)"
                },
                {
                    type: "ul",
                    items: [
                        "**Standardmodell** und **Eigene Netzdiagramme**: die beiden Werkzeuge. Die aktuell geöffnete Seite ist hervorgehoben.",
                        "**Anleitung**: diese Seite.",
                        "**Hintergrund**: Über das HEFF-Modell, Methodik, Bewertungskriterien und Grenzen des Modells.",
                        "Auf Smartphone und Tablet erreichst du dieselben Punkte über die Schaltfläche **Menü**. Ein Klick auf **HEFF-Modell** führt jederzeit zur Startseite."
                    ]
                },
                {
                    type: "h3",
                    text: "Projekt (Werkzeugleiste unter dem Seitentitel)"
                },
                {
                    type: "ul",
                    items: [
                        "**Projekt öffnen** / **Projekt speichern**: Analyse als Datei sichern und wieder laden.",
                        "**Analyse exportieren**: wissenschaftlicher Bericht als PDF.",
                        "**Meine Destinationen**: gespeicherte Destinationen verwalten und vergleichen.",
                        "**Projekt zurücksetzen**: löscht alle Eingaben (vorher speichern)."
                    ]
                },
                {
                    type: "h3",
                    text: "Ansichten (Reiter)"
                },
                {
                    type: "ul",
                    items: [
                        "**Bearbeitungsmodus**: Bewertungen eingeben, Punkte verschieben, Zeitpunkte anlegen.",
                        "**Animationsmodus**: die Entwicklung zwischen den Untersuchungsjahren abspielen.",
                        "**Verlaufsanalyse**: ausgewählte Kriterien über die Jahre vergleichen.",
                        "**Präsentation**: Diagramm und Anmerkungen gemeinsam darstellen."
                    ]
                },
                {
                    type: "h3",
                    text: "Diagramm (über dem Netzdiagramm)"
                },
                {
                    type: "ul",
                    items: [
                        "**Kategorien**: eigene Kriterien statt der Tourismusfolgen verwenden.",
                        "**Darstellung anpassen**: Farben und Linienstärken ändern.",
                        "**Grafik exportieren**: Netzdiagramm, Dreieck, Verlauf und Präsentation als PNG oder SVG, Daten als CSV, Animation als Video. Mit **Alle Grafiken als ZIP** laden sich alle Grafiken des Projekts als einzelne Dateien in einer ZIP-Datei.",
                        "**Rückgängig** und **Wiederholen** (die beiden Pfeile neben den Schaltflächen): Änderungen zurücknehmen oder erneut anwenden."
                    ]
                }
            ]
        }
    ]
};
