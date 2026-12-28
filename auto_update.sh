
#!/bin/bash

# Automatisch in den Ordner des Skripts wechseln
cd "$(dirname "$0")" || exit 1

while true; do
    echo "[$(date)] Prüfe auf Updates ..."

    if git fetch; then
        if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
            echo "Lokale Änderungen vorhanden. Überspringe Update."

        elif ! git rev-parse --verify '@{u}' >/dev/null 2>&1; then
            echo "Kein Remote-Tracking-Branch vorhanden."

        elif [ "$(git rev-list --count 'HEAD..@{u}')" -gt 0 ]; then
            echo "Neue Updates verfügbar."
            git pull --ff-only

        else
            echo "Keine neuen Updates verfügbar."
        fi
    else
        echo "Git Fetch fehlgeschlagen."
    fi

    # 60 Minuten warten
    sleep 3600
done
