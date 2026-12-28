# HEFF-Modell – Versionshistorie

Dieser Branch ist ein Archiv: Er enthält alle vorhandenen Stände des HEFF-Modells nebeneinander, je Version ein Ordner und ein Commit. Die Website wird **nicht** von hier veröffentlicht, sondern vom Branch `main`. Bitte diesen Branch nicht in `main` zusammenführen.

| Pfad | Inhalt |
|---|---|
| `versionen/vX.YY/` | vollständiger Stand der jeweiligen Version (Ausnahme: v2.00 und v2.01 sind Teilpakete) |
| `dokumente/` | begleitende Unterlagen und Screenshots |
| [`VERSIONSUEBERSICHT.md`](VERSIONSUEBERSICHT.md) | was sich in welcher Version geändert hat und wie die Ordner früher hießen |

**Benennung:** `v` + Hauptversion + Punkt + zweistellige Unterversion (`v8.02`, `v8.10`). So sortieren sich die Ordner von selbst richtig.

Eine Version ansehen: Ordner herunterladen und `index.html` über einen lokalen Webserver öffnen, z. B. `python -m http.server` im Versionsordner.
