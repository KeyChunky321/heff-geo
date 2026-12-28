// Gemeinsamer Rahmen für ALLE Seiten: Sprunglink, Kopfzeile mit Hauptnavigation, Fußbereich.
// Die Seitenstruktur steht in site-map.js. Hier wird sie nur dargestellt.
//
// Aufbau der Hauptnavigation:
//   Werkzeuge:  Standardmodell · Individualmodell · Eigene Netzdiagramme
//   Hilfe:      Anleitung
//   Hintergrund (Aufklappmenü): Über das Modell · Methodik · Kriterien · Grenzen
//   Sprachwahl  (Aufklappmenü): ganz rechts, auf kleinen Bildschirmen oben im Menü (js/page-language.js)
// Auf kleinen Bildschirmen öffnet die Schaltfläche „Menü“ dieselbe Navigation als Liste.

import {
    TOOLS,
    GUIDE_PAGE,
    BACKGROUND,
    FOOTER_LINKS,
    currentFile
} from "./site-map.js";
import { t } from "./t.js";
import { createLanguageMenu } from "./page-language.js";

import { PAGE_FEATURES } from "./class-features.js";

const current = currentFile();

function create(tag, className, text) {

    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;

    return node;
}

// Link mit Kennzeichnung der aktuellen Seite.

function pageLink(page, { withDescription = false } = {}) {

    const link = create("a");

    link.href = "./" + page.file;

    link.append(create("span", "site-nav-label", page.name));

    if (withDescription && page.description) {
        link.append(create("span", "site-nav-description", page.description));
    }

    if (page.file === current) {
        link.setAttribute("aria-current", "page");
    }

    return link;
}

function linkList(pages, options) {

    const list = create("ul");

    pages.forEach(page => {

        const item = create("li");
        item.dataset.page = page.file;

        // Klassen-Einstellungen: Lehrkräfte können einzelne Seiten ausblenden (js/class-config.js)
        if (PAGE_FEATURES[page.file]) item.dataset.feature = PAGE_FEATURES[page.file];

        item.append(pageLink(page, options));
        list.append(item);
    });

    return list;
}

function section(className, headingText) {

    const node = create("div", "site-nav-section " + className);

    node.append(create("p", "site-nav-heading", headingText));

    return node;
}

// ----------------------------------------
// Kopfzeile
// ----------------------------------------

function buildHeader() {

    const header = create("header", "site-header");
    const inner = create("div", "site-header-inner");

    const brand = create("a", "site-brand", t("common.appName"));

    brand.href = "./index.html";
    brand.title = t("nav.home");

    // Menü-Schaltfläche (nur auf kleinen Bildschirmen sichtbar)

    const toggle = create("button", "site-nav-toggle");

    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "site-nav-panel");

    toggle.innerHTML = `
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none"
             stroke="currentColor" stroke-width="1.8"
             stroke-linecap="round" aria-hidden="true">
            <path d="M4 6 H20"/><path d="M4 12 H20"/><path d="M4 18 H20"/>
        </svg>
        <span>${t("nav.menu")}</span>
    `;

    // Navigation

    const nav = create("nav", "site-nav");

    nav.id = "site-nav-panel";
    nav.setAttribute("aria-label", t("nav.main"));

    const tools = section("site-nav-tools", t("nav.tools"));

    tools.append(linkList(TOOLS, { withDescription: true }));

    const help = section("site-nav-help", t("nav.help"));

    // Ist die Anleitung für die Klasse ausgeblendet, verschwindet auch die Überschrift „Hilfe“ (sonst bliebe sie leer).
    if (PAGE_FEATURES[GUIDE_PAGE.file]) help.dataset.feature = PAGE_FEATURES[GUIDE_PAGE.file];

    help.append(linkList([GUIDE_PAGE]));

    const background = section("site-nav-dropdown", t("nav.background"));
    background.dataset.feature = "background";

    const dropdownToggle = create("button", "site-nav-dropdown-toggle");

    dropdownToggle.type = "button";
    dropdownToggle.id = "site-nav-background-toggle";
    dropdownToggle.setAttribute("aria-expanded", "false");
    dropdownToggle.setAttribute("aria-controls", "site-nav-background");
    dropdownToggle.append(
        create("span", "", t("nav.background")),
        create("span", "site-nav-chevron", "▾")
    );

    const backgroundList = linkList(BACKGROUND, { withDescription: true });

    backgroundList.id = "site-nav-background";

    if (BACKGROUND.some(page => page.file === current)) {
        dropdownToggle.dataset.current = "true";
    }

    background.append(dropdownToggle, backgroundList);

    nav.append(tools, help, background);

    const languageMenu = createLanguageMenu();

    if (languageMenu) nav.append(languageMenu);

    inner.append(brand, toggle, nav);
    header.append(inner);

    // ---- Verhalten ----

    const setPanel = open => {

        header.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    };

    const setDropdown = open => {

        background.classList.toggle("is-open", open);
        dropdownToggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", () => {
        setPanel(!header.classList.contains("is-open"));
    });

    dropdownToggle.addEventListener("click", () => {
        setDropdown(!background.classList.contains("is-open"));
    });

    // Escape schließt zuerst das Aufklappmenü, dann das Menü auf kleinen Bildschirmen.

    document.addEventListener("keydown", event => {

        if (event.key !== "Escape") return;

        if (background.classList.contains("is-open")) {

            setDropdown(false);
            dropdownToggle.focus();

        } else if (header.classList.contains("is-open")) {

            setPanel(false);
            toggle.focus();
        }
    });

    // Klick außerhalb schließt Aufklappmenü und Menü.

    document.addEventListener("click", event => {

        if (!background.contains(event.target)) setDropdown(false);
        if (!header.contains(event.target)) setPanel(false);
    });

    // Verlässt der Tastaturfokus das Aufklappmenü, schließt es sich.

    background.addEventListener("focusout", event => {

        if (event.relatedTarget && !background.contains(event.relatedTarget)) {
            setDropdown(false);
        }
    });

    // Beim Vergrößern des Fensters das Menü zurücksetzen.

    window.matchMedia("(min-width: 1001px)").addEventListener("change", () => {
        setPanel(false);
        setDropdown(false);
    });

    return header;
}

// ----------------------------------------
// Fußbereich
// ----------------------------------------

function buildFooter() {

    const footer = create("footer", "site-footer");
    const inner = create("div", "site-footer-inner");

    inner.append(create(
        "p",
        "site-footer-title",
        t("nav.appSubtitle")
    ));

    const nav = create("nav");

    nav.setAttribute("aria-label", t("nav.more"));

    nav.append(linkList([GUIDE_PAGE, ...FOOTER_LINKS]));

    inner.append(nav);
    footer.append(inner);

    return footer;
}

// ----------------------------------------
// Einbau in die Seite
// ----------------------------------------

function mount() {

    if (document.querySelector(".site-header")) return;

    // Zielmarke für den Sprunglink

    const main = document.querySelector("main");

    if (main) {
        main.id ||= "main-content";
        main.tabIndex = -1;
    }

    const skip = create("a", "skip-link", t("nav.skip"));

    skip.href = "#" + (main?.id || "main-content");

    document.body.prepend(buildHeader());
    document.body.prepend(skip);

    // Alten Fußbereich ersetzen, falls eine Seite noch einen eigenen hat.

    document.querySelectorAll("body > footer:not(.site-footer)")
        .forEach(footer => footer.remove());

    document.body.append(buildFooter());

    document.body.classList.add("has-site-header");
}

mount();

// Klassen-Einstellungen der Lehrkraft (blendet Funktionen aus, falls eine Klasse gewählt ist)
import "./class-config.js";
