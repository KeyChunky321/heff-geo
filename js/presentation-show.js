// Vortrag für den Beamer: erst das ganze Netzdiagramm, dann ein Kriterium pro Ansicht mit großer Schrift, zum Schluss
// auf Wunsch das Nachhaltigkeitsdreieck. Weiter mit Pfeiltasten, Leertaste, Bild auf/ab (Presenter) oder den Knöpfen.
//
//   openShow({ title, subtitle, timepoint, entries: [{ criterion, value, color, notes: [{ label, text }] }], triangle, opener })

import { readableColor } from "./criteria.js";
import { renderRadar } from "./radar.js";
import { improveRadarLabels } from "./radar-labels.js";
import { t } from "./t.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function create(tag, className, parent, text) {

    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent?.appendChild(node);

    return node;
}

const formatScore = value => Number.isFinite(value) ? (value > 0 ? "+" : "") + value : t("design.notRated");

export function openShow({ title, subtitle, timepoint, entries, triangle = null, opener = null }) {

    const dialog = create("dialog", "heff-fs-dialog heff-show", document.body);
    const bar = create("div", "heff-fs-bar", dialog);
    const heading = create("h2", "", bar, title);
    const close = create("button", "", bar, t("presentation.endShow"));
    const stage = create("div", "heff-show-stage", dialog);
    const controls = create("div", "heff-show-controls", dialog);
    const back = create("button", "", controls, "‹ " + t("tour.back"));
    const counter = create("span", "", controls);
    const next = create("button", "button-primary", controls, t("tour.next") + " ›");

    heading.id = "heff-show-title";
    dialog.setAttribute("aria-labelledby", heading.id);
    counter.setAttribute("role", "status");
    [close, back, next].forEach(button => { button.type = "button"; });

    function radar(selectedId) {

        const svg = document.createElementNS(SVG_NS, "svg");

        // Noch nicht im Dokument: Das Diagramm zeigt dadurch immer die ausgeschriebenen Namen.
        renderRadar(svg, timepoint, () => {}, () => {}, selectedId);
        improveRadarLabels(svg);
        svg.style.pointerEvents = "none";

        // Name des gezeigten Kriteriums auch aus der letzten Reihe lesbar
        const label = selectedId && svg.querySelector(`text[data-criterion-id="${selectedId}"]`);

        if (label) {
            label.setAttribute("font-size", "26");
            [...label.children].slice(1).forEach(line => line.setAttribute("dy", "28"));
        }

        return svg;
    }

    const slides = [
        () => {
            create("p", "heff-show-subtitle", stage, subtitle);
            stage.append(radar(null));
        },
        ...entries.map(entry => () => {

            const text = create("article", "heff-show-text", stage);
            const name = create("h3", "", text, entry.criterion.name);

            name.style.color = readableColor(entry.color);
            create("p", "heff-show-score", text, formatScore(entry.value));

            entry.notes.forEach(note => {
                create("h4", "", text, note.label);
                create("p", "", text, note.text);
            });

            stage.append(radar(entry.criterion.id));
        }),
        ...(triangle ? [() => {

            const picture = triangle.cloneNode(true);

            picture.removeAttribute("id");
            create("p", "heff-show-subtitle", stage, t("rating.triangle"));
            stage.append(picture);
        }] : [])
    ];

    let index = 0;

    function show(target) {

        if (target < 0 || target >= slides.length) return;

        index = target;
        stage.replaceChildren();
        stage.classList.toggle("is-criterion", index > 0 && index <= entries.length);
        slides[index]();
        stage.scrollTop = 0;

        counter.textContent = t("rating.position", { n: index + 1, total: slides.length });
        back.disabled = index === 0;
        next.disabled = index === slides.length - 1;
    }

    back.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
    close.addEventListener("click", () => dialog.close());

    dialog.addEventListener("keydown", event => {

        // Leertaste und Enter auf einem Knopf lösen den Knopf aus
        const onButton = event.target instanceof HTMLButtonElement;

        if (["ArrowRight", "ArrowDown", "PageDown"].includes(event.key) || (event.key === " " && !onButton)) { event.preventDefault(); show(index + 1); }
        else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) { event.preventDefault(); show(index - 1); }
        else if (event.key === "Home") { event.preventDefault(); show(0); }
        else if (event.key === "End") { event.preventDefault(); show(slides.length - 1); }
    });

    // Esc im echten Vollbild beendet auch den Vortrag (ein Druck genügt)
    let wasFullscreen = false;

    const onFullscreenChange = () => {
        if (document.fullscreenElement === dialog) wasFullscreen = true;
        else if (wasFullscreen && dialog.open) dialog.close();
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);

    dialog.addEventListener("close", () => {
        document.removeEventListener("fullscreenchange", onFullscreenChange);
        if (document.fullscreenElement === dialog) document.exitFullscreen?.().catch(() => {});
        dialog.remove();
        opener?.focus();
    });

    dialog.showModal();

    try {
        dialog.requestFullscreen?.()?.catch(() => {});
    } catch {
        // Kein echtes Vollbild möglich: Der Dialog füllt das Fenster.
    }

    show(0);
    next.focus();
}
