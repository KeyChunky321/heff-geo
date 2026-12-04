HEFF-Modell zur Analyse von Tourismusfolgen. Geschrieben in HTML, JavaScript und CSS.

Das auto_update.sh prüft jede Stunde ob das Repo aktualisiert wurde und pullt automatisch:

Start

1. einmal: chmod +x auto_update.sh
dann: nohup ./auto_update.sh > /tmp/git_update.log 2>&1 &

