// Lehrkräfte-Bereich: Klassen anlegen, Funktionen ein- und ausblenden, Links teilen.
// Der Zugang ist durch ein Passwort geschützt (auf dem Server in HEFF_ADMIN_PASSWORD festgelegt).

import { api, serverAvailable } from "./server-config.js";
import { FEATURE_GROUPS, FEATURE_KEYS, PRESETS, defaultFeatures, slugify, validSlug } from "./class-features.js";
import { importProject } from "./export.js";

const $ = id => document.getElementById(id);

let token = "";

try { token = sessionStorage.getItem("heff-admin-token") ?? ""; } catch { token = ""; }

const auth = () => ({ Authorization: "Bearer " + token });

function message(text, error = false) {

    const box = $("admin-message");

    box.textContent = text;
    box.hidden = !text;
    box.classList.toggle("is-error", error);
}

function create(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent?.appendChild(node);
    return node;
}

function show(which) {

    $("admin-login").hidden = which !== "login";
    $("admin-panel").hidden = which !== "panel";
    $("admin-logout").hidden = which !== "panel";
}

async function login() {

    const password = $("admin-password").value;

    if (!password) return;

    $("admin-login-button").disabled = true;

    try {

        const result = await api("/api/admin/login", { method: "POST", body: { password } });

        token = result.token;

        try { sessionStorage.setItem("heff-admin-token", token); } catch { /* ignorieren */ }

        $("admin-password").value = "";
        message("");

        await loadClasses();

    } catch (error) {

        message(error.message, true);

    } finally {

        $("admin-login-button").disabled = false;
    }
}

// Lokal abmelden (Token vergessen, Anmeldeseite zeigen)
function signOut(text, error = false) {

    token = "";

    try { sessionStorage.removeItem("heff-admin-token"); } catch { /* ignorieren */ }

    show("login");
    message(text, error);
}

async function logout() {

    // Das Token auch auf dem Server ungültig machen (schlägt der Aufruf fehl, wird trotzdem abgemeldet)
    try { await api("/api/admin/logout", { method: "POST", body: {}, headers: auth() }); } catch { /* ignorieren */ }

    signOut("Du bist abgemeldet.");
}

const classLink = slug => `${location.origin}/k/${slug}`;

async function copy(text, button) {

    try {
        await navigator.clipboard.writeText(text);
        const old = button.textContent;
        button.textContent = "Kopiert ✓";
        setTimeout(() => { button.textContent = old; }, 1600);
    } catch {
        message("Kopieren war nicht möglich. Markiere den Link und kopiere ihn von Hand.", true);
    }
}

function classCard(entry) {

    const card = create("article", "panel admin-class", null);
    const head = create("div", "admin-class-head", card);

    create("h3", null, head, entry.name);
    create("span", "muted", head, `Adresse: ${entry.slug}`);

    if (!entry.active) create("span", "admin-badge is-off", head, "pausiert");
    else if (entry.expired) create("span", "admin-badge is-off", head, "abgelaufen");
    else create("span", "admin-badge", head, "aktiv");

    // Link zum Teilen
    const row = create("div", "admin-link-row", card);
    const label = create("label", "visually-hidden", row, `Link für ${entry.name}`);
    const input = create("input", null, row);

    input.type = "text";
    input.readOnly = true;
    input.value = classLink(entry.slug);
    input.id = `link-${entry.slug}`;
    label.htmlFor = input.id;
    input.addEventListener("focus", () => input.select());

    const copyButton = create("button", null, row, "Link kopieren");
    const preview = create("a", null, row, "Vorschau als Schüler");

    copyButton.type = "button";
    copyButton.addEventListener("click", () => copy(input.value, copyButton));
    preview.href = `/k/${entry.slug}`;
    preview.target = "_blank";
    preview.rel = "noopener";

    // Name, Zugang und Gültigkeit
    const nameLabel = create("label", null, card, "Name der Klasse");
    const name = create("input", null, card);

    name.type = "text";
    name.maxLength = 60;
    name.value = entry.name;
    name.id = `name-${entry.slug}`;
    nameLabel.htmlFor = name.id;

    const activeLine = create("label", "admin-check", card);
    const active = create("input", null, activeLine);

    active.type = "checkbox";
    active.checked = entry.active !== false;
    create("span", null, activeLine, "Link ist aktiv (zum Pausieren abwählen, z. B. nach der Unterrichtsreihe)");

    const expiresLabel = create("label", null, card, "Link gültig bis einschließlich (optional)");
    const expires = create("input", null, card);

    expires.type = "date";
    expires.value = entry.expires ?? "";
    expires.id = `expires-${entry.slug}`;
    expiresLabel.htmlFor = expires.id;

    create("p", "muted", card, "Danach arbeiten Schülerinnen und Schüler normal weiter, sehen aber keine Einstellungen der Klasse mehr. Ihre Projekte bleiben in ihrem Browser.");

    // Einstellungen
    const features = { ...defaultFeatures(), ...entry.features };
    const boxes = new Map();

    const presets = create("div", "admin-presets", card);

    create("span", "muted", presets, "Voreinstellung:");

    PRESETS.forEach(preset => {
        const button = create("button", null, presets, preset.name);
        button.type = "button";
        button.addEventListener("click", () => boxes.forEach((box, key) => { box.checked = !preset.hide.includes(key); }));
    });

    const groups = create("div", "admin-groups", card);

    FEATURE_GROUPS.forEach(group => {

        const set = create("fieldset", null, groups);

        create("legend", null, set, group.title);

        group.items.forEach(item => {
            const line = create("label", null, set);
            const box = create("input", null, line);
            box.type = "checkbox";
            box.checked = features[item.key] !== false;
            boxes.set(item.key, box);
            create("span", null, line, item.label);
        });
    });

    // Mitteilung und Rundgang
    const bannerLabel = create("label", null, card, "Mitteilung an die Klasse (erscheint oben auf der Seite)");
    const banner = create("textarea", null, card);

    banner.rows = 2;
    banner.maxLength = 500;
    banner.value = entry.banner ?? "";
    banner.id = `banner-${entry.slug}`;
    bannerLabel.htmlFor = banner.id;

    const tourLine = create("label", "admin-check", card);
    const tour = create("input", null, tourLine);

    tour.type = "checkbox";
    tour.checked = entry.tourAuto !== false;
    create("span", null, tourLine, "Rundgang beim ersten Besuch automatisch starten");

    // Vorlage
    const template = create("div", "admin-template", card);

    create("p", null, template, entry.hasTemplate
        ? `Vorlage hinterlegt (${entry.templateName || "ohne Namen"}): Neue Schülerinnen und Schüler starten mit diesem Projekt (nur wenn sie noch nichts eingetragen haben).`
        : "Optional: Eine Projektdatei als Vorlage hinterlegen (zum Beispiel mit vorgegebener Destination und Jahren).");

    const fileLabel = create("label", null, template, "Projektdatei (.json) auswählen");
    const file = create("input", null, template);

    file.type = "file";
    file.accept = ".json,application/json";
    file.id = `template-${entry.slug}`;
    fileLabel.htmlFor = file.id;

    let newTemplate;      // undefined = unverändert, null = entfernen, Objekt = neue Vorlage

    file.addEventListener("change", async () => {

        try {
            newTemplate = await importProject(file.files[0]);
            message(`Vorlage „${newTemplate.destination || "ohne Namen"}“ ausgewählt. Mit „Speichern“ wird sie übernommen.`);
        } catch (error) {
            newTemplate = undefined;
            file.value = "";
            message("Die Datei ist keine gültige HEFF-Projektdatei: " + error.message, true);
        }
    });

    if (entry.hasTemplate) {
        const remove = create("button", null, template, "Vorlage entfernen");
        remove.type = "button";
        remove.addEventListener("click", () => { newTemplate = null; message("Die Vorlage wird mit „Speichern“ entfernt."); });
    }

    // Aktionen
    const actions = create("div", "admin-actions", card);
    const save = create("button", "button-primary", actions, "Speichern");
    const duplicate = create("button", null, actions, "Klasse duplizieren");
    const del = create("button", "heff-danger", actions, "Klasse löschen");

    save.type = duplicate.type = del.type = "button";

    save.addEventListener("click", async () => {

        const body = {
            name: name.value,
            active: active.checked,
            expires: expires.value || null,
            features: Object.fromEntries(FEATURE_KEYS.map(key => [key, boxes.get(key).checked])),
            banner: banner.value,
            tourAuto: tour.checked
        };

        if (newTemplate !== undefined) body.template = newTemplate;

        save.disabled = true;

        try {
            await api(`/api/admin/classes/${entry.slug}`, { method: "PUT", body, headers: auth() });
            message(`„${entry.name}“ wurde gespeichert. Die Änderungen gelten sofort für alle Schülerinnen und Schüler der Klasse.`);
            await loadClasses();
        } catch (error) {
            handleError(error);
        }

        save.disabled = false;
    });

    duplicate.addEventListener("click", async () => {

        // Name der Kopie: „… (Kopie)“, bei Bedarf mit Zahl
        for (let number = 1; number <= 9; number++) {

            const copyName = `${entry.name} (Kopie${number > 1 ? " " + number : ""})`.slice(0, 60);

            try {
                const { class: copy } = await api("/api/admin/classes", { method: "POST", body: { name: copyName, copyFrom: entry.slug }, headers: auth() });
                message(`„${copy.name}“ wurde angelegt (Link: ${classLink(copy.slug)}). Name und Einstellungen kannst du jetzt anpassen.`);
                await loadClasses();
                return;
            } catch (error) {
                if (error.status !== 409) { handleError(error); return; }
            }
        }

        message("Es gibt schon zu viele Kopien dieser Klasse. Bitte eine löschen oder umbenennen.", true);
    });

    del.addEventListener("click", async () => {

        if (!confirm(`Klasse „${entry.name}“ wirklich löschen? Der Link funktioniert danach nicht mehr.`)) return;

        try {
            await api(`/api/admin/classes/${entry.slug}`, { method: "DELETE", headers: auth() });
            message(`„${entry.name}“ wurde gelöscht.`);
            await loadClasses();
        } catch (error) {
            handleError(error);
        }
    });

    return card;
}

function handleError(error) {

    if (error.status === 401) {
        signOut("Die Anmeldung ist abgelaufen. Bitte neu anmelden.", true);
        return;
    }

    message(error.message, true);
}

async function loadClasses() {

    try {

        const { classes } = await api("/api/admin/classes", { headers: auth() });

        show("panel");

        $("admin-classes").replaceChildren(...classes.map(classCard));
        $("admin-empty").hidden = classes.length > 0;

        await Promise.all([loadStatus(), loadRooms()]);

    } catch (error) {

        if (error.status === 401) { show("login"); return; }

        handleError(error);
    }
}

// Zustand des Servers: Zahlen und Einstellungen, keine Inhalte
async function loadStatus() {

    try {

        const status = await api("/api/admin/status", { headers: auth() });
        const rows = [
            ["Klassen", String(status.classes)],
            ["Freigaben", `${status.rooms} von höchstens ${status.maxRooms}`],
            ["Freigaben ohne Nutzung werden gelöscht nach", `${status.roomTtlDays} Tagen`],
            ["Anmeldung der Lehrkräfte", status.passwordKind === "hash" ? "Passwort als Hash eingerichtet (empfohlen)" : "Passwort im Klartext eingerichtet – ein Hash ist sicherer (siehe README)"],
            ["Eine Anmeldung gilt", `${status.sessionHours} Stunden`]
        ];

        const list = create("dl", "admin-status");

        rows.forEach(([term, value]) => { create("dt", null, list, term); create("dd", null, list, value); });

        $("admin-status").replaceChildren(list);

    } catch (error) {

        if (error.status === 401) handleError(error);
    }
}

// Freigaben (gemeinsam bearbeitete Projekte): nur Übersicht, ohne Inhalte und ohne Schlüssel
async function loadRooms() {

    try {

        const { rooms } = await api("/api/admin/rooms", { headers: auth() });
        const format = time => new Date(time).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });

        $("admin-rooms-empty").hidden = rooms.length > 0;

        $("admin-rooms").replaceChildren(...rooms.map(room => {

            const row = create("li", "admin-room");

            create("span", "admin-room-name", row, room.destination || "ohne Destination");
            create("span", "muted", row, `${room.timepoints} Zeitpunkt${room.timepoints === 1 ? "" : "e"} · zuletzt aktiv ${format(room.updated)} · Kennung ${room.id.slice(0, 6)}…`);

            const remove = create("button", "heff-danger", row, "Freigabe löschen");

            remove.type = "button";
            remove.addEventListener("click", async () => {

                if (!confirm("Diese Freigabe wirklich löschen? Alle, die damit arbeiten, verlieren die Verbindung (ihr eigenes Projekt bleibt in ihrem Browser erhalten).")) return;

                try {
                    await api(`/api/admin/rooms/${room.id}`, { method: "DELETE", headers: auth() });
                    message("Die Freigabe wurde gelöscht.");
                    await loadRooms();
                    await loadStatus();
                } catch (error) {
                    handleError(error);
                }
            });

            return row;
        }));

    } catch (error) {

        if (error.status === 401) handleError(error);
    }
}

async function create_() {

    const name = $("admin-class-name").value.trim();

    if (!name) { message("Bitte einen Namen eingeben.", true); return; }

    try {
        const { class: entry } = await api("/api/admin/classes", { method: "POST", body: { name }, headers: auth() });
        $("admin-class-name").value = "";
        $("admin-slug-preview").textContent = "–";
        message(`Klasse „${entry.name}“ angelegt. Link: ${classLink(entry.slug)}`);
        await loadClasses();
    } catch (error) {
        handleError(error);
    }
}

// Vorschau der Adresse beim Tippen
$("admin-class-name").addEventListener("input", event => {
    const slug = slugify(event.target.value);
    $("admin-slug-preview").textContent = slug && validSlug(slug) ? `${location.origin}/k/${slug}` : "–";
});

$("admin-login-button").addEventListener("click", login);
$("admin-password").addEventListener("keydown", event => { if (event.key === "Enter") login(); });
$("admin-create").addEventListener("click", create_);
$("admin-class-name").addEventListener("keydown", event => { if (event.key === "Enter") create_(); });
$("admin-logout").addEventListener("click", logout);

// Start
if (!(await serverAvailable())) {

    show("none");
    message("Es läuft kein HEFF-Server. Der Lehrkräfte-Bereich braucht den Server (siehe README, Abschnitt „Server“).", true);

} else if (token) {

    await loadClasses();

} else {

    show("login");
}
