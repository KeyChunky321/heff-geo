# Versionsübersicht HEFF-Modell

Neue Hauptversion bei einem größeren Schritt (neuer Funktionsbereich, grundlegender Umbau), Unterversion bei allem Übrigen. Die Reihenfolge bis v8.01 wurde aus dem Inhalt der Dateien abgeleitet, nicht aus dem Datum der Ordner. Ab v8.02 folgt sie der vorhandenen Nummerierung.

| Version | Ordner vor der Umbenennung | Noch früherer Name (identische Kopien in Klammern) | Was in diesem Schritt neu ist |
|---|---|---|---|
| [`v1.00`](versionen/v1.00) | HEFF-Modell_v1 | HEFF-Modell_Ausgang_v1 | Ausgangsstand: unveränderter Klon des GitHub-Projekts (erster Commit vom 04.12.2026). |
| [`v2.00`](versionen/v2.00) | HEFF-Modell_v2 | HEFF-Modell_v2 | Erste Überarbeitung als Teilpaket (nur 25 neue/geänderte Dateien, alle ohne Unterordner): neu help.js, diagram-tools.js, diagram-settings.js, Impressum, Datenschutz; Gestaltung (style.css) neu aufgebaut. |
| [`v2.01`](versionen/v2.01) | HEFF-Modell_v2_1 | HEFF-Modell_v3 | Inhaltlich identisch mit v2 (gleiche Dateien, Byte für Byte); nur die JavaScript-Dateien wurden in den Ordner js/ sortiert. |
| [`v3.00`](versionen/v3.00) | HEFF-Modell_v3 | HEFF-Modell_v4 (= HEFF-Modell_v5) | Erstes vollständiges Projekt nach den Teilpaketen. Neu: Netzdiagramm-Generator (diagramm.html, js/generator.js), readme.md, auto_update.sh, Schrift-Hinweis. |
| [`v4.00`](versionen/v4.00) | HEFF-Modell_v4 | HEFF-Modell_v6 | Neuaufbau der Website: Infoseiten (Anleitung, Über das Modell, Methodik, Kriterien, Grenzen, Support), gemeinsame Navigation, Bedienungsanleitung als PDF, package.json und Hilfswerkzeuge. Im Ordner liegen zusätzlich Anleitungs-PDF, Screenshots-ZIP und Projekt-ZIP. |
| [`v4.01`](versionen/v4.01) | HEFF-Modell_v4_1 | HEFF-Modell_v7 (= HEFF-Modell_v9_1) | Absicherung für die Veröffentlichung: Sicherheits-Kopfzeilen (_headers), Prüfskript check-site.mjs, erweiterte readme.md, viele kleine Korrekturen. |
| [`v5.00`](versionen/v5.00) | HEFF-Modell_v5 | HEFF-Modell_v8 | Eigener Export ohne Fremdbibliothek (PDF-Erzeuger, ZIP-Sammelexport, PNG/SVG), Netzdiagramm-Generator mit mehreren Diagrammen (generator.js verdoppelt), Funktionsschalter features.js, erste automatische Tests (test-core.mjs). |
| [`v5.01`](versionen/v5.01) | HEFF-Modell_v5_1 | HEFF-Modell_v9 (= HEFF-Modell_v9_2) | Feinschliff an v5: Browser-Test (browser-test.py), Anpassungen in Generator, Speicher, Radar, Methodik; readme.md ausführlich. |
| [`v6.00`](versionen/v6.00) | HEFF-Modell_v6 | HEFF-Modell_v10_6 (= HEFF-Modell_v10) | Lehrerbereich und Zusammenarbeit: Admin-Oberfläche, Klassenkonfiguration, Server (server/), Freigabelinks, Rundgang (Tour), Auswertungsseite, Prüfliste vor dem Export, PDF-Foliensatz. 23 neue Dateien. |
| [`v6.01`](versionen/v6.01) | HEFF-Modell_v6_1 | HEFF-Modell_v10_7 | Lehrerbereich/Server ausgebaut: Passwort-Hash (hash-password.mjs), Anmeldung, Klassenfunktionen, Server-Tests. |
| [`v6.02`](versionen/v6.02) | HEFF-Modell_v6_2 | HEFF-Modell_v10_8 (= HEFF-Modell_v10_1) | QR-Code (qr-code.js), Lehrerbereich und Server weiter ausgebaut. (Kopie v10_1 enthielt zusätzlich einen .vscode-Ordner.) |
| [`v7.00`](versionen/v7.00) | HEFF-Modell_v7 | HEFF-Modell_v10_9 | Kriterien-Sets: Standard-Set und „Symptome des globalen Wandels“ (neu symptoms.js, class-set.js, criteria-set-panel.js). |
| [`v7.01`](versionen/v7.01) | HEFF-Modell_v7_1 | HEFF-Modell_v10_10 | Texte der Infoseiten und Methodik, PDF-Bericht und Gestaltung überarbeitet. |
| [`v7.02`](versionen/v7.02) | HEFF-Modell_v7_2 | HEFF-Modell_v10_11 | Kleine Korrektur in presentation.js (einzige Änderung). |
| [`v7.03`](versionen/v7.03) | HEFF-Modell_v7_3 | HEFF-Modell_v10_12 (= HEFF-Modell_v10_2) | Lehrerbereich erweitert, Server-Tests ergänzt. (Kopie v10_2 enthielt zusätzlich einen .vscode-Ordner.) |
| [`v7.04`](versionen/v7.04) | HEFF-Modell_v7_4 | HEFF-Modell_v10_13 | Set-Vergleich (set-compare.js), Tests deutlich erweitert, Detailverbesserungen an Diagrammen und Export. |
| [`v7.05`](versionen/v7.05) | HEFF-Modell_v7_5 | HEFF-Modell_v11 | Methodik- und Anleitungstexte stark erweitert (Methodik fast verdoppelt), Anleitungs-PDF neu erzeugt. |
| [`v7.06`](versionen/v7.06) | HEFF-Modell_v7_6 | HEFF-Modell_v11_1 (= HEFF-Modell_v10_3) | Rechtliches für Schulen: ausführlichere Datenschutzerklärung, Radar-Darstellung erweitert. (Kopie v10_3 enthielt zusätzlich einen .vscode-Ordner.) |
| [`v7.07`](versionen/v7.07) | HEFF-Modell_v7_7 | HEFF-Modell_v12 | Nur Tests erweitert (browser-test.py, test-core.mjs), kleine Textkorrektur in methodology.js. |
| [`v7.08`](versionen/v7.08) | HEFF-Modell_v7_8 | HEFF-Modell_v12_1 (= HEFF-Modell_v10_5) | Aufräumen: Auswertungsseite (evaluation.js) entfernt, Gestaltung (style.css) gekürzt. |
| [`v7.09`](versionen/v7.09) | HEFF-Modell_v7_9 | HEFF-Modell_v12_2 | Kopfmenü (header-menu.js), Set-Auswahl erweitert, Anleitung aktualisiert. |
| [`v7.10`](versionen/v7.10) | HEFF-Modell_v7_10 | HEFF-Modell_v12_3 (= HEFF-Modell_v10_4) | Lehrerbereich weiter ausgebaut, Anleitung und readme.md aktualisiert. |
| [`v8.00`](versionen/v8.00) | HEFF-Modell_v8 | HEFF-Modell_v12_4 | Änderungen nach dem Praxistest, Runde 1 und 2 (laut AENDERUNGEN.md): Fehler 1–6 behoben, Abgabefunktion für Schüler, Umbenennen/Duplizieren von Projekten, kürzerer PDF-Bericht. Neu: AENDERUNGEN.md. |
| [`v8.01`](versionen/v8.01) | HEFF-Modell_v8_1 | HEFF-Modell_v13 | Praxistest, Runde 3 und 4: Symptom-Set überarbeitet (50 statt 37 Symptome), Bewertungshilfen und Datenquellen vertieft. Neu: SYMPTOM-ABGLEICH.md. |
| [`v8.02`](versionen/v8.02) | HEFF-Modell_v8_2 | – | Fünfte Runde (Review von v8.01): Beispielprojekt „Sonnenhorn“, Vollbild-Ansicht, Satzanfänge und Quellenhilfe (example-project.js, fullscreen-view.js, writing-aids.js). |
| [`v8.03`](versionen/v8.03) | HEFF-Modell_v8_3 | – | Korrekturen: Linienarten im Netzdiagramm einstellbar, bisheriges Projekt nach dem Beispiel wiederherstellbar, Klassenvorlage überschreibt keine Freigaben mehr. |
| [`v8.04`](versionen/v8.04) | HEFF-Modell_v8_4 | – | Methodik-Beispiel Phuket als PDF (downloads/HEFF-Methodik-Beispiel-Phuket.pdf) samt Erzeuger build-method-pdf.py. |
| [`v8.05`](versionen/v8.05) | HEFF-Modell_v8_5 | – | Gruppenvergleich als eigene Seite (gruppenvergleich.html, js/group-compare.js). |
| [`v8.06`](versionen/v8.06) | HEFF-Modell_v8_6 | – | Gruppenvergleich in den Lehrerbereich verlegt; die eigene Seite entfällt. |
| [`v8.07`](versionen/v8.07) | HEFF-Modell_v8_7 | – | Lehrerbereich: Material für die Klasse, Gruppenkürzel bei Abgaben, Rückmeldungen an Gruppen. |
| [`v8.08`](versionen/v8.08) | HEFF-Modell_v8_8 | – | Beginn der Übersetzung Englisch/Spanisch (js/i18n.js, js/i18n-words.js), einfacher PDF-Erzeuger (js/simple-pdf.js). |
| [`v8.09`](versionen/v8.09) | HEFF-Modell_v8_9 | – | Wörterbuch stark erweitert, Übersetzung von Texten mit Zählern. |
| [`v8.10`](versionen/v8.10) | HEFF-Modell_v8_10 | – | Wörterbuch weiter ergänzt. |
| [`v8.11`](versionen/v8.11) | HEFF-Modell_v8_11 | – | Großer Ausbau des Wörterbuchs, PDF-Erzeuger an die Übersetzung angebunden. |
| [`v8.12`](versionen/v8.12) | HEFF-Modell_v8_12 | – | Lehrerbereich, Beispielprojekt und Anleitung an die Übersetzung angebunden. |
| [`v8.13`](versionen/v8.13) | HEFF-Modell_v8_13 | – | Anleitung und Phuket-Beispiel als PDF auf Englisch und Spanisch. |
| [`v8.35`](versionen/v8.35) | HEFF-Modell_v9 (= erster Git-Commit in HEFF-Modell_v8_35) | – | Stand nach v8.24 bis v8.35: Übersetzung auf i18next umgestellt, Einzelheiten in AENDERUNGEN.md. Die Zwischenstände v8.14 bis v8.34 liegen nicht als Ordner vor. |
| [`v8.36`](versionen/v8.36) | HEFF-Modell_v8_35, Git-Commit 866394c | – | Paket A: Fehler im Netzdiagramm-Generator behoben. |
| [`v8.37`](versionen/v8.37) | HEFF-Modell_v8_35, Git-Commit e460cba | – | Paket B: Aufräumen ohne sichtbare Änderungen (u. a. js/individual/, npm run build:site). |
| [`v8.38`](versionen/v8.38) | HEFF-Modell_v8_35, Git-Commit 880c84f (letzter Stand) | – | Paket C: neue Funktionen für die eigenen Netzdiagramme (Datei speichern/öffnen, Rückgängig, Tabelle einfügen, CSV, Bild kopieren). |
| [`v8.39`](versionen/v8.39) | – (direkt auf `main` veröffentlicht, Commit cf51083) | – | Review aus Sicht von Schülern und Lehrkräften: Sprachmenü mit Flaggen in der Kopfzeile, Blättern von Kriterium zu Kriterium, Nummern im Netzdiagramm auf dem Smartphone, Vortragsansicht für den Beamer, kürzerer Rundgang, Seite „Für Lehrkräfte“ mit Unterrichtsmaterial als PDF, Abgaben direkt ansehen, ein Knopf zum Speichern der Klasseneinstellungen. |
| [`v8.40`](versionen/v8.40) | – (direkt auf `main` veröffentlicht, Commit d956f26) | – | Docker-Container für Testinstallationen, z. B. auf einem NAS (Dockerfile, docker-compose.yml, Anleitung in readme.md). Die Website selbst ist unverändert. |
| [`v8.41`](versionen/v8.41) | – (Commit ffff2d9) | – | Drei Designs zur Auswahl, oben rechts neben der Sprache: „Wegweiser“ (Startdesign, Wanderkarte und gelbe Schilder), „Klassisch“ (bisheriges Aussehen) und „Tafel“ (dunkel, mit Kriterienliste). Exporte, PDF und Druck bleiben in allen Designs gleich; die Schriften liegen auf dem eigenen Server. |
| [`v8.42`](versionen/v8.42) | – (Commit 8676954) | – | Viertes Design „Minimal“: nur Schrift, Ausrichtung und Weißraum; Destination und Jahre als große Überschrift, Farbe vor allem in der Auswertung, Informationsseiten zweispaltig, keine eigene Schriftdatei. „Wegweiser“ bleibt das Startdesign. Menü „Hintergrund“ in Wegweiser und Tafel wieder linksbündig. |
| [`v8.43`](versionen/v8.43) | – (Commit fb83a0a) | – | Neues Startdesign „Atlas“: Aufbau und Bedienung wie „Klassisch“, aber mit dunkelblauer Kopfzeile, Registerreitern und Kästen mit Linien statt schwebender Karten. Kriterien-Set in einer Zeile, Zeitleiste und Dreieck nebeneinander. Die vier anderen Designs bleiben wählbar. |
| [`v8.44`](versionen/v8.44) | – (Commit ee63f8d) | – | Abschlussprüfung: Nachhaltigkeitsdreieck und Zeitliche Entwicklung in „Atlas“ wieder über die ganze Breite, Dreieck größer und ohne Überlappung mit der Beschriftung. Server: Sicherheitslücke bei Klassennamen geschlossen, höhere Grenzen für Schulen, vollständige Sicherung der Klassen. |

## Hinweise

- **Inhalt unverändert:** Die Dateien der Versionen wurden Byte für Byte übernommen. Geändert wurden nur Ordnernamen und Verschachtelung.
- **HEFF-Modell_v9 war kein neuerer Stand**, sondern inhaltlich gleich v8.35. Der neueste Stand ist v8.44.
- **Dubletten:** Neun Kopien im früheren Ordner `Duplikate_identischer_Inhalt` waren inhaltsgleich mit v3.00, v4.01, v5.01, v6.00, v6.02, v7.03, v7.06, v7.08 und v7.10 und sind deshalb nicht noch einmal enthalten.
- **v4.00:** Das beiliegende Projekt-ZIP und das lose Anleitungs-PDF waren inhaltsgleich mit dem Versionsordner und fehlen hier. Die Screenshots liegen entpackt unter `dokumente/screenshots-v4.00/`.
- **v8.09 und v8.10** enthalten je eine versehentliche Download-Kopie (`js/animation (1).js`, `js/header-menu (1).js`). Sie blieben als Teil des damaligen Stands erhalten.
- **Nicht enthalten:** `node_modules/`, `__pycache__/`, `.vscode/` und verschachtelte `.git`-Ordner.
- **Parallele Entwicklung:** Die Commits vom 08. bis 11.12.2026 auf `main` (u. a. neue Gestaltung, `js/palette.js`, `favicon.svg`) sind in keinem dieser Stände enthalten.
