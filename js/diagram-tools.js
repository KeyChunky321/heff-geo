import { teal, lavender, seriesColors } from "./palette.js";
// Bedienelemente am Netzdiagramm: Darstellung anpassen und Grafik exportieren.

import { download } from "./export.js";
import { CRITERIA, DIMENSIONS } from "./criteria.js";
import { loadProject } from "./storage.js";
import { loadIndividualProject } from "./individual-storage.js";
import { DEFAULTS, getStyle, setStyle, resetStyle, onStyleChange } from "./diagram-settings.js";
import { createGraphic, createDevelopmentGraphic, sortedPoints } from "./pdf-report.js";
import { createZip } from "./zip-writer.js";

const NS = "http://www.w3.org/2000/svg";
const B = document.body.dataset.modelVariant === "B";

const destinationName = () => (
    document.getElementById(B ? "b-destination" : "destination")?.value || ""
).trim();

const GROUPS = [
    ["Linien im Netzdiagramm", [
        ["positive", "Verbesserung", "color"],
        ["neutral", "Keine Veränderung", "color"],
        ["negative", "Verschlechterung", "color"],
        ["lineWidth", "Liniendicke", "range", 1, 10, 0.5]]],
    ["Bewertungspunkte", [
        ["pointColor", "Punktfarbe", "color"],
        ["emptyPointFill", "Füllung (nicht bewertet)", "color"],
        ["pointSize", "Punktgröße", "range", 4, 16, 1],
        ["selectColor", "Markierung des gewählten Punkts", "color"]]],
    ["Raster und Achsen", [
        ["gridColor", "Rasterlinien", "color"],
        ["gridWidth", "Rasterdicke", "range", 0.5, 4, 0.1],
        ["zeroColor", "Nulllinie", "color"],
        ["zeroWidth", "Dicke der Nulllinie", "range", 1, 8, 0.5],
        ["axisColor", "Achsen", "color"],
        ["axisWidth", "Achsendicke", "range", 0.5, 4, 0.5]]],
    ["Dimensionen", DIMENSIONS.map(d => [`dim_${d.id}`, d.name, "color"])],
    ["Nachhaltigkeitsdreieck", [
        ["triangleColor", "Farbe der Fläche und Linie", "color"],
        ["triangleWidth", "Liniendicke", "range", 1, 8, 0.5]]]
];

function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
}

function openDialog(id, title, body) {
    document.getElementById(id)?.remove();
    const close = el("button", { type: "button", textContent: "Schließen" });
    const dialog = el("dialog", { id, className: "heff-tool-dialog" },
        el("div", { className: "heff-tool-heading" }, el("h2", { textContent: title }), close),
        body);
    close.onclick = () => dialog.close();
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
}

// ---------- Darstellung anpassen ----------

function openStyleDialog() {
    const body = el("div");
    const inputs = [];

    GROUPS.forEach(([name, fields], index) => {
        const details = el("details", { open: index === 0 }, el("summary", { textContent: name }));
        fields.forEach(([key, label, type, min, max, step]) => {
            const input = el("input", { type, id: `style-${key}`, value: getStyle()[key] });
            if (type === "range") Object.assign(input, { min, max, step });
            const out = el("output", { textContent: type === "range" ? input.value : "" });
            input.oninput = () => {
                out.textContent = type === "range" ? input.value : "";
                setStyle({ [key]: type === "range" ? Number(input.value) : input.value });
            };
            inputs.push([key, input, out]);
            details.append(el("div", { className: "heff-tool-row" },
                el("label", { htmlFor: input.id, textContent: label }), input, out));
        });
        body.append(details);
    });

    const reset = el("button", { type: "button", textContent: "Standard wiederherstellen" });
    reset.onclick = () => {
        resetStyle();
        inputs.forEach(([key, input, out]) => {
            input.value = DEFAULTS[key];
            if (out.textContent) out.textContent = input.value;
        });
    };
    body.append(reset);
    openDialog("heff-style-dialog", "Darstellung anpassen", body);
}

// ---------- Grafik exportieren ----------

const TARGETS = B
    ? [
        ["b-radar", "Netzdiagramm"],
        ["b-triangle", "Nachhaltigkeitsdreieck"],
        ["b-chart", "Verlaufsdiagramm"],
        ["b-presentation-radar", "Präsentation: Netzdiagramm"],
        ["b-presentation-triangle", "Präsentation: Dreieck"]
    ]
    : [
        ["radar", "Netzdiagramm"],
        ["triangle", "Nachhaltigkeitsdreieck"],
        ["development-chart", "Verlaufsdiagramm"],
        ["presentation-radar", "Präsentation: Netzdiagramm"],
        ["presentation-triangle", "Präsentation: Dreieck"]
    ];

const ANIM = B
    ? { slider: "b-animation-slider", year: "b-animation-year", radar: "b-animation-radar", triangle: "b-animation-triangle" }
    : { slider: "animation-slider", year: "animation-year", radar: "radar", triangle: "triangle" };

const slug = text => text.replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const fileName = (base, extension) =>
    `HEFF-${base}-${slug(destinationName()) || "Analyse"}.${extension}`;

function svgSize(svg) {
    const box = svg.getAttribute("viewBox");
    if (box) {
        const [x, y, w, h] = box.split(/[\s,]+/).map(Number);
        return { x, y, w, h };
    }
    const rect = svg.getBoundingClientRect();
    return { x: 0, y: 0, w: rect.width, h: rect.height };
}

function prepare(svg, { title, transparent }) {
    const clone = svg.cloneNode(true);
    const { x, y, w, h } = svgSize(svg);
    const top = title ? 70 : 0;
    clone.removeAttribute("id");
    clone.removeAttribute("style");
    clone.querySelectorAll("title").forEach(node => node.remove());
    clone.querySelectorAll('circle[fill="transparent"]').forEach(node => node.remove());
    clone.setAttribute("xmlns", NS);
    clone.setAttribute("viewBox", `${x} ${y - top} ${w} ${h + top}`);
    clone.setAttribute("width", w);
    clone.setAttribute("height", h + top);
    clone.setAttribute("font-family", "Outfit, Arial, sans-serif");
    if (title) {
        const text = document.createElementNS(NS, "text");
        text.setAttribute("x", x + w / 2);
        text.setAttribute("y", y - top + 42);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", 30);
        text.setAttribute("font-weight", 700);
        text.setAttribute("fill", teal);
        text.textContent = title;
        clone.prepend(text);
    }
    if (!transparent) {
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y - top);
        rect.setAttribute("width", w);
        rect.setAttribute("height", h + top);
        rect.setAttribute("fill", lavender);
        clone.prepend(rect);
    }
    return { clone, width: w, height: h + top };
}

const toImage = async svg => {
    const { clone, width, height } = prepare(svg, { title: "", transparent: true });
    const image = new Image();
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    await image.decode();
    return { image, width, height };
};

async function exportGraphic({ target, format, scale, transparent, withTitle }) {
    const svg = document.getElementById(target);
    if (!svg?.children.length) throw new Error("Diese Grafik wurde noch nicht erzeugt. Bitte zuerst den passenden Reiter (z. B. Verlaufsanalyse oder Präsentation) öffnen.");
    const base = slug(TARGETS.find(item => item[0] === target)?.[1] || "Grafik");
    const { clone, width, height } = prepare(svg, {
        title: withTitle ? (destinationName() || "HEFF-Modell") : "",
        transparent
    });
    const svgBlob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" });
    if (format === "svg") return download(svgBlob, fileName(base, "svg"));

    download(await pngFromMarkup(svgBlob, width, height, scale), fileName(base, "png"));
}

// SVG-Datei (Blob) in ein PNG umwandeln. scale: Vergrößerung gegenüber der SVG-Größe.

async function pngFromMarkup(svgBlob, width, height, scale) {

    const url = URL.createObjectURL(svgBlob);

    try {

        const image = await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error("Die Grafik konnte nicht erzeugt werden."));
            img.src = url;
        });

        const factor = Math.min(scale, 8192 / width, 8192 / height);
        const canvas = el("canvas", { width: Math.round(width * factor), height: Math.round(height * factor) });

        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);

        const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

        canvas.width = canvas.height = 0;

        if (!png) throw new Error("PNG-Erstellung fehlgeschlagen.");

        return png;

    } finally {

        URL.revokeObjectURL(url);
    }
}

// Alle Grafiken des Projekts auf einmal: je Untersuchungsjahr Netzdiagramm und Dreieck sowie das
// Verlaufsdiagramm, jede als eigene Datei in einer ZIP-Datei (nicht zu einem Bild zusammengefügt).

async function exportAll({ format, scale, transparent, withTitle, onProgress = () => {} }) {

    if (B) throw new Error("Der Sammel-Export steht hier nicht zur Verfügung.");

    if (document.getElementById("save-status")?.classList.contains("save-error")) {
        throw new Error("Das aktuelle Projekt konnte nicht gespeichert werden.");
    }

    const project = loadProject();
    const dest = destinationName() || "Analyse";
    const items = [];

    sortedPoints(project).forEach((point, index) => {

        const label = point.year ?? "Zeitpunkt-" + (index + 1);
        const shown = point.year ?? "Zeitpunkt " + (index + 1);

        items.push({ base: `Netzdiagramm-${label}`, title: `${dest} · Netzdiagramm ${shown}`, svg: createGraphic(project, point, "radar") });
        items.push({ base: `Dreieck-${label}`, title: `${dest} · Nachhaltigkeitsdreieck ${shown}`, svg: createGraphic(project, point, "triangle") });
    });

    const development = createDevelopmentGraphic(project);

    if (development) {
        items.push({ base: "Verlaufsdiagramm", title: `${dest} · Zeitliche Entwicklung`, svg: development });
    }

    if (!items.length) throw new Error("Es gibt noch keine Grafiken zum Exportieren.");

    const files = [];
    const prefix = "HEFF-" + (slug(dest) || "Analyse") + "-";
    const wantPng = format !== "svg";
    const wantSvg = format !== "png";
    const total = items.length * (Number(wantPng) + Number(wantSvg));

    let done = 0;

    for (const item of items) {

        const { clone, width, height } = prepare(item.svg, { title: withTitle ? item.title : "", transparent });
        const markup = new XMLSerializer().serializeToString(clone);
        const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
        const name = prefix + slug(item.base);

        if (wantSvg) {
            files.push({ name: name + ".svg", data: markup });
            onProgress(++done, total);
        }

        if (wantPng) {
            const png = await pngFromMarkup(blob, width, height, scale);
            files.push({ name: name + ".png", data: new Uint8Array(await png.arrayBuffer()) });
            onProgress(++done, total);
        }

        await new Promise(resolve => setTimeout(resolve, 0));
    }

    download(createZip(files), `HEFF-Grafiken-${slug(dest) || "Analyse"}.zip`);
}

// Animation als Video: der Zeitregler wird durchgefahren, jedes Bild aus Netzdiagramm und Dreieck zusammengesetzt.

let recordingAnimation = false;

async function exportAnimation({ seconds, withTitle, dialog }) {

    const slider = document.getElementById(ANIM.slider);

    if (!slider || slider.disabled) {
        throw new Error("Für die Animation werden mindestens zwei Zeitpunkte mit Jahreszahl benötigt.");
    }

    if (slider.offsetParent === null) {
        throw new Error("Bitte zuerst in den Animationsmodus wechseln.");
    }

    if (recordingAnimation) {
        throw new Error("Bitte warte, bis die vorige Aufnahme beendet ist.");
    }

    const mime = typeof MediaRecorder === "undefined"
        ? null
        : ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find(type => MediaRecorder.isTypeSupported(type));

    if (!mime) throw new Error("Dieser Browser kann keine Videos aufnehmen. Bitte Chrome, Edge, Firefox oder aktuelles Safari nutzen.");

    const radar = document.getElementById(ANIM.radar);
    const triangle = document.getElementById(ANIM.triangle);
    const W = 1600, H = 900;
    const canvas = el("canvas", { width: W, height: H });
    const context = canvas.getContext("2d");
    const chunks = [];
    const stream = canvas.captureStream(30);
    const track = stream.getVideoTracks()[0];
    let recorder;
    let finished;
    const previous = slider.value;

    const active = () => dialog.isConnected && dialog.open && !slider.disabled && slider.offsetParent !== null;

    function seek(value) {
        slider.value = value;
        slider.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function place(item, x, y, w, h) {
        const ratio = Math.min(w / item.width, h / item.height);
        const dw = item.width * ratio, dh = item.height * ratio;
        context.drawImage(item.image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }

    async function frame() {
        const [a, b] = await Promise.all([toImage(radar), toImage(triangle)]);
        if (!active()) return;

        context.fillStyle = lavender;
        context.fillRect(0, 0, W, H);
        context.fillStyle = teal;
        context.font = "700 34px Arial, sans-serif";
        context.textAlign = "left";
        context.fillText(withTitle ? (destinationName() || "HEFF-Modell") : "", 50, 60);
        context.textAlign = "right";
        context.font = "600 32px Arial, sans-serif";
        context.fillText(document.getElementById(ANIM.year)?.textContent.trim() || "", W - 50, 60);
        place(a, 40, 90, 940, 790);
        place(b, 1000, 160, 560, 640);
        track.requestFrame?.();
    }

    recordingAnimation = true;
    try {
        seek(0);
        await frame();
        if (!active()) return;

        recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000 });
        finished = new Promise(resolve => { recorder.onstop = resolve; });
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.start(250);
        const start = performance.now();
        while (active()) {
            const progress = Math.min(1, (performance.now() - start) / (seconds * 1000));
            seek(progress);
            await frame();
            if (progress >= 1) break;
            await new Promise(resolve => setTimeout(resolve, 4));
        }
        if (active()) await new Promise(resolve => setTimeout(resolve, 300));
    } finally {
        try {
            if (recorder && recorder.state !== "inactive") {
                recorder.stop();
                await finished;
            }
        } finally {
            track.stop();
            recordingAnimation = false;
            if (active()) seek(previous);
        }
    }

    if (!active()) return;
    if (!chunks.length) throw new Error("Die Videoaufnahme enthält keine Bilder.");

    download(new Blob(chunks, { type: mime }), fileName("Animation", mime.startsWith("video/mp4") ? "mp4" : "webm"));
}

function exportCsv() {
    const project = B ? loadIndividualProject() : loadProject();
    const points = [...project.timepoints].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
    const columns = [
        ...(B ? [["Ausgangssituation", id => project.baselineAssessments[id]?.value]] : []),
        ...points.map(p => [p.year ?? "Ohne Jahr", id => p.assessments[id]?.value])
    ];
    const cell = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [["Kürzel", "Dimension", "Kriterium", ...columns.map(column => column[0])]];
    CRITERIA.forEach(c => rows.push([
        c.id,
        DIMENSIONS.find(d => d.id === c.dimension)?.name,
        c.name,
        ...columns.map(column => column[1](c.id))
    ]));
    const csv = "\uFEFF" + rows.map(row => row.map(cell).join(";")).join("\r\n");
    download(new Blob([csv], { type: "text/csv;charset=utf-8" }), fileName("Daten", "csv"));
}

function select(id, label, options) {
    const field = el("select", { id });
    options.forEach(([value, text]) => field.append(el("option", { value, textContent: text })));
    return [el("label", { htmlFor: id, textContent: label }), field, field];
}

function openExportDialog(preselect = "") {

    const options = TARGETS.map(([id, label]) => [
        id,
        document.getElementById(id)?.children.length ? label : label + " (zuerst den Reiter öffnen)"
    ]);

    if (!B) options.push(["__all", "Alle Grafiken (ZIP-Datei mit einzelnen Dateien)"]);

    options.push(["__animation", "Animation (Video)"]);

    const [l1, , target] = select("exp-target", "Grafik", options);
    const [l2, , format] = select("exp-format", "Format", [["png", "PNG (Bild)"]]);
    const [l3, , scale] = select("exp-scale", "Auflösung", [["1", "Standard"], ["2", "Hoch (2×)"], ["4", "Sehr hoch (4×)"]]);
    const [l4, , bg] = select("exp-bg", "Hintergrund", [["opaque", "Flieder"], ["transparent", "Transparent"]]);
    const [l5, , seconds] = select("exp-seconds", "Dauer des Videos", [["6", "6 Sekunden"], ["10", "10 Sekunden"], ["20", "20 Sekunden"]]);
    const title = el("input", { type: "checkbox", id: "exp-title", checked: true });
    const titleLabel = el("label", {}, title, " Titel (Destination) einfügen");
    const message = el("p", { role: "alert" });
    const run = el("button", { type: "button", textContent: "Datei erstellen" });

    // Schnellzugriff: alle Grafiken (PNG und SVG) mit einem Klick als ZIP-Datei

    const all = el("button", {
        type: "button",
        textContent: "Alle Grafiken als ZIP",
        title: "Alle Netzdiagramme, Dreiecke und das Verlaufsdiagramm als einzelne Dateien in einer ZIP-Datei",
        hidden: B,
        onclick: () => {
            target.value = "__all";
            sync();
            format.value = "both";
            run.click();
        }
    });

    function sync() {

        const animation = target.value === "__animation";
        const zipTarget = target.value === "__all";

        format.replaceChildren(...(animation
            ? [["video", "Video (WebM oder MP4)"]]
            : zipTarget
                ? [["both", "PNG und SVG"], ["png", "Nur PNG"], ["svg", "Nur SVG"]]
                : [["png", "PNG (Bild)"], ["svg", "SVG (verlustfrei)"], ["csv", "CSV (Bewertungstabelle)"]]
        ).map(([value, text]) => el("option", { value, textContent: text })));

        [l5, seconds].forEach(node => { node.hidden = !animation; });
        [l3, scale, l4, bg].forEach(node => { node.hidden = animation; });

        run.textContent = target.value === "__all" ? "ZIP-Datei herunterladen" : "Datei erstellen";
        all.hidden = B || target.value === "__all" || animation;
    }

    target.onchange = sync;

    if (options.some(([id]) => id === preselect)) target.value = preselect;

    sync();

    run.onclick = async () => {

        message.textContent = "";
        run.disabled = true;
        all.disabled = true;

        try {

            if (target.value === "__all") {
                await exportAll({
                    format: format.value, scale: Number(scale.value),
                    transparent: bg.value === "transparent", withTitle: title.checked,
                    onProgress: (done, total) => { message.textContent = `Datei ${done} von ${total} wird erstellt …`; }
                });
                message.textContent = "";
            } else if (target.value === "__animation") {
                message.textContent = "Video wird aufgenommen, bitte warten …";
                await exportAnimation({ seconds: Number(seconds.value), withTitle: title.checked, dialog });
                message.textContent = "";
            } else if (format.value === "csv") {
                exportCsv();
            } else {
                await exportGraphic({
                    target: target.value, format: format.value, scale: Number(scale.value),
                    transparent: bg.value === "transparent", withTitle: title.checked
                });
            }

        } catch (error) {
            message.textContent = error.message;
        } finally {
            run.disabled = false;
            all.disabled = false;
        }
    };

    const dialog = openDialog("heff-export-dialog", "Grafik exportieren", el("div", { className: "heff-tool-form" },
        l1, target, l2, format, l3, scale, l4, bg, l5, seconds, titleLabel, message, run, all));
}

// ---------- Eigene Kategorien  ----------

const CATEGORY_KEY = "heff-categories-v1";
const PALETTE = { G4: teal, G5: seriesColors[4], G6: seriesColors[5] };

function openCategoryDialog() {

    let saved = {};

    try {
        saved = JSON.parse(localStorage.getItem(CATEGORY_KEY)) || {};
    } catch {
        saved = {};
    }

    const [modeLabel, , mode] = select("cat-mode", "Kategoriensatz", [
        ["tourism", "Tourismusfolgen (Standard)"],
        ["custom", "Eigene Kategorien"]
    ]);

    mode.value = saved.mode === "custom" ? "custom" : "tourism";

    const source = Array.isArray(saved.dimensions) && saved.dimensions.length >= 3
        ? saved.dimensions
        : DIMENSIONS;

    const dims = source.map(item => ({ id: item.id, name: item.name, color: item.color }));

    const rows = Array.isArray(saved.criteria) && saved.criteria.length
        ? saved.criteria.map(item => ({ ...item }))
        : CRITERIA.map(item => ({ name: item.name, short: "", dimension: item.dimension }));

    const groupList = el("div", { className: "heff-tool-form" });
    const list = el("div", { className: "heff-tool-form" });

    function renderRows() {

        list.replaceChildren();

        rows.forEach((row, index) => {

            const name = el("input", { type: "text", value: row.name || "", placeholder: "Kategorie", maxLength: 80 });
            const short = el("input", { type: "text", value: row.short || "", placeholder: "Kurzname (Diagramm)", maxLength: 24 });
            const group = el("select");

            dims.forEach(item => group.append(el("option", { value: item.id, textContent: item.name })));

            group.value = dims.some(item => item.id === row.dimension) ? row.dimension : dims[0].id;
            row.dimension = group.value;

            const remove = el("button", { type: "button", textContent: "Entfernen", disabled: rows.length <= 3 });

            name.setAttribute("aria-label", "Name der Kategorie " + (index + 1));
            short.setAttribute("aria-label", "Kurzname der Kategorie " + (index + 1));
            group.setAttribute("aria-label", "Gruppe der Kategorie " + (index + 1));

            name.oninput = () => { row.name = name.value; };
            short.oninput = () => { row.short = short.value; };
            group.onchange = () => { row.dimension = group.value; };
            remove.onclick = () => { rows.splice(index, 1); renderRows(); };

            list.append(el("div", { className: "heff-tool-form" }, name, short, group, remove));
        });
    }

    function renderGroups() {

        groupList.replaceChildren();

        dims.forEach((item, index) => {

            const name = el("input", { type: "text", value: item.name, maxLength: 40 });

            name.setAttribute("aria-label", "Name der Gruppe " + (index + 1));

            name.oninput = () => { item.name = name.value; };
            name.onchange = () => { item.name = name.value.trim() || item.name; renderRows(); };

            const line = el("div", { className: "heff-tool-form" }, name);

            if (/^G/.test(item.id)) {

                const color = el("input", { type: "color", value: item.color });
                const remove = el("button", { type: "button", textContent: "Gruppe entfernen" });

                color.setAttribute("aria-label", "Farbe der Gruppe " + (index + 1));

                color.oninput = () => { item.color = color.value; };

                remove.onclick = () => {
                    rows.forEach(row => { if (row.dimension === item.id) row.dimension = dims[0].id; });
                    dims.splice(index, 1);
                    renderGroups();
                    renderRows();
                };

                line.append(color, remove);
            }

            groupList.append(line);
        });
    }

    renderGroups();
    renderRows();

    const addGroup = el("button", { type: "button", textContent: "Gruppe hinzufügen" });

    addGroup.onclick = () => {

        const id = ["G4", "G5", "G6"].find(key => !dims.some(item => item.id === key));

        if (!id) return;

        dims.push({ id, name: "Neue Gruppe", color: PALETTE[id] });
        renderGroups();
        renderRows();
    };

    const addRow = el("button", { type: "button", textContent: "Kategorie hinzufügen" });

    addRow.onclick = () => {

        if (rows.length >= 24) return;

        rows.push({ name: "", short: "", dimension: dims[0].id });
        renderRows();
    };

    const message = el("p", { role: "alert" });
    const save = el("button", { type: "button", textContent: "Speichern und neu laden" });

    save.onclick = () => {

        const valid = rows.filter(row => row.name.trim());

        if (mode.value === "custom" && valid.length < 3) {
            message.textContent = "Bitte mindestens drei Kategorien benennen.";
            return;
        }

        const used = new Set(valid.map(row => row.id).filter(Boolean));
        let counter = 0;

        valid.forEach(row => {

            if (row.id) return;

            do { counter++; } while (used.has("C" + counter));

            row.id = "C" + counter;
            used.add(row.id);
        });

        try {

            localStorage.setItem(CATEGORY_KEY, JSON.stringify({
                mode: mode.value,
                dimensions: dims.map(item => ({ ...item, name: item.name.trim() || "Gruppe" })),
                criteria: valid
            }));

            location.reload();

        } catch {
            message.textContent = "Die Einstellung konnte nicht gespeichert werden.";
        }
    };

    openDialog("heff-category-dialog", "Kategorien", el("div", { className: "heff-tool-form" },
        el("p", { textContent: "Eigene Kategorien haben ein eigenes Projekt und eine eigene Destinationsbibliothek. Dein Tourismusprojekt bleibt unverändert gespeichert." }),
        modeLabel, mode,
        el("h3", { textContent: "Gruppen (3 bis 6)" }), groupList, addGroup,
        el("h3", { textContent: "Kategorien (3 bis 24)" }), list, addRow, message, save));
}

// ---------- Schaltflächen ----------

function attachTools() {

    document.querySelectorAll(".diagram-panel").forEach(panel => {

        if (panel.closest("dialog")) return;

        if (panel.querySelector(".diagram-tools")) return;
        const graphic = panel.querySelector(":scope > svg");
        if (!graphic) return;

        const make = (text, title, handler) => el("button", { type: "button", textContent: text, title, onclick: () => handler() });

        const tools = el("div", { className: "diagram-tools" },
            make("Kategorien", "Eigene Kategorien statt Tourismusfolgen verwenden", openCategoryDialog),
            make("Darstellung anpassen", "Farben und Linienstärken ändern", openStyleDialog),
            make("Grafik exportieren", "PNG, SVG, CSV, Video" + (B ? "" : " oder alle Grafiken als ZIP"), openExportDialog));

        graphic.before(tools);
    });
}

function updateLegendColors() {
    const colors = getStyle();
    for (const name of ["positive", "negative", "neutral"]) {
        document.body.style.setProperty("--" + name, colors[name]);
    }
}

function attachAnimationExport() {

    const slider = document.getElementById(ANIM.slider);

    if (!slider || document.getElementById("heff-animation-export")) return;

    const button = el("button", {
        type: "button",
        id: "heff-animation-export",
        disabled: slider.disabled,
        textContent: "Animation exportieren",
        title: "Animation als Video speichern",
        onclick: () => openExportDialog("__animation")
    });

    slider.parentElement.append(button);
    new MutationObserver(() => { button.disabled = slider.disabled; })
        .observe(slider, { attributeFilter: ["disabled"] });
}

attachTools();
attachAnimationExport();
updateLegendColors();
onStyleChange(updateLegendColors);

new MutationObserver(attachAnimationExport).observe(document.body, { childList: true, subtree: true });

new MutationObserver(attachTools).observe(document.body, { childList: true, subtree: true });
