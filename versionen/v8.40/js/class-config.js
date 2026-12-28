import { locale } from "./locale.js";
import { currentClass } from "./language.js";
// Klassen-Einstellungen der Lehrkraft: blendet Funktionen aus, zeigt eine Mitteilung und kann eine Vorlage laden.
//
// Eine Klasse wird über den Link /k/<name> (oder ?klasse=<name>) betreten und danach im Browser gemerkt, auch
// beim Wechsel zwischen den Seiten. Ohne Server oder ohne Klasse passiert nichts.
// Die Einstellungen kommen vom Server (/api/class/<name>) und werden für den Offline-Fall zwischengespeichert.

import { api, serverAvailable } from "./server-config.js";
import { createStyleSheet } from "./dom-style.js";
import { PAGE_FEATURES, hiddenKeys } from "./class-features.js";
import { currentFile } from "./site-map.js";
import { t } from "./t.js";

const KEY = "heff-class";
const CACHE = "heff-class-config";
const SLUG = /^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/;

const html = document.documentElement;
const sheet = createStyleSheet();

let resolveReady;

// Wird fertig, sobald die Einstellungen angewendet sind (oder klar ist, dass es keine gibt).
export const classReady = new Promise(resolve => { resolveReady = resolve; });

function store(key, value) {
    try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* ignorieren */ }
}

function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}

export { currentClass };

// Klasse verlassen: Merkzettel löschen, Seite neu laden
export function leaveClass() {

    store(KEY, null);
    store(CACHE, null);

    const url = new URL(location.href);

    url.searchParams.delete("klasse");

    location.replace(url.pathname + url.search);
}

function banner(config) {

    document.getElementById("class-banner")?.remove();

    const main = document.querySelector("main");

    if (!main) return;

    const node = document.createElement("aside");

    node.id = "class-banner";
    node.className = "class-banner";
    node.setAttribute("aria-label", t("classes.notice"));

    const title = document.createElement("strong");

    title.textContent = t("classes.classLabel", { config: config.name });
    node.appendChild(title);

    if (config.banner) {
        const text = document.createElement("span");
        text.textContent = config.banner;
        node.appendChild(text);
    }

    const leave = document.createElement("button");

    leave.type = "button";
    leave.textContent = t("classes.leaveClass");
    leave.addEventListener("click", () => {
        if (confirm(t("classes.settingsUnavailable"))) leaveClass();
    });

    // Abgabe an die Lehrkraft (nur Standardmodell-Startseite): sendet eine Kopie des Projekts ohne Namen.
    if (/(^|\/)(index\.html)?$/.test(location.pathname)) {

        const submit = document.createElement("button");
        const status = document.createElement("span");

        submit.type = "button";
        submit.className = "class-submit button-primary";
        submit.textContent = t("classes.submitToTeacher");
        status.setAttribute("role", "status");

        submit.addEventListener("click", async () => {

            if (!confirm(t("classes.copyOfProject"))) return;

            const keyName = `heff-submit-key-${config.slug}`;
            let key = read(keyName);

            if (!key) {
                key = Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, "0")).join("");
                store(keyName, key);
            }

            const teamName = `heff-submit-team-${config.slug}`;
            const team = prompt(t("classes.teamCode"), read(teamName) ?? "")?.trim();

            if (!team) return;
            store(teamName, team);

            submit.disabled = true;
            status.textContent = t("classes.sending");

            try {
                const { peekProject } = await import("./storage.js");
                await api(`/api/class/${config.slug}/submit`, { method: "POST", body: { key, team, project: peekProject() } });
                status.textContent = t("classes.submittedAt", { time: new Date().toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" }) });
            } catch (error) {
                status.textContent = t("classes.submissionFailed", { message: error.message });
            }

            submit.disabled = false;
        });

        node.append(submit, status);

        // Rückmeldung der Lehrkraft zur eigenen Abgabe
        const key = read(`heff-submit-key-${config.slug}`);

        if (key) {
            api(`/api/class/${config.slug}/feedback`, { method: "POST", body: { key } }).then(({ feedback }) => {
                if (!feedback) return;
                const note = document.createElement("p");
                note.className = "class-note";
                note.textContent = t("classes.teacherFeedback", { feedback });
                node.append(note);
            }).catch(() => { /* ohne Server keine Rückmeldung */ });
        }
    }

    node.appendChild(leave);

    if (config.material) {
        const box = document.createElement("details");
        const text = document.createElement("p");
        const title = document.createElement("summary");
        box.className = text.className = "class-note";
        title.textContent = t("classes.classMaterial");
        // Nur http(s)-Adressen werden zu Links, alles andere bleibt reiner Text
        config.material.split(/(https?:\/\/[^\s<>"]+)/).forEach((part, i) => {
            if (!(i % 2)) return text.append(part);
            const link = document.createElement("a");
            link.href = link.textContent = part;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            text.append(link);
        });
        box.append(title, text);
        node.append(box);
    }

    main.prepend(node);
}

// Hinweis anstelle einer ausgeblendeten Seite. Der eigentliche Inhalt bleibt im Dokument (nur versteckt),
// damit die Skripte der Seite ihre Elemente weiterhin finden und keine Fehler melden.
function blockedNotice(show) {

    document.getElementById("class-blocked")?.remove();

    if (!show) { html.removeAttribute("data-class-blocked"); return; }

    const main = document.querySelector("main");

    if (!main) return;

    const note = document.createElement("section");

    note.id = "class-blocked";
    note.className = "panel";

    const title = document.createElement("h1");
    const text = document.createElement("p");
    const link = document.createElement("a");

    title.textContent = t("classes.pageNotEnabled");
    text.textContent = `${t("classes.pageHidden")} `;
    link.href = "index.html";
    link.textContent = t("classes.toStandardModel");
    text.appendChild(link);
    note.append(title, text);

    html.dataset.classBlocked = "";

    const banner = document.getElementById("class-banner");

    banner ? banner.after(note) : main.prepend(note);
}

// Gilt für die aktuelle Seite ein Schalter, der ausgeblendet ist?
const pageBlocked = hidden => hidden.includes(PAGE_FEATURES[currentFile()]);

// Dateien der Seiten, die für die gemerkte Klasse ausgeblendet sind (leer ohne Klasse).
// Wird für Verweise im Seiteninhalt gebraucht („Weiterlesen“), damit sie nicht auf gesperrte Seiten zeigen.
export function hiddenPageFiles() {

    const hidden = hiddenKeys(currentClass()?.features);

    return Object.entries(PAGE_FEATURES).filter(([, key]) => hidden.includes(key)).map(([file]) => file);
}

function apply(config) {

    const hidden = hiddenKeys(config.features);

    html.dataset.hide = hidden.join(" ");
    html.dataset.tourAuto = config.tourAuto === false ? "off" : "on";

    // Alles mit data-feature="<Schlüssel>" verschwindet (auch später erzeugte Elemente).
    // Bei einer ausgeblendeten Seite wird außerdem der Seiteninhalt hinter dem Hinweis versteckt.
    sheet.textContent = [
        ...hidden.map(key => `[data-feature~="${key}"] { display: none !important; }`),
        "html[data-class-blocked] main > :not(#class-banner):not(#class-blocked) { display: none !important; }"
    ].join("\n");

    banner(config);
    blockedNotice(pageBlocked(hidden));

    window.dispatchEvent(new CustomEvent("heff:class-config", { detail: config }));
}

function clear() {

    html.removeAttribute("data-hide");
    html.removeAttribute("data-tour-auto");
    sheet.textContent = "";
    document.getElementById("class-banner")?.remove();
    blockedNotice(false);

    window.dispatchEvent(new CustomEvent("heff:class-config", { detail: null }));
}

// Der Link der Klasse gilt nicht mehr (beendet oder abgelaufen): kurzer Hinweis, sonst arbeitet die Seite normal weiter.
function endedNotice(message) {

    const main = document.querySelector("main");

    if (!main || document.getElementById("class-ended")) return;

    const node = document.createElement("aside");
    const text = document.createElement("span");
    const close = document.createElement("button");

    node.id = "class-ended";
    node.className = "class-banner";
    node.setAttribute("role", "status");
    text.textContent = message || t("classes.linkInactive");
    close.type = "button";
    close.textContent = "OK";
    close.addEventListener("click", () => node.remove());
    node.append(text, close);
    main.prepend(node);
}

// Vorlage der Lehrkraft laden, wenn das eigene Projekt noch leer ist (einmal pro Klasse und Browser)
async function applyTemplate(config) {

    if (!config.hasTemplate || !/(^|\/)(index\.html)?$/.test(location.pathname)) return;

    const flag = `heff-class-template-${config.slug}`;

    // Beim Beitritt zu einer Freigabe nie die Klassenvorlage über das Gruppenprojekt legen
    if (read(flag) || location.hash.startsWith("#raum=") || read("heff-room")) return;

    const [{ peekProject, saveProject }, { importProject }] = await Promise.all([import("./storage.js"), import("./export.js")]);

    const current = peekProject();
    const empty = !current.destination?.trim() &&
        current.timepoints.every(tp => Object.values(tp.assessments).every(a => !Number.isInteger(a.value) && !a.justification && !a.situation));

    store(flag, empty ? "applied" : "skipped");

    if (!empty) return;

    try {

        const template = await importProject(new Blob([JSON.stringify(await api(`/api/class/${config.slug}/template`))]));

        if (saveProject(template)) location.reload();

    } catch (error) {
        console.warn(t("classes.templateLoadFailed"), error.message);
        store(flag, null);
    }
}

async function start() {

    const requested = new URLSearchParams(location.search).get("klasse");

    if (requested && SLUG.test(requested)) {
        if (read(KEY) !== requested) store(CACHE, null);
        store(KEY, requested);
    }

    const slug = read(KEY);

    if (!slug || !SLUG.test(slug)) { resolveReady(null); return; }

    // Sofort mit den gemerkten Einstellungen arbeiten, damit nichts aufblitzt
    const cached = currentClass();

    if (cached) apply(cached);

    if (cached) resolveReady(cached);

    if (!(await serverAvailable())) { resolveReady(cached); return; }

    try {

        const config = await api(`/api/class/${slug}`);

        const before = currentClass()?.language ?? "";
        store(CACHE, JSON.stringify(config));
        if ((config.language ?? "") !== before) location.reload();
        apply(config);
        resolveReady(config);

        await applyTemplate(config);

    } catch (error) {

        if (error.status === 404 || error.status === 410) {
            // Klasse gibt es nicht (mehr) oder ist beendet: alles zurücksetzen
            store(KEY, null);
            store(CACHE, null);
            clear();
            if (error.status === 410) endedNotice(error.message);
        }

        resolveReady(error.status === 404 || error.status === 410 ? null : cached);
    }
}

start();
