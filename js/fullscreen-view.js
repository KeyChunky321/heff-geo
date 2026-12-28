import { radarWithNames } from "./radar-labels.js";
import { t } from "./t.js";
// Vollbild-Ansicht für Diagramme (zum Beispiel für den Beamer im Unterricht).
//
// Gezeigt wird eine Momentaufnahme des Diagramms auf dem ganzen Bildschirm: Die Zeichnung wächst mit dem Bildschirm,
// damit wird auch die Beschriftung größer. Die Momentaufnahme lässt sich nicht verschieben, es kann also nichts
// versehentlich verändert werden. Esc oder „Vollbild beenden“ führt zurück.
//
// Technik: ein <dialog> (Fokusfalle und Esc gibt es dort von selbst). Wo der Browser es erlaubt, wird zusätzlich der echte
// Vollbildmodus angefordert (nicht auf iPhones). Ohne ihn füllt der Dialog trotzdem das ganze Fenster.

export function openFullscreenView({ svg, title, legend = null, opener = null }) {

    if (!svg) return null;

    const dialog = document.createElement("dialog");
    const heading = document.createElement("h2");
    const closeButton = document.createElement("button");
    const bar = document.createElement("div");

    dialog.className = "heff-fs-dialog";
    bar.className = "heff-fs-bar";

    heading.textContent = title;
    heading.id = "heff-fs-title";
    dialog.setAttribute("aria-labelledby", heading.id);

    closeButton.type = "button";
    closeButton.textContent = t("fullscreen.exitFullScreen");

    bar.append(heading, closeButton);

    const picture = radarWithNames(svg).cloneNode(true);

    picture.removeAttribute("id");
    picture.removeAttribute("style");
    picture.removeAttribute("width");
    picture.removeAttribute("height");
    picture.setAttribute("role", "img");
    picture.setAttribute("aria-label", title);
    picture.querySelectorAll("[tabindex]").forEach(node => node.removeAttribute("tabindex"));

    dialog.append(bar, picture);

    if (legend) {

        const copy = legend.cloneNode(true);

        copy.removeAttribute("id");
        copy.hidden = false;
        dialog.append(copy);
    }

    document.body.append(dialog);

    let wasFullscreen = false;

    const onFullscreenChange = () => {

        if (document.fullscreenElement === dialog) {

            wasFullscreen = true;

            return;
        }

        // Esc im echten Vollbild beendet auch die Ansicht (ein Druck genügt)
        if (wasFullscreen && dialog.open) dialog.close();
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);

    dialog.addEventListener("close", () => {

        document.removeEventListener("fullscreenchange", onFullscreenChange);

        if (document.fullscreenElement === dialog) document.exitFullscreen?.().catch(() => {});

        dialog.remove();

        opener?.focus();
    });

    closeButton.addEventListener("click", () => dialog.close());

    dialog.showModal();

    try {
        dialog.requestFullscreen?.()?.catch(() => {});
    } catch {
        // Kein echtes Vollbild möglich: Der Dialog füllt das Fenster.
    }

    closeButton.focus();

    return dialog;
}

// Startseite: unter dem Netzdiagramm und unter dem Dreieck steht ein Knopf „Vollbild“.
function addButton(panel, svg, legendSelector, titleOf) {

    if (!panel || !svg) return;

    const row = document.createElement("div");
    const button = document.createElement("button");

    row.className = "fs-row";
    button.type = "button";
    button.textContent = t("fullscreen.fullScreen");
    button.title = t("fullscreen.enlargeHint");

    button.addEventListener("click", () => {

        openFullscreenView({
            svg,
            title: titleOf(),
            legend: legendSelector ? panel.querySelector(legendSelector) : null,
            opener: button
        });
    });

    row.append(button);
    panel.append(row);
}

function projectTitle(name) {

    const destination = document.getElementById("destination")?.value.trim() || t("chart.unnamedDestination");
    const year = document.getElementById("comparison-year")?.value.trim();

    return `${destination} · ${name}${year ? " · " + year : ""}`;
}

const radar = document.getElementById("radar");
const triangle = document.getElementById("triangle");

if (radar) addButton(radar.closest("section"), radar, ".legend", () => projectTitle(t("common.appName")));
if (triangle) addButton(document.getElementById("triangle-panel"), triangle, null, () => projectTitle(t("rating.triangle")));
