// Bedienelemente am Netzdiagramm: Darstellung anpassen und Grafik exportieren.

import { CRITERIA, DIMENSIONS } from "./criteria.js";
import { loadProject } from "./storage.js";
import { loadIndividualProject } from "./individual-storage.js";
import { DEFAULTS, getStyle, setStyle, resetStyle } from "./diagram-settings.js";

const NS = "http://www.w3.org/2000/svg";
const B = document.body.dataset.modelVariant === "B";

const IDS = B
    ? { radar: "b-radar", triangle: "b-triangle" }
    : { radar: "radar", triangle: "triangle" };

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

function fileName(extension) {
    const name = (destinationName() || "Analyse")
        .trim().replace(/[^\p{L}\p{N}-]+/gu, "-").slice(0, 80);
    return `HEFF-${name || "Analyse"}.${extension}`;
}

function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = el("a", { href: url, download: name });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function prepare(svg, { title, transparent }) {
    const clone = svg.cloneNode(true);
    const [x, y, w, h] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
    const top = title ? 70 : 0;
    clone.removeAttribute("id");
    clone.removeAttribute("style");
    clone.querySelectorAll("title").forEach(node => node.remove());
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

async function exportGraphic({ target, format, scale, transparent, withTitle }) {
    const svg = document.getElementById(IDS[target]);

    if (!svg?.getAttribute("viewBox")) {
        throw new Error("Dieses Diagramm ist in der aktuellen Ansicht nicht sichtbar.");
    }

    const { clone, width, height } = prepare(svg, {
        title: withTitle ? (destinationName() || "HEFF-Modell") : "",
        transparent
    });
    const source = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const base = target === "radar" ? "Netzdiagramm" : "Dreieck";
    if (format === "svg") return download(svgBlob, fileName("svg").replace("HEFF-", `HEFF-${base}-`));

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
        if (!png) throw new Error("PNG-Erstellung fehlgeschlagen.");
        download(png, fileName("png").replace("HEFF-", `HEFF-${base}-`));
    } finally {
        URL.revokeObjectURL(url);
    }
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
    download(new Blob([csv], { type: "text/csv;charset=utf-8" }), fileName("csv"));
}

function select(id, label, options) {
    const field = el("select", { id });
    options.forEach(([value, text]) => field.append(el("option", { value, textContent: text })));
    return [el("label", { htmlFor: id, textContent: label }), field, field];
}

function openExportDialog() {
    const [l1, s1, target] = select("exp-target", "Diagramm", [["radar", "Netzdiagramm"], ["triangle", "Nachhaltigkeitsdreieck"]]);
    const [l2, s2, format] = select("exp-format", "Format", [["png", "PNG (Bild)"], ["svg", "SVG (verlustfrei, bearbeitbar)"], ["csv", "CSV (Bewertungstabelle)"]]);
    const [l3, s3, scale] = select("exp-scale", "Auflösung (nur PNG)", [["1", "Standard"], ["2", "Hoch (2×)"], ["4", "Sehr hoch (4×)"]]);
    const [l4, s4, bg] = select("exp-bg", "Hintergrund", [["white", "Weiß"], ["transparent", "Transparent"]]);
    const title = el("input", { type: "checkbox", id: "exp-title", checked: true });
    const message = el("p", { role: "alert" });
    const run = el("button", { type: "button", textContent: "Datei erstellen" });
    run.onclick = async () => {
        message.textContent = "";
        try {
            if (format.value === "csv") exportCsv();
            else await exportGraphic({
                target: target.value, format: format.value, scale: Number(scale.value),
                transparent: bg.value === "transparent", withTitle: title.checked
            });
        } catch (error) {
            message.textContent = error.message;
        }
    };
    openDialog("heff-export-dialog", "Grafik exportieren", el("div", { className: "heff-tool-form" },
        l1, s1, l2, s2, l3, s3, l4, s4,
        el("label", {}, title, " Titel (Destination) einfügen"), message, run));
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

            name.oninput = () => { item.name = name.value; };
            name.onchange = () => { item.name = name.value.trim() || item.name; renderRows(); };

            const line = el("div", { className: "heff-tool-form" }, name);

            if (/^G/.test(item.id)) {

                const color = el("input", { type: "color", value: item.color });
                const remove = el("button", { type: "button", textContent: "Gruppe entfernen" });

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
        el("p", { textContent: "Eigene Kategorien haben ein eigenes Projekt und eine eigene Destinationsbibliothek. Dein Tourismusprojekt bleibt unverändert gespeichert. Standard- und Individualmodell verwenden denselben Kategoriensatz, haben aber getrennte Projekte." }),
        modeLabel, mode,
        el("h3", { textContent: "Gruppen (3 bis 6)" }), groupList, addGroup,
        el("h3", { textContent: "Kategorien (3 bis 24)" }), list, addRow, message, save));
}

// ---------- Schaltflächen ----------

function attachTools() {

    document.querySelectorAll(".diagram-header").forEach(header => {

        if (header.querySelector(".diagram-tools")) return;

        const make = (text, title, handler) => el("button", { type: "button", textContent: text, title, onclick: handler });

        const tools = el("div", { className: "diagram-tools" },
            make("Kategorien", "Eigene Kategorien statt Tourismusfolgen verwenden", openCategoryDialog),
            make("Darstellung anpassen", "Farben und Linienstärken ändern", openStyleDialog),
            make("Grafik exportieren", "Diagramm als PNG oder SVG, Daten als CSV", openExportDialog));

        header.insertBefore(tools, header.querySelector(".history-controls"));
    });
}

attachTools();

new MutationObserver(attachTools).observe(document.body, { childList: true, subtree: true });
