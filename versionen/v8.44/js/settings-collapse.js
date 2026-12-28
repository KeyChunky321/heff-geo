// Startseite auf schmalen Bildschirmen: Sind Destination und Untersuchungsjahr eingetragen, steht statt der großen
// Eingabefelder nur noch eine Zeile („Sonnenhorn · 1990 → 2025“) mit „Angaben ändern“. So beginnen Diagramm und
// Bewertung weiter oben. Eingeklappt wird beim Laden der Seite oder über den Knopf unter den Feldern, nie von selbst
// beim Tippen: Sonst rutschte die Seite unter dem Finger weg. Auf breiten Bildschirmen ändert sich nichts (style.css).

import { t } from "./t.js";

const panel = document.querySelector(".project-settings");
const value = id => document.getElementById(id).value.trim();

if (panel) {

    const summary = document.createElement("div");
    const text = document.createElement("strong");
    const change = document.createElement("button");
    const done = document.createElement("button");

    summary.className = "settings-summary";
    change.type = done.type = "button";
    change.textContent = t("home.changeDetails");
    done.textContent = t("home.collapseDetails");
    done.className = "settings-collapse button-primary";

    summary.append(text, change);
    panel.prepend(summary);
    panel.append(done);

    const update = () => {

        const years = [value("baseline-year"), value("comparison-year")].filter(Boolean).join(" → ");
        const complete = !!value("destination") && !!value("comparison-year");

        text.textContent = [value("destination"), years].filter(Boolean).join(" · ");
        panel.classList.toggle("is-complete", complete);

        if (!complete) panel.classList.remove("is-collapsed");

        return complete;
    };

    change.addEventListener("click", () => {
        panel.classList.remove("is-collapsed");
        document.getElementById("destination").focus();
    });

    done.addEventListener("click", () => {

        panel.classList.add("is-collapsed");

        // Auch die Wahl des Kriterien-Sets schließen, außer es wird gerade etwas ausgewählt
        const toggle = document.getElementById("criteria-set-toggle");

        if (toggle?.getAttribute("aria-expanded") === "true" && document.getElementById("symptom-picker")?.hidden) toggle.click();

        change.focus({ preventScroll: true });
        panel.scrollIntoView({ block: "nearest" });
    });

    panel.addEventListener("input", update);
    panel.addEventListener("change", update);

    // Anderes Untersuchungsjahr, geöffnetes Projekt, Änderungen anderer beim gemeinsamen Arbeiten (script.js)
    window.addEventListener("heff:workspace", update);

    panel.classList.toggle("is-collapsed", update());
}
