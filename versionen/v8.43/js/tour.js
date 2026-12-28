// Interaktiver Rundgang: führt beim ersten Besuch Schritt für Schritt durch die Seite.
//
// Ein Klick (oder Enter, Leertaste, Pfeil rechts) zeigt das nächste Detail. Das jeweilige Element
// wird hell hervorgehoben, der Rest der Seite abgedunkelt; ein Textfeld erklärt die Funktion.
// Escape beendet den Rundgang. Wer ihn gesehen oder übersprungen hat, bekommt ihn nicht mehr
// automatisch; über „Rundgang starten“ lässt er sich jederzeit wiederholen.
//
//   initTour({ key: "index", steps: [{ selector, title, text }], more: [...] })
//
// more: weitere Schritte, die erst nach „Weitere Funktionen zeigen“ im letzten Schritt folgen.

import { classReady } from "./class-config.js";
import { t } from "./t.js";

const storageKey = key => `heff-tour-${key}`;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function create(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent?.appendChild(node);
    return node;
}

// Sichtbare Elemente zu einem Schritt finden (ausgeblendete Funktionen werden übersprungen)

function resolve(step) {

    const element = document.querySelector(step.selector);

    if (!element || element.closest("[hidden]")) return null;

    const rect = element.getBoundingClientRect();

    return rect.width > 0 && rect.height > 0 ? element : null;
}

export function startTour({ key, steps, more = [], onFinish } = {}) {

    // Nur Schritte, deren Element gerade sichtbar ist

    const visible = list => list.map(step => ({ ...step, element: resolve(step) })).filter(step => step.element);
    const active = visible(steps);
    let further = visible(more);

    if (!active.length) return;

    document.getElementById("tour-root")?.remove();

    const previousFocus = document.activeElement;
    const root = create("div", "tour-root", document.body);

    root.id = "tour-root";

    const blocker = create("div", "tour-blocker", root);
    const spot = create("div", "tour-spot", root);
    const hand = create("div", "tour-hand", root, "👆");

    hand.setAttribute("aria-hidden", "true");

    const card = create("div", "tour-card", root);

    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "tour-title");
    card.tabIndex = -1;

    const counter = create("p", "tour-counter", card);
    const title = create("h2", "tour-title", card);

    title.id = "tour-title";

    const text = create("p", "tour-text", card);
    const actions = create("div", "tour-actions", card);
    const skip = create("button", "tour-skip", actions, t("tour.skip"));
    const showMore = create("button", "tour-more", actions, t("tour.showMore"));
    const back = create("button", "tour-back", actions, t("tour.back"));
    const next = create("button", "tour-next", actions, t("tour.next"));

    [skip, showMore, back, next].forEach(button => { button.type = "button"; });

    let index = 0;

    const live = create("div", "visually-hidden", root);

    live.setAttribute("aria-live", "polite");

    function place() {

        const step = active[index];
        const rect = step.element.getBoundingClientRect();
        const pad = 8;

        spot.style.left = rect.left - pad + "px";
        spot.style.top = rect.top - pad + "px";
        spot.style.width = rect.width + 2 * pad + "px";
        spot.style.height = rect.height + 2 * pad + "px";

        // Textfeld: auf breiten Bildschirmen neben/unter/über dem Element, auf schmalen am unteren Rand

        if (matchMedia("(max-width: 640px)").matches) {

            card.style.left = "";
            card.style.top = "";
            card.classList.add("tour-card-bottom");
            hand.hidden = true;

            return;
        }

        card.classList.remove("tour-card-bottom");
        hand.hidden = false;

        const width = Math.min(360, innerWidth - 24);
        const height = card.offsetHeight;
        const below = rect.bottom + pad + 14 + height <= innerHeight - 8;
        const above = rect.top - pad - 14 - height >= 8;

        let top;

        if (below) top = rect.bottom + pad + 14;
        else if (above) top = rect.top - pad - 14 - height;
        else top = Math.max(8, innerHeight - height - 12);   // Element sehr groß: Karte unten über dem Element

        const left = Math.min(Math.max(12, rect.left + rect.width / 2 - width / 2), innerWidth - width - 12);

        card.style.width = width + "px";
        card.style.left = left + "px";
        card.style.top = top + "px";

        hand.style.left = Math.min(rect.right - 6, innerWidth - 40) + "px";
        hand.style.top = Math.min(rect.bottom - 6, innerHeight - 40) + "px";
    }

    function show(next_index) {

        index = next_index;

        const step = active[index];

        counter.textContent = t("tour.stepOf", { n: index + 1, total: active.length });
        title.textContent = step.title;
        text.textContent = step.text;

        back.hidden = index === 0;
        next.textContent = index === active.length - 1 ? t("tour.done") : t("tour.next");
        skip.hidden = index === active.length - 1;
        showMore.hidden = index < active.length - 1 || !further.length;

        live.textContent = `${counter.textContent}: ${step.title}. ${step.text}`;

        step.element.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });

        // Nach dem Scrollen neu platzieren

        place();
        setTimeout(place, 250);
        setTimeout(place, 600);

        card.focus({ preventScroll: true });
    }

    function finish(completed) {

        try { localStorage.setItem(storageKey(key), completed ? "done" : "skipped"); } catch { /* ignorieren */ }

        window.removeEventListener("resize", place);
        window.removeEventListener("scroll", place, true);
        document.removeEventListener("keydown", onKey, true);

        root.remove();

        if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) previousFocus.focus({ preventScroll: true });

        onFinish?.(completed);
    }

    const advance = () => index === active.length - 1 ? finish(true) : show(index + 1);

    function onKey(event) {

        if (event.key === "Escape") { event.preventDefault(); finish(false); return; }

        // Pfeiltasten und Enter/Leertaste außerhalb der Schaltflächen steuern den Rundgang

        if (event.target instanceof HTMLButtonElement) return;

        if (event.key === "ArrowRight" || event.key === "Enter" || event.key === " ") { event.preventDefault(); advance(); }
        else if (event.key === "ArrowLeft" && index > 0) { event.preventDefault(); show(index - 1); }
    }

    // Ein Klick irgendwo (außer auf die Schaltflächen) zeigt das nächste Detail.
    blocker.addEventListener("click", advance);
    spot.addEventListener("click", advance);

    next.addEventListener("click", advance);
    back.addEventListener("click", () => show(index - 1));
    skip.addEventListener("click", () => finish(false));
    showMore.addEventListener("click", () => {
        active.push(...further);
        further = [];
        show(index + 1);
    });

    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("keydown", onKey, true);

    show(0);
}

// Beim ersten Besuch automatisch starten; Schaltflächen mit data-tour-start wiederholen den Rundgang.

export function initTour({ key, steps, more, auto = true }) {

    const run = () => startTour({ key, steps, more });

    document.querySelectorAll("[data-tour-start]").forEach(button => button.addEventListener("click", run));

    if (!auto) return;

    let seen = false;

    try { seen = !!localStorage.getItem(storageKey(key)); } catch { seen = true; }

    if (seen) return;

    // Erst starten, wenn die Seite fertig aufgebaut ist und kein Dialog offen ist.

    // Die Lehrkraft kann den automatischen Rundgang pro Klasse ausschalten: erst deren Einstellungen abwarten.
    Promise.race([classReady, new Promise(resolve => setTimeout(resolve, 1500))]).then(() => {

        setTimeout(() => {

            if (document.documentElement.dataset.tourAuto === "off") return;
            if (document.querySelector("dialog[open]")) return;

            run();

        }, 900);
    });
}
