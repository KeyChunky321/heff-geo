// Eigene Netzdiagramme: Bedienoberfläche.
//
// Mehrere Diagramme, jedes mit eigenen Werten, Bezeichnung und Einstellungen. Das Menü rechts
// gehört immer zum gerade gewählten Diagramm. Zwei Ansichten (Einstellung „Mehrere Diagramme“):
//   untereinander – alle Diagramme als Karten, ein Klick wählt das Diagramm zum Bearbeiten
//   einzeln       – ein Diagramm, Wechsel über die Auswahlliste
// Zeichnung und Geometrie: net-chart.js · Export (PNG, SVG, ZIP, PDF): net-export.js.

import {
    N, CX, CY, MAX_SECTORS, createChart, sanitizeChart, normalizeSectors, setSectorCount,
    renderChart, angleOf, maxFactor, newId
} from "./net-chart.js";

import { downloadPng, downloadSvg, downloadAll, downloadPdf } from "./net-export.js";

const $ = selector => document.querySelector(selector);
const E = text => String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

const KEY = "heff-netzdiagramm-v3";
const OLD_KEY = "heff-netzdiagramm-v2";
const MAX_CHARTS = 100;

// ----------------------------------------
// Speicher (Browser)
// ----------------------------------------

let storageFailed = false;
let migrated = false;

function migrateOld() {

    // Frühere Version: ein einziges Diagramm. Aussehen bleibt erhalten.

    const raw = JSON.parse(localStorage.getItem(OLD_KEY));

    if (!raw || typeof raw !== "object") return null;

    const baselineShown = !!raw.two && raw.bl !== false;

    return sanitizeChart({
        ...raw,
        name: "Diagramm 1",
        line: raw.smooth === false ? "straight" : "smooth",
        bl: baselineShown,
        blh: false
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
                view: saved.view === "single" ? "single" : "stack",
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

    migrated = first !== null;
    first ??= createChart();

    return { view: "stack", cardSize: "large", activeId: first.id, charts: [first] };
}

const state = loadState();

let saveTimer;

function persist() {

    clearTimeout(saveTimer);

    saveTimer = setTimeout(() => {
        saveTimer = undefined;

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

const SELECT_LINE = [
    ["arc", "Kreisbogen (folgt dem Kreis)"],
    ["smooth", "Abgerundete Verbindung"],
    ["straight", "Gerade Verbindung"]
];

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
        return `<label class="r"><span>${label}</span><output id="o_${key}"></output><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}"></label>`;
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
                </select></label>
            <label class="r" id="size-row"><span>Größe bei „untereinander“</span>
                <select data-g="cardSize">
                    <option value="large">Groß</option>
                    <option value="medium">Mittel</option>
                    <option value="small">Klein</option>
                </select></label>
            <button id="spread" type="button" title="Farben, Linien, Raster und Schrift dieses Diagramms auf alle anderen übertragen. Werte, Namen und Bezeichnungen bleiben unverändert.">Darstellung auf alle Diagramme übertragen</button>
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

    svg.innerHTML = renderChart(chart, { interactive: true, dragging: drag?.id === id ? drag.i : -1 });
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
            <button type="button" data-act="settings" class="gc-settings">Einstellungen</button>
            <button type="button" data-act="png" title="Dieses Diagramm als PNG speichern">PNG</button>
            <button type="button" data-act="svg" title="Dieses Diagramm als SVG speichern">SVG</button>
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

    $("#pick-wrap").hidden = state.view !== "single";
    $("#count").textContent = state.view === "stack"
        ? `${state.charts.length} ${state.charts.length === 1 ? "Diagramm" : "Diagramme"} untereinander – klicke eines an, um es zu bearbeiten.`
        : `${state.charts.length} ${state.charts.length === 1 ? "Diagramm" : "Diagramme"}`;

    $("#add").disabled = state.charts.length >= MAX_CHARTS;
    $("#dup").disabled = state.charts.length >= MAX_CHARTS;
    $("#del").disabled = state.charts.length < 2;
}

// Anzeige komplett neu aufbauen (nach Hinzufügen, Löschen, Verschieben, Ansichtswechsel).

function buildStage() {

    const list = state.view === "single" ? [active()] : state.charts;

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

    if (build || (state.view === "single" && changed)) buildStage();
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

const DESIGN_KEYS = ["lw", "lc", "fill", "fop", "line", "two", "bv", "co", "ci", "cn", "bl", "blh", "blw", "bd",
    "ps", "pc", "R", "ring", "gw", "aw", "round", "over", "ext", "axes", "gc", "fs", "ld", "tc", "bg", "sfs", "sc",
    "secOp", "secLabel", "secLegend"];

function spreadDesign() {

    if (state.charts.length < 2) { message("Es gibt nur ein Diagramm."); return; }

    if (!confirm(`Die Darstellung von „${active().name}“ auf alle ${state.charts.length} Diagramme übertragen?\n\nWerte, Namen und Bezeichnungen bleiben unverändert.`)) return;

    const source = active();

    state.charts.forEach((chart, i) => {

        if (chart === source) return;

        DESIGN_KEYS.forEach(key => { chart[key] = source[key]; });

        // Werte dürfen den neuen Überstand nicht überschreiten

        const limit = maxFactor(chart);

        chart.v = chart.v.map(x => Math.min(x, limit));
    });

    buildStage();
    persist();
    message("Die Darstellung wurde auf alle Diagramme übertragen.");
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

$("#spread").addEventListener("click", spreadDesign);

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
            setActive(chart.id);
            if (matchMedia("(max-width: 900px)").matches) {
                $("#side").scrollIntoView({ behavior: "smooth", block: "start" });
            } else {
                document.querySelector("#side summary")?.focus();
            }
            break;

        case "up": moveChart(chart, -1); break;
        case "down": moveChart(chart, 1); break;
        case "dup": duplicateChart(chart); break;
        case "del": deleteChart(chart); break;

        case "png":
            await run(`PNG von „${chart.name}“ wird erstellt …`, () => downloadPng(chart, indexOf(chart)));
            break;

        case "svg":
            downloadSvg(chart, indexOf(chart));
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

$("#png").addEventListener("click", () => run("PNG wird erstellt …", () => downloadPng(active(), indexOf(active()))));

$("#svgb").addEventListener("click", () => downloadSvg(active(), indexOf(active())));

$("#pdfb").addEventListener("click", async event => {

    const button = event.currentTarget;

    button.disabled = true;

    await run("PDF wird erstellt …", () => downloadPdf(state.charts, {
        onProgress: (done, total) => message(`PDF wird erstellt … Diagramm ${done} von ${total}`)
    }));

    button.disabled = false;
});

// Alle Grafiken gesammelt: kleines Fenster mit Formatwahl, danach eine ZIP-Datei.

$("#zipb").addEventListener("click", () => {

    document.getElementById("zip-dialog")?.remove();

    const dialog = document.createElement("dialog");

    dialog.id = "zip-dialog";
    dialog.className = "heff-tool-dialog";

    dialog.innerHTML = `
        <div class="heff-tool-heading"><h2>Alle Grafiken herunterladen</h2><button type="button" data-x>Schließen</button></div>
        <div class="heff-tool-form">
            <p>${state.charts.length === 1 ? "Das Diagramm wird" : `Alle ${state.charts.length} Diagramme werden`} als einzelne Dateien in einer ZIP-Datei gespeichert – mit nur einem Klick.</p>
            <label class="c"><input type="checkbox" id="zip-png" checked> PNG (Bild, ${3200} × ${3200} Pixel)</label>
            <label class="c"><input type="checkbox" id="zip-svg" checked> SVG (verlustfrei skalierbar)</label>
            <p id="zip-msg" role="alert"></p>
            <button type="button" id="zip-go" class="button-primary">ZIP-Datei herunterladen</button>
        </div>`;

    document.body.append(dialog);

    dialog.querySelector("[data-x]").onclick = () => dialog.close();
    dialog.addEventListener("close", () => dialog.remove());

    dialog.querySelector("#zip-go").onclick = async event => {

        const messageBox = dialog.querySelector("#zip-msg");
        const go = event.currentTarget;

        go.disabled = true;
        messageBox.textContent = "";

        try {

            await downloadAll(state.charts, {
                png: dialog.querySelector("#zip-png").checked,
                svg: dialog.querySelector("#zip-svg").checked,
                onProgress: (done, total) => { messageBox.textContent = `Datei ${done} von ${total} wird erstellt …`; }
            });

            dialog.close();

        } catch (error) {

            messageBox.textContent = error.message || "Der Download ist fehlgeschlagen.";
            go.disabled = false;
        }
    };

    dialog.showModal();
});

$("#reset").addEventListener("click", () => {

    if (!confirm("Alle Diagramme und Einstellungen auf die Standardwerte zurücksetzen?\n\nAlle angelegten Diagramme werden gelöscht.")) return;

    try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(OLD_KEY);
        clearTimeout(saveTimer);
        saveTimer = undefined;
    } catch { /* ignorieren */ }

    location.reload();
});

// ----------------------------------------
// Start
// ----------------------------------------

syncSide();
buildStage();
if (migrated) persist();

window.addEventListener("pagehide", () => {
    if (saveTimer === undefined && !storageFailed) return;
    clearTimeout(saveTimer);
    saveTimer = undefined;
    try { localStorage.setItem(KEY, JSON.stringify({ version: 3, ...state })); } catch { /* ignorieren */ }
});
