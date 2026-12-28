// Richtet die Seite in der gewählten Sprache ein und bietet die Sprachwahl an.
// Die Sprache selbst bestimmt js/t.js: Eine Klasseneinstellung hat Vorrang vor der eigenen Wahl,
// der Lehrkräfte-Bereich folgt immer der eigenen Wahl.
//
// Die Sprachwahl ist ein Aufklappmenü mit Flagge und Sprachname. Die Flaggen sind Bilddateien (icons/), weil
// Chrome und Edge unter Windows Flaggen-Emojis nicht anzeigen. Der Name steht immer dabei: Eine Flagge steht für
// ein Land, nicht für eine Sprache.
import { applyTranslations } from "./apply-i18n.js";
import { language, classLanguage } from "./t.js";

const LANGUAGES = [
    { code: "de", name: "Deutsch", flag: "icons/flag-de.svg" },
    { code: "en", name: "English", flag: "icons/flag-gb.svg" },
    { code: "es", name: "Español", flag: "icons/flag-es.svg" }
];

document.documentElement.lang = language();
applyTranslations();

function label(button, { name, flag }) {

    const image = document.createElement("img");
    const text = document.createElement("span");

    image.src = flag;
    image.alt = "";
    image.width = 24;
    image.height = 16;
    text.textContent = name;

    button.append(image, text);
}

// Aufklappmenü erzeugen; null, wenn die Klasse eine Sprache vorgibt.
export function createLanguageMenu() {

    if (classLanguage) return null;

    const current = LANGUAGES.find(item => item.code === language()) ?? LANGUAGES[0];
    const menu = document.createElement("div");
    const toggle = document.createElement("button");
    const chevron = document.createElement("span");
    const list = document.createElement("ul");

    menu.className = "language-menu";

    toggle.type = "button";
    toggle.className = "language-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "language-list");
    toggle.setAttribute("aria-label", "Sprache / Language / Idioma" + ": " + current.name);
    label(toggle, current);

    chevron.className = "site-nav-chevron";
    chevron.textContent = "▾";
    chevron.setAttribute("aria-hidden", "true");
    toggle.append(chevron);

    list.id = "language-list";
    list.hidden = true;

    LANGUAGES.forEach(item => {

        const entry = document.createElement("li");
        const button = document.createElement("button");

        button.type = "button";
        button.lang = item.code;
        button.dataset.language = item.code;
        if (item === current) button.setAttribute("aria-current", "true");
        label(button, item);

        button.addEventListener("click", () => {
            if (item === current) { setOpen(false); toggle.focus(); return; }
            try { localStorage.setItem("heff-lang", item.code); } catch { return; }
            location.reload();
        });

        entry.append(button);
        list.append(entry);
    });

    const setOpen = open => {
        list.hidden = !open;
        menu.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", () => setOpen(list.hidden));

    menu.addEventListener("keydown", event => {

        if (list.hidden) {
            if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); list.querySelector("button").focus(); }
            return;
        }

        if (event.key === "Escape") {
            event.stopPropagation();      // das Hauptmenü auf dem Smartphone bleibt offen
            setOpen(false);
            toggle.focus();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const buttons = [...list.querySelectorAll("button")];
            const step = event.key === "ArrowDown" ? 1 : -1;
            const index = buttons.indexOf(document.activeElement);
            buttons[index < 0 ? 0 : (index + step + buttons.length) % buttons.length].focus();
        }
    });

    menu.addEventListener("focusout", event => {
        if (event.relatedTarget && !menu.contains(event.relatedTarget)) setOpen(false);
    });

    document.addEventListener("click", event => {
        if (!menu.contains(event.target)) setOpen(false);
    });

    menu.append(toggle, list);

    return menu;
}

// Der Lehrkräfte-Bereich hat eine eigene Kopfzeile; auf allen anderen Seiten setzt js/site-nav.js das Menü ein.
const adminHeader = document.querySelector(".admin-header");

if (adminHeader) {
    const menu = createLanguageMenu();
    if (menu) adminHeader.querySelector("#admin-logout").before(menu);
}
