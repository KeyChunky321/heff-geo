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
                },
                {
                    type: "p",
                    text: "**Hilfen beim Bewerten**"
                },
                {
                    type: "ul",
                    items: [
                        "**Beispielprojekt laden**: Neben **Rundgang starten** findest du ein erfundenes, ausgefülltes Beispiel (die Insel Sonnenhorn). Es ersetzt dein aktuelles Projekt, deshalb fragt die Seite vorher nach.",
                        "**Satzanfänge**: Unter dem Feld **Begründung** helfen Satzanfänge wie „Das zeigt sich daran, dass …“. Ein Tipp fügt den Satzanfang an der Cursorstelle ein, den Satz schreibst du selbst zu Ende.",
                        "**Quellenhilfe**: Unter **Quellen** gibst du Autor, Titel, Jahr und Link ein. Die Seite trägt daraus eine fertige Zeile in die Quellenliste ein und hängt bei Webadressen auf Wunsch das Abrufdatum an.",
                        "**Vollbild**: Unter dem Netzdiagramm und unter dem Dreieck zeigt **Vollbild** das Diagramm groß, zum Beispiel für den Beamer. Mit **Esc** oder **Vollbild beenden** kommst du zurück.",
                        "**Linienarten** (unter **Darstellung anpassen** einschaltbar): Dann sind im Netzdiagramm Verschlechterungen rot und gestrichelt, Verbesserungen grün und durchgezogen, keine Veränderung grau und gepunktet.",
                        "**Untersuchungsjahr**: Bestätige die Jahreszahl mit Enter oder klicke in ein anderes Feld. Solange kein Jahr eingetragen ist, heißt der Zeitpunkt „Ohne Jahreszahl“."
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
                    text: "Dein Projekt wird lokal im Browser gespeichert. „Automatisch gespeichert“ gilt nur für diesen Browser auf diesem Gerät, an geteilten Rechnern kann das Projekt von anderen gesehen oder gelöscht werden. Über **Projekt speichern** erzeugst du zusätzlich eine Sicherungsdatei (JSON), die du später wieder öffnen kannst."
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
                        "**Einstellungen**: Das Menü rechts gilt immer für das Diagramm mit blauem Rahmen. Ein Klick auf ein Diagramm wählt es aus. Auf schmalen Bildschirmen (Smartphone) springt **Zu den Einstellungen** unter dem Diagramm direkt zum Menü. **Darstellung auf alle Diagramme übertragen** gleicht Farben, Linien und Schrift an; Werte und Namen bleiben unverändert.",
                        "**Vollbild**: Jedes Diagramm hat einen Knopf **Vollbild**. Er zeigt das Diagramm groß, zum Beispiel für den Beamer. Mit **Esc** oder **Vollbild beenden** kommst du zurück.",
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
            id: "kriterien-set",
            heading: "Kriterien-Set wählen",
            blocks: [
                { type: "p", text: "Es gibt zwei Sets: das **Standard-Set** mit 15 Kriterien und die **Symptome des globalen Wandels**. Gibt die Lehrkraft nichts vor, wählst du beim Anlegen einer Analyse." },
                { type: "ul", items: [
                    "Bei einer neuen Analyse ist das Kriterien-Set aufgeklappt. Sobald Eingaben vorhanden sind, steht es in einer Zeile unter den Projektangaben. Mit **Ändern** klappst du die Auswahl auf, mit **Schließen** wieder zu.",
                    "Beim Symptom-Set wählst du mindestens drei Symptome aus, die zum Untersuchungsgebiet passen, und bestätigst mit **Auswahl festlegen**. Überschrift und Einleitung der Seite nennen dann das Symptom-Set.",
                    "Set und Auswahl gelten für alle Untersuchungsjahre. Wenn du die Auswahl änderst, werden keine Bewertungen gelöscht.",
                    "+5 bedeutet immer eine starke Verbesserung. Nimmt ein Problem ab, ist das positiv.",
                    "Bei Symptomen mit offener Richtung entscheidest du selbst, was eine Verbesserung ist, und begründest es.",
                    "**Geringe Datenabdeckung** erscheint, wenn in einer Dimension weniger als drei Symptome bewertet sind."
                ] }
            ]
        },

        {
            id: "gemeinsam-arbeiten",
            heading: "Gemeinsam an einem Projekt arbeiten",
            blocks: [
                { type: "p", text: "Über einen Freigabelink können mehrere Personen gleichzeitig dasselbe Projekt bearbeiten. Dafür muss die Website mit dem zugehörigen Server betrieben werden." },
                { type: "ul", items: [
                    "Mit **Freigabelink erstellen** erzeugst du einen Link. Gib ihn nur an deine Gruppe weiter. Wer den Link kennt, kann mitarbeiten.",
                    "Trage keine Klarnamen oder anderen persönlichen Angaben ein.",
                    "Freigaben ohne Aktivität werden nach einer festgelegten Zeit gelöscht (Voreinstellung: 90 Tage). Sichere deine Ergebnisse als Projektdatei."
                ] }
            ]
        },

        {
            id: "lehrkraefte",
            heading: "Für Lehrkräfte: Klassen und Klassenlinks",
            blocks: [
                { type: "p", text: "Der passwortgeschützte Lehrkräfte-Bereich steht zur Verfügung, wenn die Website mit dem Server betrieben wird." },
                { type: "ul", items: [
                    "**Klasse anlegen** in drei Schritten: Name und Adresse, Kriterien-Set, sichtbare Funktionen (die Voreinstellung **Einsteiger** ist vorgewählt). Jede Klasse erhält einen eigenen Link, den du kopieren oder als QR-Code aushängen kannst. Mit **Vorschau als Schüler** siehst du die Seite so, wie die Klasse sie sieht.",
                    "In den Einstellungen der Klasse steht das Kriterien-Set oben: **Schüler wählen selbst**, das Standard-Set oder das Symptom-Set, beim Symptom-Set auf Wunsch mit Vorauswahl der Symptome.",
                    "Darunter wählst du eine Voreinstellung für die sichtbaren Funktionen. Einzelne Funktionsschalter findest du eingeklappt unter **Einzelne Funktionen anpassen**. Klassen lassen sich pausieren und duplizieren, Set und Vorauswahl werden dabei übernommen.",
                    "**Set-Vorgabe später ändern:** Auch bestehende Schülerprojekte wechseln beim nächsten Laden auf das neue Set. Ihre bisherigen Bewertungen bleiben gespeichert und erscheinen wieder, sobald das alte Set aktiv ist. Bis dahin steht „nicht bewertet“. Beim Speichern erscheint dazu eine Warnung.",
                    "**Abgabe an die Lehrkraft:** Ist deine Klasse eingerichtet, siehst du oben den Knopf „Bei Lehrkraft abgeben“. Er sendet eine Kopie deines Projekts ohne deinen Namen. Eine erneute Abgabe ersetzt die frühere. Lehrkräfte sehen die Abgaben im Lehrerbereich und laden sie als Projektdatei.",
                    "**Meine Destinationen:** In der Liste kannst du Projekte öffnen, umbenennen, duplizieren, löschen und bis zu vier vergleichen.",
                    "**Rundgang:** Beim ersten Besuch führt ein Rundgang durch die Seite. Du kannst ihn pro Klasse abschalten (Einstellung „Rundgang beim ersten Besuch automatisch starten“).",
                    "Unter **Freigaben** siehst du eine Übersicht ohne Inhalte und kannst Freigaben löschen.",
                    "Melde dich an gemeinsam genutzten Geräten nach der Arbeit ab."
                ] }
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
                        "**Projekt speichern**: Analyse als Datei sichern.",
                        "**Analyse exportieren**: wissenschaftlicher Bericht als PDF.",
                        "**Zusammenarbeit**: Projekt über einen Freigabelink gemeinsam bearbeiten (nur wenn die Seite mit Server läuft).",
                        "Unter **Mehr** stehen die seltener gebrauchten Aktionen: **Projekt öffnen** (gespeicherte Datei laden), **Meine Destinationen** (gespeicherte Destinationen verwalten und vergleichen) und **Projekt zurücksetzen** (löscht alle Eingaben, vorher speichern)."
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
