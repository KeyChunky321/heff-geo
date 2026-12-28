# Änderungen nach dem Praxistest

- Fehler 1: Jahresänderung baut den Bewertungsbereich nicht mehr neu auf (kein verlorener Klick) – script.js
- Fehler 2: Meldungen im Lehrerbereich erscheinen fest am unteren Bildschirmrand; Meldung bei leerem Passwort; klarere Adressfehler – admin.js/admin.css/api.mjs
- Fehler 3: Set-Panel wird nach Eintreffen der Klassenkonfiguration neu aufgebaut – criteria-set-panel.js
- Fehler 4: Warnung für Lehrkräfte beim Ändern der Set-Vorgabe; Schülerhinweis „Bewertungen bleiben gespeichert“
- Fehler 5: Warnung bei weniger als 3 Symptomen je Dimension
- Fehler 6: Nur-Ansehen-Link: Felder gesperrt, gelber Hinweisbalken – collab.js
- Hinweis zur Browserspeicherung auf der Startseite und in der Anleitung; Anleitung um Klassenumstellung und Rundgang ergänzt (PDF neu erzeugt)
- Symptombeschreibungen sichtbar statt nur Tooltip; größere Tippflächen auf Touchgeräten; Label für „Neues Untersuchungsjahr“
- „Neue Destination“: eigener Dialog statt prompt(), mit Meldung bei leerem Namen

## Zweite Runde
- Abgabefunktion: Schüler-Knopf „Bei Lehrkraft abgeben“ (anonyme Kopie, erneute Abgabe ersetzt die alte); Lehrerbereich: „Abgaben anzeigen“ je Klasse mit Download als Projektdatei und Löschen; Server-Endpunkte unter /api/class/<slug>/submit und /api/admin/classes/<slug>/submissions; Datenschutzerklärung und Anleitung ergänzt
- Projektliste: „Umbenennen“ und „Duplizieren“ (auch für das aktive Projekt)
- PDF-Bericht kürzer: kein doppelter Titel auf dem Deckblatt, „Ausgangssituation“ nur mit ausgefüllten Notizen, Zeitliche Entwicklung / Zusammenfassung / Quellenverzeichnis ohne erzwungenen Seitenumbruch
- Platzhalter in Impressum/Datenschutz: siehe separates Dokument (nicht im Code gefüllt, da echte Angaben nötig)

## Dritte Runde: Symptom-Set überarbeitet
- Katalog an die Gruppenliste angepasst: 50 statt 37 Symptome, O06 entfallen; Details in SYMPTOM-ABGLEICH.md
- Bewertungshilfen (Indikatoren, Quellen, Bewertungsanker) für alle neuen und geänderten Symptome in js/methodology.js
- Tests angepasst (tools/test-core.mjs), alle bestehen

## Vierte Runde: Bewertungshilfen vertieft
- Für alle 50 Symptome stehen unter „Mögliche Datenquellen“ jetzt vier konkrete Quellen (Datenportale, Institutionen, Behörden, Vor-Ort-Quellen) statt allgemeiner Quellenarten – js/methodology.js
- Neuer Hinweis unter den Quellen: Länderdaten vs. Regionaldaten, Quelle/Jahr/Einheit notieren
- Geprüft per Websuche: Global Forest Watch, Our World in Data, FAO DAD-IS, Eurostat env_wasship, Basler Übereinkommen, Yale EPI. Die übrigen Portale sind bekannte Institutionen, wurden aber nicht einzeln geöffnet; Adressen bitte vor dem Einsatz stichprobenartig prüfen.

## Fünfte Runde: Review von v8_1
- Animationsmodus: Abspielen/Pause zeigt nur noch ein Symbol (die Zeichen ▶ und Ⅱ standen zusätzlich im Text); Knöpfe „zum ersten/letzten Jahr“ mit Icon und Namen für Screenreader – animation.js, icons.js
- Eigene Netzdiagramme: Der Knopf „Einstellungen“ bewirkte auf dem Desktop nichts sichtbar. Er erscheint nur noch auf schmalen Bildschirmen als „Zu den Einstellungen ↓“ und springt zum Menü – generator.js, diagramm.css
- Kasten „Kriterien-Set“ nur noch im Bearbeitungsmodus (nicht in Animation, Verlaufsanalyse, Präsentation) – view.js, presentation.js, style.css
- Untersuchungsjahr: Hinweistext unter den Jahresfeldern und Tooltip bei „Ohne Jahreszahl“ – index.html, timeline.js
- Netzdiagramm: nicht nur Farbe. Verschlechterung rot und gestrichelt, keine Veränderung grau und gepunktet, Verbesserung grün und durchgezogen (Muster läuft über die kurzen Kurvenstücke durch); Legende und PDF-Legenden angepasst – radar.js, pdf-report.js, presentation-pdf.js, style.css
- Neu: Beispielprojekt „Sonnenhorn“ (erfunden), Knopf neben „Rundgang starten“ – js/example-project.js
- Neu: Satzanfänge unter der Begründung und Quellenhilfe unter den Quellen – js/writing-aids.js, script.js
- Neu: Vollbild-Ansicht (Beamer) für Netzdiagramm, Dreieck und jedes eigene Netzdiagramm – js/fullscreen-view.js, generator.js
- Anleitung ergänzt (PDF neu erzeugt); Tests: veraltete Erwartungen an den Symptomkatalog (50 statt 37) angepasst, neue Browser-Tests test_button_details und test_student_helpers
- Zurückgestellt: größere Schrift im Netzdiagramm auf Mobilgeräten (Beschriftung ist auf dem Smartphone nur etwa 6,5 px groß)
