// Lehrkräfte-Bereich: Klassen anlegen, Funktionen ein- und ausblenden, Links teilen.
// Der Zugang ist durch ein Passwort geschützt (auf dem Server in HEFF_ADMIN_PASSWORD festgelegt).

import { api, serverAvailable } from "./server-config.js";
import { FEATURE_GROUPS, FEATURE_KEYS, defaultFeatures, slugify, validSlug } from "./class-features.js";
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

// Voreinstellungen: Auswahl an Funktionen für typische Situationen
const PRESETS = [
    {
        name: "Alles anzeigen",
        hide: []
    },
    {
        name: "Einsteiger",
        hide: ["tab-animation", "tab-chart", "tab-evaluation", "tab-presentation", "generator", "background", "categories", "style", "export-graphics", "library", "collab"]
    },
    {
        name: "Ohne Experten-Werkzeuge",
        hide: ["categories", "style", "library"]
    }
];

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

function logout() {

    token = "";

    try { sessionStorage.removeItem("heff-admin-token"); } catch { /* ignorieren */ }

    show("login");
    message("Du bist abgemeldet.");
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

    create("p", null, template, entry.template
        ? "Vorlage hinterlegt: Neue Schülerinnen und Schüler starten mit diesem Projekt (nur wenn sie noch nichts eingetragen haben)."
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

    if (entry.template) {
        const remove = create("button", null, template, "Vorlage entfernen");
        remove.type = "button";
        remove.addEventListener("click", () => { newTemplate = null; message("Die Vorlage wird mit „Speichern“ entfernt."); });
    }

    // Aktionen
    const actions = create("div", "admin-actions", card);
    const save = create("button", "button-primary", actions, "Speichern");
    const del = create("button", "heff-danger", actions, "Klasse löschen");

    save.type = del.type = "button";

    save.addEventListener("click", async () => {

        const body = {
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
        logout();
        message("Die Anmeldung ist abgelaufen. Bitte neu anmelden.", true);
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

    } catch (error) {

        if (error.status === 401) { show("login"); return; }

        handleError(error);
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
