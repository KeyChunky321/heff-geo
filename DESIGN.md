---
name: HEFF-Modell
description: Fliederfarbene Arbeitsoberflächen mit Petrol für die Analyse von Tourismusfolgen.
colors:
  primary: "#14453d"
  pine-blue: "#3d7068"
  deep-sky-blue: "#48beff"
  lavender-mist: "#efe9f4"
  mint-leaf: "#43c59e"
  masthead: "#14453d"
  masthead-text: "#efe9f4"
  selection: "#48beff"
  background: "#dfdee7"
  surface: "#efe9f4"
  text: "#14453d"
  muted: "#35675f"
  field-border: "#3d7068"
typography:
  display:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.6vw, 3.2rem)"
    fontWeight: 650
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 620
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
rounded:
  square: "0px"
spacing:
  field-gap: "4px"
  action-gap: "6px"
  section-gap: "20px"
  gutter: "clamp(16px, 3.4vw, 52px)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.lavender-mist}"
    rounded: "{rounded.square}"
    padding: "12px 22px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.square}"
    padding: "8px 13px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.square}"
    padding: "8px 10px"
    height: "42px"
  navigation:
    backgroundColor: "{colors.masthead}"
    textColor: "{colors.masthead-text}"
  workspace:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.square}"
  score-selected:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.text}"
    rounded: "{rounded.square}"
---

# Design System: HEFF-Modell

## Overview

**Creative North Star: "Der fliederfarbene Arbeitsbogen"**

Linien und Flächen gliedern die Analyse. Das Netzdiagramm und die Bewertung stehen auf einer gemeinsamen Arbeitsfläche. Anleitungen und Hintergrundseiten verwenden dieselbe Typografie in einer schmaleren Lesespalte.

**Key Characteristics:**

- Dunkles Petrol in der Kopfleiste und Flieder als Arbeitsfläche.
- Rechteckige Felder mit feinen Linien.
- Sichtbare Auswahl in Hellblau.

## Colors

Dunkles Petrol trägt die Kopfleiste, Textlinks und primäre Aktionen. Mittleres Petrol fasst Eingabefelder ein. Mint kennzeichnet erfolgreiche Speicherung und positive Werte in der Bewertungsskala. Hellblau hebt die aktuelle Seite, den Tastaturfokus in der Kopfleiste und die aktive Bewertung hervor. Arbeitsflächen und Hintergrund verwenden Flieder und daraus abgeleitete Töne. Die Bewertungslinien im Netzdiagramm verwenden Grün und Rot, auch in Exporten. Die übrigen Standardfarben folgen der Palette.

**The Selection Rule.** Auswahl bleibt durch Text, Rahmen oder Unterstreichung erkennbar. Farbe unterstützt diese Kennzeichnung.

## Typography

Das lokal eingebundene Outfit setzt Seitentitel und Überschriften. Systemschrift steht in der Navigation, in Formularen, in Fließtexten und in Diagrammen. Bewertungswerte und kompakte Jahresangaben verwenden tabellarische Ziffern.

## Layout

Am Desktop erstrecken sich die Modell-Arbeitsfläche und die gleich breiten Modus-Reiter über die verfügbare Seitenbreite. Die Diagrammwerkzeuge stehen über der Grafik. Ab 900 px und darunter liegen Diagramm und Bewertung untereinander. Die Hauptnavigation öffnet sich bis 1000 px über ein Menü. Bis 680 px stehen die Projektaktionen direkt sichtbar in mehreren Zeilen. Die beiden Jahresfelder bleiben nebeneinander und die Bewertungsskala nutzt sechs Spalten. Bis 540 px zeigen die Arbeitsdiagramme Kriterienkürzel. Die Kriterienauswahl enthält weiterhin die vollständigen Namen.

## Elevation & Depth

Arbeitsflächen und Formulare sind flach. Konturen markieren Felder und Gruppen. Dialoge heben sich durch Rahmen und einen abgedunkelten Hintergrund ab.

## Shapes

Schaltflächen, Felder, Dialoge und Arbeitsflächen haben gerade Kanten. Runde Zeichen gehören zu den Datenpunkten und den entsprechenden Legenden.

## Components

- **Aktionen:** Beschriftete Schaltflächen bilden den Standard. Der PDF-Download erhält eine gefüllte Fläche. Rückgängig und Wiederholen verwenden beschriftete SVG-Steuerelemente.
- **Formulare:** Felder haben einen durchgehenden Rahmen, sichtbare Beschriftungen und einen klaren Tastaturfokus. Eine helle Auswahlfläche steht für den aktiven Bewertungswert.
- **Navigation:** Die aktuelle Seite ist hellblau unterstrichen. Im mobilen Menü bleibt dieselbe Seitenstruktur erreichbar.
- **Netzdiagramm:** Grün markiert Verbesserungen und Rot Verschlechterungen. Die Legende übernimmt die eingestellten Linienfarben.
- **Bewertungshilfe:** Die seitliche Hilfe fährt beim Öffnen kurz ein. Bei reduzierter Bewegung werden Animationen und Übergänge nahezu sofort abgeschlossen.

## Do's and Don'ts

- **Do** benutze feine Linien, um zusammengehörige Bereiche zu gliedern.
- **Do** setze Hellblau für aktuelle Auswahlzustände ein.
- **Don't** ergänze dekorative Verläufe, Abzeichen oder Symbole.
