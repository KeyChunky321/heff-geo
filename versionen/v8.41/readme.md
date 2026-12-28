HEFF-Modell zur Analyse von Tourismusfolgen. Geschrieben in HTML, JavaScript und CSS.

Das auto_update.sh prüft jede Stunde ob das Repo aktualisiert wurde und pullt automatisch:

Start

1. einmal: chmod +x auto_update.sh
dann: nohup ./auto_update.sh > /tmp/git_update.log 2>&1 &

Ordnerstruktur: alle .html-Seiten, script.js, style.css und package.json im Hauptordner; alle weiteren JavaScript-Dateien im Ordner js/ (das ausgeschaltete Individualmodell in js/individual/); das Anleitungs-PDF im Ordner downloads/; Hilfsskripte zum PDF im Ordner tools/; die Schriften der Designs im Ordner fonts/ (optional zusätzlich fonts/Outfit-Variable.woff2).

Seiten
- Werkzeuge: index.html (Standardmodell), diagramm.html (Eigene Netzdiagramme)
- Nicht öffentlich: individual.html (Individualmodell, ausgeschaltet, siehe unten)
- Hilfe und Hintergrund: anleitung.html, ueber-das-modell.html, methodik.html, kriterien.html, grenzen.html
- Für Lehrkräfte: lehrkraefte.html (Unterrichtsmaterial und erste Schritte), admin.html (Lehrkräfte-Bereich, braucht den Server)
- Sonstiges: support.html (Feedback & Support), impressum.html, datenschutz.html

Navigation ändern
Kopfzeile und Fußbereich entstehen auf jeder Seite aus js/site-nav.js, die Seitenliste steht in js/site-map.js. Neue Seite: dort eintragen. Neue Skripte trägt  node tools/update-startup-list.mjs  in die Startdiagnose (js/startup-check.js) ein. Die Texte der Informationsseiten stehen in js/info-pages.js, die Bedienungsanleitung in js/guide-content.js. Das gemeinsame Aussehen steht in style.css (Abschnitte sind oben nummeriert).

Sprachauswahl
Das Aufklappmenü entsteht in js/page-language.js. Neue Sprache: dort eintragen, Flagge als SVG in icons/ ablegen und js/lang-xx.js ergänzen. Die Flaggen sind Bilddateien, weil Chrome und Edge unter Windows keine Flaggen-Emojis anzeigen.

Designs
Drei Designs: Wegweiser (Startdesign), Klassisch und Tafel. js/design-boot.js setzt das gespeicherte Design als data-design am <html>-Element, bevor die Seite gezeichnet wird; js/design-choice.js enthält das Menü.
- style.css, admin.css und diagramm.css enthalten das vollständige Design „Klassisch“ mit Variablen. designs.css überschreibt sie für Wegweiser und Tafel und gilt nur am Bildschirm (media="screen").
- Startdesign ändern: in js/design-boot.js die Zeile  var design = "wegweiser"  und die Prüfung darunter anpassen, in js/design-choice.js das Startdesign an die erste Stelle der Liste setzen.
- Diagramme behalten ihre Farben in den SVG-Attributen; designs.css färbt sie nur für den Bildschirm um. Deshalb bleiben Exporte und PDF in jedem Design gleich.
- Schriften und Lizenzen: Ordner fonts/ (siehe fonts/LIESMICH.txt).

Individualmodell (ausgeschaltet, aber vollständig erhalten)
Das Individualmodell ist für Besucher nicht sichtbar: nicht in der Navigation, und individual.html leitet auf das Standardmodell um. Der gesamte Quellcode (individual.html, Ordner js/individual/, Verweise in js/destinations.js, js/diagram-tools.js, js/pdf-dialog.js, js/pdf-report.js und js/shared.js) ist vorhanden. Seine eigenen Texte sind nur auf Deutsch. Der Schalter steht in js/features.js.
Wieder aktivieren: In js/features.js  individualModel: true  setzen und die Seite neu laden. Navigation und Seite sind dann wieder da. Danach in der Anleitung (js/guide-content.js, Abschnitt „Wo finde ich welche Funktion?“) die Werkzeuge wieder nennen und npm run build:guide ausführen.

Eigene Netzdiagramme (diagramm.html)
- js/net-chart.js: Daten, Prüfung, Geometrie und Zeichnung (reine Funktionen, ohne Browser prüfbar). Beschriftungen werden umgebrochen (wrapText); chartLayout legt Titel, Legenden und den Bildausschnitt (viewBox) fest, der bei Bedarf quadratisch über 800 × 800 hinaus wächst.
- js/generator.js: Bedienoberfläche (mehrere Diagramme, Ansichten, Menü rechts, Sektoren).
- js/net-export.js: PNG, SVG, ZIP mit allen Grafiken, PDF und CSV (Werte als Tabelle).
- Rückgängig/Wiederholen (js/history.js, createHistory): Änderungen werden wie das Speichern 400 ms gebündelt; ein Schritt ist der Stand aller Diagramme. Ansicht und Auswahl zählen nicht als Änderung.
- „Als Datei speichern“ schreibt eine JSON-Datei mit der Kennung format: "heff-netzdiagramme" (gleicher Aufbau wie der Browser-Speicher); „Datei öffnen“ prüft sie wie den Browser-Speicher (sanitizeChart).
- „Aus Tabelle einfügen“ liest Zeilen aus Excel/LibreOffice/CSV (parseTable in js/net-chart.js).
Gespeichert wird im Browser unter heff-netzdiagramm-v3. Der ältere Speicher (heff-netzdiagramm-v2) wird beim ersten Start übernommen.

Export (PNG, SVG, ZIP, PDF)
Alles entsteht lokal im Browser, ohne Druckfenster und ohne externe Bibliothek:
- js/pdf-writer.js: eigener PDF-Erzeuger mit Seitenlayout (Absätze, Tabellen, Kästen, Bilder, Seitenzahlen).
- js/pdf-report-render.js: setzt den Untersuchungsbericht (aufgebaut in js/pdf-report.js) in ein PDF um.
- js/zip-writer.js: ZIP-Dateien für den Sammel-Export, js/svg-raster.js: SVG in PNG umwandeln und Dateien herunterladen.

Anleitung als PDF
Der Text der Bedienungsanleitung steht NUR in js/guide-content.js. Die Seite anleitung.html und das PDF downloads/HEFF-Bedienungsanleitung.pdf werden daraus erzeugt. Nach jeder Textänderung das PDF neu erzeugen:
1. einmalig: npm install  und  npx playwright install chromium
2. npm run build:guide   (Passt die Chromium-Version von Node-Playwright nicht zur installierten, mit CHROME_PATH auf eine vorhandene chrome.exe zeigen.)
Mit npm run check:guide lässt sich prüfen, ob das PDF noch zum Text passt. Der Ordner downloads/ muss mit veröffentlicht (bzw. ins Repo eingecheckt) werden, sonst funktioniert der Download-Button nicht.

Unterrichtsmaterial als PDF
Die Texte (Arbeitsauftrag, Zeitplan, Bewertungsraster) stehen in tools/material-texts.json. Nach einer Änderung  npm run build:material  ausführen und die drei PDFs in downloads/ mit einchecken. Jeder Teil muss auf eine A4-Seite passen, sonst meldet das Skript die zu lange Seite.

Fehlersuche: Bleibt die Seite leer, erscheint oben eine rote Meldung mit der fehlenden Datei. Danach mit Strg+F5 neu laden. Bei VS Code Live Server den Ordner öffnen, der index.html direkt enthält.

Speichern des Standardmodells (js/storage.js)
Das Projekt liegt als Objekt im Speicher der Seite und wird im Browser (localStorage) gesichert. Häufige Änderungen (Tippen, Ziehen eines Punktes) werden gebündelt: scheduleSave() schreibt 300 ms nach der letzten Änderung, außerdem sofort beim Ausblenden des Tabs, beim Verlassen der Seite und vor jedem Lesen mit loadProject(). Wer das Projekt nur lesen will, nimmt peekProject() (aktueller Stand ohne erneutes Einlesen). Ein ausdrückliches saveProject(), etwa beim Import einer Datei, verwirft jeden noch wartenden Schreibvorgang. Ist der Browser-Speicher voll oder gesperrt, meldet die Seite das; Projektdatei, PDF und Grafiken funktionieren trotzdem mit dem aktuellen Stand.

Hinweis zu js/individual/terminology.js: Die Datei ersetzt Begriffe nur noch im ausgeschalteten Individualmodell. Im Standardmodell stehen die Begriffe (zum Beispiel „Nachhaltigkeitsdreieck“) direkt im Quelltext.

Prüfen vor dem Veröffentlichen
- npm run test:browser: Browser-Tests (Seiten auf Desktop, Tablet und Smartphone, Individualmodell nicht erreichbar, Bewertungshilfe, Speichern, Import ungültiger Dateien, eigene Netzdiagramme, alle Exporte, Barrierefreiheit). Braucht Python mit  pip install playwright pypdf  und  playwright install chromium  (ohne Node-Playwright). Einzelne Tests: python3 tools/browser-test.py test_generator test_generator_layout
- npm test: prüft Geometrie der Verbindungslinien, Sektoren, ZIP- und PDF-Erzeugung (ohne Browser).
- npm run check: führt zusätzlich die folgende Prüfung aus. Sie prüft ohne Browser Seitenstruktur (lang, Titel, Beschreibung), alle lokalen Links und Importe, die Dateiliste der Startdiagnose, externe Adressen im Code und ob das Anleitungs-PDF zum Text passt. Zeigt außerdem alle noch offenen Platzhalter an.
- npm run check:release: wie oben, schlägt aber fehl, solange noch Platzhalter (z. B. im Impressum) vorhanden sind.

Veröffentlichung (Cloudflare Pages)
- Cloudflare Pages liefert Seiten ohne Endung aus (/anleitung statt /anleitung.html). Die Navigation erkennt beides.
- Die Datei _headers setzt Sicherheits-Kopfzeilen, u. a. eine Content-Security-Policy, die nur Inhalte der eigenen Domain erlaubt. Wer externe Ressourcen einbinden möchte (z. B. eine Schrift von Google Fonts), muss sie dort freigeben und die Datenschutzerklärung anpassen.
- Empfohlen: Build-Befehl  npm run build:site  und Ausgabeordner  dist . Dann werden nur die Dateien der Website veröffentlicht (Regel in server/public-files.mjs, dieselbe wie beim Server), nicht readme.md, package.json, tools/, server/ und auto_update.sh. Ohne Build-Befehl wird der gesamte Projektordner veröffentlicht.

## Server (Lehrkräfte-Bereich, Klassenlinks, gemeinsames Arbeiten)

Ohne Server läuft das Standardmodell als statische Seite. Für die Zusatzfunktionen:

    node tools/hash-password.mjs      # Passwort-Hash erzeugen (mindestens 12 Zeichen)
    HEFF_ADMIN_PASSWORD_HASH="…" node server/server.mjs

| Variable | Bedeutung |
|---|---|
| HEFF_PORT | Port (Standard 8080) |
| HEFF_HOST | Adresse (Standard 0.0.0.0) |
| HEFF_DATA_DIR | Ordner für Klassen und Freigaben (Standard ./data) |
| HEFF_ADMIN_PASSWORD_HASH | Passwort der Lehrkräfte als Hash (empfohlen) |
| HEFF_ADMIN_PASSWORD | Passwort im Klartext (weniger sicher) |
| HEFF_SECRET | Geheimnis für Anmelde-Token (sonst im Datenordner erzeugt) |
| HEFF_TRUST_PROXY | „1“, wenn ein Proxy (nginx, Caddy) davor läuft |
| HEFF_ROOM_TTL_DAYS | Inaktive Freigaben nach so vielen Tagen löschen (Standard 90) |

Der Server (server/server.mjs, Node.js, keine Fremdbibliotheken) liefert die Seiten mit der Sicherheitsrichtlinie aus und stellt die Schnittstelle für Lehrer-Bereich, Klassenlinks (/k/<name>) und Freigaben bereit. Ausgeliefert werden nur die Dateien der Website (server/public-files.mjs). Ohne Server sind die Zusatzfunktionen nicht verfügbar.

Beispiel hinter einem Proxy:

    HEFF_ADMIN_PASSWORD_HASH="…" HEFF_DATA_DIR=/var/lib/heff HEFF_TRUST_PROXY=1 node server/server.mjs

- Der Datenordner (HEFF_DATA_DIR) enthält classes.json und rooms/*.json sowie ein Geheimnis für die Anmelde-Token. Er muss gesichert werden und darf nicht öffentlich erreichbar sein (data/ steht deshalb auch in .gitignore).
- Im öffentlichen Betrieb nur über HTTPS betreiben (z. B. nginx oder Caddy davor, dann HEFF_TRUST_PROXY=1).
- Die Lehrer-Oberfläche ist unter /admin.html erreichbar. Ohne gesetztes Passwort ist sie gesperrt.
- Datenschutz: Mit Server werden Klasseneinstellungen ausgeliefert und Inhalte von Freigaben gespeichert. Die Datenschutzerklärung (datenschutz.html) beschreibt das; siehe auch den Abschnitt „Rechtliches für den Einsatz an Schulen“.
- Prüfung des Servers: node tools/test-server.mjs (Klassen, Sets, Freigaben, Anmeldung).


### Docker (zum Testen, z. B. auf einem NAS)

1. Projektordner auf das NAS kopieren, `.env.example` als `.env` speichern und dort ein Passwort eintragen.
2. Im Projektordner: `docker compose up -d --build` (oder in der Container-Oberfläche des NAS ein Projekt aus der `docker-compose.yml` anlegen).
3. Im Browser `http://<Adresse des NAS>:8090` öffnen, Lehrkräfte-Bereich unter `/admin.html`.

- Klassen, Abgaben und Freigaben liegen im Volume `heff-daten` und bleiben bei einem Update erhalten. `docker compose down` behält sie, `docker compose down -v` löscht sie.
- Neue Version: Dateien ersetzen und `docker compose up -d --build` erneut ausführen.
- Die Verbindung ist unverschlüsselt (HTTP). Nur im eigenen Netz und mit Testdaten nutzen. „Link kopieren“ und „Bild kopieren“ sperren manche Browser ohne HTTPS.
- Für den echten Betrieb: HTTPS über einen Proxy davor, `HEFF_TRUST_PROXY=1` und `HEFF_ADMIN_PASSWORD_HASH` statt des Passworts im Klartext.


## Kriterien-Sets (Standard-Set und Symptome des globalen Wandels)

Ein Projekt nutzt eines von zwei Sets (Felder `criteriaSet` und `symptomSelection` im Projekt, gültig für alle Untersuchungsjahre):

- **Standard-Set**: die 15 Kriterien (E1–S5), unverändert. Projekte ohne Set-Angabe (ältere Projektdateien) zählen als Standard-Set.
- **Symptome des globalen Wandels**: 37 Symptome (E01–E09, O01–O18, S01–S10), davon wählen die Schüler eine Auswahl (mindestens 3). Skala und Berechnung sind gleich: +5 starke Verbesserung, −5 starke Verschlechterung. Nimmt ein Problem ab, ist das positiv. Bei zweideutigen Symptomen entscheiden die Schüler selbst und begründen es.

Wechselt man das Set oder die Auswahl, gehen keine Bewertungen verloren: Bewertungen des gerade nicht aktiven Sets bleiben im Projekt gespeichert, werden aber nicht angezeigt und nicht berechnet. „Geringe Datenabdeckung“ erscheint im Symptom-Set bei weniger als 3 bewerteten Symptomen je Dimension.

Wo steht was:
- js/symptoms.js: Symptomdaten (Kennung, Dimension, Name, Kurzname, Beschreibung, Richtung ab/zu/offen, Hinweis). Nur die Symptome, keine Syndrome. Die Texte sind KI-Entwürfe ohne Fachkatalog und fachlich noch zu prüfen. Es sind keine Quellen angegeben.
- js/criteria.js (syncCriteria, criteriaSetOf), js/model.js (setLabelOf, Datenabdeckung), js/criteria-set-panel.js (Oberfläche zur Auswahl), js/class-set.js (Vorgabe der Klasse), js/set-compare.js (Vergleich nur bei gleichem Set, bei Symptomen nur gemeinsame Symptome).
- Lehrkraft: Im Lehrer-Bereich (admin.html) pro Klasse „Schüler wählen selbst“, „Standard-Set“ oder „Symptom-Set“, beim Symptom-Set mit optionaler Vorauswahl. Die Einstellung wird beim Duplizieren der Klasse mitkopiert. Ohne Server oder ohne Einstellung wählen die Schüler beim Anlegen einer Analyse selbst.
- Diagramme: Ab 19 Achsen stehen die Beschriftungen radial außen. Auf schmalen Bildschirmen zeigt das Netzdiagramm nur die Kennungen, die Namen stehen in der aufklappbaren Liste „Kennungen und Namen“ unter dem Diagramm.

## Rechtliches für den Einsatz an Schulen

Das ist keine Rechtsauskunft, sondern eine Orientierung. Welche Regeln gelten, hängt vom Bundesland, von der Rolle des Betreibers und vom Betrieb ab.

- **Ohne Server** (nur statische Seite, z. B. Cloudflare Pages) bleiben die Eingaben der Schülerinnen und Schüler im Browser. Beim Hoster fallen nur technische Verbindungsdaten an.
- **Mit Server** (Klassenlinks, Freigaben, Lehrer-Bereich) liegen Klasseneinstellungen und gemeinsam bearbeitete Projekte auf dem Server. Das ist rechtlich anspruchsvoller: Verantwortlich ist in der Regel die Schule bzw. der Schulträger, für den Server-Betrieb ist meist eine Vereinbarung zur Auftragsverarbeitung nötig, und bei Minderjährigen kommen Informationspflichten gegenüber Eltern und Schülern hinzu.
- Impressum und Datenschutzerklärung enthalten noch offene, gelb markierte Platzhalter (`npm run check:release` meldet sie). Sie werden nicht automatisch ausgefüllt; die Angaben muss der Betreiber selbst liefern.
- Vor dem Einsatz an Schulen sollten die Datenschutzbeauftragte bzw. der Datenschutzbeauftragte, die Schulleitung oder Schulbehörde und bei Bedarf eine Rechtsberatung die Texte und den Betrieb prüfen.
- Eine ausführliche Arbeitsliste mit Schritten, Quellen und Prüfpunkten steht in der Datei RECHT-UND-DATENSCHUTZ-FUER-SCHULEN.md. Sie gehört nicht in den veröffentlichten Ordner und liegt deshalb neben dem Projektordner.

