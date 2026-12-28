// Richtet die Seite in der gewählten Sprache ein und bietet die Sprachwahl an.
// Die Sprache selbst bestimmt js/t.js: Eine Klasseneinstellung hat Vorrang vor der eigenen Wahl,
// der Lehrkräfte-Bereich folgt immer der eigenen Wahl.
//
// Die Sprachwahl ist ein Aufklappmenü mit Flagge und Sprachname. Die Flaggen sind Bilddateien (icons/), weil
// Chrome und Edge unter Windows Flaggen-Emojis nicht anzeigen. Der Name steht immer dabei: Eine Flagge steht für
// ein Land, nicht für eine Sprache.
import { applyTranslations } from "./apply-i18n.js";
import { createDesignMenu } from "./design-choice.js";
import { createDropdown } from "./dropdown-menu.js";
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
function createLanguageMenu() {

    if (classLanguage) return null;

    const current = LANGUAGES.find(item => item.code === language()) ?? LANGUAGES[0];

    return createDropdown({
        className: "language-menu",
        toggleClass: "language-toggle",
        id: "language-list",
        name: () => "Sprache / Language / Idioma" + ": " + current.name,
        fill: node => label(node, current),
        entries: LANGUAGES.map(item => ({
            lang: item.code,
            data: { language: item.code },
            current: () => item === current,
            choose: () => {
                try { localStorage.setItem("heff-lang", item.code); } catch { return false; }
                location.reload();
                return false;
            },
            fill: node => label(node, item)
        }))
    }).menu;
}

// Design- und Sprachwahl nebeneinander
export function createHeaderMenus() {

    const menus = document.createElement("div");
    const languageMenu = createLanguageMenu();

    menus.className = "header-menus";
    menus.append(createDesignMenu());
    if (languageMenu) menus.append(languageMenu);

    return menus;
}

// Der Lehrkräfte-Bereich hat eine eigene Kopfzeile; auf allen anderen Seiten setzt js/site-nav.js die Menüs ein.
document.querySelector(".admin-header #admin-logout")?.before(createHeaderMenus());
