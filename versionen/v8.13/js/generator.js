// Eigene Netzdiagramme: Bedienoberfläche.
//
// Mehrere Diagramme, jedes mit eigenen Werten, Bezeichnung und Einstellungen. Das Menü rechts
// gehört immer zum gerade gewählten Diagramm. Zwei Ansichten (Einstellung „Mehrere Diagramme“):
//   untereinander – alle Diagramme als Karten, ein Klick wählt das Diagramm zum Bearbeiten
//   einzeln       – ein Diagramm, Wechsel über die Auswahlliste
// Zeichnung und Geometrie: net-chart.js · Export (PNG, SVG, ZIP, PDF): net-export.js.

import {
    N, CX, CY, MAX_SECTORS, createChart, sanitizeChart, normalizeSectors, setSectorCount,
    renderChart, angleOf, maxFactor, newId, DEFAULTS, OVERLAY_COLOR
} from "./net-chart.js";

import { downloadPng, downloadSvg, downloadAll, downloadPdf, fileBase } from "./net-export.js";
import { openFullscreenView } from "./fullscreen-view.js";

const $ = selector => document.querySelector(selector);
const E = text => String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

const KEY = "heff-netzdiagramm-v3";
const OLD_KEY = "heff-netzdiagramm-v2";
const MAX_CHARTS = 100;

// ----------------------------------------
// Speicher (Browser)
// ----------------------------------------

let storageFailed = false;

function migrateOld() {

    // Frühere Version: ein einziges Diagramm. Aussehen bleibt erhalten.

    const raw = JSON.parse(localStorage.getItem(OLD_KEY));

    if (!raw || typeof raw !== "object") return null;

    const baselineShown = !!raw.two && raw.bl !== false;

    return sanitizeChart({
        ...raw,
        name: "Diagramm 1",
        line: raw.smooth === false ? "straight" : "arc",
        bl: baselineShown,
        blh: true
    });
}

function loadState() {

    try {

        const saved = JSON.parse(localStorage.getItem(KEY));

        if (saved && Array.isArray(saved.charts) && saved.charts.length) {

            const charts = saved.charts.slice(0, MAX_CHARTS).map(sanitizeChart);
            const ids = new Set();

            // Doppelte Kennungen vermeiden
            charts.forEach(chart => { if (ids.has(chart.id)) chart.id = newId(); ids.add(chart.id); });

            return {
                view: ["single", "overlay"].includes(saved.view) ? saved.view : "stack",
                overlayId: charts.some(chart => chart.id === saved.overlayId) ? saved.overlayId : null,
                overlayColor: /^#[0-9a-f]{6}$/i.test(saved.overlayColor) ? saved.overlayColor : OVERLAY_COLOR,
                cardSize: ["large", "medium", "small"].includes(saved.cardSize) ? saved.cardSize : "large",
                activeId: charts.some(chart => chart.id === saved.activeId) ? saved.activeId : charts[0].id,
                charts
            };
        }

    } catch (error) {
        console.error("Gespeicherte Netzdiagramme konnten nicht gelesen werden:", error);
    }

    let first = null;

    try { first = migrateOld(); } catch { first = null; }

    first ??= createChart();

    return { view: "stack", cardSize: "large", overlayId: null, overlayColor: OVERLAY_COLOR, activeId: first.id, charts: [first] };
}

const state = loadState();

let saveTimer;

function persist() {

    clearTimeout(saveTimer);

    saveTimer = setTimeout(() => {

        try {

            localStorage.setItem(KEY, JSON.stringify({ version: 3, ...state }));

            if (storageFailed) {
                storageFailed = false;
                message("");
            }

        } catch {

            storageFailed = true;

            message("Die Diagramme konnten nicht im Browser gespeichert werden. Bitte Dateien exportieren, damit nichts verloren geht.", true);
        }
    }, 400);
}

const byId = id => state.charts.find(chart => chart.id === id);
const active = () => byId(state.activeId) ?? state.charts[0];
const indexOf = chart => state.charts.indexOf(chart);

// ----------------------------------------
// Menü rechts (gehört zum gewählten Diagramm)
// ----------------------------------------

const SELECT_LINE = [["arc", "Kreisbogen (folgt dem Kreis)"], ["straight", "Gerade Verbindung"]];

const GROUPS = [
    ["Allgemein", [
        ["title", "Titel im Diagramm", "text"],
        ["n", "Anzahl der Kategorien", "range", 3, 24, 1],
        ["max", "Skala bis", "range", 2, 20, 1],
        ["snap", "Auf ganze Werte einrasten", "check"],
        ["vals", "Werte am Punkt anzeigen", "check"]]],
    ["Linie und Fläche", [
        ["lw", "Liniendicke", "range", 0, 14, .5],
        ["lc", "Linienfarbe", "color"],
        ["fill", "Füllfarbe", "color"],
        ["fop", "Deckkraft der Füllung", "range", 0, 1, .05],
        ["line", "Verbindungslinien", "select", SELECT_LINE]]],
    ["Ausgangslage", [
        ["bl", "Ausgangslage als Kreis anzeigen", "check"],
        ["bv", "Lage der Ausgangslage (% des Kreisradius)", "range", 0, 100, 1],
        ["blh", "Ausgangslage hervorheben (dickere Linie)", "check"],
        ["blw", "Linienstärke der Ausgangslage", "range", 1, 14, .5],
        ["bd", "Ausgangslage gestrichelt", "check"],
        ["cn", "Farbe der Ausgangslage", "color"],
        ["two", "Linienfarbe je nach Lage zur Ausgangslage ändern", "check"],
        ["co", "Farbe außerhalb der Ausgangslage", "color"],
        ["ci", "Farbe innerhalb der Ausgangslage", "color"]]],
    ["Punkte", [
        ["ps", "Punktgröße", "range", 3, 26, 1],
        ["pc", "Punktfarbe", "color"]]],
    ["Kreis und Raster", [
        ["R", "Größe des Kreises", "range", 80, 270, 1],
        ["ring", "Anzahl der Ringe", "range", 1, 10, 1],
        ["gw", "Dicke des Kreises / der Ringe", "range", 0, 12, .5],
        ["aw", "Dicke der Achsenlinien", "range", 0, 12, .5],
        ["round", "Runde Ringe statt Vieleck", "check"],
        ["over", "Punkte dürfen über den Kreis hinaus", "check"],
        ["ext", "Maximaler Überstand (Faktor)", "range", 1.1, 2, .05],
        ["axes", "Achsenlinien", "check"],
        ["gc", "Rasterfarbe", "color"]]],
    ["Sektoren", [
        ["secOn", "Kreis in farbige Sektoren unterteilen", "check"],
        ["secCount", "Anzahl der Sektoren", "range", 1, MAX_SECTORS, 1],
        ["secOp", "Deckkraft der Farben", "range", 0.02, 0.5, 0.01],
        ["secLabel", "Beschriftung in der Sektorfarbe", "check"],
        ["secLegend", "Legende mit Sektornamen anzeigen", "check"]]],
    ["Text und Hintergrund", [
        ["fs", "Schriftgröße", "range", 10, 32, 1],
        ["sfs", "Schriftgröße der Unterüberschrift", "range", 8, 28, 1],
        ["sc", "Farbe der Unterüberschrift", "color"],
        ["ld", "Abstand der Beschriftung", "range", 10, 80, 1],
        ["tc", "Textfarbe", "color"],
        ["bg", "Hintergrundfarbe", "color"]]]
];

function fieldHtml([key, label, type, min, max, step]) {

    if (type === "range") {
        return `<label class="r"><span>${label}</span><output id="o_${key}"></output><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label}"></label>`;
    }

    if (type === "check") {
        return `<label class="c"><input type="checkbox" data-k="${key}">${label}</label>`;
    }

    if (type === "select") {
        return `<label class="r"><span>${label}</span><select data-k="${key}">${min.map(([value, text]) => `<option value="${value}">${text}</option>`).join("")}</select></label>`;
    }

    return `<label class="r"><span>${label}</span><input type="${type}" data-k="${key}"></label>`;
}

function buildSide() {

    let html = `
        <details class="panel" open id="g-charts">
            <summary>Diagramme und Ansicht</summary>
            <p class="gen-editing" id="editing"></p>
            <label class="r"><span>Bezeichnung des Diagramms</span><input type="text" data-k="name" maxlength="60"></label>
            <label class="r"><span>Mehrere Diagramme anzeigen</span>
                <select data-g="view">
                    <option value="stack">Alle untereinander</option>
                    <option value="single">Eines, Auswahl per Dropdown</option>
                    <option value="overlay">Zwei Diagramme überlagern</option>
                </select></label>
            <label class="r" id="size-row"><span>Größe bei „untereinander“</span>
                <select data-g="cardSize">
                    <option value="large">Groß</option>
                    <option value="medium">Mittel</option>
                    <option value="small">Klein</option>
                </select></label>
            <button id="spread" type="button" title="Alle Einstellungen dieses Diagramms (Linien, Farben, Raster, Schrift, Ausgangslage, Sektoren, Kategorienzahl, Skala) auf alle anderen übertragen. Bezeichnung, Titel, Kategorienamen und Werte bleiben unverändert.">Einstellungen auf alle Diagramme übertragen</button>
        </details>`;

    GROUPS.forEach(([title, rows], index) => {

        html += `<details class="panel" id="g-${index}"${index < 1 ? " open" : ""}><summary>${title}</summary>` + rows.map(fieldHtml).join("");

        if (title === "Sektoren") {
            html += '<div id="sec-list"></div><p class="hint" id="sec-hint"></p>';
        }

        html += "</details>";

        if (index === 0) {
            html += '<details class="panel" open><summary>Kategorien und Werte</summary><div id="cats"></div><button id="rs" type="button">Alle Werte auf die Mitte</button></details>';
        }
    });

    $("#side").innerHTML = html;
}

buildSide();

function visibility() {

    const chart = active();

    const show = (key, visible) => {
        const field = document.querySelector(`[data-k="${key}"]`);
        if (field) field.closest("label").hidden = !visible;
    };

    show("ext", chart.over);
    show("bv", chart.bl || chart.two);
    show("blh", chart.bl);
    show("blw", chart.bl && chart.blh);
    show("bd", chart.bl);
    show("cn", chart.bl || chart.two);
    ["co", "ci"].forEach(key => show(key, chart.two));
    ["secCount", "secOp", "secLabel", "secLegend"].forEach(key => show(key, chart.secOn));

    $("#sec-list").hidden = !chart.secOn;
    $("#sec-hint").hidden = !chart.secOn;
    $("#size-row").hidden = state.view !== "stack";
}

function categories() {

    const chart = active();
    const limit = +(chart.max * maxFactor(chart)).toFixed(2);

    $("#cats").innerHTML = Array.from({ length: chart.n }, (_, i) =>
        `<div class="cr"><input type="text" data-nm="${i}" value="${E(chart.names[i])}" aria-label="Name ${i + 1}"><input type="number" data-vi="${i}" min="0" max="${limit}" step="0.1" value="${+(chart.v[i] * chart.max).toFixed(1)}" aria-label="Wert ${i + 1}"><input type="text" class="sb" data-sb="${i}" value="${E(chart.subs[i] || "")}" placeholder="Unterüberschrift (optional)" aria-label="Unterüberschrift ${i + 1}"></div>`
    ).join("");
}

function sectorList() {

    const chart = active();

    $("#sec-list").innerHTML = chart.sectors.map((item, i) =>
        `<div class="sr"><input type="color" data-sc="${i}" value="${item.color}" aria-label="Farbe Sektor ${i + 1}"><input type="text" data-sn="${i}" value="${E(item.name)}" maxlength="40" aria-label="Name Sektor ${i + 1}"><input type="number" data-sk="${i}" min="1" max="${chart.n}" step="1" value="${item.count}" aria-label="Kategorien in Sektor ${i + 1}" title="Anzahl der Kategorien in diesem Sektor"></div>`
    ).join("");

    $("#sec-hint").textContent = `Sektor 1 beginnt bei Kategorie 1. Die Kategorienzahlen ergeben zusammen ${chart.n}.`;
}

function output(element) {
    const node = document.getElementById("o_" + element.dataset.k);
    if (node) node.textContent = element.value;
}

// Menü mit den Werten des gewählten Diagramms füllen.

function syncSide() {

    const chart = active();

    document.querySelectorAll("[data-k]").forEach(element => {

        const value = chart[element.dataset.k];

        if (element.type === "checkbox") element.checked = !!value;
        else element.value = value;

        output(element);
    });

    document.querySelectorAll("[data-g]").forEach(element => { element.value = state[element.dataset.g]; });

    $("#editing").innerHTML = `Das Menü gilt für: <strong>${E(chart.name || "Diagramm")}</strong> <span class="gen-up">(<a href="#stage" id="to-chart">zum Diagramm</a>)</span>`;

    visibility();
    categories();
    sectorList();
}

// Werte in den Eingabefeldern nachführen, ohne das gerade bearbeitete Feld zu überschreiben.

function syncValues() {

    const chart = active();

    document.querySelectorAll("[data-vi]").forEach(element => {
        if (document.activeElement !== element) element.value = +(chart.v[element.dataset.vi] * chart.max).toFixed(1);
    });
}

// ----------------------------------------
// Diagramme zeichnen
// ----------------------------------------

let drag = null;   // { id, i }

function renderOne(id) {

    const chart = byId(id);
    const svg = document.querySelector(`[data-card="${id}"] svg`);

    if (!chart || !svg) return;

    // Beim Neuzeichnen geht der Fokus verloren: den fokussierten Punkt (Tastaturbedienung) wiederherstellen.
    const focused = svg.contains(document.activeElement) ? document.activeElement.dataset?.i : undefined;

    svg.innerHTML = renderChart(chart, { interactive: true, dragging: drag?.id === id ? drag.i : -1, overlay: overlayFor(chart) });

    if (focused !== undefined) svg.querySelector(`[data-i="${focused}"]`)?.focus({ preventScroll: true });
}

// Überlagerung: Im Modus „überlagern“ wird über das gewählte Diagramm ein zweites mit gleicher Kategorienzahl gelegt.

function eligibleOverlays() {
    const base = active();
    return state.charts.filter(chart => chart.id !== base.id && chart.n === base.n);
}

function overlayFor(chart) {

    if (state.view !== "overlay" || chart.id !== state.activeId) return null;

    const other = byId(state.overlayId);

    if (!other || other.id === chart.id || other.n !== chart.n) return null;

    return { chart: other, color: state.overlayColor };
}

// Gültiges zweites Diagramm sicherstellen (beim Wechsel der Ansicht oder des Basisdiagramms).

function ensureOverlay() {

    const options = eligibleOverlays();

    if (!options.some(chart => chart.id === state.overlayId)) state.overlayId = options[0]?.id ?? null;
}

function cardHtml(chart, index) {

    const last = state.charts.length - 1;

    return `<section class="panel gen-card" data-card="${chart.id}" aria-label="Diagramm ${index + 1}">
        <div class="gc-head">
            <input class="gc-name" type="text" value="${E(chart.name)}" maxlength="60" aria-label="Bezeichnung von Diagramm ${index + 1}">
            <span class="gc-badge">Wird bearbeitet</span>
        </div>
        <svg viewBox="0 0 800 800" role="img" aria-label="${E(chart.name)}" font-family="Outfit, Arial, sans-serif"></svg>
        <div class="gc-actions">
            <button type="button" data-act="settings" class="gc-settings" title="Zum Menü mit den Einstellungen dieses Diagramms springen">Zu den Einstellungen ↓</button>
            <button type="button" data-act="full" title="Dieses Diagramm groß anzeigen, zum Beispiel für den Beamer">Vollbild</button>
            <button type="button" data-act="export" title="Dieses Diagramm exportieren">Exportieren</button>
            <button type="button" data-act="up" aria-label="Nach oben verschieben" title="Nach oben"${index === 0 ? " disabled" : ""}>↑</button>
            <button type="button" data-act="down" aria-label="Nach unten verschieben" title="Nach unten"${index === last ? " disabled" : ""}>↓</button>
            <button type="button" data-act="dup" title="Dieses Diagramm duplizieren">Duplizieren</button>
            <button type="button" data-act="del" class="heff-danger"${state.charts.length < 2 ? " disabled" : ""}>Löschen</button>
        </div>
    </section>`;
}

function markActive() {

    document.querySelectorAll("[data-card]").forEach(card => {
        card.classList.toggle("is-active", card.dataset.card === state.activeId);
    });
}

function buildBar() {

    const pick = $("#pick");

    pick.innerHTML = state.charts.map((chart, i) =>
        `<option value="${chart.id}">${i + 1}. ${E(chart.name || "Diagramm")}</option>`).join("");

    pick.value = state.activeId;

    $("#pick-wrap").hidden = state.view !== "single" && state.view !== "overlay";
    $("#pick-label").textContent = state.view === "overlay" ? "Basisdiagramm" : "Diagramm";

    // Überlagerung: zweites Diagramm wählbar (gleiche Kategorienzahl)

    $("#overlay-wrap").hidden = state.view !== "overlay";

    if (state.view === "overlay") {

        ensureOverlay();

        const options = eligibleOverlays();

        $("#overlay-pick").innerHTML = options.length
            ? options.map(chart => `<option value="${chart.id}">${indexOf(chart) + 1}. ${E(chart.name || "Diagramm")}</option>`).join("")
            : '<option value="">– kein passendes Diagramm –</option>';

        $("#overlay-pick").value = state.overlayId ?? "";
        $("#overlay-color").value = state.overlayColor;
        $("#overlay-hint").hidden = options.length > 0;
    }
    $("#count").textContent = state.view === "stack"
        ? `${state.charts.length} ${state.charts.length === 1 ? "Diagramm" : "Diagramme"} untereinander – klicke eines an, um es zu bearbeiten.`
        : state.view === "overlay"
            ? "Das zweite Diagramm wird gestrichelt über das Basisdiagramm gelegt. Beide brauchen dieselbe Kategorienzahl."
            : `${state.charts.length} ${state.charts.length === 1 ? "Diagramm" : "Diagramme"}`;

    $("#add").disabled = state.charts.length >= MAX_CHARTS;
    $("#dup").disabled = state.charts.length >= MAX_CHARTS;
    $("#del").disabled = state.charts.length < 2;
}

// Anzeige komplett neu aufbauen (nach Hinzufügen, Löschen, Verschieben, Ansichtswechsel).

function buildStage() {

    const list = state.view === "stack" ? state.charts : [active()];

    const holder = $("#charts");

    holder.className = "gen-charts size-" + state.cardSize + " view-" + state.view;
    holder.innerHTML = list.map(chart => cardHtml(chart, indexOf(chart))).join("");

    list.forEach(chart => renderOne(chart.id));

    markActive();
    buildBar();
}

function setActive(id, { build = false } = {}) {

    if (!byId(id)) return;

    const changed = id !== state.activeId;

    state.activeId = id;

    if (build || (state.view !== "stack" && changed)) buildStage();
    else { markActive(); buildBar(); }

    if (changed || build) syncSide();

    persist();
}

// ----------------------------------------
// Diagramme verwalten
// ----------------------------------------

function uniqueName() {

    const names = new Set(state.charts.map(chart => chart.name));

    for (let k = state.charts.length + 1; ; k++) {
        if (!names.has("Diagramm " + k)) return "Diagramm " + k;
    }
}

function insertAfter(chart, copy) {

    state.charts.splice(indexOf(chart) + 1, 0, copy);

    setActive(copy.id, { build: true });

    if (state.view === "stack") {
        document.querySelector(`[data-card="${copy.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

// Neues Diagramm: gleiche Darstellung, Kategorien und Sektoren wie das gewählte, Werte in der Mitte.

function addChart(source = active()) {

    if (state.charts.length >= MAX_CHARTS) return;

    const name = uniqueName();

    const copy = sanitizeChart({
        ...structuredClone(source),
        id: newId(),
        name,
        title: source.title === source.name ? name : source.title,
        v: Array(N).fill(.5)
    });

    insertAfter(source, copy);
}

function duplicateChart(source = active()) {

    if (state.charts.length >= MAX_CHARTS) return;

    const name = (source.name + " (Kopie)").slice(0, 60);

    insertAfter(source, sanitizeChart({
        ...structuredClone(source),
        id: newId(),
        name,
        title: source.title === source.name ? name : source.title
    }));
}

function deleteChart(chart = active()) {

    if (state.charts.length < 2) return;

    if (!confirm(`Diagramm „${chart.name}“ löschen?\n\nDas kann nicht rückgängig gemacht werden.`)) return;

    const index = indexOf(chart);

    state.charts.splice(index, 1);

    setActive(state.charts[Math.min(index, state.charts.length - 1)].id, { build: true });
}

function moveChart(chart, direction) {

    const index = indexOf(chart);
    const target = index + direction;

    if (target < 0 || target >= state.charts.length) return;

    [state.charts[index], state.charts[target]] = [state.charts[target], state.charts[index]];

    buildStage();
    persist();

    document.querySelector(`[data-card="${chart.id}"]`)?.scrollIntoView({ block: "nearest" });
}

// Darstellung (nicht Werte, Namen, Titel) auf alle Diagramme übertragen.

// Alle Einstellungen außer dem, was ein Diagramm ausmacht: Bezeichnung, Titel, Kategorienamen, Unterüberschriften und Werte.

const IDENTITY_KEYS = ["name", "title"];

function spreadSettings() {

    if (state.charts.length < 2) { message("Es gibt nur ein Diagramm."); return; }

    if (!confirm(`Alle Einstellungen von „${active().name}“ auf die anderen ${state.charts.length - 1} Diagramme übertragen?\n\nDas betrifft Linien, Farben, Raster, Schrift, Ausgangslage, Sektoren, Kategorienzahl und Skala. Bezeichnung, Titel, Kategorienamen und Werte bleiben unverändert.`)) return;

    const source = active();

    state.charts.forEach(chart => {

        if (chart === source) return;

        Object.keys(DEFAULTS).filter(key => !IDENTITY_KEYS.includes(key)).forEach(key => { chart[key] = source[key]; });

        chart.sectors = structuredClone(source.sectors);

        normalizeSectors(chart);

        // Werte dürfen den neuen Überstand nicht überschreiten

        const limit = maxFactor(chart);

        chart.v = chart.v.map(x => Math.min(x, limit));
    });

    ensureOverlay();
    buildStage();
    syncSide();
    persist();
    message("Alle Einstellungen wurden auf die anderen Diagramme übertragen.");
}

// ----------------------------------------
// Eingaben im Menü
// ----------------------------------------

function afterChange(chart, { rebuildCats = false, rebuildSectors = false, bar = false } = {}) {

    if (rebuildCats) categories();
    if (rebuildSectors) sectorList();

    visibility();
    renderOne(chart.id);

    if (bar) {
        buildBar();
        document.querySelectorAll(`[data-card="${chart.id}"] .gc-name`).forEach(input => {
            if (document.activeElement !== input) input.value = chart.name;
        });
        $("#editing").innerHTML = `Das Menü gilt für: <strong>${E(chart.name || "Diagramm")}</strong> <span class="gen-up">(<a href="#stage" id="to-chart">zum Diagramm</a>)</span>`;
    }

    persist();
}

$("#side").addEventListener("input", event => {

    const element = event.target;
    const chart = active();
    const key = element.dataset.k;

    if (element.dataset.g) {

        state[element.dataset.g] = element.value;

        if (element.dataset.g === "view") ensureOverlay();

        if (element.dataset.g === "view" || element.dataset.g === "cardSize") buildStage();

        visibility();
        persist();
        return;
    }

    if (key) {

        const value = element.type === "checkbox" ? element.checked
            : element.type === "range" ? +element.value
            : element.value;

        // Titel folgt der Bezeichnung, solange beide gleich sind

        if (key === "name") {
            if (chart.title === chart.name) chart.title = value;
            chart.name = value;
            afterChange(chart, { bar: true });
            return;
        }

        chart[key] = value;
        output(element);

        let rebuildCats = false;
        let rebuildSectors = false;

        if (key === "over" || key === "ext") {
            chart.v = chart.v.map(x => Math.min(x, maxFactor(chart)));
            rebuildCats = true;
        }

        if (key === "n") {
            normalizeSectors(chart);
            rebuildCats = true;
            rebuildSectors = true;

            if (state.view === "overlay") {
                buildBar();
            }
        }

        if (key === "max") rebuildCats = true;

        if (key === "secCount") {
            normalizeSectors(chart);
            rebuildSectors = true;
        }

        afterChange(chart, { rebuildCats, rebuildSectors });
        return;
    }

    if (element.dataset.nm != null) {
        chart.names[+element.dataset.nm] = element.value;
    } else if (element.dataset.sb != null) {
        chart.subs[+element.dataset.sb] = element.value;
    } else if (element.dataset.vi != null && element.value !== "") {
        const number = Number(element.value);
        if (Number.isFinite(number)) chart.v[+element.dataset.vi] = Math.min(maxFactor(chart), Math.max(0, number / chart.max));
    } else if (element.dataset.sc != null) {
        chart.sectors[+element.dataset.sc].color = element.value;
    } else if (element.dataset.sn != null) {
        chart.sectors[+element.dataset.sn].name = element.value;
    } else if (element.dataset.sk != null) {

        // Kategorienzahl eines Sektors: erst beim Verlassen des Feldes anpassen (change), hier nur zeichnen

        return;
    }

    afterChange(chart);
});

// Kategorienzahl je Sektor: nach Abschluss der Eingabe, damit Zwischenwerte beim Tippen nicht stören.

$("#side").addEventListener("change", event => {

    const element = event.target;

    if (element.dataset.sk == null) return;

    const chart = active();

    setSectorCount(chart, +element.dataset.sk, Number(element.value));

    afterChange(chart, { rebuildSectors: true, rebuildCats: false });
    categories();
});

$("#rs").addEventListener("click", () => {

    const chart = active();

    chart.v.fill(.5);
    categories();
    renderOne(chart.id);
    persist();
});

$("#spread").addEventListener("click", spreadSettings);

$("#side").addEventListener("dblclick", event => {
    if (event.target.matches("input[type=text],input[type=number]")) event.target.select();
});

$("#side").addEventListener("click", event => {

    if (event.target.id === "to-chart") {
        event.preventDefault();
        document.querySelector(`[data-card="${state.activeId}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
});

// ----------------------------------------
// Karten: Klick, Bezeichnung, Schaltflächen
// ----------------------------------------

const charts = $("#charts");

// Ein Klick (oder Tippen) auf eine Karte wählt dieses Diagramm zum Bearbeiten.
charts.addEventListener("pointerdown", event => {

    const card = event.target.closest("[data-card]");

    if (card && card.dataset.card !== state.activeId && !event.target.closest(".gc-actions")) {
        setActive(card.dataset.card);
    }
}, true);

charts.addEventListener("focusin", event => {

    const card = event.target.closest("[data-card]");

    if (card && card.dataset.card !== state.activeId) setActive(card.dataset.card);
});

charts.addEventListener("input", event => {

    if (!event.target.classList.contains("gc-name")) return;

    const chart = byId(event.target.closest("[data-card]").dataset.card);

    if (chart.title === chart.name) chart.title = event.target.value;

    chart.name = event.target.value;

    const field = document.querySelector('#side [data-k="name"]');

    if (field && chart === active()) field.value = chart.name;

    afterChange(chart, { bar: true });
});

charts.addEventListener("click", async event => {

    const button = event.target.closest("[data-act]");

    if (!button) return;

    const chart = byId(button.closest("[data-card]").dataset.card);

    switch (button.dataset.act) {

        case "settings":
            // Nur auf schmalen Bildschirmen sichtbar (dort steht das Menü unter den Diagrammen).
            // Auf breiten Bildschirmen steht es immer rechts neben dem Diagramm, der Knopf ist dort ausgeblendet.
            setActive(chart.id);
            $("#side").scrollIntoView({ behavior: "smooth", block: "start" });
            document.querySelector("#side summary")?.focus({ preventScroll: true });
            break;

        case "up": moveChart(chart, -1); break;
        case "down": moveChart(chart, 1); break;
        case "dup": duplicateChart(chart); break;
        case "del": deleteChart(chart); break;

        case "export":
            setActive(chart.id);
            openExport(chart);
            break;

        case "full":
            openFullscreenView({
                svg: button.closest("[data-card]").querySelector("svg"),
                title: chart.name || "Diagramm",
                opener: button
            });
            break;
    }
});

// ----------------------------------------
// Punkte ziehen und Texte bearbeiten
// ----------------------------------------

let lastTarget = null;
let lastTime = 0;

function editText(node, chart) {

    const key = node.dataset.e;
    const i = +key.slice(1);
    const svg = node.ownerSVGElement;

    const access = key === "t"
        ? [() => chart.title, v => { chart.title = v; }, () => document.querySelector('#side [data-k="title"]')]
        : key[0] === "n"
            ? [() => chart.names[i], v => { chart.names[i] = v; }, () => document.querySelector(`#side [data-nm="${i}"]`)]
            : [() => chart.subs[i], v => { chart.subs[i] = v; }, () => document.querySelector(`#side [data-sb="${i}"]`)];

    const old = access[0]();
    const box = node.getBoundingClientRect();
    const scale = svg.getBoundingClientRect().width / 800;
    const size = parseFloat(node.getAttribute("font-size")) * scale;
    const width = Math.max(box.width + 50, 140);
    const input = document.createElement("input");

    input.type = "text";
    input.className = "ed";
    input.value = old;
    input.setAttribute("aria-label", "Text bearbeiten");
    input.style.cssText = `left:${Math.max(4, box.left + box.width / 2 - width / 2)}px;top:${box.top + box.height / 2 - size * .85}px;width:${width}px;font-size:${Math.max(14, size)}px`;

    let done = false;

    const apply = value => {
        access[0] && access[1](value);
        const field = access[2]();
        if (field) field.value = value;
        renderOne(chart.id);
        persist();
    };

    const finish = ok => {
        if (done) return;
        done = true;
        if (!ok) apply(old);
        input.remove();
    };

    input.oninput = () => apply(input.value);
    input.onkeydown = event => { if (event.key === "Enter") finish(true); else if (event.key === "Escape") finish(false); };
    input.onblur = () => finish(true);

    document.body.appendChild(input);
    input.focus();
    input.select();
}

charts.addEventListener("pointerdown", event => {

    const svg = event.target.closest("svg");

    if (!svg) return;

    const id = svg.closest("[data-card]").dataset.card;
    const chart = byId(id);
    const data = event.target.dataset;

    if (data.e) {

        const now = Date.now();

        if (lastTarget === data.e + id && now - lastTime < 450) {
            lastTarget = null;
            const node = event.target;
            event.preventDefault();
            setTimeout(() => editText(node, chart), 0);
        } else {
            lastTarget = data.e + id;
            lastTime = now;
        }

        return;
    }

    if (data.i == null) return;

    drag = { id, i: +data.i };

    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
    renderOne(id);
});

charts.addEventListener("pointermove", event => {

    if (!drag) return;

    const chart = byId(drag.id);
    const svg = document.querySelector(`[data-card="${drag.id}"] svg`);

    if (!chart || !svg) return;

    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const a = angleOf(chart, drag.i);

    let f = ((p.x - CX) * Math.cos(a) + (p.y - CY) * Math.sin(a)) / chart.R;

    const limit = maxFactor(chart);

    f = Math.min(limit, Math.max(0, f));

    if (chart.snap) f = Math.min(Math.round(f * chart.max) / chart.max, Math.floor(limit * chart.max + 1e-9) / chart.max);

    chart.v[drag.i] = f;

    renderOne(drag.id);

    if (chart === active()) syncValues();

    persist();
});

const endDrag = () => {

    if (!drag) return;

    const id = drag.id;

    drag = null;
    renderOne(id);
};

charts.addEventListener("pointerup", endDrag);
charts.addEventListener("pointercancel", endDrag);

// Tastatur: Die Punkte sind Schieberegler. Pfeiltasten ändern den Wert um eine Einheit (ohne Einrasten um 0,1),
// Bild auf/ab um fünf Einheiten, Pos1 und Ende setzen auf 0 und auf das Maximum.

charts.addEventListener("keydown", event => {

    const point = event.target.closest?.("[data-i]");

    if (!point) return;

    const chart = byId(point.closest("[data-card]").dataset.card);
    const i = +point.dataset.i;
    const unit = chart.snap ? 1 : 0.1;
    const top = chart.max * maxFactor(chart);
    const current = chart.v[i] * chart.max;

    const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };

    let next;

    if (event.key in steps) next = current + steps[event.key] * unit;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = top;
    else return;

    event.preventDefault();

    next = Math.min(top, Math.max(0, chart.snap ? Math.round(next) : Math.round(next * 10) / 10));

    chart.v[i] = next / chart.max;

    renderOne(chart.id);

    if (chart === active()) syncValues();

    persist();
});

// ----------------------------------------
// Leiste über den Diagrammen und Kopfzeile
// ----------------------------------------

$("#pick").addEventListener("change", event => setActive(event.target.value, { build: true }));
$("#add").addEventListener("click", () => addChart());
$("#dup").addEventListener("click", () => duplicateChart());
$("#del").addEventListener("click", () => deleteChart());

function message(text, error = false) {

    const box = $("#gen-status");

    box.textContent = text;
    box.classList.toggle("save-error", error);
}

// Aktion mit Statusmeldung und Fehlerbehandlung ausführen.

async function run(text, action) {

    message(text);

    try {

        await action();

        message("");

    } catch (error) {

        console.error(error);

        message(error?.message || "Die Aktion ist fehlgeschlagen.", true);
    }
}

// Ein Dialog für alle Exporte: Umfang (dieses Diagramm, alle, Überlagerung) und Format (PNG, SVG, beides, PDF).

function openExport(chart = active()) {

    document.getElementById("export-dialog")?.remove();

    const overlay = state.view === "overlay" ? overlayFor(chart) : null;
    const total = state.charts.length;

    const scopes = [["this", `Dieses Diagramm: ${chart.name || "Diagramm"}`]];

    if (overlay) scopes.push(["overlay", `Überlagerung: ${chart.name} und ${overlay.chart.name}`]);
    if (total > 1) scopes.push(["all", `Alle ${total} Diagramme`]);

    const dialog = document.createElement("dialog");

    dialog.id = "export-dialog";
    dialog.className = "heff-tool-dialog";
    dialog.setAttribute("aria-labelledby", "export-title");

    dialog.innerHTML = `
        <div class="heff-tool-heading"><h2 id="export-title">Exportieren</h2><button type="button" data-x>Schließen</button></div>
        <div class="heff-tool-form">
            <label class="r"><span>Was soll exportiert werden?</span>
                <select id="export-scope">${scopes.map(([value, text]) => `<option value="${value}">${E(text)}</option>`).join("")}</select></label>
            <label class="r"><span>Format</span>
                <select id="export-format">
                    <option value="png">PNG (Bild, 3200 × 3200 Pixel)</option>
                    <option value="svg">SVG (verlustfrei skalierbar)</option>
                    <option value="both">PNG und SVG</option>
                    <option value="pdf">PDF-Dokument</option>
                </select></label>
            <p id="export-summary" class="hint"></p>
            <p id="export-msg" role="alert"></p>
            <button type="button" id="export-go" class="button-primary">Exportieren</button>
        </div>`;

    document.body.append(dialog);

    const scope = dialog.querySelector("#export-scope");
    const format = dialog.querySelector("#export-format");
    const summary = dialog.querySelector("#export-summary");

    // Vorschau, was heruntergeladen wird

    const describe = () => {

        const count = scope.value === "all" ? total : 1;

        if (format.value === "pdf") {
            return `Es wird eine PDF-Datei mit ${count === 1 ? "einer Seite" : count + " Seiten"} erstellt.`;
        }

        const files = count * (format.value === "both" ? 2 : 1);

        return files === 1
            ? `Es wird eine ${format.value.toUpperCase()}-Datei heruntergeladen.`
            : `Es wird eine ZIP-Datei mit ${files} einzelnen Dateien heruntergeladen.`;
    };

    const refresh = () => { summary.textContent = describe(); };

    scope.addEventListener("change", refresh);
    format.addEventListener("change", refresh);
    refresh();

    dialog.querySelector("[data-x]").onclick = () => dialog.close();
    dialog.addEventListener("close", () => dialog.remove());

    dialog.querySelector("#export-go").onclick = async event => {

        const go = event.currentTarget;
        const status = dialog.querySelector("#export-msg");

        go.disabled = true;
        status.textContent = "";

        const progress = (done, count) => { status.textContent = `Datei ${done} von ${count} wird erstellt …`; };
        const wantPng = format.value === "png" || format.value === "both";
        const wantSvg = format.value === "svg" || format.value === "both";

        try {

            const index = indexOf(chart);

            if (scope.value === "all") {

                if (format.value === "pdf") {
                    await downloadPdf(state.charts, { onProgress: (done, count) => { status.textContent = `PDF wird erstellt … Diagramm ${done} von ${count}`; } });
                } else {
                    await downloadAll(state.charts, { png: wantPng, svg: wantSvg, onProgress: progress });
                }

            } else {

                const item = scope.value === "overlay" ? { chart, overlay, index } : { chart, overlay: null, index };

                if (format.value === "pdf") await downloadPdf([item]);
                else if (format.value === "png") await downloadPng(item, index);
                else if (format.value === "svg") downloadSvg(item, index);
                else await downloadAll([item], { png: true, svg: true, onProgress: progress, zipName: fileBase(item, index) + ".zip" });
            }

            dialog.close();

        } catch (error) {

            console.error(error);
            status.textContent = error.message || "Der Export ist fehlgeschlagen.";
            go.disabled = false;
        }
    };

    dialog.showModal();
}

$("#exportb").addEventListener("click", () => openExport());

// Überlagerung: zweites Diagramm und Farbe

$("#overlay-pick").addEventListener("change", event => {
    state.overlayId = event.target.value || null;
    renderOne(state.activeId);
    persist();
});

$("#overlay-color").addEventListener("input", event => {
    state.overlayColor = event.target.value;
    renderOne(state.activeId);
    persist();
});

$("#reset").addEventListener("click", () => {

    if (!confirm("Alle Diagramme und Einstellungen auf die Standardwerte zurücksetzen?\n\nAlle angelegten Diagramme werden gelöscht.")) return;

    try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(OLD_KEY);
    } catch { /* ignorieren */ }

    location.reload();
});

// ----------------------------------------
// Start
// ----------------------------------------

syncSide();
buildStage();

window.addEventListener("pagehide", () => {
    clearTimeout(saveTimer);
    try { localStorage.setItem(KEY, JSON.stringify({ version: 3, ...state })); } catch { /* ignorieren */ }
});

// Rundgang beim ersten Besuch
import { initTour } from "./tour.js";
import { GENERATOR_STEPS } from "./tour-steps.js";

initTour({ key: "generator", steps: GENERATOR_STEPS });
