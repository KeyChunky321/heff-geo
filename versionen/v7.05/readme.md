HEFF-Modell zur Analyse von Tourismusfolgen. Geschrieben in HTML, JavaScript und CSS.

Das auto_update.sh prüft jede Stunde ob das Repo aktualisiert wurde und pullt automatisch:

Start

1. einmal: chmod +x auto_update.sh
dann: nohup ./auto_update.sh > /tmp/git_update.log 2>&1 &

Ordnerstruktur: alle .html-Seiten, script.js, style.css und package.json im Hauptordner; alle weiteren JavaScript-Dateien im Ordner js/; das Anleitungs-PDF im Ordner downloads/; Hilfsskripte zum PDF im Ordner tools/; optional die Schrift fonts/Outfit-Variable.woff2.

Seiten
- Werkzeuge: index.html (Standardmodell), diagramm.html (Eigene Netzdiagramme)
- Nicht öffentlich: individual.html (Individualmodell, ausgeschaltet, siehe unten)
- Hilfe und Hintergrund: anleitung.html, ueber-das-modell.html, methodik.html, kriterien.html, grenzen.html
- Sonstiges: support.html (Feedback & Support), impressum.html, datenschutz.html

Navigation ändern
Kopfzeile und Fußbereich entstehen auf jeder Seite aus js/site-nav.js, die Seitenliste steht in js/site-map.js. Neue Seite: dort eintragen. Neue Skripte trägt  node tools/update-startup-list.mjs  in die Startdiagnose (js/startup-check.js) ein. Die Texte der Informationsseiten stehen in js/info-pages.js, die Bedienungsanleitung in js/guide-content.js. Das gemeinsame Aussehen steht in style.css (Abschnitte sind oben nummeriert).

Individualmodell (ausgeschaltet, aber vollständig erhalten)
Das Individualmodell ist für Besucher nicht sichtbar: nicht in der Navigation, und individual.html leitet auf das Standardmodell um. Der gesamte Quellcode (individual.html, js/individual-*.js, Verweise in js/diagram-tools.js, js/pdf-dialog.js und js/pdf-report.js) ist unverändert vorhanden. Der Schalter steht in js/features.js.
Wieder aktivieren: In js/features.js  individualModel: true  setzen und die Seite neu laden. Navigation und Seite sind dann wieder da. Danach in der Anleitung (js/guide-content.js, Abschnitt „Wo finde ich welche Funktion?“) die Werkzeuge wieder nennen und npm run build:guide ausführen.

Eigene Netzdiagramme (diagramm.html)
- js/net-chart.js: Daten, Prüfung, Geometrie und Zeichnung (reine Funktionen, ohne Browser prüfbar).
- js/generator.js: Bedienoberfläche (mehrere Diagramme, Ansichten, Menü rechts, Sektoren).
- js/net-export.js: PNG, SVG, ZIP mit allen Grafiken und PDF.
Gespeichert wird im Browser unter heff-netzdiagramm-v3. Der ältere Speicher (heff-netzdiagramm-v2) wird beim ersten Start übernommen.

Export (PNG, SVG, ZIP, PDF)
Alles entsteht lokal im Browser, ohne Druckfenster und ohne externe Bibliothek:
- js/pdf-writer.js: eigener PDF-Erzeuger mit Seitenlayout (Absätze, Tabellen, Kästen, Bilder, Seitenzahlen).
- js/pdf-report-render.js: setzt den Untersuchungsbericht (aufgebaut in js/pdf-report.js) in ein PDF um.
- js/zip-writer.js: ZIP-Dateien für den Sammel-Export, js/svg-raster.js: SVG in PNG umwandeln und Dateien herunterladen.

Anleitung als PDF
Der Text der Bedienungsanleitung steht NUR in js/guide-content.js. Die Seite anleitung.html und das PDF downloads/HEFF-Bedienungsanleitung.pdf werden daraus erzeugt. Nach jeder Textänderung das PDF neu erzeugen:
1. einmalig: npm install  und  npx playwright install chromium
2. npm run build:guide
Mit npm run check:guide lässt sich prüfen, ob das PDF noch zum Text passt. Der Ordner downloads/ muss mit veröffentlicht (bzw. ins Repo eingecheckt) werden, sonst funktioniert der Download-Button nicht.

Fehlersuche: Bleibt die Seite leer, erscheint oben eine rote Meldung mit der fehlenden Datei. Danach mit Strg+F5 neu laden. Bei VS Code Live Server den Ordner öffnen, der index.html direkt enthält.

Speichern des Standardmodells (js/storage.js)
Das Projekt liegt als Objekt im Speicher der Seite und wird im Browser (localStorage) gesichert. Häufige Änderungen (Tippen, Ziehen eines Punktes) werden gebündelt: scheduleSave() schreibt 300 ms nach der letzten Änderung, außerdem sofort beim Ausblenden des Tabs, beim Verlassen der Seite und vor jedem Lesen mit loadProject(). Wer das Projekt nur lesen will, nimmt peekProject() (aktueller Stand ohne erneutes Einlesen). Ein ausdrückliches saveProject(), etwa beim Import einer Datei, verwirft jeden noch wartenden Schreibvorgang. Ist der Browser-Speicher voll oder gesperrt, meldet die Seite das; Projektdatei, PDF und Grafiken funktionieren trotzdem mit dem aktuellen Stand.

Hinweis zu js/terminology.js: Die Datei ersetzt Begriffe nur noch im ausgeschalteten Individualmodell. Im Standardmodell stehen die Begriffe (zum Beispiel „Nachhaltigkeitsdreieck“) direkt im Quelltext.

Prüfen vor dem Veröffentlichen
- npm run test:browser: Browser-Tests (Seiten auf Desktop, Tablet und Smartphone, Individualmodell nicht erreichbar, Bewertungshilfe, Speichern, Import ungültiger Dateien, eigene Netzdiagramme, alle Exporte, Barrierefreiheit). Braucht Python mit  pip install playwright  und  playwright install chromium  (ohne Node-Playwright).
- npm test: prüft Geometrie der Verbindungslinien, Sektoren, ZIP- und PDF-Erzeugung (ohne Browser).
- npm run check: führt zusätzlich die folgende Prüfung aus. Sie prüft ohne Browser Seitenstruktur (lang, Titel, Beschreibung), alle lokalen Links und Importe, die Dateiliste der Startdiagnose, externe Adressen im Code und ob das Anleitungs-PDF zum Text passt. Zeigt außerdem alle noch offenen Platzhalter an.
- npm run check:release: wie oben, schlägt aber fehl, solange noch Platzhalter (z. B. im Impressum) vorhanden sind.

Veröffentlichung (Cloudflare Pages)
- Cloudflare Pages liefert Seiten ohne Endung aus (/anleitung statt /anleitung.html). Die Navigation erkennt beides.
- Die Datei _headers setzt Sicherheits-Kopfzeilen, u. a. eine Content-Security-Policy, die nur Inhalte der eigenen Domain erlaubt. Wer externe Ressourcen einbinden möchte (z. B. eine Schrift von Google Fonts), muss sie dort freigeben und die Datenschutzerklärung anpassen.
- Der gesamte Projektordner wird veröffentlicht, auch readme.md, package.json, tools/ und auto_update.sh.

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

Im öffentlichen Betrieb nur über HTTPS erreichbar machen und den Datenordner sichern.
