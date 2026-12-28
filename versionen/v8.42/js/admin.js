import { fileWord, locale } from "./locale.js";
import { savePdf } from "./simple-pdf.js";
// Lehrkräfte-Bereich: Klassen anlegen, Funktionen ein- und ausblenden, Links teilen.
// Der Zugang ist durch ein Passwort geschützt (auf dem Server in HEFF_ADMIN_PASSWORD festgelegt).

import { renderComparison } from "./group-compare.js";
import { openSubmission } from "./submission-view.js";
import { api, serverAvailable } from "./server-config.js";
import { FEATURE_GROUPS, FEATURE_KEYS, PRESETS, cleanCriteriaSetting, defaultFeatures, slugify, validSlug } from "./class-features.js";
import { SYMPTOMS, SYMPTOMS_NAME, STANDARD_NAME } from "./symptoms.js";
import { MIN_SYMPTOMS } from "./criteria.js";
import { importProject } from "./export.js";
import { qrSvgElement, qrSvgText, MAX_QR_BYTES } from "./qr-code.js";
import { downloadBlob, safeName } from "./svg-raster.js";
import { t } from "./t.js";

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
    box.title = t("teacher.clickToClose");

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

    if (!password) { message(t("teacher.passwordRequired"), true); return; }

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

    signOut(t("teacher.signedOut"));
}

const classLink = slug => `${location.origin}/k/${slug}`;

async function copy(text, button) {

    try {
        await navigator.clipboard.writeText(text);
        const old = button.textContent;
        button.textContent = t("teacher.copied");
        setTimeout(() => { button.textContent = old; }, 1600);
    } catch {
        message(t("teacher.copyFailed"), true);
    }
}

// Welche Klassenkarten geöffnet sind, bleibt beim Neuladen der Liste erhalten.
const openCards = new Set();
const openSubmissions = new Set();

// Karten mit nicht gespeicherten Einstellungen (Adresse → Karte) und Felder mit angefangener Rückmeldung
const dirtyCards = new Map();
const openFeedback = new Set();

window.addEventListener("beforeunload", event => {
    if (token && (dirtyCards.size || openFeedback.size)) event.preventDefault();
});

// Kriterien-Set der Klasse (Schüler wählen, Standard-Set oder Symptome des globalen Wandels) mit Vorauswahl.
// Die Dimensionen stehen bewusst hier und nicht in criteria.js: Dort können sie durch „Eigene Kategorien“ ersetzt sein.
const SET_DIMENSIONS = [
    { key: "economy", name: t("criteria.dimensions.economy.name") },
    { key: "ecology", name: t("criteria.dimensions.ecology.name") },
    { key: "society", name: t("criteria.dimensions.society.name") }
];

const SET_OPTIONS = [
    { value: "choice", label: t("teacher.studentsChoose"), help: t("teacher.criteriaSetPerAnalysis") },
    { value: "standard", label: STANDARD_NAME, help: t("teacher.classUsesCriteria") },
    { value: "symptoms", label: SYMPTOMS_NAME, help: t("teacher.classUsesSymptoms") }
];

// Ab dieser Zahl werden Diagramme eng (Beschriftungen liegen dicht beieinander).
const MANY_SYMPTOMS = 18;

const setSummary = (set, count) => set === "symptoms" ? t("teacher.set12Preselected", { SYMPTOMS_NAME: SYMPTOMS_NAME, total: count })
    : set === "standard" ? t("teacher.standardSetSummary", { name: STANDARD_NAME }) : t("teacher.setStudentsChoose");

function classSetSection(parent, entry) {

    const setting = cleanCriteriaSetting(entry);
    const section = create("fieldset", "admin-set", parent);
    const radios = new Map();
    const boxes = new Map();

    create("legend", null, section, t("teacher.classCriteriaSet"));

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

    create("h4", null, preselect, t("teacher.preselectionOfSymptoms"));
    create("p", "muted", preselect, t("teacher.symptomPreselectionIntro", { MIN_SYMPTOMS: MIN_SYMPTOMS }));

    const groups = [];

    SET_DIMENSIONS.forEach(dimension => {

        const group = create("details", "admin-preselect-group", preselect);
        const groupTitle = create("summary", null, group, dimension.name);

        group.open = true;

        const head = create("div", null, group);
        const all = create("button", null, head, t("teacher.all"));
        const none = create("button", null, head, t("teacher.none"));

        all.type = none.type = "button";
        all.setAttribute("aria-label", t("teacher.selectWholeDimension", { dimension: dimension.name }));
        none.setAttribute("aria-label", t("teacher.clearWholeDimension", { dimension: dimension.name }));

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

            if (symptom.ambiguous) create("span", "admin-open-badge", line, t("teacher.ambiguous"));

            box.addEventListener("change", update);
        });

        const setGroup = checked => { list.querySelectorAll("input").forEach(box => { box.checked = checked; }); update(); };

        group.refreshTitle = () => {
            const items = [...list.querySelectorAll("input")];
            groupTitle.textContent = t("teacher.dimensionCount", { dimension: dimension.name, checked: items.filter(box => box.checked).length, items: items.length });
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
        count.textContent = t("teacher.preselectionCount", { number: number, SYMPTOMS: SYMPTOMS.length })
            + (number > MANY_SYMPTOMS ? ` ${t("teacher.manySymptoms", { max: MANY_SYMPTOMS })}` : "");
    }

    radios.forEach(radio => radio.addEventListener("change", update));

    update();

    // Wert für den Speichern-Aufruf; error, wenn die Vorauswahl nicht erlaubt ist (1 oder 2 Symptome bei Symptom-Set)
    return {
        read() {
            const set = chosenSet();
            const preselection = selected();
            const error = set === "symptoms" && preselection.length > 0 && preselection.length < MIN_SYMPTOMS
                ? t("teacher.preselectionRequired", { MIN_SYMPTOMS: MIN_SYMPTOMS, preselection: preselection.length })
                : "";

            return { criteriaSet: set, symptomPreselection: preselection, error };
        },
        focus: () => radios.get(chosenSet())?.focus()
    };
}

function classCard(entry) {

    const article = create("article", "panel admin-class", null);
    const head = create("div", "admin-class-head", article);

    article.dataset.slug = entry.slug;

    create("h3", null, head, entry.name);
    create("span", "muted", head, t("teacher.addressValue", { slug: entry.slug }));

    if (!entry.active) create("span", "admin-badge is-off", head, t("teacher.paused"));
    else if (entry.expired) create("span", "admin-badge is-off", head, t("teacher.expired"));
    else create("span", "admin-badge", head, t("teacher.active"));

    const visibleCount = FEATURE_KEYS.filter(key => entry.features?.[key] !== false).length;
    const hiddenKeys = FEATURE_KEYS.filter(key => entry.features?.[key] === false);
    const matching = PRESETS.find(preset => preset.hide.length === hiddenKeys.length && preset.hide.every(key => hiddenKeys.includes(key)));

    create("span", "muted", head, matching ? t("teacher.presetFeaturesVisible", { preset: matching.name, visible: visibleCount, total: FEATURE_KEYS.length })
        : t("teacher.featuresVisible", { visible: visibleCount, total: FEATURE_KEYS.length }));

    const classSetting = cleanCriteriaSetting(entry);

    create("span", "muted admin-set-summary", head, setSummary(classSetting.criteriaSet, classSetting.symptomPreselection.length));

    // Link zum Teilen
    const row = create("div", "admin-link-row", article);
    const label = create("label", "visually-hidden", row, t("teacher.linkFor", { entry: entry.name }));
    const input = create("input", null, row);

    input.type = "text";
    input.readOnly = true;
    input.value = classLink(entry.slug);
    input.id = `link-${entry.slug}`;
    label.htmlFor = input.id;
    input.addEventListener("focus", () => input.select());

    const copyButton = create("button", null, row, t("teacher.copyLink"));
    const qrButton = create("button", null, row, t("teacher.qrAndPoster"));
    const preview = create("a", "admin-preview", row, t("teacher.previewAsStudent"));

    copyButton.type = qrButton.type = "button";
    copyButton.addEventListener("click", () => copy(input.value, copyButton));
    qrButton.addEventListener("click", () => showQr(entry, input.value));
    preview.href = `/k/${entry.slug}`;
    preview.target = "_blank";
    preview.rel = "noopener";
    preview.title = t("teacher.previewAsClass");

    // Abgaben der Klasse (Schülerinnen und Schüler geben per Knopf eine anonyme Kopie ab)
    // Eigener Bereich über den Einstellungen, die Anzahl steht schon im eingeklappten Zustand da.
    const submissionsBox = create("details", "admin-submissions", article);
    const submissionsTitle = create("summary", null, submissionsBox, t("teacher.submissionsTitle", { total: entry.submissionCount ?? 0 }));
    const submissionsActions = create("div", "admin-actions", submissionsBox);
    const submissionsButton = create("button", null, submissionsActions, t("teacher.refreshSubmissions"));
    const submissionsList = create("div", "admin-submissions-list", submissionsBox);

    submissionsButton.type = "button";

    async function loadSubmissions() {

        // Angefangene Rückmeldungen gehen beim Neuladen der Liste nicht ohne Rückfrage verloren
        const unsaved = [...submissionsList.querySelectorAll("textarea")].filter(node => openFeedback.has(node));

        if (unsaved.length && !confirm(t("teacher.discardFeedback"))) return;

        unsaved.forEach(node => openFeedback.delete(node));
        submissionsList.textContent = "";

        try {
            const { submissions } = await api(`/api/admin/classes/${entry.slug}/submissions`, { headers: auth() });

            entry.submissionCount = submissions.length;
            submissionsTitle.textContent = t("teacher.submissionsTitle", { total: submissions.length });

            if (!submissions.length) { create("p", "muted", submissionsList, t("teacher.noSubmissions")); return; }

            submissions.forEach((item, index) => {

                const row = create("div", "admin-submission-row", submissionsList);
                const label = item.team || t("teacher.submissionNumber", { n: index + 1 });

                create("span", null, row, t("teacher.submissionSummary", { index: label, Destination: item.destination || t("teacher.destinationMissing"), timepoints: item.timepoints, locale: new Date(item.updated).toLocaleString(locale()) }));

                const open = create("button", "button-primary", row, t("teacher.viewSubmission"));
                const download = create("button", null, row, t("teacher.loadAsProject"));
                const remove = create("button", "heff-danger", row, t("teacher.delete"));

                const comment = create("textarea", null, row);
                const send = create("button", null, row, t("teacher.saveFeedback"));
                comment.value = item.feedback ?? "";
                comment.maxLength = 1000;
                comment.setAttribute("aria-label", t("teacher.feedbackTo", { index: label }));
                comment.placeholder = t("teacher.feedbackToGroup");
                open.type = download.type = remove.type = send.type = "button";
                open.setAttribute("aria-label", `${t("teacher.viewSubmission")}: ${label}`);

                // Speichern ist nur möglich, wenn sich die Rückmeldung geändert hat
                const updateSend = () => {
                    send.disabled = comment.value === (item.feedback ?? "");
                    send.disabled ? openFeedback.delete(comment) : openFeedback.add(comment);
                };

                comment.addEventListener("input", updateSend);
                updateSend();

                open.addEventListener("click", async () => {
                    try {
                        const { project } = await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { headers: auth() });
                        openSubmission(label, project);
                    } catch (error) { handleError(error); }
                });

                send.addEventListener("click", async () => {
                    try {
                        await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { method: "PUT", body: { feedback: comment.value }, headers: auth() });
                        item.feedback = comment.value;
                        updateSend();
                        message(t("teacher.feedbackSaved"));
                    } catch (error) { handleError(error); }
                });

                download.addEventListener("click", async () => {
                    try {
                        const { project } = await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { headers: auth() });
                        const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.download = `${fileWord(t("teacher.submission"))}-${entry.slug}-${index + 1}.json`;
                        link.click();
                        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
                        message(t("teacher.projectFileSaved"));
                    } catch (error) { message(error.message, true); }
                });

                remove.addEventListener("click", async () => {
                    if (!confirm(t("teacher.deleteThisSubmission"))) return;
                    try {
                        await api(`/api/admin/classes/${entry.slug}/submissions/${item.id}`, { method: "DELETE", headers: auth() });
                        await loadSubmissions();
                    } catch (error) { message(error.message, true); }
                });
            });

        } catch (error) { message(error.message, true); }
    }

    submissionsButton.addEventListener("click", loadSubmissions);

    submissionsBox.addEventListener("toggle", () => {
        if (!submissionsBox.open) { openSubmissions.delete(entry.slug); return; }
        openSubmissions.add(entry.slug);
        if (!submissionsList.children.length) loadSubmissions();
    });

    submissionsBox.open = openSubmissions.has(entry.slug);

    // Gruppenvergleich: holt alle Abgaben der Klasse und legt sie übereinander
    const compareButton = create("button", null, submissionsActions, t("teacher.compareSubmissions"));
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
                entries.push({ name: item.team || t("teacher.submissionNumber", { n: index + 1 }), project });
            }
            renderComparison(compareBox, entries);
            if (!entries.length) create("p", "muted", compareBox, t("teacher.nothingToCompare"));
        } catch (error) {
            handleError(error);
        } finally {
            compareButton.disabled = false;
        }
    });

    // Alle Einstellungen in einem einklappbaren Bereich (bei vielen Klassen bleibt die Seite übersichtlich)
    const card = create("details", "admin-settings", article);

    create("summary", null, card, t("teacher.showSettings"));

    card.open = openCards.has(entry.slug);
    card.addEventListener("toggle", () => { card.open ? openCards.add(entry.slug) : openCards.delete(entry.slug); });

    // 1. Kriterien-Set der Klasse (die wichtigste Entscheidung steht oben)
    const setSection = classSetSection(card, entry);

    // 2. Sichtbare Funktionen: Voreinstellung wählen, einzelne Schalter bei Bedarf eingeklappt
    create("h4", "admin-section-title", card, t("teacher.visibleFeatures"));

    const features = { ...defaultFeatures(), ...entry.features };
    const boxes = new Map();

    const presets = create("div", "admin-presets", card);

    create("span", "muted", presets, t("teacher.preset"));

    PRESETS.forEach(preset => {
        const button = create("button", null, presets, preset.name);
        button.type = "button";
        button.addEventListener("click", () => { boxes.forEach((box, key) => { box.checked = !preset.hide.includes(key); }); updateFeatureSummary(); });
    });

    const featureDetails = create("details", "admin-features", card);
    const featureSummary = create("summary", null, featureDetails);

    function updateFeatureSummary() {

        const shown = [...boxes.values()].filter(box => box.checked).length;

        featureSummary.textContent = t("teacher.customiseFeatures", { shown: shown, boxes: boxes.size });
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
    create("h4", "admin-section-title", card, t("teacher.nameAndAccess"));

    const nameLabel = create("label", null, card, t("teacher.className"));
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
    create("span", null, activeLine, t("teacher.linkActive"));

    const expiresLabel = create("label", null, card, t("teacher.linkValidUntil"));
    const expires = create("input", null, card);

    expires.type = "date";
    expires.value = entry.expires ?? "";
    expires.id = `expires-${entry.slug}`;
    expiresLabel.htmlFor = expires.id;

    create("p", "muted", card, t("teacher.linkExpiryHint"));

    // Sprache der Klasse (leer = Schülerinnen und Schüler wählen selbst)
    const languageLabel = create("label", null, card, t("teacher.classLanguage"));
    const languageSelect = create("select", null, card);

    languageSelect.id = `language-${entry.slug}`;
    languageLabel.htmlFor = languageSelect.id;
    [["", t("teacher.ownChoice")], ["de", "Deutsch"], ["en", "English"], ["es", "Español"]].forEach(([value, text]) =>
        languageSelect.add(new Option(text, value, false, value === (entry.language ?? ""))));

    // Mitteilung und Rundgang
    const bannerLabel = create("label", null, card, t("teacher.classNotice"));
    const banner = create("textarea", null, card);

    banner.rows = 2;
    banner.maxLength = 500;
    banner.value = entry.banner ?? "";
    banner.id = `banner-${entry.slug}`;
    bannerLabel.htmlFor = banner.id;

    // Materialbox: Links und kurze Quellentexte für alle mit dem Klassen-Link
    const materialLabel = create("label", null, card, t("teacher.classMaterial"));
    const material = create("textarea", null, card);

    material.rows = 4;
    material.maxLength = 3000;
    material.value = entry.material ?? "";
    material.id = `material-${entry.slug}`;
    materialLabel.htmlFor = material.id;

    const tourLine = create("label", "admin-check", card);
    const tour = create("input", null, tourLine);

    tour.type = "checkbox";
    tour.checked = entry.tourAuto !== false;
    create("span", null, tourLine, t("teacher.autoTour"));

    // Vorlage
    const template = create("div", "admin-template", card);

    create("p", null, template, entry.hasTemplate
        ? t("teacher.templateStored", { Namen: entry.templateName || t("teacher.unnamed") })
        : t("teacher.templateHint"));

    const fileLabel = create("label", null, template, t("teacher.templateFile"));
    const file = create("input", null, template);

    file.type = "file";
    file.accept = ".json,application/json";
    file.id = `template-${entry.slug}`;
    fileLabel.htmlFor = file.id;

    let newTemplate;      // undefined = unverändert, null = entfernen, Objekt = neue Vorlage

    file.addEventListener("change", async () => {

        try {
            newTemplate = await importProject(file.files[0]);
            updateState();
            message(t("teacher.templateSelected", { Namen: newTemplate.destination || t("teacher.unnamed") }));
        } catch (error) {
            newTemplate = undefined;
            file.value = "";
            message(t("teacher.invalidProjectFile", { message: error.message }), true);
        }
    });

    if (entry.hasTemplate) {
        const remove = create("button", null, template, t("teacher.removeTemplate"));
        remove.type = "button";
        remove.addEventListener("click", () => { newTemplate = null; updateState(); message(t("teacher.templateRemovedOnSave")); });
    }

    // Ein Knopf speichert alle Einstellungen der Klasse. Die Leiste bleibt beim Scrollen sichtbar und nennt offene Änderungen.
    const saveBar = create("div", "admin-save-bar", card);
    const save = create("button", "button-primary admin-save", saveBar, t("teacher.saveSettings"));
    const state = create("span", "admin-save-state", saveBar);
    const actions = create("div", "admin-actions admin-class-actions", card);
    const duplicate = create("button", null, actions, t("teacher.duplicateClass"));
    const del = create("button", "heff-danger", actions, t("teacher.deleteClass"));

    state.setAttribute("role", "status");

    const settings = () => {

        const { criteriaSet, symptomPreselection } = setSection.read();

        return {
            criteriaSet,
            symptomPreselection,
            name: name.value,
            active: active.checked,
            expires: expires.value || null,
            features: Object.fromEntries(FEATURE_KEYS.map(key => [key, boxes.get(key).checked])),
            banner: banner.value,
            language: languageSelect.value,
            material: material.value,
            tourAuto: tour.checked
        };
    };

    const saved = JSON.stringify(settings());
    const isDirty = () => newTemplate !== undefined || JSON.stringify(settings()) !== saved;

    function updateState() {

        const dirty = isDirty();

        state.textContent = dirty ? t("teacher.unsavedChanges") : t("teacher.everythingSaved");
        saveBar.classList.toggle("is-dirty", dirty);
        dirty ? dirtyCards.set(entry.slug, article) : dirtyCards.delete(entry.slug);
    }

    // Auch Knöpfe wie „Einsteiger“ oder „Alle“ ändern Werte, deshalb zusätzlich nach jedem Klick prüfen
    ["input", "change", "click"].forEach(type => card.addEventListener(type, () => setTimeout(updateState)));

    dirtyCards.delete(entry.slug);
    updateState();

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
                t("teacher.confirmSetChange"));
            if (!ok) return;
        }

        const body = settings();

        if (newTemplate !== undefined) body.template = newTemplate;

        save.disabled = true;

        try {
            const { class: updated } = await api(`/api/admin/classes/${entry.slug}`, { method: "PUT", body, headers: auth() });

            // Nur diese Karte neu aufbauen: Angefangene Änderungen an anderen Klassen bleiben stehen
            dirtyCards.delete(entry.slug);

            const fresh = classCard(updated);

            article.replaceWith(fresh);
            fresh.querySelector(".admin-submissions").replaceWith(submissionsBox);    // samt angefangener Rückmeldung
            fresh.querySelector(".admin-save")?.focus({ preventScroll: true });
            message(t("teacher.classSaved", { entry: updated.name }));
        } catch (error) {
            handleError(error);
        }

        save.disabled = false;
    });

    duplicate.addEventListener("click", async () => {

        // Name der Kopie: „… (Kopie)“, bei Bedarf mit Zahl
        for (let number = 1; number <= 9; number++) {

            const copyName = (number > 1 ? t("common.copyNameNumbered", { name: entry.name, n: number }) : t("common.copyName", { name: entry.name })).slice(0, 60);

            try {
                const { class: copy } = await api("/api/admin/classes", { method: "POST", body: { name: copyName, copyFrom: entry.slug }, headers: auth() });
                message(t("teacher.classCopied", { copy: copy.name, slug: classLink(copy.slug) }));
                await loadClasses();
                return;
            } catch (error) {
                if (error.status !== 409) { handleError(error); return; }
            }
        }

        message(t("teacher.tooManyCopies"), true);
    });

    del.addEventListener("click", async () => {

        if (!confirm(t("teacher.confirmDeleteClass", { entry: entry.name }))) return;

        try {
            await api(`/api/admin/classes/${entry.slug}`, { method: "DELETE", headers: auth() });
            dirtyCards.delete(entry.slug);
            message(t("teacher.classDeleted", { entry: entry.name }));
            await loadClasses();
        } catch (error) {
            handleError(error);
        }
    });

    return article;
}

function handleError(error) {

    if (error.status === 401) {
        signOut(t("teacher.sessionExpired"), true);
        return;
    }

    message(error.message, true);
}

async function loadClasses() {

    try {

        const { classes } = await api("/api/admin/classes", { headers: auth() });

        show("panel");

        // Karten mit ungespeicherten Eingaben bleiben stehen, alle anderen werden neu aufgebaut
        const started = slug => dirtyCards.get(slug) ?? [...openFeedback].map(node => node.closest(".admin-class")).find(card => card?.dataset.slug === slug);

        $("admin-classes").replaceChildren(...classes.map(entry => started(entry.slug) ?? classCard(entry)));
        openFeedback.forEach(node => { if (!node.isConnected) openFeedback.delete(node); });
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
            [t("teacher.classes"), String(status.classes)],
            [t("teacher.shares"), t("teacher.roomCount", { rooms: status.rooms, maxRooms: status.maxRooms })],
            [t("teacher.roomExpiry"), t("teacher.days", { count: status.roomTtlDays })],
            [t("teacher.teacherSignIn"), status.passwordKind === "hash" ? t("teacher.passwordHashed") : t("teacher.passwordPlain")],
            [t("teacher.sessionDuration"), t("teacher.hours", { count: status.sessionHours })]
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
        const format = time => new Date(time).toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" });

        $("admin-rooms-empty").hidden = rooms.length > 0;

        $("admin-rooms").replaceChildren(...rooms.map(room => {

            const row = create("li", "admin-room");

            create("span", "admin-room-name", row, room.destination || t("teacher.noDestination"));
            create("span", "muted", row, t("teacher.roomInfo", { count: room.timepoints, updated: format(room.updated), id: room.id.slice(0, 6) }));

            const remove = create("button", "heff-danger", row, t("teacher.deleteShare"));

            remove.type = "button";
            remove.addEventListener("click", async () => {

                if (!confirm(t("teacher.confirmDeleteShare"))) return;

                try {
                    await api(`/api/admin/rooms/${room.id}`, { method: "DELETE", headers: auth() });
                    message(t("teacher.shareDeleted"));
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
    const title = create("h2", null, heading, t("teacher.qrTitle", { entry: entry.name }));
    const close = create("button", null, heading, t("teacher.close"));

    title.id = "admin-qr-title";
    close.type = "button";
    close.addEventListener("click", () => dialog.close());

    const body = create("div", "heff-tool-form", dialog);

    if (new TextEncoder().encode(link).length > MAX_QR_BYTES) {

        create("p", "admin-message is-error", body, t("teacher.qrTooLong"));

    } else {

        const holder = create("div", "admin-qr", body);

        holder.appendChild(qrSvgElement(link, { label: t("teacher.qrForClassLink", { entry: entry.name }) }));

        create("p", "admin-qr-link", body, link);
        create("p", "muted", body, t("teacher.qrLocalHint"));

        const actions = create("div", "collab-actions", body);
        const print = create("button", "button-primary", actions, t("teacher.printNotice"));
        const save = create("button", null, actions, t("teacher.saveQrSvg"));

        print.type = save.type = "button";

        print.addEventListener("click", async () => {

            await savePdf(fileWord(t("teacher.qrCode")) + "-" + entry.slug, {
                title: entry.name, svg: qrSvgElement(link, { label: t("teacher.qrFor", { entry: entry.name }) }),
                lines: [t("teacher.openOrScan")],
                after: [link, entry.banner].filter(Boolean)
            });
        });

        save.addEventListener("click", () => downloadBlob(new Blob([qrSvgText(link)], { type: "image/svg+xml" }), `${fileWord(t("teacher.qrCode"))}-${safeName(entry.name, fileWord(t("teacher.class")))}.svg`));
    }

    dialog.addEventListener("close", () => dialog.remove());
    dialog.showModal();
}

// ---------- Sicherung und Wiederherstellung ----------

async function backup() {

    try {

        const data = await api("/api/admin/export", { headers: auth() });
        const day = new Date().toISOString().slice(0, 10);

        downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), `${fileWord(t("teacher.heffClasses"))}-${day}.json`);
        message(t("teacher.backupSaved", { classes: data.classes.length }));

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
        message(t("teacher.fileUnreadable"), true);
        $("admin-restore-file").value = "";
        return;
    }

    try {

        if ($("admin-restore-overwrite").checked) dirtyCards.clear();

        const result = await api("/api/admin/import", { method: "POST", body: { ...data, overwrite: $("admin-restore-overwrite").checked }, headers: auth() });
        const parts = [t("teacher.classesRestored", { restored: result.imported })];

        if (result.skipped.length) parts.push(t("teacher.restoreSkipped", { skipped: result.skipped.length, skipped2: result.skipped.join(", ") }));
        if (result.invalid.length) parts.push(t("teacher.restoreInvalid", { invalid: result.invalid.length, invalid2: result.invalid.join(", ") }));

        message(parts.join("; ") + ".", result.invalid.length > 0);

        await loadClasses();

    } catch (error) {

        handleError(error);
    }

    $("admin-restore-file").value = "";
}

async function create_() {

    const name = $("admin-class-name").value.trim();

    if (!name) { message(t("teacher.nameRequired"), true); return; }

    const body = {
        name,
        criteriaSet: document.querySelector("input[name=admin-new-set]:checked")?.value ?? "choice"
    };

    const preset = PRESETS.find(item => item.name === $("admin-class-preset").value);

    if (preset) body.features = Object.fromEntries(FEATURE_KEYS.map(key => [key, !preset.hide.includes(key)]));

    // Zufälliger Zusatz: der Link lässt sich nicht aus dem Klassennamen erraten
    if ($("admin-class-random").checked) {

        const base = slugify(name).slice(0, 35).replace(/-+$/, "");

        if (!base) { message(t("teacher.noAddressFromName"), true); return; }

        body.slug = `${base}-${randomSuffix()}`;
    }

    try {
        const { class: entry } = await api("/api/admin/classes", { method: "POST", body, headers: auth() });
        $("admin-class-name").value = "";
        $("admin-slug-preview").textContent = "–";
        openCards.add(entry.slug);
        message(t("teacher.classCreated", { entry: entry.name, slug: classLink(entry.slug) }) + (body.criteriaSet === "symptoms" ? ` ${t("teacher.preselectInSettings")}` : ""));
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
    option.selected = preset.name === t("classes.beginners");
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
    $("admin-no-server").hidden = false;

} else if (token) {

    await loadClasses();

} else {

    show("login");
}
