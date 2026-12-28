import { savePdf } from "./simple-pdf.js";
// Lehrkräfte-Bereich: Klassen anlegen, Funktionen ein- und ausblenden, Links teilen.
// Der Zugang ist durch ein Passwort geschützt (auf dem Server in HEFF_ADMIN_PASSWORD festgelegt).

import { renderComparison } from "./group-compare.js";
import { api, serverAvailable } from "./server-config.js";
import { FEATURE_GROUPS, FEATURE_KEYS, PRESETS, cleanCriteriaSetting, defaultFeatures, slugify, validSlug } from "./class-features.js";
import { SYMPTOMS, SYMPTOMS_NAME, STANDARD_NAME } from "./symptoms.js";
import { MIN_SYMPTOMS } from "./criteria.js";
import { importProject } from "./export.js";
import { qrSvgElement, qrSvgText, MAX_QR_BYTES } from "./qr-code.js";
import { downloadBlob, safeName } from "./svg-raster.js";

const $ = id => document.getElementById(id);

let token = "";

try { token = sessionStorage.getItem("heff-admin-token") ?? ""; } catch { token = ""; }

const auth = () => ({ Authorization: "Bearer " + token });

function message(text, error = false) {

    const box = $("admin-message");

    box.textContent = text;
    box.hidden = !text;
    box.classList.toggle("is-error", error);
    box.setAttribute("role", error ? "alert" : "status");
    box.title = "Zum Schließen anklicken";

    // Die Meldung steht fest am unteren Bildschirmrand, damit sie auch bei weit unten gespeicherten Klassen sichtbar ist.
    clearTimeout(message.timer);
    if (text && !error) message.timer = setTimeout(() => { box.hidden = true; }, 12000);
    if (!box.dataset.dismissBound) {
        box.dataset.dismissBound = "1";
        box.addEventListener("click", () => { box.hidden = true; });
    }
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

    if (!password) { message("Bitte gib das Passwort ein.", true); return; }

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

// Welche Klassenkarten geöffnet sind, bleibt beim Neuladen der Liste erhalten.
const openCards = new Set();

// Kriterien-Set der Klasse (Schüler wählen, Standard-Set oder Symptome des globalen Wandels) mit Vorauswahl.
// Die Dimensionen stehen bewusst hier und nicht in criteria.js: Dort können sie durch „Eigene Kategorien“ ersetzt sein.
const SET_DIMENSIONS = [
    { key: "economy", name: "Ökonomie" },
    { key: "ecology", name: "Ökologie" },
    { key: "society", name: "Soziales" }
];

const SET_OPTIONS = [
    { value: "choice", label: "Schüler wählen selbst", help: "Beim Anlegen einer Analyse entscheiden die Schülerinnen und Schüler selbst zwischen Standard-Set und Symptomen des globalen Wandels." },
    { value: "standard", label: STANDARD_NAME, help: "Alle Analysen der Klasse nutzen die 15 Kriterien des Standard-Sets." },
    { value: "symptoms", label: SYMPTOMS_NAME, help: "Alle Analysen der Klasse nutzen Symptome des globalen Wandels. Unten legst du eine Vorauswahl fest." }
];

// Ab dieser Zahl werden Diagramme eng (Beschriftungen liegen dicht beieinander).
const MANY_SYMPTOMS = 18;

const setSummary = (set, count) => set === "symptoms" ? `Set: ${SYMPTOMS_NAME} (${count} vorausgewählt)`
    : set === "standard" ? `Set: ${STANDARD_NAME}` : "Set: Schüler wählen";

function classSetSection(parent, entry) {

    const setting = cleanCriteriaSetting(entry);
    const section = create("fieldset", "admin-set", parent);
    const radios = new Map();
    const boxes = new Map();

    create("legend", null, section, "Kriterien-Set der Klasse");

    SET_OPTIONS.forEach(option => {

        const line = create("label", "admin-set-option", section);
        const radio = create("input", null, line);
        const text = create("span", null, line);

        radio.type = "radio";
        radio.name = `set-${entry.slug}`;
        radio.value = option.value;
        radio.checked = option.value === setting.criteriaSet;
        radios.set(option.value, radio);

        create("strong", null, text, option.label);
        create("span", "muted", text, option.help);
    });

    const preselect = create("div", "admin-preselect", section);

    create("h4", null, preselect, "Vorauswahl der Symptome");
    create("p", "muted", preselect, `Schülerinnen und Schüler starten mit dieser Auswahl und können sie in ihrer Analyse anpassen. Wähle mindestens ${MIN_SYMPTOMS} Symptome oder keines (dann wählen die Schüler selbst).`);

    const groups = [];

    SET_DIMENSIONS.forEach(dimension => {

        const group = create("details", "admin-preselect-group", preselect);
        const groupTitle = create("summary", null, group, dimension.name);

        group.open = true;

        const head = create("div", null, group);
        const all = create("button", null, head, "Alle");
        const none = create("button", null, head, "Keine");

        all.type = none.type = "button";
        all.setAttribute("aria-label", `Alle Symptome der Dimension ${dimension.name} auswählen`);
        none.setAttribute("aria-label", `Keine Symptome der Dimension ${dimension.name} auswählen`);

        const list = create("div", "admin-preselect-list", group);

        SYMPTOMS.filter(symptom => symptom.dimension === dimension.key).forEach(symptom => {

            const line = create("label", null, list);
            const box = create("input", null, line);

            box.type = "checkbox";
            box.value = symptom.id;
            box.checked = setting.symptomPreselection.includes(symptom.id);
            boxes.set(symptom.id, box);

            create("span", "admin-code", line, symptom.id);
            create("span", null, line, symptom.name);

            if (symptom.ambiguous) create("span", "admin-open-badge", line, "zweideutig");

            box.addEventListener("change", update);
        });

        const setGroup = checked => { list.querySelectorAll("input").forEach(box => { box.checked = checked; }); update(); };

        group.refreshTitle = () => {
            const items = [...list.querySelectorAll("input")];
            groupTitle.textContent = `${dimension.name} (${items.filter(box => box.checked).length} von ${items.length} ausgewählt)`;
        };

        groups.push(group);

        all.addEventListener("click", () => setGroup(true));
        none.addEventListener("click", () => setGroup(false));
    });

    const count = create("p", "admin-preselect-count", preselect);

    count.setAttribute("role", "status");

    const selected = () => SYMPTOMS.filter(symptom => boxes.get(symptom.id).checked).map(symptom => symptom.id);
    const chosenSet = () => [...radios.values()].find(radio => radio.checked)?.value ?? "choice";

    function update() {

        const number = selected().length;

        groups.forEach(group => group.refreshTitle());
        preselect.hidden = chosenSet() !== "symptoms";
        count.textContent = `${number} von ${SYMPTOMS.length} Symptomen vorausgewählt.`
            + (number > MANY_SYMPTOMS ? ` Bei mehr als ${MANY_SYMPTOMS} Symptomen werden die Diagramme eng.` : "");
    }

    radios.forEach(radio => radio.addEventListener("change", update));

    update();

    // Wert für den Speichern-Aufruf; error, wenn die Vorauswahl nicht erlaubt ist (1 oder 2 Symptome bei Symptom-Set)
    return {
        read() {
            const set = chosenSet();
            const preselection = selected();
            const error = set === "symptoms" && preselection.length > 0 && preselection.length < MIN_SYMPTOMS
                ? `Für das Symptom-Set braucht die Vorauswahl mindestens ${MIN_SYMPTOMS} Symptome (oder keines, dann wählen die Schüler selbst). Aktuell sind ${preselection.length} ausgewählt.`
                : "";

            return { criteriaSet: set, symptomPreselection: preselection, error };
        },
        focus: () => radios.get(chosenSet())?.focus()
    };
}

function classCard(entry) {

    const article = create("article", "panel admin-class", null);
    const head = create("div", "admin-class-head", article);

    create("h3", null, head, entry.name);
    create("span", "muted", head, `Adresse: ${entry.slug}`);

    if (!entry.active) create("span", "admin-badge is-off", head, "pausiert");
    else if (entry.expired) create("span", "admin-badge is-off", head, "abgelaufen");
    else create("span", "admin-badge", head, "aktiv");

    const visibleCount = FEATURE_KEYS.filter(key => entry.features?.[key] !== false).length;
    const hiddenKeys = FEATURE_KEYS.filter(key => entry.features?.[key] === false);
    const matching = PRESETS.find(preset => preset.hide.length === hiddenKeys.length && preset.hide.every(key => hiddenKeys.includes(key)));

    create("span", "muted", head, `${matching ? matching.name + ": " : ""}${visibleCount} von ${FEATURE_KEYS.length} Funktionen sichtbar`);

    const classSetting = cleanCriteriaSetting(entry);

    create("span", "muted admin-set-summary", head, setSummary(classSetting.criteriaSet, classSetting.symptomPreselection.length));

    // Link zum Teilen
    const row = create("div", "admin-link-row", article);
    const label = create("label", "visually-hidden", row, `Link für ${entry.name}`);
    const input = create("input", null, row);

    input.type = "text";
    input.readOnly = true;
    input.value = classLink(entry.slug);
    input.id = `link-${entry.slug}`;
    label.htmlFor = input.id;
    input.addEventListener("focus", () => input.select());

    const copyButton = create("button", null, row, "Link kopieren");
    const qrButton = create("button", null, row, "QR-Code und Aushang");
    const preview = create("a", "admin-preview", row, "Vorschau als Schüler");

    copyButton.type = qrButton.type = "button";
    copyButton.addEventListener("click", () => copy(input.value, copyButton));
    qrButton.addEventListener("click", () => showQr(entry, input.value));
    preview.href = `/k/${entry.slug}`;
    preview.target = "_blank";
    preview.rel = "noopener";
    preview.title = "Öffnet die Seite so, wie deine Klasse sie sieht. Der Browser merkt sich die Klasse; oben auf der Seite beendest du die Vorschau mit „Klasse verlassen“.";

    // Alle Einstellungen in einem einklappbaren Bereich (bei vielen Klassen bleibt die Seite übersichtlich)
    const card = create("details", "admin-settings", article);

    create("summary", null, card, "Einstellungen anzeigen");

    card.open = openCards.has(entry.slug);
    card.addEventListener("toggle", () => { card.open ? openCards.add(entry.slug) : openCards.delete(entry.slug); });

    // 1. Kriterien-Set der Klasse (die wichtigste Entscheidung steht oben)
    const setSection = classSetSection(card, entry);

    // 2. Sichtbare Funktionen: Voreinstellung wählen, einzelne Schalter bei Bedarf eingeklappt
    create("h4", "admin-section-title", card, "Sichtbare Funktionen");

    const features = { ...defaultFeatures(), ...entry.features };
    const boxes = new Map();

    const presets = create("div", "admin-presets", card);

    create("span", "muted", presets, "Voreinstellung:");

    PRESETS.forEach(preset => {
        const button = create("button", null, presets, preset.name);
        button.type = "button";
        button.addEventListener("click", () => { boxes.forEach((box, key) => { box.checked = !preset.hide.includes(key); }); updateFeatureSummary(); });
    });

    const featureDetails = create("details", "admin-features", card);
    const featureSummary = create("summary", null, featureDetails);

    function updateFeatureSummary() {

        const shown = [...boxes.values()].filter(box => box.checked).length;

        featureSummary.textContent = `Einzelne Funktionen anpassen (${shown} von ${boxes.size} sichtbar)`;
    }

    const groups = create("div", "admin-groups", featureDetails);

    FEATURE_GROUPS.forEach(group => {

        const set = create("fieldset", null, groups);

        create("legend", null, set, group.title);

        group.items.forEach(item => {
            const line = create("label", null, set);
            const box = create("input", null, line);
            box.type = "checkbox";
            box.checked = features[item.key] !== false;
            boxes.set(item.key, box);
            box.addEventListener("change", updateFeatureSummary);
            create("span", null, line, item.label);
        });
    });

    updateFeatureSummary();

    // 3. Name, Zugang und Gültigkeit
    create("h4", "admin-section-title", card, "Name und Zugang");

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

    create("p", "muted", card, "Leer lassen, wenn der Link nicht ablaufen soll. Nach dem Ablauf arbeiten Schülerinnen und Schüler normal weiter, sehen aber keine Einstellungen der Klasse mehr. Ihre Projekte bleiben in ihrem Browser.");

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
    // Sprache der Klasse (leer = Schülerinnen und Schüler wählen selbst)
    const languageLabel = create("label", null, card, "Sprache der Klasse ");
    const languageSelect = create("select", null, languageLabel);
    [["", "Selbst wählen"], ["de", "Deutsch"], ["en", "English"], ["es", "Español"]].forEach(([value, text]) => languageSelect.add(new Option(text, value, false, value === (entry.language ?? ""))));
    languageSelect.addEventListener("change", async () => {
        try {
            await api(`/api/admin/classes/${entry.slug}`, { method: "PUT", body: { language: languageSelect.value }, headers: auth() });
            entry.language = languageSelect.value;
            message("Sprache gespeichert.");
        } catch (error) { handleError(error); }
    });

    // Materialbox: Links und kurze Quellentexte für alle mit dem Klassen-Link
    const materialLabel = create("label", null, card, "Material für die Klasse (Links und kurze Texte)");
    const material = create("textarea", null, materialLabel);
    const materialSave = create("button", null, card, "Material speichern");
    material.rows = 4;
    material.maxLength = 3000;
    material.value = entry.material ?? "";
    materialSave.type = "button";
    materialSave.addEventListener("click", async () => {
        try {
            await api(`/api/admin/classes/${entry.slug}`, { method: "PUT", body: { material: material.value }, headers: auth() });
            entry.material = material.value;
            message("Material gespeichert.");
        } catch (error) { handleError(error); }
    });

    // Abgaben der Klasse (Schülerinnen und Schüler geben per Knopf eine anonyme Kopie ab)
    const submissionsBox = create("div", "admin-submissions", card);
    const submissionsButton = create("button", null, submissionsBox, "Abgaben anzeigen");
    const submissionsList = create("div", "admin-submissions-list", submissionsBox);

    async function loadSubmissions() {

        submissionsList.textContent = "";

        try {
            const { submissions } = await api(`/api/admin/classes/${entry.slug}/submissions`, { headers: auth() });

            submissionsButton.textContent = `Abgaben aktualisieren (${submissions.length})`;

            if (!submissions.length) { create("p", "muted", submissionsList, "Noch keine Abgaben. Schülerinnen und Schüler geben über „Bei Lehrkraft abgeben“ auf der Startseite ab."); return; }

            submissions.forEach((item, index) => {

                const row = create("div", "admin-submission-row", submissionsList);

                create("span", null, row, `${item.team || "Abgabe " + (index + 1)} · ${item.destination || "Ohne Destination"} · ${item.timepoints} Zeitpunkt(e) · ${new Date(item.updated).toLocaleString("de-DE")}`);

                const download = create("button", null, row, "Als Projektdatei laden");
                const remove = create("button", "heff-danger", row, "Löschen");

                const comment = create("textarea", null, row);
                const send = create("button", null, row, "Rückmeldung speichern");
                comment.value = item.feedback ?? "";
                comment.maxLength = 1000;
                comment.setAttribute("aria-label", `Rückmeldung an ${item.team || "Abgabe " + (index + 1)}`);
                comment.placeholder = "Rückmeldung an die Gruppe";
                send.type = "button";
                send.addEventListener("click", async () => {
                    try {
                        await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { method: "PUT", body: { feedback: comment.value }, headers: auth() });
                        message("Rückmeldung gespeichert.");
                    } catch (error) { handleError(error); }
                });

                download.addEventListener("click", async () => {
                    try {
                        const { project } = await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { headers: auth() });
                        const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.download = `Abgabe-${entry.slug}-${index + 1}.json`;
                        link.click();
                        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
                        message("Projektdatei gespeichert. Auf der Startseite über „Projekt öffnen“ ansehen, als PDF exportieren oder in „Meine Destinationen“ sammeln.");
                    } catch (error) { message(error.message, true); }
                });

                remove.addEventListener("click", async () => {
                    if (!confirm("Diese Abgabe löschen?")) return;
                    try {
                        await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { method: "DELETE", headers: auth() });
                        await loadSubmissions();
                    } catch (error) { message(error.message, true); }
                });
            });

        } catch (error) { message(error.message, true); }
    }

    submissionsButton.addEventListener("click", loadSubmissions);


    // Gruppenvergleich: holt alle Abgaben der Klasse und legt sie übereinander
    const compareButton = create("button", null, submissionsBox, "Abgaben vergleichen");
    const compareBox = create("div", "admin-compare", submissionsBox);
    compareButton.type = "button";
    compareButton.addEventListener("click", async () => {
        compareButton.disabled = true;
        try {
            const base = `/api/admin/classes/${entry.slug}/submissions`;
            const { submissions } = await api(base, { headers: auth() });
            const entries = [];
            for (const [index, item] of submissions.entries()) {
                const { project } = await api(`${base}/${item.id}`, { headers: auth() });
                entries.push({ name: item.team || `Abgabe ${index + 1}`, project });
            }
            renderComparison(compareBox, entries);
            if (!entries.length) create("p", "muted", compareBox, "Noch keine Abgaben zum Vergleichen.");
        } catch (error) {
            handleError(error);
        } finally {
            compareButton.disabled = false;
        }
    });

    const actions = create("div", "admin-actions", card);
    const save = create("button", "button-primary", actions, "Speichern");
    const duplicate = create("button", null, actions, "Klasse duplizieren");
    const del = create("button", "heff-danger", actions, "Klasse löschen");

    save.type = duplicate.type = del.type = "button";

    save.addEventListener("click", async () => {

        const setValues = setSection.read();

        if (setValues.error) {
            message(setValues.error, true);
            setSection.focus();
            return;
        }

        // Warnung: Eine geänderte Set-Vorgabe stellt auch bestehende Schülerprojekte um (Bewertungen bleiben gespeichert)
        if (setValues.criteriaSet !== classSetting.criteriaSet && setValues.criteriaSet !== "choice") {
            const ok = window.confirm(
                "Du änderst die Set-Vorgabe der Klasse.\n\n" +
                "Auch bestehende Schülerprojekte wechseln beim nächsten Laden auf das neue Set. " +
                "Ihre bisherigen Bewertungen bleiben gespeichert und sind wieder da, sobald das alte Set zurückgestellt wird. " +
                "Bis dahin erscheinen sie als „nicht bewertet“.\n\nTrotzdem speichern?");
            if (!ok) return;
        }

        const body = {
            criteriaSet: setValues.criteriaSet,
            symptomPreselection: setValues.symptomPreselection,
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

    return article;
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
            ["Anmeldung der Lehrkräfte", status.passwordKind === "hash" ? "Passwort als Hash eingerichtet (empfohlen)" : "Passwort im Klartext eingerichtet. Sicherer ist ein Hash: „node tools/hash-password.mjs“ ausführen und das Ergebnis als HEFF_ADMIN_PASSWORD_HASH setzen (README, Abschnitt „Betrieb des Servers“)"],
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

// ---------- QR-Code und Aushang ----------

// Zufälliger Zusatz für Adressen (4 Zeichen aus Kleinbuchstaben und Ziffern, ohne leicht verwechselbare)
function randomSuffix() {

    const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    const values = crypto.getRandomValues(new Uint8Array(4));

    return Array.from(values, value => alphabet[value % alphabet.length]).join("");
}

// Dialog mit großem QR-Code; von dort lässt sich ein Aushang drucken oder der Code als SVG speichern
function showQr(entry, link) {

    document.getElementById("admin-qr-dialog")?.remove();

    const dialog = create("dialog", "heff-tool-dialog admin-qr-dialog", document.body);

    dialog.id = "admin-qr-dialog";
    dialog.setAttribute("aria-labelledby", "admin-qr-title");

    const heading = create("div", "heff-tool-heading", dialog);
    const title = create("h2", null, heading, `QR-Code: ${entry.name}`);
    const close = create("button", null, heading, "Schließen");

    title.id = "admin-qr-title";
    close.type = "button";
    close.addEventListener("click", () => dialog.close());

    const body = create("div", "heff-tool-form", dialog);

    if (new TextEncoder().encode(link).length > MAX_QR_BYTES) {

        create("p", "admin-message is-error", body, "Der Link ist für einen QR-Code zu lang. Bitte einen kürzeren Namen für die Klasse wählen.");

    } else {

        const holder = create("div", "admin-qr", body);

        holder.appendChild(qrSvgElement(link, { label: `QR-Code für den Link der Klasse ${entry.name}` }));

        create("p", "admin-qr-link", body, link);
        create("p", "muted", body, "Der QR-Code entsteht auf deinem Gerät. Wer ihn mit dem Smartphone scannt, öffnet den Link der Klasse. Er enthält keine weiteren Daten.");

        const actions = create("div", "collab-actions", body);
        const print = create("button", "button-primary", actions, "Aushang drucken");
        const save = create("button", null, actions, "QR-Code als SVG speichern");

        print.type = save.type = "button";

        print.addEventListener("click", async () => {

            await savePdf("QR-Code-" + entry.slug, {
                title: entry.name, svg: qrSvgElement(link, { label: `QR-Code für ${entry.name}` }),
                lines: ["Öffne diesen Link oder scanne den Code mit dem Smartphone:"],
                after: [link, entry.banner].filter(Boolean)
            });
        });

        save.addEventListener("click", () => downloadBlob(new Blob([qrSvgText(link)], { type: "image/svg+xml" }), `QR-Code ${safeName(entry.name, "Klasse")}.svg`));
    }

    dialog.addEventListener("close", () => dialog.remove());
    dialog.showModal();
}

// ---------- Sicherung und Wiederherstellung ----------

async function backup() {

    try {

        const data = await api("/api/admin/export", { headers: auth() });
        const day = new Date().toISOString().slice(0, 10);

        downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), `HEFF-Klassen ${day}.json`);
        message(`Sicherung mit ${data.classes.length} Klasse(n) gespeichert. Sie enthält Einstellungen, Mitteilungen und Vorlagen, aber keine Freigaben.`);

    } catch (error) {

        handleError(error);
    }
}

async function restore(file) {

    if (!file) return;

    let data;

    try {
        data = JSON.parse(await file.text());
    } catch {
        message("Die Datei konnte nicht gelesen werden. Bitte eine Sicherung aus diesem Bereich wählen.", true);
        $("admin-restore-file").value = "";
        return;
    }

    try {

        const result = await api("/api/admin/import", { method: "POST", body: { ...data, overwrite: $("admin-restore-overwrite").checked }, headers: auth() });
        const parts = [`${result.imported} Klasse(n) wiederhergestellt`];

        if (result.skipped.length) parts.push(`${result.skipped.length} schon vorhanden und unverändert (${result.skipped.join(", ")})`);
        if (result.invalid.length) parts.push(`${result.invalid.length} ungültig und übersprungen (${result.invalid.join(", ")})`);

        message(parts.join("; ") + ".", result.invalid.length > 0);

        await loadClasses();

    } catch (error) {

        handleError(error);
    }

    $("admin-restore-file").value = "";
}

async function create_() {

    const name = $("admin-class-name").value.trim();

    if (!name) { message("Bitte einen Namen eingeben.", true); return; }

    const body = {
        name,
        criteriaSet: document.querySelector("input[name=admin-new-set]:checked")?.value ?? "choice"
    };

    const preset = PRESETS.find(item => item.name === $("admin-class-preset").value);

    if (preset) body.features = Object.fromEntries(FEATURE_KEYS.map(key => [key, !preset.hide.includes(key)]));

    // Zufälliger Zusatz: der Link lässt sich nicht aus dem Klassennamen erraten
    if ($("admin-class-random").checked) {

        const base = slugify(name).slice(0, 35).replace(/-+$/, "");

        if (!base) { message("Aus diesem Namen lässt sich keine Adresse bilden. Bitte Buchstaben oder Ziffern verwenden.", true); return; }

        body.slug = `${base}-${randomSuffix()}`;
    }

    try {
        const { class: entry } = await api("/api/admin/classes", { method: "POST", body, headers: auth() });
        $("admin-class-name").value = "";
        $("admin-slug-preview").textContent = "–";
        openCards.add(entry.slug);
        message(`Klasse „${entry.name}“ angelegt. Link: ${classLink(entry.slug)}` + (body.criteriaSet === "symptoms" ? " Die Vorauswahl der Symptome legst du in den Einstellungen der Klasse fest." : ""));
        await loadClasses();
    } catch (error) {
        handleError(error);
    }
}

// Vorschau der Adresse beim Tippen (mit Zusatz: vier Zeichen werden erst beim Anlegen gewürfelt)
function updatePreview() {

    const random = $("admin-class-random").checked;
    const slug = slugify($("admin-class-name").value).slice(0, random ? 35 : 40).replace(/-+$/, "");

    $("admin-slug-preview").textContent = slug.length >= 2 ? `${location.origin}/k/${slug}${random ? "-····" : ""}` : "–";
}

// Voreinstellungen zur Auswahl beim Anlegen: „Einsteiger“ ist vorgewählt, damit neue Klassen nicht mit allen Funktionen starten
PRESETS.forEach(preset => {

    const option = create("option", null, $("admin-class-preset"), preset.name);

    option.value = preset.name;
    option.selected = preset.name === "Einsteiger";
});

$("admin-class-name").addEventListener("input", updatePreview);
$("admin-class-random").addEventListener("change", updatePreview);
$("admin-backup").addEventListener("click", backup);
$("admin-restore-file").addEventListener("change", event => restore(event.target.files[0]));

$("admin-login-button").addEventListener("click", login);
$("admin-password").addEventListener("keydown", event => { if (event.key === "Enter") login(); });
$("admin-create").addEventListener("click", create_);
$("admin-class-name").addEventListener("keydown", event => { if (event.key === "Enter") create_(); });
$("admin-logout").addEventListener("click", logout);

// Start

// Ohne HTTPS würde das Passwort unverschlüsselt durchs Netz gehen (nur lokal auf dem eigenen Rechner ist das unkritisch).
const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

$("admin-insecure").hidden = location.protocol === "https:" || local;

if (!(await serverAvailable())) {

    show("none");
    message("Es läuft kein HEFF-Server. Der Lehrkräfte-Bereich braucht den Server (siehe README, Abschnitt „Server“).", true);

} else if (token) {

    await loadClasses();

} else {

    show("login");
}
