// Auswahl des Kriterien-Sets (Standard-Set oder „Symptome des globalen Wandels“) und der Symptome.
//
// Das Set und die Auswahl gelten für das ganze Projekt, also für alle Untersuchungsjahre. Eine Änderung der
// Auswahl löscht keine Bewertungen: Bewertungen nicht ausgewählter Symptome und des anderen Sets bleiben im
// Projekt gespeichert und kommen zurück, sobald sie wieder ausgewählt sind.
//
// Nach einer Änderung wird das Projekt gespeichert und die Seite neu geladen. So sehen alle Module (Diagramme,
// PDF, Folien …) sofort dieselben Kriterien.
//
// Lehrkräfte können pro Klasse festlegen: Standard-Set, Symptom-Set oder „Schüler wählen“ (auch ohne Server die Vorgabe),
// dazu eine Vorauswahl der Symptome. Siehe js/class-config.js und js/admin.js.

import { peekProject, saveProject } from "./storage.js";
import { CRITERIA, DIMENSIONS, CATEGORY_MODE, CRITERIA_SET, MIN_SYMPTOMS, STANDARD_CRITERIA, syncCriteria, criteriaSetOf } from "./criteria.js";
import { ensureCriteria } from "./model.js";
import { SYMPTOMS, SET_STANDARD, SET_SYMPTOMS, STANDARD_NAME, SYMPTOMS_NAME, SYMPTOMS_NOTE, normalizeSelection, normalizeSet } from "./symptoms.js";
import { classSet, classPreselection } from "./class-set.js";

const NOTICE = "heff-set-notice";

// Mit „Eigene Kategorien“ (CATEGORY_MODE custom) gibt es keine Sets.
const enabled = CATEGORY_MODE !== "custom" && !!document.querySelector(".project-settings");

function create(tag, className, parent, text) {

    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);

    return node;
}

const project = () => peekProject();

function remember(text) {
    try { sessionStorage.setItem(NOTICE, text); } catch { /* ignorieren */ }
}

function takeNotice() {

    try {
        const text = sessionStorage.getItem(NOTICE);
        sessionStorage.removeItem(NOTICE);
        return text;
    } catch {
        return null;
    }
}

// Set und Auswahl übernehmen, speichern, Seite neu laden.
function commit(set, selection, notice) {

    const current = project();

    current.criteriaSet = normalizeSet(set);

    if (selection) current.symptomSelection = normalizeSelection(selection);

    syncCriteria(current);
    ensureCriteria(current);

    if (!saveProject(current)) {
        message("Das Projekt konnte im Browser nicht gespeichert werden. Bitte sichere es als Datei.", true);
        return false;
    }

    remember(notice);
    location.reload();

    return true;
}

let messageNode = null;

function message(text, error = false) {

    if (!messageNode) return;

    messageNode.textContent = text;
    messageNode.classList.toggle("error", error);
    messageNode.hidden = !text;
}

// Neues Projekt: weder Destination noch eine einzige Bewertung eingetragen.
function isFreshProject() {

    const current = project();

    if (String(current.destination ?? "").trim()) return false;

    return !(current.timepoints ?? []).some(point => Object.values(point.assessments ?? {})
        .some(entry => entry && entry.value !== null && entry.value !== undefined));
}

// Überschrift und Einleitung passen zum aktiven Set: Das Standard-Set bleibt unverändert.
function adaptHeading(set) {

    if (set !== SET_SYMPTOMS) return;

    const title = document.querySelector(".intro h1");
    const lead = document.querySelector(".intro h1 + p");

    if (title) title.textContent = `${SYMPTOMS_NAME} analysieren`;

    if (lead) lead.textContent = "Untersuche ausgewählte Symptome des globalen Wandels in den Dimensionen Ökonomie, Ökologie und Soziales für eine Destination.";
}

function setupPanel() {

    const panel = create("section", "panel criteria-set-panel");

    panel.id = "criteria-set-panel";
    panel.setAttribute("aria-labelledby", "criteria-set-title");
    panel.dataset.feature = "criteria-set";

    // Kopfzeile: Titel, Zusammenfassung in einer Zeile und „Ändern“. Die Auswahl selbst ist eingeklappt,
    // damit das Diagramm und die Bewertung nach dem Start nicht nach unten rutschen.
    const head = create("div", "criteria-set-head", panel);

    create("h2", null, head, "Kriterien-Set").id = "criteria-set-title";

    const toggle = create("button", "criteria-set-toggle", head, "Ändern");

    toggle.type = "button";
    toggle.id = "criteria-set-toggle";
    toggle.setAttribute("aria-controls", "criteria-set-details");
    toggle.setAttribute("aria-expanded", "false");

    const summary = create("p", "criteria-set-summary", panel);

    summary.id = "criteria-set-summary";

    messageNode = create("p", "criteria-set-message", panel);
    messageNode.setAttribute("role", "status");
    messageNode.hidden = true;

    const details = create("div", "criteria-set-details", panel);

    details.id = "criteria-set-details";
    details.hidden = true;

    function setExpanded(expanded) {

        details.hidden = !expanded;
        toggle.setAttribute("aria-expanded", String(expanded));
        toggle.textContent = expanded ? "Schließen" : "Ändern";
    }

    const fixed = classSet();

    // Auswahl des Sets: entfällt, wenn die Lehrkraft das Set festgelegt hat
    const choice = create("fieldset", "criteria-set-choice", details);

    create("legend", null, choice, "Welche Kriterien möchtest du bewerten?");

    const radios = {};

    [[SET_STANDARD, `${STANDARD_NAME} (${STANDARD_CRITERIA.length} Kriterien)`, "Die bisherigen fünfzehn Kriterien, fünf je Dimension."],
        [SET_SYMPTOMS, `${SYMPTOMS_NAME} (Auswahl aus ${SYMPTOMS.length} Symptomen)`, "Du wählst die Symptome aus, die zu deinem Untersuchungsgebiet passen."]].forEach(([value, label, help]) => {

        const row = create("label", "criteria-set-option", choice);
        const input = create("input", null, row);

        input.type = "radio";
        input.name = "criteria-set";
        input.value = value;
        radios[value] = input;

        const text = create("span", null, row);

        create("strong", null, text, label);
        create("small", null, text, help);
    });

    if (fixed) {
        choice.hidden = true;
        create("p", "hint", details, `Deine Lehrkraft hat das ${fixed === SET_SYMPTOMS ? SYMPTOMS_NAME : STANDARD_NAME} festgelegt. Deine bisherigen Bewertungen bleiben gespeichert, sie erscheinen wieder, sobald das andere Set aktiv ist.`);
    }

    const actions = create("div", "criteria-set-actions", details);

    const openPicker = create("button", null, actions, "Symptome auswählen");

    openPicker.type = "button";
    openPicker.id = "symptom-open";

    // ---------------- Auswahl der Symptome ----------------

    const picker = create("div", "symptom-picker", details);

    picker.id = "symptom-picker";
    picker.hidden = true;

    create("p", "hint", picker, `Wähle mindestens ${MIN_SYMPTOMS} Symptome, die zum Untersuchungsgebiet passen. Eine Änderung der Auswahl löscht keine Bewertungen. ${SYMPTOMS_NOTE}`);

    const checks = new Map();

    DIMENSIONS.forEach(dimension => {

        const items = SYMPTOMS.filter(item => item.dimension === dimension.id);

        if (!items.length) return;

        const group = create("fieldset", "symptom-group", picker);
        const legend = create("legend", null, group);
        const legendText = create("span", null, legend);

        const tools = create("span", "symptom-group-tools", legend);
        const all = create("button", null, tools, "Alle");
        const none = create("button", null, tools, "Keine");

        all.type = none.type = "button";
        all.setAttribute("aria-label", `Alle Symptome der Dimension ${dimension.name} auswählen`);
        none.setAttribute("aria-label", `Alle Symptome der Dimension ${dimension.name} abwählen`);

        const list = create("div", "symptom-list", group);

        items.forEach(item => {

            const row = create("label", "symptom-item", list);
            const box = create("input", null, row);

            box.type = "checkbox";
            box.value = item.id;
            box.dataset.dimension = dimension.id;
            row.title = item.hint;

            create("span", "symptom-code", row, item.id);
            create("span", "symptom-name", row, item.name);
            if (item.hint) create("small", "symptom-desc", row, item.hint);

            if (item.ambiguous) create("em", "symptom-open-badge", row, "zweideutig");

            checks.set(item.id, box);
            box.addEventListener("change", update);
        });

        const count = () => items.filter(item => checks.get(item.id).checked).length;

        const refreshLegend = () => { legendText.textContent = `${dimension.name} (${count()} von ${items.length})`; };

        refreshLegend();
        group.addEventListener("change", refreshLegend);
        group.refresh = refreshLegend;

        all.addEventListener("click", () => { items.forEach(item => { checks.get(item.id).checked = true; }); refreshLegend(); update(); });
        none.addEventListener("click", () => { items.forEach(item => { checks.get(item.id).checked = false; }); refreshLegend(); update(); });
    });

    const footer = create("div", "symptom-footer", picker);
    const counter = create("span", "symptom-counter", footer);

    counter.setAttribute("role", "status");

    const apply = create("button", "primary", footer, "Auswahl festlegen");
    const cancel = create("button", null, footer, "Abbrechen");
    const preselect = create("button", null, footer, "Vorauswahl der Lehrkraft laden");

    apply.type = cancel.type = preselect.type = "button";
    apply.id = "symptom-apply";
    preselect.hidden = !classPreselection().length;

    function selected() {
        return SYMPTOMS.filter(item => checks.get(item.id).checked).map(item => item.id);
    }

    function update() {

        const chosen = selected().length;

        counter.textContent = `${chosen} von ${SYMPTOMS.length} Symptomen ausgewählt` + (chosen < MIN_SYMPTOMS ? ` – mindestens ${MIN_SYMPTOMS} nötig` : chosen > 18 ? " – bei vielen Symptomen zeigt das Diagramm nur Kennung und Kurzname" : "");
        apply.disabled = chosen < MIN_SYMPTOMS;

        // Hinweis: Weniger als 3 Symptome in einer Dimension ergeben dort nur eine geringe Datenabdeckung.
        const thin = DIMENSIONS
            .filter(dimension => SYMPTOMS.some(item => item.dimension === dimension.id))
            .filter(dimension => SYMPTOMS.filter(item => item.dimension === dimension.id && checks.get(item.id).checked).length < 3)
            .map(dimension => dimension.name);

        if (chosen >= MIN_SYMPTOMS && thin.length) {
            counter.textContent += ` – Achtung: In ${thin.join(", ")} sind weniger als 3 Symptome gewählt. Dort erscheint dauerhaft „Geringe Datenabdeckung“ oder „Nicht bewertet“. Empfohlen: mindestens 3 je Dimension.`;
        }
    }

    function fill(ids) {

        const wanted = new Set(ids);

        SYMPTOMS.forEach(item => { checks.get(item.id).checked = wanted.has(item.id); });

        picker.querySelectorAll(".symptom-group").forEach(group => group.refresh?.());
        update();
    }

    function open(ids) {

        setExpanded(true);
        fill(ids);
        picker.hidden = false;
        openPicker.setAttribute("aria-expanded", "true");
        picker.scrollIntoView?.({ block: "nearest" });
    }

    function close() {

        picker.hidden = true;
        openPicker.setAttribute("aria-expanded", "false");

        if (radios[CRITERIA_SET]) radios[CRITERIA_SET].checked = true;
    }

    openPicker.setAttribute("aria-controls", "symptom-picker");
    openPicker.setAttribute("aria-expanded", "false");

    openPicker.addEventListener("click", () => {

        const stored = normalizeSelection(project().symptomSelection);

        picker.hidden ? open(stored.length ? stored : classPreselection()) : close();
    });

    cancel.addEventListener("click", close);

    toggle.addEventListener("click", () => {

        if (!details.hidden && !picker.hidden) close();

        setExpanded(details.hidden);
    });
    preselect.addEventListener("click", () => fill(classPreselection()));

    apply.addEventListener("click", () => {

        const chosen = selected();

        if (chosen.length < MIN_SYMPTOMS) return;

        commit(SET_SYMPTOMS, chosen, `Auswahl übernommen: ${chosen.length} Symptome. Bewertungen bleiben erhalten, auch für Symptome, die du abgewählt hast.`);
    });

    radios[SET_STANDARD].addEventListener("change", () => {

        if (!radios[SET_STANDARD].checked) return;

        commit(SET_STANDARD, null, "Standard-Set aktiv. Bewertungen des Symptom-Sets bleiben gespeichert und kommen zurück, wenn du es wieder wählst.");
    });

    radios[SET_SYMPTOMS].addEventListener("change", () => {

        if (!radios[SET_SYMPTOMS].checked) return;

        const stored = normalizeSelection(project().symptomSelection);

        // Schon eine Auswahl vorhanden: direkt wechseln. Sonst zuerst Symptome auswählen.
        if (stored.length >= MIN_SYMPTOMS) {
            commit(SET_SYMPTOMS, null, "Symptom-Set aktiv. Bewertungen des Standard-Sets bleiben gespeichert.");
        } else {
            open(classPreselection());
        }
    });

    // ---------------- Zusammenfassung ----------------

    function describe() {

        const { set, selection } = criteriaSetOf(project());

        radios[set].checked = true;

        if (set === SET_SYMPTOMS) {

            const stored = normalizeSelection(project().symptomSelection);
            const open_ = stored.length < MIN_SYMPTOMS;

            summary.textContent = open_
                ? `Aktuell: ${SYMPTOMS_NAME}. Es ist noch keine Auswahl getroffen, deshalb sind vorerst alle ${SYMPTOMS.length} Symptome aktiv. Wähle die Symptome, die zu deinem Untersuchungsgebiet passen.`
                : `Aktuell: ${SYMPTOMS_NAME} mit ${selection.length} von ${SYMPTOMS.length} Symptomen. Die Auswahl gilt für alle Untersuchungsjahre.` + (fixed === SET_SYMPTOMS ? " Festgelegt von deiner Lehrkraft." : "");

            openPicker.hidden = false;
            openPicker.textContent = "Symptome auswählen oder ändern";

            return open_;
        }

        summary.textContent = `Aktuell: ${STANDARD_NAME} mit ${STANDARD_CRITERIA.length} Kriterien.` + (fixed === SET_STANDARD ? " Festgelegt von deiner Lehrkraft." : "");
        openPicker.hidden = true;

        return false;
    }

    const needsSelection = describe();

    const notice = takeNotice();

    if (notice) message(notice);

    // Klasse mit Symptom-Set ohne Auswahl: gleich die Auswahl öffnen (mit der Vorauswahl der Lehrkraft)
    if (needsSelection) open(classPreselection());

    // Ausgeklappt nur dort, wo noch etwas zu entscheiden ist: beim Anlegen einer neuen Analyse ohne Vorgabe der Lehrkraft.
    // Legt die Lehrkraft das Standard-Set fest, gibt es nichts zu ändern.
    if (!needsSelection) setExpanded(!notice && !fixed && isFreshProject());

    toggle.hidden = fixed === SET_STANDARD;

    adaptHeading(criteriaSetOf(project()).set);

    document.querySelector(".project-settings").after(panel);

    return panel;
}

// Legt die Klasse ein Set fest, das vom Projekt abweicht, wird das Projekt umgestellt (Bewertungen bleiben erhalten).
function enforce() {

    const fixed = classSet();

    if (!fixed) return;

    const current = project();

    if (normalizeSet(current.criteriaSet) === fixed) return;

    const selection = fixed === SET_SYMPTOMS && normalizeSelection(current.symptomSelection).length < MIN_SYMPTOMS
        ? classPreselection()
        : null;

    commit(fixed, selection, `Deine Lehrkraft hat das ${fixed === SET_SYMPTOMS ? SYMPTOMS_NAME : STANDARD_NAME} festgelegt. Deine bisherigen Bewertungen bleiben gespeichert, sie erscheinen wieder, sobald das andere Set aktiv ist.`);
}

if (enabled) {

    setupPanel();
    enforce();

    // Die Klasseneinstellungen kommen vom Server und können etwas später eintreffen.
    // Das Panel wird nach dem Eintreffen der Klassenkonfiguration neu aufgebaut, damit es nicht noch die freie Auswahl zeigt.
    window.addEventListener("heff:class-config", () => {
        document.getElementById("criteria-set-panel")?.remove();
        setupPanel();
        enforce();
    });
}

// Für Tests und andere Module
export { CRITERIA };
