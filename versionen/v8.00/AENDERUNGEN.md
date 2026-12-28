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
