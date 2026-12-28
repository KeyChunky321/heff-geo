import { decimal } from "./locale.js";
// Netzdiagramm-Kern für die Seite „Eigene Netzdiagramme“: Daten, Prüfung und Zeichnung.
// Reine Funktionen ohne Zugriff auf die Seite (läuft auch in Node), damit Geometrie und
// Sektoren unabhängig von der Bedienoberfläche prüfbar sind.
//
// Aufbau eines Diagramms: siehe DEFAULTS. Die Zeichnung ist 800 × 800 Einheiten groß,
// der Mittelpunkt liegt bei (CX, CY).

import { localName, defaultName } from "./default-names.js";
import { t as tr } from "./t.js";
export const N = 24;                  // höchstmögliche Zahl an Kategorien
export const SIZE = 800;
export const CX = 400;
export const CY = 420;
export const MAX_SECTORS = 12;

const SECTOR_COLORS = [
    "#5383BB", "#41936B", "#C18B32", "#8E44AD", "#C0392B", "#16A085",
    "#E67E22", "#2C7FB8", "#7F8C8D", "#D35486", "#6C8E23", "#34495E"
];

export const DEFAULTS = {
    name: defaultName("Diagramm", 1),
    title: defaultName("Diagramm", 1),
    n: 6, max: 10, snap: true, vals: false,
    lw: 3, lc: "#3869A5", fill: "#3869A5", fop: .15, line: "arc",
    two: false, bv: 50, co: "#35D05B", ci: "#FF5252", cn: "#999999",
    bl: true, blh: true, blw: 4.5, bd: true,
    ps: 9, pc: "#111111", R: 230, ring: 5, round: true, gw: 1.2, aw: 1,
    over: false, ext: 1.3, axes: true, gc: "#DDDDDD",
    fs: 17, ld: 32, tc: "#243247", bg: "#FFFFFF",
    sfs: 13, sc: "#64748B",
    secOn: false, secCount: 3, secOp: .12, secLabel: true, secLegend: true
};

// Wertebereiche der Zahlen (zur Prüfung gespeicherter oder importierter Daten).
const RANGES = {
    n: [3, N, 1], max: [2, 20, 1], lw: [0, 14], fop: [0, 1], bv: [0, 100], blw: [1, 14],
    ps: [3, 26], R: [80, 270], ring: [1, 10, 1], gw: [0, 12], aw: [0, 12], ext: [1.1, 2],
    fs: [10, 32], ld: [10, 80], sfs: [8, 28], secCount: [1, MAX_SECTORS, 1], secOp: [0.02, 0.5]
};

const COLOR_KEYS = ["lc", "fill", "co", "ci", "cn", "pc", "gc", "tc", "bg", "sc"];
const BOOL_KEYS = ["snap", "vals", "two", "bl", "blh", "bd", "round", "over", "axes", "secOn", "secLabel", "secLegend"];

const isColor = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

const clamp = (value, [min, max, step]) => {
    let result = Math.min(max, Math.max(min, value));
    if (step === 1) result = Math.round(result);
    return result;
};

export function newId() {
    return "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ----------------------------------------
// Sektoren
// ----------------------------------------

export function defaultSectorColor(index) {
    return SECTOR_COLORS[index % SECTOR_COLORS.length];
}

// Verteilt n Kategorien möglichst gleichmäßig auf k Sektoren (Rest an die ersten).
export function evenCounts(n, k) {
    const base = Math.floor(n / k);
    const rest = n % k;
    return Array.from({ length: k }, (_, i) => base + (i < rest ? 1 : 0));
}

// Stellt sicher: secCount Einträge, jeder mit Name, Farbe und mindestens 1 Kategorie, Summe = n.
export function normalizeSectors(chart) {

    chart.secCount = Math.max(1, Math.min(MAX_SECTORS, chart.n, Math.round(chart.secCount) || 1));

    const items = Array.isArray(chart.sectors) ? chart.sectors : [];

    chart.sectors = Array.from({ length: chart.secCount }, (_, i) => ({
        name: typeof items[i]?.name === "string" ? items[i].name.slice(0, 40) : defaultName("Bereich", i + 1),
        color: isColor(items[i]?.color) ? items[i].color : defaultSectorColor(i),
        count: Number.isFinite(items[i]?.count) ? Math.max(1, Math.round(items[i].count)) : 1
    }));

    const sum = chart.sectors.reduce((total, item) => total + item.count, 0);

    if (sum !== chart.n) {
        const counts = evenCounts(chart.n, chart.secCount);
        chart.sectors.forEach((item, i) => { item.count = counts[i]; });
    }

    return chart;
}

// Ändert die Kategorienzahl eines Sektors; die folgenden Sektoren gleichen aus, die Summe bleibt n.
export function setSectorCount(chart, index, value) {

    const k = chart.sectors.length;
    const before = chart.sectors.slice(0, index).reduce((sum, item) => sum + item.count, 0);
    const after = k - index - 1;

    // Spielraum: jeder folgende Sektor behält mindestens 1 Kategorie.
    const limit = chart.n - before - after;

    chart.sectors[index].count = Math.max(1, Math.min(limit, Math.round(value) || 1));

    const remaining = chart.n - before - chart.sectors[index].count;

    if (after > 0) {
        const counts = evenCounts(remaining, after);
        chart.sectors.slice(index + 1).forEach((item, i) => { item.count = counts[i]; });
    }

    return chart;
}

// Liste der Sektoren mit erster/letzter Kategorie.
export function sectorRanges(chart) {

    let first = 0;

    return chart.sectors.map(item => {

        const range = { ...item, first, last: first + item.count - 1 };

        first += item.count;

        return range;
    });
}

// Sektor einer Kategorie (für die Farbe der Beschriftung).
export function sectorOf(chart, index) {
    return sectorRanges(chart).find(item => index >= item.first && index <= item.last) ?? null;
}

// ----------------------------------------
// Prüfung und Standardwerte
// ----------------------------------------

export function createChart(overrides = {}) {

    const chart = {
        id: newId(),
        ...structuredClone(DEFAULTS),
        names: Array.from({ length: N }, (_, i) => defaultName("Kategorie", i + 1)),
        subs: Array(N).fill(""),
        v: Array(N).fill(.5),
        sectors: []
    };

    Object.assign(chart, overrides);

    return sanitizeChart(chart);
}

// Macht aus beliebigen (gespeicherten, importierten) Daten ein gültiges Diagramm.
export function sanitizeChart(raw) {

    const source = raw && typeof raw === "object" ? raw : {};
    const chart = {
        id: typeof source.id === "string" && /^[\w-]{1,40}$/.test(source.id) ? source.id : newId(),
        ...structuredClone(DEFAULTS)
    };

    for (const [key, fallback] of Object.entries(DEFAULTS)) {

        const value = source[key];

        if (key in RANGES) {
            chart[key] = Number.isFinite(value) ? clamp(value, RANGES[key]) : fallback;
        } else if (COLOR_KEYS.includes(key)) {
            chart[key] = isColor(value) ? value : fallback;
        } else if (BOOL_KEYS.includes(key)) {
            chart[key] = typeof value === "boolean" ? value : fallback;
        } else if (key === "line") {
            chart.line = value === "straight" ? "straight" : "arc";
        } else if (typeof fallback === "string") {
            chart[key] = typeof value === "string" ? value.slice(0, 120) : fallback;
        }
    }

    const names = Array.isArray(source.names) ? source.names : [];
    const subs = Array.isArray(source.subs) ? source.subs : [];
    const values = Array.isArray(source.v) ? source.v : [];

    chart.names = Array.from({ length: N }, (_, i) => typeof names[i] === "string" ? names[i].slice(0, 80) : defaultName("Kategorie", i + 1));
    chart.subs = Array.from({ length: N }, (_, i) => typeof subs[i] === "string" ? subs[i].slice(0, 80) : "");

    const limit = chart.over ? chart.ext : 1;

    chart.v = Array.from({ length: N }, (_, i) =>
        Number.isFinite(values[i]) ? Math.min(limit, Math.max(0, values[i])) : .5);

    chart.sectors = Array.isArray(source.sectors) ? source.sectors.map(item => ({ ...item })) : [];

    return normalizeSectors(chart);
}

export function maxFactor(chart) {
    return chart.over ? chart.ext : 1;
}

// ----------------------------------------
// Geometrie
// ----------------------------------------

export const angleOf = (chart, i) => -Math.PI / 2 + i * 2 * Math.PI / chart.n;

export function pointAt(chart, i, radius) {
    const a = angleOf(chart, i);
    return [CX + radius * Math.cos(a), CY + radius * Math.sin(a), a];
}

const fmt = number => (Math.round(number * 100) / 100).toString();
const pair = p => fmt(p[0]) + "," + fmt(p[1]);

// Verbindung zwischen Kategorie i und i+1, Teilstück t0…t1 (0…1).
//
// Die Linie folgt der Polarform: der Winkel wächst gleichmäßig, der Radius wird zwischen
// den beiden Werten gleichmäßig verändert. Bei gleichen Werten ergibt das genau einen
// Kreisbogen um den Mittelpunkt (SVG-Bogenbefehl, exakt), bei verschiedenen Werten eine
// glatte Spirale. Im Modus „gerade“ ist es die gerade Sehne zwischen den Punkten.
//
// Rückgabe: Pfadanweisungen ohne führendes „M“ (nur die Fortsetzung ab dem Startpunkt).
export function segmentPath(chart, i, t0 = 0, t1 = 1, { move = false } = {}) {

    const n = chart.n;
    const R = chart.R;
    const v0 = chart.v[i];
    const v1 = chart.v[(i + 1) % n];
    const step = 2 * Math.PI / n;

    const radiusAt = t => R * (v0 + (v1 - v0) * t);

    const start = pointAt({ ...chart, n }, i + t0, radiusAt(t0));
    const end = pointAt({ ...chart, n }, i + t1, radiusAt(t1));

    let d = move ? "M" + pair(start) : "";

    if (chart.line === "straight") {
        return d + "L" + pair(end);
    }

    // Gleicher Radius: exakter Kreisbogen

    if (Math.abs(v1 - v0) < 1e-9) {

        const radius = radiusAt(t0);

        if (radius < 1e-6) return d + "L" + pair(end);

        const large = (t1 - t0) * step > Math.PI ? 1 : 0;

        return d + `A${fmt(radius)},${fmt(radius)} 0 ${large} 1 ${pair(end)}`;
    }

    // Verschiedene Radien: Spirale als feine Folge kurzer Strecken (höchstens ca. 1° pro Strecke)

    const degrees = (t1 - t0) * step * 180 / Math.PI;
    const pieces = Math.max(4, Math.min(160, Math.ceil(degrees / 1)));

    for (let k = 1; k <= pieces; k++) {
        const t = t0 + (t1 - t0) * k / pieces;
        d += "L" + pair(pointAt({ ...chart, n }, i + t, radiusAt(t)));
    }

    return d;
}

// Gesamter geschlossener Umriss der Werte.
export function outlinePath(chart) {

    let d = "M" + pair(pointAt(chart, 0, chart.R * chart.v[0]));

    for (let i = 0; i < chart.n; i++) d += segmentPath(chart, i);

    return d + "Z";
}

// ----------------------------------------
// Zeichnung
// ----------------------------------------

export const esc = text => String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map(k => {
        const c = parseInt(hex.slice(k, k + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Farbe so weit abdunkeln, dass sie auf dem Hintergrund gut lesbar ist.
export function readableOn(hex, background) {

    const bg = luminance(background);

    for (let f = 1; f > 0; f -= 0.05) {

        const channels = [1, 3, 5].map(k => Math.floor(parseInt(hex.slice(k, k + 2), 16) * f));
        const candidate = "#" + channels.map(c => c.toString(16).padStart(2, "0")).join("");
        const l = luminance(candidate);
        const contrast = (Math.max(l, bg) + .05) / (Math.min(l, bg) + .05);

        if (contrast >= 4.5) return candidate;
    }

    return hex;
}

function sectorShape(chart, range) {

    const n = chart.n;
    const R = chart.R;
    const half = Math.PI / n;

    // Alle Kategorien in einem Sektor: voller Kreis bzw. volles Vieleck

    if (range.count === n) {

        if (chart.round) return `<circle cx="${CX}" cy="${CY}" r="${R}"`;

        const points = Array.from({ length: n }, (_, i) => pair(pointAt(chart, i, R))).join(" ");

        return `<polygon points="${points}"`;
    }

    const a0 = angleOf(chart, range.first) - half;
    const a1 = angleOf(chart, range.last) + half;
    const span = range.count * 2 * half;

    if (chart.round) {

        const p0 = [CX + R * Math.cos(a0), CY + R * Math.sin(a0)];
        const p1 = [CX + R * Math.cos(a1), CY + R * Math.sin(a1)];

        return `<path d="M${CX},${CY}L${pair(p0)}A${R},${R} 0 ${span > Math.PI ? 1 : 0} 1 ${pair(p1)}Z"`;
    }

    // Vieleck-Raster: Sektorgrenzen treffen die Kantenmitten (Abstand R·cos(π/n))

    const edge = R * Math.cos(half);

    const points = [
        [CX, CY],
        [CX + edge * Math.cos(a0), CY + edge * Math.sin(a0)],
        ...Array.from({ length: range.count }, (_, k) => pointAt(chart, range.first + k, R)),
        [CX + edge * Math.cos(a1), CY + edge * Math.sin(a1)]
    ];

    return `<polygon points="${points.map(pair).join(" ")}"`;
}

function legendMarkup(chart, lift = 0) {

    const items = chart.sectors.filter(item => item.name.trim());

    if (!items.length) return "";

    const size = 15;
    const widthOf = text => text.length * size * 0.56 + 30;

    // In Zeilen mit höchstens ~700 Einheiten Breite aufteilen

    const rows = [[]];
    let used = 0;

    items.forEach(item => {

        const width = widthOf(localName(item.name.trim()));

        if (used + width > 700 && rows[rows.length - 1].length) {
            rows.push([]);
            used = 0;
        }

        rows[rows.length - 1].push({ item, width });
        used += width + 14;
    });

    let markup = "";

    rows.forEach((row, index) => {

        const total = row.reduce((sum, entry) => sum + entry.width + 14, -14);
        const y = SIZE - 18 - lift - (rows.length - 1 - index) * 24;

        let x = (SIZE - total) / 2;

        row.forEach(({ item, width }) => {

            markup += `<circle cx="${fmt(x + 7)}" cy="${y - 5}" r="7" fill="${item.color}" fill-opacity=".85"/>` +
                `<text x="${fmt(x + 20)}" y="${y}" font-size="${size}" fill="${chart.tc}">${esc(localName(item.name.trim()))}</text>`;

            x += width + 14;
        });
    });

    return markup;
}

export const OVERLAY_COLOR = "#E67E22";

// Legende der Überlagerung: Linienmuster und Name beider Diagramme, bei verschiedenen Skalen ein Hinweis.
function overlayLegend(chart, overlay) {

    const other = overlay.chart;
    const color = overlay.color || OVERLAY_COLOR;
    const size = 15;

    const entries = [
        { name: localName((chart.name || chart.title || "").trim()) || tr("netChart.chart"), color: chart.lc, dash: false },
        { name: localName((other.name || other.title || "").trim()) || tr("netChart.chart"), color, dash: true }
    ];

    const widthOf = text => text.length * size * 0.56 + 46;
    const total = entries.reduce((sum, entry) => sum + widthOf(entry.name) + 18, -18);
    const y = SIZE - 18;

    let x = (SIZE - total) / 2;
    let markup = "";

    entries.forEach(entry => {

        markup += `<line x1="${fmt(x)}" y1="${y - 5}" x2="${fmt(x + 30)}" y2="${y - 5}" stroke="${entry.color}" stroke-width="4"${entry.dash ? ' stroke-dasharray="8 5"' : ""} stroke-linecap="round"/>` +
            `<text x="${fmt(x + 38)}" y="${y}" font-size="${size}" fill="${chart.tc}">${esc(entry.name)}</text>`;

        x += widthOf(entry.name) + 18;
    });

    // Unterschiedliche Skalen: Die Diagramme werden relativ zu ihrer jeweiligen Skala gezeichnet.

    if (chart.max !== other.max) {
        markup += `<text x="${SIZE / 2}" y="${y - 24}" text-anchor="middle" font-size="12" fill="${chart.sc}">${tr("netChart.differentScales", { max: chart.max, max2: other.max })}</text>`;
    }

    return markup;
}

// Inhalt des SVG als Text.
//   interactive: Beschriftungen bearbeitbar, Greifflächen für die Punkte, Markierung des gezogenen Punkts.
export function renderChart(chart, { interactive = false, dragging = -1, overlay = null } = {}) {

    const n = chart.n;
    const R = chart.R;
    const P = Array.from({ length: n }, (_, i) => pointAt(chart, i, R * chart.v[i]));
    const ranges = chart.secOn ? sectorRanges(chart) : [];

    let s = `<rect width="${SIZE}" height="${SIZE}" fill="${chart.bg}"/>`;

    if (chart.title) {
        s += `<text${interactive ? ' data-e="t"' : ""} x="400" y="52" text-anchor="middle" font-size="${chart.fs * 1.6}" font-weight="700" fill="${chart.tc}">${esc(localName(chart.title))}</text>`;
    }

    // Sektoren (farbige Flächen) liegen ganz unten

    ranges.forEach(range => {

        s += sectorShape(chart, range) +
            ` fill="${range.color}" fill-opacity="${chart.secOp}" stroke="${range.color}" stroke-opacity=".3" stroke-width="1" stroke-linejoin="round"/>`;
    });

    // Raster

    for (let k = 1; k <= chart.ring; k++) {

        const r = R * k / chart.ring;

        s += chart.round
            ? `<circle cx="${CX}" cy="${CY}" r="${fmt(r)}" fill="none" stroke="${chart.gc}" stroke-width="${chart.gw}"/>`
            : `<polygon points="${Array.from({ length: n }, (_, i) => pair(pointAt(chart, i, r))).join(" ")}" fill="none" stroke="${chart.gc}" stroke-width="${chart.gw}" stroke-linejoin="round"/>`;
    }

    if (chart.axes) {
        for (let i = 0; i < n; i++) {
            const q = pointAt(chart, i, R);
            s += `<line x1="${CX}" y1="${CY}" x2="${fmt(q[0])}" y2="${fmt(q[1])}" stroke="${chart.gc}" stroke-width="${chart.aw}"/>`;
        }
    }

    // Ausgangslage: Kreis bei bv % des Radius, auf Wunsch dicker hervorgehoben

    if (chart.bl) {

        const width = chart.blh ? chart.blw : 1.5;
        const dash = chart.bd ? ` stroke-dasharray="${fmt(Math.max(6, width * 3))} ${fmt(Math.max(5, width * 2.2))}"` : "";

        s += `<circle data-baseline="1" cx="${CX}" cy="${CY}" r="${fmt(R * chart.bv / 100)}" fill="none" stroke="${chart.cn}" stroke-width="${width}"${dash}/>`;
    }

    // Fläche und Linie

    const outline = outlinePath(chart);

    if (!chart.two) {

        s += `<path data-outline="1" d="${outline}" fill="${chart.fill}" fill-opacity="${chart.fop}" stroke="${chart.lc}" stroke-width="${chart.lw}" stroke-linejoin="round"/>`;

    } else {

        // Farbwechsel genau dort, wo der Wert zwischen zwei Punkten die Ausgangslage kreuzt

        const base = chart.bv / 100;
        const colour = value => Math.abs(value - base) < 1e-9 ? chart.cn : value > base ? chart.co : chart.ci;

        s += `<path data-outline="1" d="${outline}" fill="${chart.fill}" fill-opacity="${chart.fop}" stroke="none"/>`;

        for (let i = 0; i < n; i++) {

            const v0 = chart.v[i];
            const v1 = chart.v[(i + 1) % n];
            const cuts = [0];

            if ((v0 - base) * (v1 - base) < 0) cuts.push((base - v0) / (v1 - v0));

            cuts.push(1);

            for (let k = 0; k < cuts.length - 1; k++) {

                if (cuts[k + 1] - cuts[k] < 1e-6) continue;

                const middle = v0 + (v1 - v0) * (cuts[k] + cuts[k + 1]) / 2;
                const start = pointAt(chart, i + cuts[k], R * (v0 + (v1 - v0) * cuts[k]));

                s += `<path d="M${pair(start)}${segmentPath(chart, i, cuts[k], cuts[k + 1])}" fill="none" stroke="${colour(middle)}" stroke-width="${chart.lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
            }
        }
    }

    // Zweites Diagramm darüberlegen (gleiche Kategorien, Geometrie des Basisdiagramms)

    if (overlay && overlay.chart.n === n) {

        const color = overlay.color || OVERLAY_COLOR;
        const shifted = { ...chart, v: overlay.chart.v };

        s += `<path data-overlay="1" d="${outlinePath(shifted)}" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width="${chart.lw}" stroke-dasharray="${fmt(Math.max(8, chart.lw * 3))} ${fmt(Math.max(5, chart.lw * 2))}" stroke-linejoin="round"/>`;

        for (let i = 0; i < n; i++) {
            const q = pointAt(chart, i, R * shifted.v[i]);
            s += `<circle cx="${fmt(q[0])}" cy="${fmt(q[1])}" r="${fmt(Math.max(4, chart.ps * 0.7))}" fill="${chart.bg}" stroke="${color}" stroke-width="3"/>`;
        }
    }

    if (interactive && dragging >= 0 && P[dragging]) {
        s += `<circle data-halo="1" cx="${fmt(P[dragging][0])}" cy="${fmt(P[dragging][1])}" r="${chart.ps + 10}" fill="${chart.lc}" fill-opacity=".25"/>`;
    }

    P.forEach(p => {
        s += `<circle cx="${fmt(p[0])}" cy="${fmt(p[1])}" r="${chart.ps}" fill="${chart.pc}" stroke="${chart.bg}" stroke-width="2.5"/>`;
    });

    // Beschriftungen

    for (let i = 0; i < n; i++) {

        const reach = chart.over
            ? Math.max(R + chart.ld, R * chart.v[i] + chart.ps + chart.ld * .6 + (chart.vals ? chart.fs * .9 : 0))
            : R + chart.ld;

        const [x, y0, a] = pointAt(chart, i, reach);
        const c = Math.cos(a);
        const anchor = c > .3 ? "start" : c < -.3 ? "end" : "middle";
        const sub = (chart.subs[i] || "").trim();
        const shift = sub ? chart.fs * .55 + chart.sfs * .65 : 0;
        const sn = Math.sin(a);
        const y = y0 - (sn < -.3 ? shift : sn > .3 ? 0 : shift / 2);

        const sector = chart.secOn && chart.secLabel ? sectorOf(chart, i) : null;
        const fill = sector ? readableOn(sector.color, chart.bg) : chart.tc;

        s += `<text${interactive ? ` data-e="n${i}"` : ""} x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}" dy=".35em" font-size="${chart.fs}"${sector ? ' font-weight="600"' : ""} fill="${fill}">${esc(localName(chart.names[i]))}</text>`;

        if (sub) {
            s += `<text${interactive ? ` data-e="s${i}"` : ""} x="${fmt(x)}" y="${fmt(y + shift)}" text-anchor="${anchor}" dy=".35em" font-size="${chart.sfs}" fill="${chart.sc}">${esc(sub)}</text>`;
        }

        if (chart.vals) {
            const q = pointAt(chart, i, R * chart.v[i] + chart.ps + 14);
            s += `<text x="${fmt(q[0])}" y="${fmt(q[1])}" text-anchor="middle" dy=".35em" font-size="${chart.fs * .8}" fill="${chart.tc}">${decimal(+(chart.v[i] * chart.max).toFixed(1))}</text>`;
        }
    }

    const overlaid = overlay && overlay.chart.n === n ? overlay : null;

    if (chart.secOn && chart.secLegend) s += legendMarkup(chart, overlaid ? 26 + (chart.max !== overlaid.chart.max ? 20 : 0) : 0);

    if (overlaid) s += overlayLegend(chart, overlaid);

    if (interactive) {
        P.forEach((p, i) => {

            const value = decimal(+(chart.v[i] * chart.max).toFixed(1));

            // Tastatur: Pfeiltasten ändern den Wert (siehe generator.js), Schieberegler-Rolle für Screenreader
            s += `<circle data-i="${i}" cx="${fmt(p[0])}" cy="${fmt(p[1])}" r="${Math.max(chart.ps + 16, 26)}" fill="transparent" tabindex="0" role="slider" ` +
                `aria-label="${esc(localName(chart.names[i] || defaultName("Kategorie", i + 1)))}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="${+(chart.max * maxFactor(chart)).toFixed(1)}" ` +
                `aria-valuenow="${+(chart.v[i] * chart.max).toFixed(1)}" aria-valuetext="${tr("netChart.valueOfMax", { value, max: chart.max })}"/>`;
        });
    }

    return s;
}

// Eigenständiges SVG (Export): feste Größe, ohne Bedienelemente.
export function chartSvgMarkup(chart, pixels = 1600, { overlay = null } = {}) {

    const label = overlay
        ? tr("netChart.overlayName", { first: localName(chart.name || chart.title), second: localName(overlay.chart.name || overlay.chart.title) })
        : localName(chart.name || chart.title) || tr("netChart.radarChartName");

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${pixels}" height="${pixels}" font-family="Outfit, Arial, sans-serif">` +
        `<title>${esc(label)}</title>` +
        renderChart(chart, { interactive: false, overlay }) + "</svg>";
}

// Wert einer Kategorie in Skaleneinheiten.
export const valueOf = (chart, i) => +(chart.v[i] * chart.max).toFixed(1);
