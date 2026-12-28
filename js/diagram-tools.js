import { localName, storedName, userName } from "./default-names.js";
import { fileWord } from "./locale.js";
// Bedienelemente am Netzdiagramm: Darstellung anpassen und Grafik exportieren.

import { CRITERIA, DIMENSIONS } from "./criteria.js";
import { peekProject } from "./storage.js";
import { loadIndividualProject } from "./individual/individual-storage.js";
import { radarWithNames } from "./radar-labels.js";
import { currentDesign } from "./design-choice.js";
import { DEFAULTS, getStyle, setStyle, resetStyle } from "./diagram-settings.js";
import { createGraphic, createDevelopmentGraphic, sortedPoints } from "./pdf-report.js";
import { createZip } from "./zip-writer.js";
import { markupToCanvas, downloadBlob } from "./svg-raster.js";
import { t } from "./t.js";

const NS = "http://www.w3.org/2000/svg";
const B = document.body.dataset.modelVariant === "B";

const IDS = B
    ? { radar: "b-radar", triangle: "b-triangle" }
    : { radar: "radar", triangle: "triangle" };

const destinationName = () => (
    document.getElementById(B ? "b-destination" : "destination")?.value || ""
).trim();

const GROUPS = [
    [t("graphics.radarLines"), [
        ["positive", t("rating.better"), "color"],
        ["neutral", t("rating.unchanged"), "color"],
        ["negative", t("rating.worse"), "color"],
        ["lineWidth", t("netChart.lineWidth"), "range", 1, 10, 0.5],
        ["linePatterns", t("graphics.lineStyles"), "checkbox"]]],
    [t("graphics.ratingPoints"), [
        ["pointColor", t("netChart.pointColour"), "color"],
        ["emptyPointFill", t("graphics.fillNotRated"), "color"],
        ["pointSize", t("netChart.pointSize"), "range", 4, 16, 1],
        ["selectColor", t("graphics.pointMarker"), "color"]]],
    [t("graphics.gridAndAxes"), [
        ["gridColor", t("graphics.gridLines"), "color"],
        ["gridWidth", t("graphics.gridThickness"), "range", 0.5, 4, 0.1],
        ["zeroColor", t("graphics.zeroLine"), "color"],
        ["zeroWidth", t("graphics.zeroLineThickness"), "range", 1, 8, 0.5],
        ["axisColor", t("graphics.axes"), "color"],
        ["axisWidth", t("graphics.axisThickness"), "range", 0.5, 4, 0.5]]],
    [t("graphics.dimensions"), DIMENSIONS.map(d => [`dim_${d.id}`, d.name, "color"])],
    [t("rating.triangle"), [
        ["triangleColor", t("graphics.areaColor"), "color"],
        ["triangleWidth", t("netChart.lineWidth"), "range", 1, 8, 0.5]]]
];

function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
}

function openDialog(id, title, body) {
    document.getElementById(id)?.remove();
    const close = el("button", { type: "button", textContent: t("teacher.close") });
    const dialog = el("dialog", { id, className: "heff-tool-dialog" },
        el("div", { className: "heff-tool-heading" }, el("h2", { id: id + "-title", textContent: title }), close),
        body);
    dialog.setAttribute("aria-labelledby", id + "-title");
    close.onclick = () => dialog.close();
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
}

// ---------- Darstellung anpassen ----------

function openStyleDialog() {
    const body = el("div");
    const inputs = [];

    GROUPS.forEach(([name, fields], index) => {
        const details = el("details", { open: index === 0 }, el("summary", { textContent: name }));
        fields.forEach(([key, label, type, min, max, step]) => {
            const input = el("input", { type, id: `style-${key}`, value: getStyle()[key], checked: getStyle()[key] === true });
            if (type === "range") Object.assign(input, { min, max, step });
            const out = el("output", { textContent: type === "range" ? input.value : "" });
            input.oninput = () => {
                out.textContent = type === "range" ? input.value : "";
                setStyle({ [key]: type === "checkbox" ? input.checked : type === "range" ? Number(input.value) : input.value });
            };
            inputs.push([key, input, out]);
            details.append(el("div", { className: "heff-tool-row" },
                el("label", { htmlFor: input.id, textContent: label }), input, out));
        });
        body.append(details);
    });

    const reset = el("button", { type: "button", textContent: t("graphics.restoreDefaults") });
    reset.onclick = () => {
        resetStyle();
        inputs.forEach(([key, input, out]) => {
            input.value = DEFAULTS[key];
            input.checked = DEFAULTS[key] === true;
            if (out.textContent) out.textContent = input.value;
        });
    };
    body.append(reset);
    if (currentDesign() !== "klassisch") body.append(el("p", { className: "hint", textContent: t("designChoice.colorHint") }));
    openDialog("heff-style-dialog", t("classes.adjustAppearance"), body);
}

// ---------- Grafik exportieren ----------

const TARGETS = B
    ? [
        ["b-radar", t("graphics.radarChart")],
        ["b-triangle", t("rating.triangle")],
        ["b-chart", t("graphics.trendChart")],
        ["b-presentation-radar", t("graphics.presentationRadarChart")],
        ["b-presentation-triangle", t("graphics.presentationTriangle")]
    ]
    : [
        ["radar", t("graphics.radarChart")],
        ["triangle", t("rating.triangle")],
        ["development-chart", t("graphics.trendChart")],
        ["presentation-radar", t("graphics.presentationRadarChart")],
        ["presentation-triangle", t("graphics.presentationTriangle")]
    ];

const ANIM = B
    ? { slider: "b-animation-slider", year: "b-animation-year", radar: "b-animation-radar", triangle: "b-animation-triangle" }
    : { slider: "animation-slider", year: "animation-year", radar: "radar", triangle: "triangle" };

const slug = text => text.replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const fileName = (base, extension) =>
    `HEFF-${base}-${slug(destinationName()) || fileWord(t("graphics.analysis"))}.${extension}`;

const download = downloadBlob;

function svgSize(svg) {
    const box = svg.getAttribute("viewBox");
    if (box) {
        const [x, y, w, h] = box.split(/[\s,]+/).map(Number);
        return { x, y, w, h };
    }
    const rect = svg.getBoundingClientRect();
    return { x: 0, y: 0, w: rect.width, h: rect.height };
}

function prepare(original, { title, transparent }) {
    const svg = radarWithNames(original);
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
        text.setAttribute("fill", "#243247");
        text.textContent = title;
        clone.prepend(text);
    }
    if (!transparent) {
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y - top);
        rect.setAttribute("width", w);
        rect.setAttribute("height", h + top);
        rect.setAttribute("fill", "#ffffff");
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
    if (!svg?.children.length) throw new Error(t("graphics.notRendered"));
    const base = slug(TARGETS.find(item => item[0] === target)?.[1] || t("graphics.graphic"));
    const { clone, width, height } = prepare(svg, {
        title: withTitle ? (destinationName() || t("common.appName")) : "",
        transparent
    });
    const svgBlob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" });
    if (format === "svg") return download(svgBlob, fileName(base, "svg"));

    download(await pngFromMarkup(svgBlob, width, height, scale), fileName(base, "png"));
}

// SVG-Datei (Blob) in ein PNG umwandeln. scale: Vergrößerung gegenüber der SVG-Größe.

async function pngFromMarkup(svgBlob, width, height, scale) {

    const canvas = await markupToCanvas(await svgBlob.text(), width * scale, height * scale, 8192);

    const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

    canvas.width = canvas.height = 0;

    if (!png) throw new Error(t("graphics.pngFailed"));

    return png;
}

// Alle Grafiken des Projekts auf einmal: je Untersuchungsjahr Netzdiagramm und Dreieck sowie das
// Verlaufsdiagramm, jede als eigene Datei in einer ZIP-Datei (nicht zu einem Bild zusammengefügt).

async function exportAll({ format, scale, transparent, withTitle, onProgress = () => {} }) {

    if (B) throw new Error(t("graphics.bulkUnavailable"));

    const project = peekProject();
    const dest = destinationName() || t("graphics.analysis");
    const items = [];

    sortedPoints(project).forEach((point, index) => {

        const label = point.year ?? fileWord(t("graphics.timePoint")) + "-" + (index + 1);
        const shown = point.year ?? t("graphics.timePoint") + " " + (index + 1);

        items.push({ base: `${fileWord(t("graphics.radarChart"))}-${label}`, title: `${dest} · ${t("graphics.radarChart")} ${shown}`, svg: createGraphic(project, point, "radar") });
        items.push({ base: `${fileWord(t("graphics.triangle"))}-${label}`, title: `${dest} · ${t("rating.triangle")} ${shown}`, svg: createGraphic(project, point, "triangle") });
    });

    const development = createDevelopmentGraphic(project);

    if (development) {
        items.push({ base: fileWord(t("graphics.trendChart")), title: `${dest} · ${t("rating.development")}`, svg: development });
    }

    if (!items.length) throw new Error(t("graphics.nothingToExport"));

    const files = [];
    const prefix = "HEFF-" + (slug(dest) || fileWord(t("graphics.analysis"))) + "-";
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

    download(createZip(files), `HEFF-${fileWord(t("graphics.graphics"))}-${slug(dest) || fileWord(t("graphics.analysis"))}.zip`);
}

// Animation als Video: der Zeitregler wird durchgefahren, jedes Bild aus Netzdiagramm und Dreieck zusammengesetzt.

async function exportAnimation({ seconds, withTitle }) {

    const slider = document.getElementById(ANIM.slider);

    if (!slider || slider.disabled) {
        throw new Error(t("graphics.animationNeedsTwo"));
    }

    if (slider.offsetParent === null) {
        throw new Error(t("graphics.switchToAnimation"));
    }

    const mime = typeof MediaRecorder === "undefined"
        ? null
        : ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find(type => MediaRecorder.isTypeSupported(type));

    if (!mime) throw new Error(t("graphics.videoUnsupported"));

    const radar = document.getElementById(ANIM.radar);
    const triangle = document.getElementById(ANIM.triangle);
    const W = 1600, H = 900;
    const canvas = el("canvas", { width: W, height: H });
    const context = canvas.getContext("2d");
    const chunks = [];
    const stream = canvas.captureStream(30);
    const track = stream.getVideoTracks()[0];
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000 });
    const finished = new Promise(resolve => { recorder.onstop = resolve; });
    const previous = slider.value;

    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };

    function place(item, x, y, w, h) {
        const ratio = Math.min(w / item.width, h / item.height);
        const dw = item.width * ratio, dh = item.height * ratio;
        context.drawImage(item.image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }

    async function frame() {
        const [a, b] = await Promise.all([toImage(radar), toImage(triangle)]);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, W, H);
        context.fillStyle = "#243247";
        context.font = "700 34px Arial, sans-serif";
        context.textAlign = "left";
        context.fillText(withTitle ? (destinationName() || t("common.appName")) : "", 50, 60);
        context.textAlign = "right";
        context.font = "600 32px Arial, sans-serif";
        context.fillText(document.getElementById(ANIM.year)?.textContent.trim() || "", W - 50, 60);
        place(a, 40, 90, 940, 790);
        place(b, 1000, 160, 560, 640);
        track.requestFrame?.();
    }

    try {
        await frame();
        recorder.start(250);
        const start = performance.now();
        for (;;) {
            const progress = Math.min(1, (performance.now() - start) / (seconds * 1000));
            slider.value = String(progress);
            slider.dispatchEvent(new Event("input", { bubbles: true }));
            await frame();
            if (progress >= 1) break;
            await new Promise(resolve => setTimeout(resolve, 4));
        }
        await new Promise(resolve => setTimeout(resolve, 300));
    } finally {
        if (recorder.state !== "inactive") recorder.stop();
        await finished;
        slider.value = previous;
        slider.dispatchEvent(new Event("input", { bubbles: true }));
    }

    download(new Blob(chunks, { type: mime }), fileName(fileWord(t("graphics.animation")), mime.startsWith("video/mp4") ? "mp4" : "webm"));
}

function exportCsv() {
    const project = B ? loadIndividualProject() : peekProject();
    const points = [...project.timepoints].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
    const columns = [
        ...(B ? [[t("pdf.initialSituation"), id => project.baselineAssessments[id]?.value]] : []),
        ...points.map(p => [p.year ?? t("graphics.noYear"), id => p.assessments[id]?.value])
    ];
    const cell = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [[t("graphics.code"), t("destinations.dimension"), t("graphics.criterion"), ...columns.map(column => column[0])]];
    CRITERIA.forEach(c => rows.push([
        c.id,
        DIMENSIONS.find(d => d.id === c.dimension)?.name,
        c.name,
        ...columns.map(column => column[1](c.id))
    ]));
    const csv = "\uFEFF" + rows.map(row => row.map(cell).join(";")).join("\r\n");
    download(new Blob([csv], { type: "text/csv;charset=utf-8" }), fileName(fileWord(t("graphics.data")), "csv"));
}

function select(id, label, options) {
    const field = el("select", { id });
    options.forEach(([value, text]) => field.append(el("option", { value, textContent: text })));
    return [el("label", { htmlFor: id, textContent: label }), field, field];
}

function openExportDialog(preselect = "") {

    const options = TARGETS.map(([id, label]) => [
        id,
        document.getElementById(id)?.children.length ? label : t("graphics.openTabFirst", { name: label })
    ]);

    if (!B) options.push(["__all", t("graphics.allAsZipHint")]);

    options.push(["__animation", t("graphics.animationVideo")]);

    const [l1, , target] = select("exp-target", t("graphics.graphic"), options);
    const [l2, , format] = select("exp-format", t("graphics.format"), [["png", t("graphics.pngImage")]]);
    const [l3, , scale] = select("exp-scale", t("graphics.resolution"), [["1", t("graphics.standard")], ["2", t("graphics.resolutionHigh")], ["4", t("graphics.resolutionVeryHigh")]]);
    const [l4, , bg] = select("exp-bg", t("graphics.background"), [["white", t("graphics.white")], ["transparent", t("graphics.transparent")]]);
    const [l5, , seconds] = select("exp-seconds", t("graphics.videoLength"), [6, 10, 20].map(count => [String(count), t("graphics.seconds", { count })]));
    const title = el("input", { type: "checkbox", id: "exp-title", checked: true });
    const titleLabel = el("label", {}, title, ` ${t("graphics.includeTitle")}`);
    const message = el("p", { role: "alert" });
    const run = el("button", { type: "button", textContent: t("graphics.createFile") });

    // Schnellzugriff: alle Grafiken (PNG und SVG) mit einem Klick als ZIP-Datei

    const all = el("button", {
        type: "button",
        textContent: t("graphics.allAsZip"),
        title: t("graphics.zipContents"),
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
            ? [["video", t("graphics.videoFormat")]]
            : zipTarget
                ? [["both", t("graphics.pngAndSvg")], ["png", t("graphics.pngOnly")], ["svg", t("graphics.svgOnly")]]
                : [["png", t("graphics.pngImage")], ["svg", t("graphics.svgLossless")], ["csv", t("graphics.csvRatingTable")]]
        ).map(([value, text]) => el("option", { value, textContent: text })));

        [l5, seconds].forEach(node => { node.hidden = !animation; });
        [l3, scale, l4, bg].forEach(node => { node.hidden = animation; });

        run.textContent = target.value === "__all" ? t("graphics.downloadZipFile") : t("graphics.createFile");
        all.hidden = B || target.value === "__all" || animation;
    }

    target.onchange = sync;

    if (options.some(([id]) => id === preselect)) target.value = preselect;

    sync();

    run.onclick = async () => {

        message.textContent = "";
        run.disabled = true;

        try {

            if (target.value === "__all") {
                await exportAll({
                    format: format.value, scale: Number(scale.value),
                    transparent: bg.value === "transparent", withTitle: title.checked,
                    onProgress: (done, total) => { message.textContent = t("graphics.fileProgress", { done: done, total: total }); }
                });
                message.textContent = "";
            } else if (target.value === "__animation") {
                message.textContent = t("graphics.recordingVideo");
                await exportAnimation({ seconds: Number(seconds.value), withTitle: title.checked });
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
        }
    };

    openDialog("heff-export-dialog", t("graphics.exportGraphic"), el("div", { className: "heff-tool-form" },
        l1, target, l2, format, l3, scale, l4, bg, l5, seconds, titleLabel, message, run, all));
}

// ---------- Eigene Kategorien  ----------

const CATEGORY_KEY = "heff-categories-v1";
const PALETTE = { G4: "#8E44AD", G5: "#C0392B", G6: "#16A085" };

function openCategoryDialog() {

    let saved = {};

    try {
        saved = JSON.parse(localStorage.getItem(CATEGORY_KEY)) || {};
    } catch {
        saved = {};
    }

    const [modeLabel, , mode] = select("cat-mode", t("graphics.categorySet"), [
        ["tourism", t("graphics.tourismImpactsStandard")],
        ["custom", t("classes.customCategories")]
    ]);

    mode.value = saved.mode === "custom" ? "custom" : "tourism";

    const source = Array.isArray(saved.dimensions) && saved.dimensions.length >= 3
        ? saved.dimensions
        : DIMENSIONS;

    const dims = source.map(item => ({ id: item.id, name: source === saved.dimensions ? item.name : storedName(item.name), color: item.color }));

    const rows = Array.isArray(saved.criteria) && saved.criteria.length
        ? saved.criteria.map(item => ({ ...item }))
        : CRITERIA.map(item => ({ name: storedName(item.name), short: "", dimension: item.dimension }));

    const groupList = el("div", { className: "heff-tool-form" });
    const list = el("div", { className: "heff-tool-form" });

    function renderRows() {

        list.replaceChildren();

        rows.forEach((row, index) => {

            row.name ||= "";
            row.short ||= "";
            const name = el("input", { type: "text", value: localName(row.name), placeholder: t("graphics.category"), maxLength: 80 });
            const short = el("input", { type: "text", value: localName(row.short), placeholder: t("graphics.shortNameChart"), maxLength: 24 });
            const group = el("select");

            dims.forEach(item => group.append(el("option", { value: item.id, textContent: localName(item.name) })));

            group.value = dims.some(item => item.id === row.dimension) ? row.dimension : dims[0].id;
            row.dimension = group.value;

            const remove = el("button", { type: "button", textContent: t("graphics.remove"), disabled: rows.length <= 3 });

            name.setAttribute("aria-label", t("graphics.categoryNameN", { n: index + 1 }));
            short.setAttribute("aria-label", t("graphics.categoryShortNameN", { n: index + 1 }));
            group.setAttribute("aria-label", t("graphics.categoryGroupN", { n: index + 1 }));

            name.oninput = () => { row.name = userName(name.value); };
            short.oninput = () => { row.short = userName(short.value); };
            group.onchange = () => { row.dimension = group.value; };
            remove.onclick = () => { rows.splice(index, 1); renderRows(); };

            list.append(el("div", { className: "heff-tool-form" }, name, short, group, remove));
        });
    }

    function renderGroups() {

        groupList.replaceChildren();

        dims.forEach((item, index) => {

            const name = el("input", { type: "text", value: localName(item.name), maxLength: 40 });

            name.setAttribute("aria-label", t("graphics.groupNameN", { n: index + 1 }));

            name.oninput = () => { item.name = userName(name.value); };
            name.onchange = () => { item.name = userName(name.value.trim()) || item.name; renderRows(); };

            const line = el("div", { className: "heff-tool-form" }, name);

            if (/^G/.test(item.id)) {

                const color = el("input", { type: "color", value: item.color });
                const remove = el("button", { type: "button", textContent: t("graphics.removeGroup") });

                color.setAttribute("aria-label", t("graphics.groupColorN", { n: index + 1 }));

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

    const addGroup = el("button", { type: "button", textContent: t("graphics.addGroup") });

    addGroup.onclick = () => {

        const id = ["G4", "G5", "G6"].find(key => !dims.some(item => item.id === key));

        if (!id) return;

        dims.push({ id, name: t("graphics.newGroup", { lng: "de" }), color: PALETTE[id] });
        renderGroups();
        renderRows();
    };

    const addRow = el("button", { type: "button", textContent: t("graphics.addCategory") });

    addRow.onclick = () => {

        if (rows.length >= 24) return;

        rows.push({ name: "", short: "", dimension: dims[0].id });
        renderRows();
    };

    const message = el("p", { role: "alert" });
    const save = el("button", { type: "button", textContent: t("graphics.saveAndReload") });

    save.onclick = () => {

        const valid = rows.filter(row => row.name.trim());

        if (mode.value === "custom" && valid.length < 3) {
            message.textContent = t("graphics.minThreeCategories");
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
                dimensions: dims.map(item => ({ ...item, name: item.name.trim() || t("graphics.group", { lng: "de" }) })),
                criteria: valid
            }));

            location.reload();

        } catch {
            message.textContent = t("graphics.settingSaveFailed");
        }
    };

    openDialog("heff-category-dialog", t("graphics.categories"), el("div", { className: "heff-tool-form" },
        el("p", { textContent: t("graphics.customHasOwnProject") }),
        modeLabel, mode,
        el("h3", { textContent: t("graphics.groupRange") }), groupList, addGroup,
        el("h3", { textContent: t("graphics.categoryRange") }), list, addRow, message, save));
}

// ---------- Schaltflächen ----------

function attachTools() {

    document.querySelectorAll(".diagram-header").forEach(header => {

        if (header.closest("dialog")) return;

        if (header.querySelector(".diagram-tools")) return;

        const make = (text, title, handler, feature) => { const node = el("button", { type: "button", textContent: text, title, onclick: () => handler() }); node.dataset.feature = feature; return node; };

        const tools = el("div", { className: "diagram-tools" },
            make(t("graphics.categories"), t("graphics.useCustomCategories"), openCategoryDialog, "categories"),
            make(t("classes.adjustAppearance"), t("graphics.colorsAndWidths"), openStyleDialog, "style"),
            make(t("graphics.exportGraphic"), t("graphics.exportFormats"), openExportDialog, "export-graphics"));

        header.insertBefore(tools, header.querySelector(".history-controls"));
    });
}

function attachAnimationExport() {

    const slider = document.getElementById(ANIM.slider);

    if (!slider || document.getElementById("heff-animation-export")) return;

    const exportButton = el("button", {
        type: "button",
        id: "heff-animation-export",
        textContent: t("graphics.exportAnimation"),
        title: t("graphics.saveVideo"),
        onclick: () => openExportDialog("__animation")
    });

    exportButton.dataset.feature = "export-graphics";     // Lehrkräfte können den Export klassenweise ausblenden

    slider.parentElement.append(exportButton);
}

attachTools();
attachAnimationExport();

new MutationObserver(attachAnimationExport).observe(document.body, { childList: true, subtree: true });

new MutationObserver(attachTools).observe(document.body, { childList: true, subtree: true });
