// Inhalte der Rundgänge. Schritte, deren Element auf der Seite nicht sichtbar ist
// (zum Beispiel weil die Lehrkraft die Funktion ausgeblendet hat), werden automatisch übersprungen.

export const INDEX_STEPS = [
    {
        selector: ".site-header",
        title: "Willkommen beim HEFF-Modell",
        text: "Oben wechselst du zwischen dem Standardmodell, den eigenen Netzdiagrammen, der Anleitung und dem Hintergrundwissen. Klicke irgendwo, um weiterzugehen."
    },
    {
        selector: ".project-settings",
        title: "1. Destination und Jahre",
        text: "Trage den Namen der Destination ein. Das Ausgangsjahr ist die Vergleichsbasis (Wert 0), das Untersuchungsjahr ist der Zeitpunkt, den du bewertest."
    },
    {
        selector: "#radar",
        title: "2. Das Netzdiagramm",
        text: "Jeder Punkt steht für ein Kriterium. Ziehe ihn nach außen, wenn sich die Lage gegenüber der Ausgangssituation verbessert hat, und nach innen bei einer Verschlechterung. Der graue Kreis ist die Ausgangssituation."
    },
    {
        selector: "#assessment",
        title: "3. Bewertung im Detail",
        text: "Hier wählst du ein Kriterium aus, siehst den Wert von −5 bis +5 und schreibst auf, wie die Lage war, warum du so bewertest und welche Quellen du genutzt hast."
    },
    {
        selector: ".heff-guide-button",
        title: "4. Bewertungshilfe",
        text: "Unsicher, welcher Wert passt? Die Bewertungshilfe erklärt das Kriterium, nennt mögliche Indikatoren und gibt Beispiele für die einzelnen Stufen."
    },
    {
        selector: "#analysis-progress",
        title: "5. Dein Fortschritt",
        text: "Hier siehst du, wie viele Kriterien schon bewertet, begründet und mit Quellen belegt sind, auch getrennt für Ökonomie, Ökologie und Soziales."
    },
    {
        selector: "#triangle-panel",
        title: "6. Nachhaltigkeitsdreieck",
        text: "Das Dreieck fasst die Mittelwerte der drei Dimensionen zusammen. Ein Warnzeichen bedeutet: In dieser Dimension sind weniger als drei Kriterien bewertet (beim Symptom-Set: weniger als drei Symptome), der Mittelwert ist dann nur eingeschränkt aussagekräftig."
    },
    {
        selector: "#timeline-panel",
        title: "7. Mehrere Zeitpunkte",
        text: "Mit der Zeitachse legst du weitere Untersuchungsjahre an. So kannst du die Entwicklung über mehrere Jahre vergleichen."
    },
    {
        selector: ".mode-navigation",
        title: "8. Weitere Ansichten",
        text: "Über die Reiter startest du die Animation, siehst die Verlaufsanalyse, bekommst die Auswertung mit den stärksten Veränderungen oder bereitest eine Präsentation vor."
    },
    {
        selector: ".header",
        title: "9. Speichern und Exportieren",
        text: "Dein Projekt wird automatisch im Browser gespeichert. Mit „Projekt speichern“ sicherst du es als Datei, mit „Analyse exportieren“ erstellst du einen fertigen PDF-Bericht."
    },
    {
        selector: ".diagram-tools",
        title: "10. Diagramme anpassen und speichern",
        text: "Hier änderst du Farben und Darstellung der Diagramme und speicherst die Grafiken als PNG oder SVG. „Alle Grafiken“ lädt sie auf einmal herunter."
    }
];

export const GENERATOR_STEPS = [
    {
        selector: ".gen-bar",
        title: "Deine Diagramme",
        text: "Hier legst du neue Diagramme an, dupliziertst oder löschst sie. Jedes Diagramm hat eigene Werte, einen eigenen Namen und eigene Einstellungen."
    },
    {
        selector: ".gen-card",
        title: "Punkte ziehen",
        text: "Ziehe die Punkte nach außen oder innen. Mit der Tastatur wählst du einen Punkt mit Tab und änderst den Wert mit den Pfeiltasten. Ein Doppelklick auf einen Text bearbeitet ihn direkt."
    },
    {
        selector: "#side",
        title: "Einstellungen",
        text: "Das Menü gehört immer zum Diagramm mit blauem Rahmen. Dort stellst du Kategorien, Linien, Ausgangslage, Sektoren und Farben ein."
    },
    {
        selector: "#g-charts",
        title: "Ansicht wählen",
        text: "Zeige alle Diagramme untereinander, eines per Auswahlliste oder lege zwei Diagramme übereinander, um sie zu vergleichen."
    },
    {
        selector: "#exportb",
        title: "Exportieren",
        text: "Ein Knopf für alles: einzelnes Diagramm oder alle auf einmal, als PNG, SVG oder PDF."
    }
];
