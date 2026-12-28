HEFF-Modell zur Analyse von Tourismusfolgen. Geschrieben in HTML, JavaScript und CSS.

Das auto_update.sh prüft jede Stunde ob das Repo aktualisiert wurde und pullt automatisch:

Start

1. einmal: chmod +x auto_update.sh
dann: nohup ./auto_update.sh > /tmp/git_update.log 2>&1 &

Ordnerstruktur: alle .html-Seiten, script.js, style.css, report.css und package.json im Hauptordner; alle weiteren JavaScript-Dateien im Ordner js/; das Anleitungs-PDF im Ordner downloads/; Hilfsskripte zum PDF im Ordner tools/; optional die Schrift fonts/Outfit-Variable.woff2.

Seiten
- Werkzeuge: index.html (Standardmodell), individual.html (Individualmodell), diagramm.html (Eigene Netzdiagramme)
- Hilfe und Hintergrund: anleitung.html, ueber-das-modell.html, methodik.html, kriterien.html, grenzen.html
- Sonstiges: support.html (Feedback & Support), impressum.html, datenschutz.html

Navigation ändern
Kopfzeile und Fußbereich entstehen auf jeder Seite aus js/site-nav.js, die Seitenliste steht in js/site-map.js. Neue Seite: dort eintragen (und in js/startup-check.js, falls sie ein neues Skript braucht). Die Texte der Informationsseiten stehen in js/info-pages.js, die Bedienungsanleitung in js/guide-content.js. Das gemeinsame Aussehen steht in style.css (Abschnitte sind oben nummeriert).

Anleitung als PDF
Der Text der Bedienungsanleitung steht NUR in js/guide-content.js. Die Seite anleitung.html und das PDF downloads/HEFF-Bedienungsanleitung.pdf werden daraus erzeugt. Nach jeder Textänderung das PDF neu erzeugen:
1. einmalig: npm install  und  npx playwright install chromium
2. npm run build:guide
Mit npm run check:guide lässt sich prüfen, ob das PDF noch zum Text passt. Der Ordner downloads/ muss mit veröffentlicht (bzw. ins Repo eingecheckt) werden, sonst funktioniert der Download-Button nicht.

Fehlersuche: Bleibt die Seite leer, erscheint oben eine rote Meldung mit der fehlenden Datei. Danach mit Strg+F5 neu laden. Bei VS Code Live Server den Ordner öffnen, der index.html direkt enthält.

Prüfen vor dem Veröffentlichen
- npm run check: prüft ohne Browser Seitenstruktur (lang, Titel, Beschreibung), alle lokalen Links und Importe, die Dateiliste der Startdiagnose, externe Adressen im Code und ob das Anleitungs-PDF zum Text passt. Zeigt außerdem alle noch offenen Platzhalter an.
- npm run check:release: wie oben, schlägt aber fehl, solange noch Platzhalter (z. B. im Impressum) vorhanden sind.

Veröffentlichung (Cloudflare Pages)
- Cloudflare Pages liefert Seiten ohne Endung aus (/anleitung statt /anleitung.html). Die Navigation erkennt beides.
- Die Datei _headers setzt Sicherheits-Kopfzeilen, u. a. eine Content-Security-Policy, die nur Inhalte der eigenen Domain erlaubt. Wer externe Ressourcen einbinden möchte (z. B. eine Schrift von Google Fonts), muss sie dort freigeben und die Datenschutzerklärung anpassen.
- Der gesamte Projektordner wird veröffentlicht, auch readme.md, package.json, tools/ und auto_update.sh.
