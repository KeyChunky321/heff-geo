---
name: HEFF-Modell
description: Fliederfarbene Arbeitsoberflächen für die Analyse von Tourismusfolgen.
colors:
  primary: "#513477"
  primary-light: "#e6ddf1"
  masthead: "#352247"
  masthead-text: "#f7f2fc"
  selection: "#dded77"
  background: "#eeebf4"
  surface: "#fcfbfe"
  text: "#282036"
  muted: "#5a5068"
  border: "#cfc7db"
  field-border: "#8d809d"
  danger: "#a42b43"
  white: "#ffffff"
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
    textColor: "{colors.white}"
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

- Dunkle Pflaume in der Kopfleiste, helles Flieder als Seitengrund.
- Rechteckige Felder mit feinen Linien.
- Sichtbare Auswahl in Hellgrün.

## Colors

Pflaume trägt Navigation, Textlinks und primäre Aktionen. Der hellgrüne Akzent markiert die aktuelle Seite, die bearbeitete Ebene und die aktive Bewertung. Flieder trennt Seitenhintergrund und Arbeitsfläche. Die Farben im Netzdiagramm behalten ihre fachliche Bedeutung.

**The Selection Rule.** Auswahl bleibt durch Text, Rahmen oder Unterstreichung erkennbar. Farbe unterstützt diese Kennzeichnung.

## Typography

Das lokal eingebundene Outfit setzt Seitentitel und Überschriften. Systemschrift steht in der Navigation, in Formularen, in Fließtexten und in Diagrammen. Bewertungswerte und kompakte Jahresangaben verwenden tabellarische Ziffern.

## Layout

Die Arbeitsfläche hat eine maximale Breite von 1440 px. Ab 900 px und darunter liegen Diagramm und Bewertung untereinander. Die Hauptnavigation öffnet sich bis 1000 px über ein Menü. Bis 680 px öffnen sich die Projektaktionen über eine eigene Schaltfläche, die beiden Jahresfelder bleiben nebeneinander und die Bewertungsskala nutzt sechs Spalten. Bis 540 px zeigen die Arbeitsdiagramme Kriterienkürzel. Die Kriterienauswahl enthält weiterhin die vollständigen Namen.

## Elevation & Depth

Arbeitsflächen und Formulare sind flach. Konturen markieren Felder und Gruppen. Dialoge heben sich durch Rahmen und einen abgedunkelten Hintergrund ab.

## Shapes

Schaltflächen, Felder, Dialoge und Arbeitsflächen haben gerade Kanten. Runde Zeichen gehören zu den Datenpunkten und den entsprechenden Legenden.

## Components

- **Aktionen:** Beschriftete Schaltflächen bilden den Standard. Der PDF-Download erhält eine gefüllte Fläche. Rückgängig und Wiederholen verwenden beschriftete SVG-Steuerelemente.
- **Formulare:** Felder haben einen durchgehenden Rahmen, sichtbare Beschriftungen und einen klaren Tastaturfokus. Eine helle Auswahlfläche steht für den aktiven Bewertungswert.
- **Navigation:** Die aktuelle Seite ist hellgrün unterstrichen. Im mobilen Menü bleibt dieselbe Seitenstruktur erreichbar.
- **Bewertungshilfe:** Die seitliche Hilfe fährt beim Öffnen kurz ein. Bei reduzierter Bewegung werden Animationen und Übergänge nahezu sofort abgeschlossen.

## Do's and Don'ts

- **Do** benutze feine Linien, um zusammengehörige Bereiche zu gliedern.
- **Do** setze Hellgrün für aktuelle Auswahlzustände ein.
- **Don't** ergänze dekorative Verläufe, Abzeichen oder Symbole.
