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

## Übersetzung abgeschlossen (Englisch, Spanisch)
- Lehrerbereich vollständig übersetzt, einschließlich Meldungen, Rückfragen und Fehlermeldungen des Servers; er folgt der eigenen Sprachwahl, nicht der Sprache einer zuvor angesehenen Klasse
- PDF-Bericht, Folien-PDF, Grafiken (PNG, SVG, ZIP), CSV, Gruppenvergleich und QR-Aushang in der gewählten Sprache
- Dateinamen übersetzt; Datum und Dezimalzeichen passend zur Sprache (neu: js/locale.js)
- Wörterbuch ergänzt (js/i18n-words.js); in js/i18n.js greifen längere Muster vor kürzeren

## v8.24 (Zwischenstand i18next)
- i18next 27.2.4 lokal (js/i18next.js, Lizenz daneben), Start in js/t.js, Sprachdateien js/lang-de.js, -en, -es
- Nur Navigation, Kopfzeile und Fußbereich auf Schlüssel umgestellt (js/site-map.js, js/site-nav.js); alles andere läuft noch über js/i18n.js
- Prüfskript tools/check-i18n.mjs (npm run check:i18n, Teil von npm run check)

## v8.25
- Exporte (PDF, Grafiken, CSV) übersetzen Nutzereingaben nicht mehr (js/user-text.js)

## v8.26
- Feste Texte der Startseite (index.html) auf Schlüssel umgestellt (data-i18n, js/apply-i18n.js). Per Skript erzeugte Texte der Startseite folgen noch.

## v8.27
- Zeitpunkte (js/timeline.js: Knöpfe, Fehlermeldungen, Löschrückfrage) auf Schlüssel timeline.* umgestellt
- Symbole und rote Markierung von Knöpfen mit Schlüssel erscheinen auch auf Englisch und Spanisch (js/design.js); noch nicht umgestellte Knöpfe folgen

## v8.28 (noch nicht getestet)
- Eindeutige Texte aus Skripten und statischem HTML mit den vorhandenen Übersetzungen auf Schlüssel umgestellt (Lehrerbereich, Grafiken, Exporte, Freigaben, Destinationen, Infoseiten u. a.)
- Erkennung von Knöpfen und Meldungen am deutschen Text an die Übersetzung angepasst (germanOf in js/t.js)

## v8.29 (noch nicht getestet)
- Kriterien, Symptome, Bewertungshilfen und Anleitungstext auf Schlüssel umgestellt (criteria.*, dimensions, symptoms.*, methodology.*, guide.*); gespeicherte IDs unverändert
- Gespeicherte Vorgabenamen (eigene Kategorien, Beispielprojekt) bleiben wie bisher deutsch
- Vor dem Entfernen von js/i18n-words.js muss tools/build-guide-pdf.mjs auf die Sprachdateien umgestellt werden

## v8.30 (noch nicht getestet)
- Texte in Listen und Hilfsfunktionen auf Schlüssel umgestellt (u. a. Grafik-Einstellungen, Netzdiagramme, Rundgang, Tooltips, Achsenbeschriftungen, Berichte)
- Server liefert Fehlercodes (errors.*), die Oberfläche übersetzt sie; der deutsche Text bleibt zusätzlich in der Antwort
- Gespeicherte Vorgabewerte und Inhalte des Beispielprojekts bleiben deutsch

## v8.31 (noch nicht getestet)
- Beispielprojekt „Sonnenhorn“ wird in der gewählten Sprache angelegt (in v8.29/v8.30 waren Name und Beschreibung fest deutsch)
- Texte in HTML-Bausteinen der Skripte auf Schlüssel umgestellt

## v8.32 (noch nicht getestet)
- Zusammengesetzte Rückfragen, Fehlermeldungen und Hinweise (Projekt öffnen/zurücksetzen, Import, Kriterien-Set, Vergleich, Set-Vorgabe im Lehrerbereich) auf Schlüssel mit Platzhaltern und Mehrzahlformen umgestellt

## v8.33
- Übersetzung vollständig über feste Schlüssel (i18next, js/lang-de|en|es.js). Entfernt: js/i18n.js, js/i18n-words.js, js/user-text.js, Muster und der Übersetzungs-MutationObserver
- Neu: js/page-language.js (Sprachwahl), js/default-names.js (Vorgabenamen werden deutsch gespeichert und übersetzt angezeigt), js/label-lookup.js (Symbole und Tooltips über Schlüssel)
- Gemischte HTML-Absätze je ein Schlüssel (data-i18n-html); Anleitungs-PDF-Generator liest die Sprachdateien
- tools/check-i18n.mjs meldet fehlende und unbenutzte Schlüssel, abweichende Platzhalter, unvollständige Mehrzahlformen und fest eingebaute deutsche Texte (Ausnahmen: Kommentar „i18n-ok“)
- Ausgeschaltetes Individualmodell unverändert: Seine eigenen Texte sind nur noch deutsch

## v8.34
- Eigene Eingaben, die wie eine Vorgabe lauten („Ökonomie“, „Diagramm 1“), werden nicht mehr übersetzt (gespeichert mit unsichtbarem Kennzeichen U+2060, Format unverändert)
- 557 aus Satzanfängen abgeleitete Schlüssel sprechend benannt
- Prüfskript findet auch feste Wörter an Anzeigestellen und prüft sich selbst
- Sprachtests im Browser-Test (einzeln wählbar mit HEFF_TEST_LANG und HEFF_TEST_SET)
- Behoben: Name des Diagramms in Rückfrage, Seitenmenü und PDF-Dateiname unübersetzt; „Hintergrund“ im Grafikexport auf Spanisch falsch („Información“)
- Anleitungs-PDFs neu erzeugt; ihr Fingerabdruck umfasst alle drei Sprachen

## v8.35
- Netzdiagramme: Englische und spanische Vorgabenamen aus älteren Ständen („Chart 1“, „Category 1“) werden beim Laden einmalig auf die deutschen umgestellt und damit wieder übersetzt
- Grammatik: „Symptomen“ statt „Symptome“ nach „von“, „bei“ und „mit“ (vier Texte)

## v8.36 (Paket A: Fehler behoben)
- Eigene Netzdiagramme: Lange Kategorienamen, Unterüberschriften und Titel werden umgebrochen statt am Rand abgeschnitten. Reicht die Zeichnung trotzdem über die Fläche hinaus (lange Einzelwörter, großer Kreis, Überstand), wächst der Bildausschnitt quadratisch mit – auf dem Bildschirm und in allen Exporten (js/net-chart.js: wrapText, chartLayout, renderChartParts)
- Titel und Legenden weichen aus: Der Titel rückt über die oberste Beschriftung, Sektor- und Überlagerungslegende unter die unterste
- Schmale Bildschirme (Karte unter 520 px): Im Diagramm stehen Nummern in lesbarer Größe, die Namen in einer Liste darunter; Vollbild zeigt immer die Namen (js/generator.js, diagramm.css)
- Neue Skala behält die Zahlenwerte (7 von 10 bleibt 7, gekürzt auf die neue Obergrenze; beim Zurückstellen ohne Zwischenänderung wieder 7). Gilt auch für „Einstellungen auf alle Diagramme übertragen“ (rescaleValues)
- Sektor-Regler: höchstens so viele Sektoren wie Kategorien; Regler und Anzeige zeigen den tatsächlichen Wert
- Kategorienzahl ändern: Die eigene Sektor-Aufteilung bleibt erhalten (Ausgleich am Ende), nur neue oder entfernte Sektoren werden gleichmäßig verteilt
- Doppelklick-Bearbeitung funktioniert auch bei mehrzeiligen Beschriftungen
- Server: fehlerhafte Adresse (z. B. /%E0) ergibt 400 statt 500
- Browser-Test: lief unter Windows nicht durch (Projektdatei ohne UTF-8 gelesen; mehr Anmeldeversuche im Lehrkräfte-Bereich als der Server in 10 Minuten erlaubt, dadurch Abbruch im Sprachtest). Fehlendes pypdf wird mit Hinweis gemeldet. Neue Prüfungen: test-core (8) und test_generator_layout

## v8.37 (Paket B: Aufräumen, ohne sichtbare Änderungen)
- Eine gemeinsame Maskierung für HTML/SVG (js/escape.js) statt vier gleicher Funktionen (generator.js, net-chart.js, script.js, guide-render.js)
- generator.js: Imports oben gesammelt; Menügruppen mit fester Kennung statt Vergleich übersetzter Überschriften; Hinweis „Menü gilt für …“ an einer Stelle; gemeinsame Farbprüfung (isColor aus net-chart.js)
- net-chart.js: segmentPath kopiert das Diagramm nicht mehr bei jedem Kurvenstück
- Übersetzungsschlüssel aus der automatischen Umstellung bereinigt: confirmResetAll (vorher pdfAllOnPage), allChartsScope, pngImage; Platzhalter {{chart}}, {{format}}, {{count}} statt {{Diagramm}}, {{toUpperCase}}, {{Seiten}}; Mehrzahl über i18next (stackedCount, chartCount, pdfFileHint). Behebt nebenbei „1 Chart stacked“ (Englisch) und „1 gráfico apilados“ (Spanisch)
- Ausgeschaltetes Individualmodell in den Ordner js/individual/ verschoben (Schalter in js/features.js funktioniert weiter, geprüft)
- Welche Dateien zur Website gehören, steht jetzt an einer Stelle (server/public-files.mjs) – für den Server und für das neue „npm run build:site“ (kopiert nur die Website nach dist/, z. B. für Cloudflare Pages). Die Lizenz von i18next wird mit ausgeliefert
- readme.md: doppelten Server-Abschnitt zusammengeführt, Veröffentlichung mit build:site beschrieben; .gitignore um dist/ und data/ ergänzt
- Neue Prüfungen: Server (Dateiregel, kaputte Adresse), test-core (Maskierung)

## v8.38 (Paket C: neue Funktionen für die eigenen Netzdiagramme)
- Als Datei speichern / Datei öffnen: alle Diagramme samt Ansicht als JSON-Datei, zum Sichern oder für ein anderes Gerät. Geöffnete Dateien werden wie der Browser-Speicher geprüft; fremde oder kaputte Dateien werden gemeldet, ohne etwas zu verändern
- Rückgängig und Wiederholen (Knöpfe in der Leiste, Strg+Z / Strg+Y bzw. ⌘): auch für Löschen, Tabelle einfügen, Datei öffnen und „Standard wiederherstellen“ (lädt die Seite nicht mehr neu). js/history.js bietet dafür createHistory(); das Standardmodell nutzt den Verlauf unverändert
- Skalenwerte an den Ringen (Einstellung unter „Kreis und Raster“, standardmäßig an)
- Aus Tabelle einfügen: Namen, Werte und Unterüberschriften aus Excel, LibreOffice oder CSV übernehmen (Tabulator, Semikolon oder Komma; Dezimalkomma; Kopfzeile wird erkannt; Werte werden auf die Skala begrenzt)
- Export als CSV: Werte eines, des überlagerten oder aller Diagramme als Tabelle (Semikolon, Dezimalzeichen der Sprache)
- Bild kopieren: Knopf unter jedem Diagramm legt es als PNG in die Zwischenablage (PowerPoint, Word, Mail)
- Rückfragen beim Löschen und Zurücksetzen nennen jetzt „Rückgängig“; Hinweis unter den Diagrammen nennt „Als Datei speichern“
- Anleitung ergänzt (Exportieren, Datei, Rückgängig, Tabelle, Bild kopieren, Beschriftung) und alle drei Anleitungs-PDFs neu erzeugt (unter Windows gesetzt, daher Schrift Segoe UI statt Liberation Sans)
- Übersetzungen Deutsch, Englisch, Spanisch; nicht mehr benutzt: netChart.theActionFailed (mit der unbenutzten Funktion run())
- Neue Prüfungen: test-core (Tabelle, CSV, Verlauf, Skalenwerte) und Browser-Test test_generator_features

## v8.39 (Review aus Sicht von Schülerinnen, Schülern und Lehrkräften)
Für Schülerinnen und Schüler
- Sprachauswahl oben rechts in der Kopfzeile als Aufklappmenü mit Flagge und Sprachname, auf dem Smartphone oben im Menü (js/page-language.js, icons/). Vorher stand sie nur in der Fußzeile. Gibt die Klasse eine Sprache vor, entfällt das Menü
- Bewertung: Mit „Zurück“ und „Weiter“ von Kriterium zu Kriterium, mit Anzeige „3 von 15“ über und unter den Feldern
- Smartphone: Im Netzdiagramm stehen Nummern in lesbarer Größe, die Namen in einer Liste darunter; Vollbild und Exporte zeigen immer die Namen (js/radar.js, js/radar-labels.js)
- Smartphone und Tablet: Ausgefüllte Angaben (Destination, Jahre) sind eingeklappt, die Einleitung ist dann ausgeblendet; die Bewertung beginnt weiter oben (js/settings-collapse.js)
- Linienarten (gestrichelt, gepunktet, durchgezogen) sind anfangs eingeschaltet, damit Verbesserung und Verschlechterung nicht nur an der Farbe zu erkennen sind. Wer die Darstellung früher schon angepasst hat, behält die eigene Einstellung
- Rundgang: fünf Schritte zum Einstieg, der Rest über „Weitere Funktionen zeigen“
- „Bei Lehrkraft abgeben“ ist als Hauptknopf hervorgehoben
- Präsentation: „Vortrag starten“ zeigt im Vollbild erst das Diagramm, dann ein Kriterium pro Ansicht in großer Schrift (js/presentation-show.js)

Für Lehrkräfte
- Neue Seite „Für Lehrkräfte“ (lehrkraefte.html) mit Unterrichtsmaterial als PDF in drei Sprachen: Arbeitsauftrag, Zeitplan für sechs Stunden, Bewertungsraster (Texte in tools/material-texts.json, erzeugen mit npm run build:material)
- Lehrkräfte-Bereich: Abgaben mit Anzahl direkt an der Klasse; „Ansehen“ zeigt Diagramm, Werte, Begründungen und Quellen ohne Herunterladen (js/submission-view.js)
- Ein Knopf „Einstellungen speichern“ für alles, auch für Sprache und Material; Hinweis auf nicht gespeicherte Änderungen und Warnung beim Verlassen der Seite
- Technische Angaben zum Server eingeklappt; Datenschutzhinweise nennen jetzt auch die Abgaben; verständlicher Hinweis, wenn kein Server läuft

Technik
- Server liefert je Klasse submissionCount (nur für angemeldete Lehrkräfte)
- check-i18n meldet Punkte in Schlüsselnamen, die i18next nicht finden würde
- Anleitung ergänzt, PDFs neu erzeugt; neue Prüfungen: test_review_students, test_review_teachers und Abgaben in test-server

## v8.40
- Docker-Container für Testinstallationen, z. B. auf einem NAS: Dockerfile, docker-compose.yml, .env.example (Anleitung in readme.md, Abschnitt „Docker“). Die Website selbst ist unverändert

## v8.41 (Designs zur Auswahl)
- Drei Designs für alle Seiten, wählbar oben rechts neben der Sprache: „Wegweiser“ (Startdesign, Wanderkarte und gelbe Schilder), „Klassisch“ (das bisherige Aussehen) und „Tafel“ (dunkel). Die Wahl gilt sofort, ohne Neuladen, und bleibt in diesem Browser gespeichert (js/design-choice.js, js/design-boot.js, designs.css)
- Exportierte Grafiken, PDF-Berichte und Ausdrucke sind in allen Designs gleich
- „Tafel“: Auf breiten Bildschirmen steht links eine Liste aller Kriterien mit den Werten (js/criteria-list.js). „Wegweiser“ und „Tafel“: Titel, Projektknöpfe und Projektangaben stehen zusammen oben (js/design-layout.js)
- Schriften Overpass und Atkinson Hyperlegible Next liegen im Ordner fonts/ und werden vom eigenen Server geladen, nicht von Google
- Alle Farben und Rundungen in style.css, admin.css und diagramm.css sind jetzt Variablen
- Lehrkräfte-Bereich auf dem Smartphone: Kopfzeile bricht um, statt über den Rand zu laufen
- Animation: Abstand zwischen Abspielen und „Animation exportieren“
- Rundgang, Anleitung und Datenschutzerklärung angepasst, Anleitungs-PDFs neu erzeugt; neuer Browser-Test test_designs; check-site prüft alle Stylesheets

## v8.42 (Design „Minimal“)
- Viertes Design „Minimal“: nur Schrift, Ausrichtung und Weißraum, ohne Kästen und Schatten. Destination und Jahre bilden die große Überschrift, Farbe gibt es nur in der Auswertung. Informationsseiten, Impressum und Datenschutz zeigen Überschriften links und Text rechts. Startdesign bleibt „Wegweiser“
- „Minimal“ lädt keine eigene Schrift, sondern nutzt Helvetica oder Arial
- „Wegweiser“ und „Tafel“: Einträge im Menü „Hintergrund“ stehen wieder linksbündig
- Anleitung und Datenschutzerklärung angepasst, Anleitungs-PDFs neu erzeugt; test_designs prüft alle vier Designs

## v8.43 (Neues Startdesign „Atlas“)
- Fünftes Design „Atlas“: Aufbau und Bedienung wie „Klassisch“, aber mit dunkelblauer Kopfzeile, Registerreitern, die mit dem Blatt darunter verbunden sind, und Kästen mit Linien statt Karten mit Schatten. Knöpfe sind weiß mit Rand, der nächste Schritt ist blau
- „Atlas“ ist das Startdesign. Wer schon ein Design gewählt hat, behält es
- „Atlas“: Kriterien-Set in einer Zeile direkt unter den Projektangaben; Zeitleiste und Dreieck auf breiten Bildschirmen nebeneinander
- „Wegweiser“, „Tafel“: Ö-Punkte von „Ökonomie“ am Dreieck werden nicht mehr abgeschnitten
- Anleitung und Datenschutzerklärung angepasst, Anleitungs-PDFs neu erzeugt; test_designs prüft alle fünf Designs

## v8.44 (Abschlussprüfung)
- „Atlas“: Nachhaltigkeitsdreieck und Zeitliche Entwicklung gehen wieder über die ganze Breite, das Dreieck ist größer
- Nachhaltigkeitsdreieck (Seite, Exporte, PDF): Die Spitze ragt nicht mehr in die oberste Beschriftung (js/triangle.js)
- Zeitleiste: Passt sie nicht auf den Bildschirm (Smartphone), steht das gewählte Jahr in der Mitte statt außerhalb
- Kleinigkeiten in „Atlas“: Knöpfe „Rundgang starten“ und „Beispielprojekt laden“ in einer Zeile, Abstand vor „Nicht bewertet“, „Quellenhilfe“ zugeklappt ohne leeren Rand
- Barrierefreiheit: Die Punkte der eigenen Netzdiagramme sind für Screenreader erreichbar, Kontrast der Bewertungsskala in „Atlas“ erhöht
- PDF-Bericht: Überschrift „Netzdiagramm“ statt „HEFF-Kreisdiagramm“, auch auf Englisch und Spanisch übersetzt
- Feedback & Support verweist auf die E-Mail-Adresse im Impressum
- Server: Adressen wie /api/class/__proto__ gelten nicht mehr als Klasse (Sicherheitslücke, Abgaben veränderten interne Objekte)
- Server: Grenzen je IP-Adresse erhöht, weil Schulen meist eine gemeinsame Adresse haben (200 Abgaben je 10 Minuten, 120 neue Freigaben je Stunde, 6000 Anfragen je Minute)
- Server: Material und Sprache einer Klasse bleiben beim Duplizieren und beim Wiederherstellen aus einer Sicherung erhalten
- Server: Ist classes.json oder submissions.json beschädigt, startet der Server mit einer Meldung nicht, statt die Daten zu überschreiben
- Neue Tests für diese Punkte
