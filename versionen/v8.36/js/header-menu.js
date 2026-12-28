import { t } from "./t.js";
// Kopfzeile der Startseite: Die wichtigsten Aktionen bleiben sichtbar (Projekt speichern, Analyse exportieren,
// Zusammenarbeit). Seltener genutzte Aktionen (Projekt öffnen, Meine Destinationen, Projekt zurücksetzen) stehen im
// Menü „Mehr“. Die Schaltflächen selbst werden von anderen Skripten erzeugt und eingefügt; dieses Skript ordnet sie nur um.
// Es ändert weder ihre Beschriftung noch ihr Verhalten, deshalb funktionieren Funktionsschalter (data-feature) wie bisher.

const header = document.querySelector(".header");

// Reihenfolge der sichtbaren Schaltflächen
const PRIMARY = [
    item => item.id === "project-save",
    item => item.id === "graphic-export-button",
    item => item.id === "collab-button"
];

// Reihenfolge im Menü; alles andere kommt danach in der vorgefundenen Reihenfolge
const SECONDARY = [
    item => item.id === "project-open",
    item => item.id === "library-button",
    item => item.id === "reset-project"
];

function rank(list, item) {

    const index = list.findIndex(test => test(item));

    return index < 0 ? list.length : index;
}

function setup() {

    const wrapper = document.createElement("div");
    const toggle = document.createElement("button");
    const menu = document.createElement("div");

    wrapper.className = "header-more";

    toggle.type = "button";
    toggle.id = "header-more-button";
    toggle.className = "header-more-toggle";
    toggle.textContent = t("headerMenu.more");
    toggle.setAttribute("aria-haspopup", "true");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "header-more-menu");

    menu.id = "header-more-menu";
    menu.className = "header-more-menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", t("headerMenu.moreActions"));
    menu.hidden = true;

    wrapper.append(toggle, menu);
    header.appendChild(wrapper);

    let busy = false;

    function arrange() {

        if (busy) return;

        busy = true;
        observer.disconnect();

        const all = [...header.querySelectorAll("button")].filter(item => item !== toggle);
        const primary = all.filter(item => PRIMARY.some(test => test(item)))
            .sort((a, b) => rank(PRIMARY, a) - rank(PRIMARY, b));
        const secondary = all.filter(item => !primary.includes(item))
            .sort((a, b) => rank(SECONDARY, a) - rank(SECONDARY, b));

        // Sichtbare Schaltflächen direkt in der Kopfzeile, in fester Reihenfolge, vor „Mehr“
        const direct = [...header.children].filter(item => primary.includes(item));

        if (direct.length !== primary.length || direct.some((item, index) => item !== primary[index])) {
            primary.forEach(item => header.insertBefore(item, wrapper));
        }

        const placed = [...menu.children];

        if (placed.length !== secondary.length || placed.some((item, index) => item !== secondary[index])) {
            secondary.forEach(item => menu.appendChild(item));
        }

        // Ohne sichtbare Menüeinträge (z. B. von der Lehrkraft ausgeblendet) entfällt auch „Mehr“
        wrapper.hidden = !secondary.some(item => getComputedStyle(item).display !== "none");

        if (wrapper.hidden) setOpen(false);

        observer.observe(header, { childList: true, subtree: true });
        busy = false;
    }

    function place() {

        const width = menu.offsetWidth;
        const box = toggle.getBoundingClientRect();
        const fitsLeft = box.left + width <= window.innerWidth - 8;

        menu.style.left = fitsLeft ? "0" : "auto";
        menu.style.right = fitsLeft ? "auto" : "0";
    }

    function setOpen(open) {

        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));

        if (open) place();
    }

    toggle.addEventListener("click", () => setOpen(menu.hidden));

    // Nach dem Auslösen einer Aktion schließt das Menü wieder
    menu.addEventListener("click", event => {
        if (event.target.closest("button")) setOpen(false);
    });

    document.addEventListener("click", event => {
        if (!menu.hidden && !wrapper.contains(event.target)) setOpen(false);
    });

    wrapper.addEventListener("keydown", event => {

        if (event.key !== "Escape" || menu.hidden) return;

        setOpen(false);
        toggle.focus();
    });

    const observer = new MutationObserver(arrange);

    // Funktionsschalter der Klasse ändern die Sichtbarkeit über data-hide am <html>-Element
    new MutationObserver(arrange).observe(document.documentElement, { attributes: true, attributeFilter: ["data-hide"] });
    window.addEventListener("heff:class-config", arrange);

    arrange();
}

function start() {

    if (header) setup();
}

// Erst nach dem Laden aller Skripte umordnen: Andere Skripte suchen die Schaltflächen beim Einfügen in der Kopfzeile.
if (document.readyState === "complete") start();
else window.addEventListener("load", start);
