// Gemeinsame Bearbeitung im Standardmodell: Freigabelink erstellen, beitreten, Änderungen abgleichen.
//
// Ablauf: Eine Person erstellt einen Freigabelink (der Server legt eine Kopie des Projekts an). Wer den Link
// öffnet, arbeitet am selben Projekt. Jede Änderung wird als kleine Einzeländerung gesendet (js/collab-core.js),
// alle paar Sekunden holt jedes Gerät die Änderungen der anderen ab. Es gibt zwei Links:
//   Bearbeiten – ändern und mitarbeiten      Ansehen – nur lesen (eigene Änderungen werden verworfen)
// Wer offline weiterarbeitet, sendet seine Änderungen nach der Verbindung. Nur dieselben Felder können sich
// überschreiben (die spätere Änderung gewinnt), alles andere wird zusammengeführt.

import { api, serverAvailable } from "./server-config.js";
import { currentClass } from "./class-config.js";
import { diffProject, applyOps, repairView, describeOps } from "./collab-core.js";
import { peekProject, saveProject, scheduleSave } from "./storage.js";

const MEMBER = "heff-room";
const BASE = "heff-room-base";
const BACKUP = "heff-project-backup-before-room";

const POLL = 2000;
const POLL_HIDDEN = 10000;

const $ = id => document.getElementById(id);

// ----------------------------------------
// Merkzettel (Mitgliedschaft) und Ausgangsstand
// ----------------------------------------

const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

// Nur-Ansehen-Link: Eingabefelder sperren und deutlich kennzeichnen, damit Änderungen nicht still verworfen werden.
let viewOnlyObserver = null;

function lockInputs() {

    document.querySelectorAll("textarea, #destination, #baseline-year, #comparison-year, #score, .heff-score-grid button, [data-score]").forEach(node => {
        if (node.tagName === "BUTTON") node.disabled = true;
        else if (node.tagName === "SELECT") node.disabled = true;
        else node.readOnly = true;
        node.title = "Nur Ansicht: Dein Link erlaubt kein Bearbeiten.";
    });
}

function applyViewOnly() {

    const banner = document.getElementById("view-only-banner");

    if (!member || member.role === "edit") {
        banner?.remove();
        viewOnlyObserver?.disconnect();
        viewOnlyObserver = null;
        return;
    }

    if (!banner) {
        const node = document.createElement("p");
        node.id = "view-only-banner";
        node.setAttribute("role", "status");
        node.textContent = "Nur Ansicht: Mit diesem Link kannst du die Analyse ansehen, aber nicht ändern.";
        document.body.prepend(node);
    }

    lockInputs();

    if (!viewOnlyObserver) {
        viewOnlyObserver = new MutationObserver(() => lockInputs());
        viewOnlyObserver.observe(document.body, { childList: true, subtree: true });
    }
}

let member = read(MEMBER);                 // { id, key, role, version, viewKey?, editKey? }
let base = null;                           // letzter bekannter Serverstand (nur synchronisierte Felder)
let online = [];
let status = "";
let busy = false;
let timer = null;
let baseTimer = null;

const clientId = (() => {
    try {
        let id = sessionStorage.getItem("heff-client");
        if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, "0")).join("").slice(0, 12); sessionStorage.setItem("heff-client", id); }
        return id;
    } catch { return Math.random().toString(36).slice(2, 14); }
})();

// Nur die abgeglichenen Felder eines Projekts
const snapshot = project => structuredClone({
    destination: project.destination, description: project.description, baselineYear: project.baselineYear,
    criteriaSet: project.criteriaSet ?? "standard", symptomSelection: project.symptomSelection ?? [],
    baselineNotes: project.baselineNotes, timepoints: project.timepoints
});

function adopt(project, source) {

    project.destination = source.destination;
    project.description = source.description;
    project.baselineYear = source.baselineYear;
    project.criteriaSet = source.criteriaSet ?? "standard";
    project.symptomSelection = structuredClone(source.symptomSelection ?? []);
    project.baselineNotes = structuredClone(source.baselineNotes ?? {});
    project.timepoints = structuredClone(source.timepoints);

    repairView(project);
}

function saveBase() {

    clearTimeout(baseTimer);

    baseTimer = setTimeout(() => write(BASE, base), 700);
}

const headers = () => ({ "X-Room-Key": member.key });
const path = suffix => `/api/rooms/${member.id}${suffix}`;

// ----------------------------------------
// Abgleich
// ----------------------------------------

function setStatus(text) {

    status = text;
    render();
}

function changed(project, remoteOps) {

    scheduleSave(project);
    write(MEMBER, member);
    saveBase();

    if (remoteOps?.length) window.dispatchEvent(new CustomEvent("heff:remote-change", { detail: describeOps(remoteOps) }));
}

// Der Server hat zu viel verändert, als dass ein Abgleich möglich wäre (lange offline): Serverstand übernehmen,
// eigene noch nicht gesendete Änderungen anschließend wieder darüberlegen.
function rebase(project, server) {

    const mine = base ? diffProject(base, snapshot(project)) : [];

    adopt(project, server.project);

    base = snapshot(server.project);
    member.version = server.version;

    applyOps(project, mine);
    repairView(project);

    changed(project, [{ p: ["timepoints", "x", "year"] }]);
}

async function push(project, ops) {

    for (let i = 0; i < ops.length; i += 400) {

        const chunk = ops.slice(i, i + 400);

        const answer = await api(path("/ops"), { method: "POST", headers: headers(), body: { clientId, baseVersion: member.version, ops: chunk } });

        online = answer.online ?? online;

        if (answer.reset) { rebase(project, answer); return; }

        // Erst die Änderungen der anderen, dann die eigenen erneut: bei demselben Feld gewinnt die spätere (eigene)
        applyOps(project, answer.remote);
        applyOps(project, chunk);
        applyOps(base, answer.remote);
        applyOps(base, chunk);
        repairView(project);

        member.version = answer.version;

        changed(project, answer.remote);
    }
}

async function pull(project) {

    const answer = await api(path(`/ops?since=${member.version}&clientId=${encodeURIComponent(clientId)}`), { headers: headers() });

    online = answer.online ?? online;

    if (answer.reset) { rebase(project, answer); return; }

    if (answer.ops?.length) {
        applyOps(project, answer.ops);
        applyOps(base, answer.ops);
        repairView(project);
        changed(project, answer.ops);
    }

    member.version = answer.version;
    write(MEMBER, member);
}

async function tick() {

    if (busy || !member || !base) return;

    busy = true;

    try {

        const project = peekProject();
        const mine = diffProject(base, snapshot(project));

        if (member.role === "edit" && mine.length) {

            await push(project, mine);

        } else {

            // Nur Ansehen: eigene Änderungen werden nicht gesendet, sondern zurückgenommen
            if (member.role !== "edit" && mine.length) {
                adopt(project, base);
                changed(project, [{ p: ["timepoints", "x", "year"] }]);
                status = "Dieser Link erlaubt nur das Ansehen. Deine Änderung wurde nicht übernommen.";
            }

            await pull(project);
        }

        if (!status.startsWith("Dieser Link")) status = "";

    } catch (error) {

        if (error.status === 403 || error.status === 404) {

            leave(false);
            status = "Die Freigabe wurde beendet oder der Link ist nicht mehr gültig. Dein Projekt bleibt auf diesem Gerät erhalten.";

        } else {

            status = "Keine Verbindung zum Server. Deine Änderungen werden gesendet, sobald er wieder erreichbar ist.";
        }
    }

    busy = false;

    render();
}

function startSync() {

    clearInterval(timer);

    if (!member) return;

    const loop = () => { tick(); timer = setTimeout(loop, document.visibilityState === "hidden" ? POLL_HIDDEN : POLL); };

    clearTimeout(timer);
    timer = setTimeout(loop, 300);
}

function leave(clean = true) {

    clearTimeout(timer);

    member = null;
    base = null;
    online = [];

    write(MEMBER, null);
    write(BASE, null);

    document.documentElement.removeAttribute("data-collab-role");

    if (clean) status = "";

    render();
}

// ----------------------------------------
// Freigabe erstellen und beitreten
// ----------------------------------------

async function createRoom() {

    const project = peekProject();

    const answer = await api("/api/rooms", { method: "POST", body: { project, classSlug: currentClass()?.slug } });

    member = { id: answer.id, key: answer.editKey, role: "edit", version: answer.version, editKey: answer.editKey, viewKey: answer.viewKey };

    base = snapshot(project);

    write(MEMBER, member);
    write(BASE, base);

    startSync();
    render();
}

const linkFor = key => `${location.origin}${location.pathname.replace(/[^/]*$/, "")}index.html${currentClass() ? `?klasse=${currentClass().slug}` : ""}#raum=${member.id}.${key}`;

// Beitritt über einen Link: aktuelles Projekt sichern, Projekt der Freigabe übernehmen
async function join(id, key) {

    const answer = await api(`/api/rooms/${id}`, { headers: { "X-Room-Key": key } });

    write(BACKUP, peekProject());

    const project = structuredClone(answer.project);

    saveProject(project);

    member = { id, key, role: answer.role, version: answer.version, editKey: answer.role === "edit" ? key : undefined, viewKey: answer.viewKey };

    write(MEMBER, member);
    write(BASE, snapshot(project));

    history.replaceState(null, "", location.pathname + location.search);
    location.reload();
}

// ----------------------------------------
// Oberfläche
// ----------------------------------------

let button = null;

function render() {

    if (button) {

        const people = online.length > 1 ? ` · ${online.length} online` : "";

        button.textContent = member ? `Zusammenarbeit${member.role === "edit" ? "" : " (Ansehen)"}${people}` : "Zusammenarbeit";
        button.classList.toggle("collab-active", !!member);
    }

    if (member) document.documentElement.dataset.collabRole = member.role;

    applyViewOnly();

    const dialog = $("collab-dialog");

    if (dialog?.open) fill(dialog);
}

function el(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent?.appendChild(node);
    return node;
}

function linkRow(parent, label, url) {

    const row = el("div", "collab-link", parent);
    const id = `collab-link-${label.replace(/\W/g, "")}`;
    const caption = el("label", null, row, label);
    const input = el("input", null, row);
    const copy = el("button", null, row, "Link kopieren");

    caption.htmlFor = id;
    input.id = id;
    input.type = "text";
    input.readOnly = true;
    input.value = url;
    input.addEventListener("focus", () => input.select());

    copy.type = "button";
    copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(url); copy.textContent = "Kopiert ✓"; setTimeout(() => { copy.textContent = "Link kopieren"; }, 1500); }
        catch { input.select(); }
    });
}

function fill(dialog) {

    const body = dialog.querySelector(".collab-body");

    body.replaceChildren();

    const message = el("p", "collab-message", body);

    message.setAttribute("role", "status");
    message.textContent = status;
    message.hidden = !status;

    if (!member) {

        el("p", null, body, "Mit einem Freigabelink arbeiten mehrere Personen gleichzeitig am selben Projekt, zum Beispiel eine Gruppe in der Klasse. Änderungen erscheinen bei allen nach wenigen Sekunden.");

        const notice = el("div", "collab-notice", body);

        el("strong", null, notice, "Datenschutz: ");
        notice.append("Beim Erstellen wird eine Kopie des Projekts auf dem Server gespeichert. Jeder, der den Link kennt, kann das Projekt sehen (und mit dem Bearbeiten-Link ändern). Bitte keine Namen von Personen eintragen und den Link nur an die Gruppe weitergeben. Die Freigabe wird nach 90 Tagen ohne Nutzung automatisch gelöscht.");

        const create = el("button", "button-primary", body, "Freigabelink erstellen");

        create.type = "button";
        create.addEventListener("click", async () => {
            create.disabled = true;
            try { await createRoom(); status = ""; } catch (error) { status = error.message; }
            render();
            fill(dialog);
        });

        return;
    }

    el("p", null, body, member.role === "edit"
        ? "Du arbeitest in einem gemeinsamen Projekt und kannst bearbeiten."
        : "Du siehst ein gemeinsames Projekt. Mit diesem Link kannst du nur lesen.");

    el("p", "muted", body, online.length > 1 ? `Gerade aktiv: ${online.length} Personen.` : "Gerade aktiv: nur du.");

    if (member.editKey) linkRow(body, "Link zum Bearbeiten (für die Gruppe)", linkFor(member.editKey));
    if (member.viewKey) linkRow(body, "Link zum Ansehen (nur lesen)", linkFor(member.viewKey));

    if (!member.editKey && member.role === "edit") linkRow(body, "Link zum Bearbeiten", linkFor(member.key));

    const actions = el("div", "collab-actions", body);

    const stop = el("button", null, actions, "Zusammenarbeit beenden");

    stop.type = "button";
    stop.title = "Dieses Gerät trennt sich von der Freigabe. Das Projekt bleibt hier erhalten, die Freigabe bleibt für andere bestehen.";
    stop.addEventListener("click", () => { leave(); fill(dialog); });

    if (member.role === "edit") {

        const remove = el("button", "heff-danger", actions, "Freigabe auf dem Server löschen");

        remove.type = "button";
        remove.addEventListener("click", async () => {

            if (!confirm("Die Freigabe wird für alle beendet und vom Server gelöscht. Das Projekt bleibt auf den Geräten erhalten. Fortfahren?")) return;

            try { await api(path(""), { method: "DELETE", headers: headers() }); leave(); status = "Die Freigabe wurde gelöscht."; } catch (error) { status = error.message; }

            fill(dialog);
        });
    }
}

function openDialog() {

    document.getElementById("collab-dialog")?.remove();

    const dialog = document.createElement("dialog");

    dialog.id = "collab-dialog";
    dialog.className = "heff-tool-dialog";
    dialog.setAttribute("aria-labelledby", "collab-title");

    const heading = el("div", "heff-tool-heading", dialog);
    const title = el("h2", null, heading, "Zusammenarbeit");
    const close = el("button", null, heading, "Schließen");

    title.id = "collab-title";
    close.type = "button";
    close.addEventListener("click", () => dialog.close());

    el("div", "heff-tool-form collab-body", dialog);

    dialog.addEventListener("close", () => dialog.remove());
    document.body.appendChild(dialog);

    fill(dialog);
    dialog.showModal();
}

// Einladung über einen Link (…#raum=<Raum>.<Schlüssel>)
async function handleInvitation() {

    const match = /^#raum=([\w-]{6,40})\.([\w-]{6,60})$/.exec(location.hash);

    if (!match) return;

    const [, id, key] = match;

    // Gleiche Freigabe schon verbunden: nur den Link aus der Adresse entfernen
    if (member?.id === id) { history.replaceState(null, "", location.pathname + location.search); return; }

    document.getElementById("collab-invite")?.remove();

    const dialog = document.createElement("dialog");

    dialog.id = "collab-invite";
    dialog.className = "heff-tool-dialog";
    dialog.setAttribute("aria-labelledby", "collab-invite-title");

    const heading = el("div", "heff-tool-heading", dialog);

    el("h2", null, heading, "Einladung zur Zusammenarbeit").id = "collab-invite-title";

    const body = el("div", "heff-tool-form", dialog);
    const info = el("p", null, body, "Prüfe die Einladung …");
    const actions = el("div", "collab-actions", body);

    const accept = el("button", "button-primary", actions, "Beitreten");
    const decline = el("button", null, actions, "Nicht beitreten");

    accept.type = decline.type = "button";
    accept.disabled = true;

    decline.addEventListener("click", () => { history.replaceState(null, "", location.pathname + location.search); dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove());

    document.body.appendChild(dialog);
    dialog.showModal();

    try {

        const answer = await api(`/api/rooms/${id}`, { headers: { "X-Room-Key": key } });

        info.textContent = `Du wurdest zu dem gemeinsamen Projekt „${answer.project.destination || "Unbenannte Destination"}“ eingeladen (${answer.role === "edit" ? "mit Bearbeitungsrechten" : "nur Ansehen"}). Wenn du beitrittst, wird dein bisheriges Projekt auf diesem Gerät ersetzt. Eine Sicherungskopie bleibt im Browser gespeichert.`;

        accept.disabled = false;
        accept.addEventListener("click", async () => {
            accept.disabled = true;
            try { await join(id, key); } catch (error) { info.textContent = error.message; }
        });

    } catch (error) {

        info.textContent = error.status === 404 || error.status === 403
            ? "Diese Einladung ist ungültig oder die Freigabe wurde beendet."
            : error.message;
    }
}

async function init() {

    if (!(await serverAvailable())) return;

    // Schaltfläche in der Kopfzeile (neben „Meine Destinationen“)
    const header = document.querySelector(".header");

    if (header) {

        button = document.createElement("button");

        button.type = "button";
        button.id = "collab-button";
        button.dataset.feature = "collab";
        button.textContent = "Zusammenarbeit";
        button.addEventListener("click", openDialog);

        const reset = [...header.querySelectorAll("button")].find(item => /zurücksetzen/i.test(item.textContent));

        if (reset) reset.before(button); else header.appendChild(button);
    }

    await handleInvitation();

    if (member) {

        base = read(BASE);

        // Kein gemerkter Ausgangsstand: Serverstand übernehmen (so werden Änderungen anderer nie überschrieben)
        if (!base) {
            try {
                const answer = await api(path(""), { headers: headers() });
                const project = peekProject();
                adopt(project, answer.project);
                base = snapshot(answer.project);
                member.version = answer.version;
                changed(project, [{ p: ["timepoints", "x", "year"] }]);
            } catch (error) {
                if (error.status === 403 || error.status === 404) leave(false);
            }
        }

        startSync();
    }

    render();

    window.addEventListener("pagehide", () => { if (base) write(BASE, base); if (member) write(MEMBER, member); });
}

init();
