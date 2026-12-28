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
