HEFF-Modell zur Analyse von Tourismusfolgen. Geschrieben in HTML, JavaScript und CSS.

Das auto_update.sh prüft jede Stunde ob das Repo aktualisiert wurde und pullt automatisch:

Start

1. einmal: chmod +x auto_update.sh
dann: nohup ./auto_update.sh > /tmp/git_update.log 2>&1 &

Ordnerstruktur: index.html, individual.html, impressum.html, datenschutz.html, script.js, style.css, report.css im Hauptordner; alle weiteren JavaScript-Dateien im Ordner js/; optional die Schrift fonts/Outfit-Variable.woff2.

Fehlersuche: Bleibt die Seite leer, erscheint oben eine rote Meldung mit der fehlenden Datei. Danach mit Strg+F5 neu laden. Bei VS Code Live Server den Ordner öffnen, der index.html direkt enthält.
