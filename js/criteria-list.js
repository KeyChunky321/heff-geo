// Kriterienliste links neben dem Netzdiagramm: alle Kriterien mit ihrer Bewertung, ein Klick wählt das Kriterium.
// Nur im Design „Tafel“ und nur auf breiten Bildschirmen (js/design-choice.js, designs.css). Sonst steht die Liste gar
// nicht im Dokument; dieselbe Auswahl bietet überall das Feld „Kriterium auswählen“.

import { CRITERIA, DIMENSIONS, screenColor } from "./criteria.js";
import { currentDesign } from "./design-choice.js";
import { t } from "./t.js";

export const LIST_WIDTH = "(min-width: 1200px)";

const list = document.createElement("nav");

list.id = "criteria-list";
list.className = "criteria-list";
list.setAttribute("aria-label", t("designChoice.criteriaList"));

let drawn = "";

function build(onSelect) {

    list.replaceChildren(...DIMENSIONS.map(dimension => {

        const group = document.createElement("section");
        const heading = document.createElement("h3");
        const items = document.createElement("ul");

        heading.textContent = dimension.name;
        heading.style.color = screenColor(dimension.color);

        CRITERIA.filter(item => item.dimension === dimension.id).forEach(item => {

            const entry = document.createElement("li");
            const button = document.createElement("button");
            const name = document.createElement("span");
            const value = document.createElement("strong");

            button.type = "button";
            button.dataset.criterion = item.id;
            name.textContent = item.name;
            button.append(name, value);
            button.addEventListener("click", () => onSelect(item.id));

            entry.append(button);
            items.append(entry);
        });

        group.append(heading, items);

        return group;
    }));
}

export function renderCriteriaList(workspace, timepoint, selectedId, onSelect) {

    if (currentDesign() !== "tafel" || !window.matchMedia(LIST_WIDTH).matches) {
        list.remove();
        return;
    }

    const signature = CRITERIA.map(item => item.id + item.name).join("|");

    // Nur bei anderen Kriterien neu aufbauen: So bleibt der Tastaturfokus beim Auswählen stehen.
    if (signature !== drawn) {
        drawn = signature;
        build(onSelect);
    }

    list.querySelectorAll("button").forEach(button => {

        const value = timepoint.assessments[button.dataset.criterion]?.value;
        const rated = Number.isInteger(value);
        const node = button.lastElementChild;

        node.textContent = rated ? (value > 0 ? "+" : "") + value : "–";
        node.title = rated ? "" : t("design.notRated");
        button.setAttribute("aria-current", String(button.dataset.criterion === selectedId));
    });

    if (workspace.firstElementChild !== list) workspace.prepend(list);
}
