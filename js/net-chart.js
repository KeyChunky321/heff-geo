// Netzdiagramm-Kern für die Seite „Eigene Netzdiagramme“: Daten, Prüfung und Zeichnung.
// Reine Funktionen ohne Zugriff auf die Seite (läuft auch in Node), damit Geometrie und
// Sektoren unabhängig von der Bedienoberfläche prüfbar sind.
//
// Aufbau eines Diagramms: siehe DEFAULTS. Die Zeichnung ist 800 × 800 Einheiten groß,
// der Mittelpunkt liegt bei (CX, CY). Reichen Beschriftungen, Titel oder Legende über diese Fläche
// hinaus, wird der sichtbare Ausschnitt (viewBox) quadratisch vergrößert, damit nichts abgeschnitten wird.

import { decimal } from "./locale.js";
import { localName, defaultName } from "./default-names.js";
import { t as tr } from "./t.js";
import { escapeHtml as esc } from "./escape.js";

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
    ps: 9, pc: "#111111", R: 230, ring: 5, round: true, gw: 1.2, aw: 1, rv: true,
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
const BOOL_KEYS = ["snap", "vals", "two", "bl", "blh", "bd", "round", "over", "axes", "rv", "secOn", "secLabel", "secLegend"];

export const isColor = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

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

// Gleicht eine Abweichung der Summe am Ende aus: zusätzliche Kategorien kommen in den letzten Sektor,
// fehlende werden von hinten abgezogen (jeder Sektor behält mindestens 1). Rückgabe: geklappt?
function adjustAtEnd(sectors, difference) {

    if (difference > 0) {
        sectors[sectors.length - 1].count += difference;
        return true;
    }

    for (let i = sectors.length - 1; i >= 0 && difference < 0; i--) {
        const take = Math.min(sectors[i].count - 1, -difference);
        sectors[i].count -= take;
        difference += take;
    }

    return difference === 0;
}

// Stellt sicher: secCount Einträge, jeder mit Name, Farbe und mindestens 1 Kategorie, Summe = n.
// Ändert sich nur die Kategorienzahl, bleibt die eigene Aufteilung erhalten (Ausgleich am Ende);
// kommen Sektoren hinzu oder fallen weg, wird gleichmäßig neu verteilt.
export function normalizeSectors(chart) {

    chart.secCount = Math.max(1, Math.min(MAX_SECTORS, chart.n, Math.round(chart.secCount) || 1));

    const items = Array.isArray(chart.sectors) ? chart.sectors : [];
    const sameSectors = items.length === chart.secCount && items.every(item => Number.isFinite(item?.count) && item.count >= 1);

    chart.sectors = Array.from({ length: chart.secCount }, (_, i) => ({
        name: typeof items[i]?.name === "string" ? items[i].name.slice(0, 40) : defaultName("Bereich", i + 1),
        color: isColor(items[i]?.color) ? items[i].color : defaultSectorColor(i),
        count: Number.isFinite(items[i]?.count) ? Math.max(1, Math.round(items[i].count)) : 1
    }));

    const sum = chart.sectors.reduce((total, item) => total + item.count, 0);

    if (sum !== chart.n && !(sameSectors && adjustAtEnd(chart.sectors, chart.n - sum))) {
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

// Neue Skala: Die Zahlenwerte bleiben gleich (7 von 10 bleibt 7), nur auf die neue Obergrenze gekürzt.
// Gespeichert wird relativ (0 … 1 bzw. bis zum Überstand), deshalb werden die Anteile umgerechnet.
export function rescaleValues(values, oldMax, newMax, limit = 1) {
    return values.map(value => Math.min(limit, Math.max(0, value * oldMax / newMax)));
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

    const start = pointAt(chart, i + t0, radiusAt(t0));
    const end = pointAt(chart, i + t1, radiusAt(t1));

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
        d += "L" + pair(pointAt(chart, i + t, radiusAt(t)));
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
// Tabelle einlesen (aus Excel, LibreOffice oder einer CSV-Datei kopiert)
// ----------------------------------------
//
// Je Zeile eine Kategorie: Name, Wert und optional eine Unterüberschrift, getrennt durch Tabulator (beim Kopieren
// aus einer Tabelle), Semikolon oder Komma. Die Reihenfolge der Spalten ist egal: Die erste Zahl ist der Wert, der erste
// Text der Name, der zweite Text die Unterüberschrift. Eine erste Zeile ohne Zahl gilt als Kopfzeile.
// Werte stehen in Skaleneinheiten (0 bis max · Überstand) und werden darauf begrenzt.
//
// Rückgabe: { rows: [{ name, sub, value|null }], ignored, clamped, header }

export function parseTable(text, max, factor = 1) {

    const lines = String(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const delimiter = lines.some(line => line.includes("\t")) ? "\t" : lines.some(line => line.includes(";")) ? ";" : ",";

    const numberOf = cell => {
        let s = cell.replace(/\s/g, "").replace(/%$/, "");
        if (delimiter !== ",") s = s.replace(",", ".");                  // Dezimalkomma
        return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
    };

    const parsed = lines.map(line => {
        const cells = line.split(delimiter).map(cell => cell.trim().replace(/^"(.*)"$/, "$1").replace(/""/g, '"'));
        return { cells, numbers: cells.map(numberOf) };
    });

    const hasNumber = row => row.numbers.some(value => value !== null);
    const header = parsed.length > 1 && !hasNumber(parsed[0]) && parsed.slice(1).some(hasNumber);
    const top = max * factor;

    let clamped = 0;

    const rows = (header ? parsed.slice(1) : parsed).map(({ cells, numbers }) => {

        const texts = cells.filter((cell, k) => numbers[k] === null && cell);
        const positions = numbers.map((value, k) => value === null ? -1 : k).filter(k => k >= 0);

        // Name aus Ziffern (zum Beispiel ein Jahr): erste Zahl ist der Name, letzte der Wert
        const name = texts[0] ?? (positions.length > 1 ? cells[positions[0]] : "");
        const sub = texts[1] ?? "";

        let value = positions.length ? numbers[positions[positions.length - 1]] : null;

        if (!texts.length && positions.length < 2) value = positions.length ? numbers[positions[0]] : null;

        return { name, sub, value };
    }).filter(row => row.name || row.value !== null);

    const kept = rows.slice(0, N);

    kept.forEach(row => {

        if (row.value === null) return;

        const limited = Math.min(top, Math.max(0, row.value));

        if (limited !== row.value) clamped++;

        row.value = limited;
    });

    return { rows: kept, ignored: rows.length - kept.length, clamped, header };
}

// ----------------------------------------
// Textbreite und Zeilenumbruch
// ----------------------------------------
//
// Ohne Browser lässt sich Text nicht messen. Die Schätzung nutzt typische Zeichenbreiten der Schriften
// Outfit und Arial (in Vielfachen der Schriftgröße) und liegt eher etwas zu hoch als zu niedrig.

const WIDTHS = [
    [" ", 0.28], ["iljI.,:;'|!·", 0.27], ["frt()[]{}-/\"*", 0.36],
    ["mwMW@%", 0.88], ["ABCDEFGHKNOPQRSTUVXYZÄÖÜ&", 0.71], ["0123456789", 0.56]     // i18n-ok: Zeichenbreiten, kein Text
];

function charWidth(char) {
    for (const [chars, width] of WIDTHS) if (chars.includes(char)) return width;
    return 0.55;
}

export function estimateWidth(text, size, bold = false) {

    let width = 0;

    for (const char of String(text)) width += charWidth(char);

    return width * size * (bold ? 1.07 : 1);
}

// Bricht Text an Leerzeichen in Zeilen von höchstens maxWidth um. Einzelne Wörter werden nie getrennt;
// ist ein Wort breiter als maxWidth, steht es allein in seiner Zeile (der Ausschnitt wächst dann mit).
export function wrapText(text, maxWidth, size, bold = false) {

    const words = String(text).trim().split(/\s+/).filter(Boolean);
    const lines = [];

    let line = "";

    for (const word of words) {

        const candidate = line ? line + " " + word : word;

        if (!line || estimateWidth(candidate, size, bold) <= maxWidth) line = candidate;
        else { lines.push(line); line = word; }
    }

    if (line || !lines.length) lines.push(line);

    return lines;
}

// ----------------------------------------
// Aufteilung der Zeichnung (Beschriftungen, Titel, Legende, Ausschnitt)
// ----------------------------------------

const MARGIN = 14;             // Abstand zum Rand der Zeichenfläche
const MIN_LABEL_WIDTH = 120;   // schmaler wird eine Beschriftung nicht umgebrochen
const MAX_LINES = 3;           // mehr Zeilen: Schrift dieser Beschriftung bis auf 80 % verkleinern
const LINE = 1.2;              // Zeilenabstand in Schriftgrößen
const COMPACT_FONT = 30;       // Schriftgröße der Nummern in der Kompaktansicht (schmale Bildschirme)

// Oberer und unterer Rand einer Zeile, deren Mitte bei y liegt (Text mit dy=".35em").
const lineTop = (y, size) => y - size * .45;
const lineBottom = (y, size) => y + size * .6;

// Lage einer Kategorienbeschriftung: Zeilen, Schriftgröße, Ausrichtung und belegte Fläche.
function labelLayout(chart, i, compact) {

    const R = chart.R;

    const reach = chart.over
        ? Math.max(R + chart.ld, R * chart.v[i] + chart.ps + chart.ld * .6 + (chart.vals ? chart.fs * .9 : 0))
        : R + chart.ld;

    const [x, y0, a] = pointAt(chart, i, reach);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    const anchor = c > .3 ? "start" : c < -.3 ? "end" : "middle";

    const sector = chart.secOn && chart.secLabel ? sectorOf(chart, i) : null;
    const bold = !!sector;

    const name = compact ? String(i + 1) : localName(chart.names[i]);
    const sub = compact ? "" : (chart.subs[i] || "").trim();

    // Platz bis zum Rand; oben und unten (mittig ausgerichtet) zusätzlich bis zur Nachbarbeschriftung

    let room = anchor === "start" ? SIZE - MARGIN - x
        : anchor === "end" ? x - MARGIN
            : 2 * Math.min(x - MARGIN, SIZE - MARGIN - x);

    if (anchor === "middle") room = Math.min(room, 2 * reach * Math.sin(Math.PI / chart.n));

    room = Math.max(MIN_LABEL_WIDTH, room);

    let size = compact ? Math.max(chart.fs, COMPACT_FONT) : chart.fs;
    let lines = compact ? [name] : wrapText(name, room, size, bold);

    for (let next = size * .9; !compact && lines.length > MAX_LINES && next >= chart.fs * .8 - 1e-9; next -= chart.fs * .1) {
        size = next;
        lines = wrapText(name, room, size, bold);
    }

    const subLines = sub ? wrapText(sub, room, chart.sfs) : [];

    // Senkrechte Lage: Abstände der Zeilenmitten zur ersten Zeile

    const rows = lines.map((text, k) => ({ text, size, offset: k * size * LINE, sub: false }));

    let offset = rows[rows.length - 1].offset;

    subLines.forEach((text, k) => {
        offset += k ? chart.sfs * LINE : size * .55 + chart.sfs * .65;
        rows.push({ text, size: chart.sfs, offset, sub: true });
    });

    // Oben wächst der Block nach oben, unten nach unten, seitlich zu beiden Seiten
    const first = y0 - (sn < -.3 ? offset : sn > .3 ? 0 : offset / 2);

    rows.forEach(row => { row.y = first + row.offset; });

    const width = Math.max(...rows.map(row => estimateWidth(row.text, row.size, bold && !row.sub)));
    const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;

    return {
        i, x, anchor, size, bold, sector, rows,
        box: [left, lineTop(rows[0].y, rows[0].size), left + width, lineBottom(rows[rows.length - 1].y, rows[rows.length - 1].size)]
    };
}

// Gesamte Aufteilung: Beschriftungen, Titel, Verschiebung der Fußzeile (Legenden) und Ausschnitt.
export function chartLayout(chart, { overlay = null, compact = false } = {}) {

    const n = chart.n;
    const R = chart.R;
    const labels = Array.from({ length: n }, (_, i) => labelLayout(chart, i, compact));

    // Fläche von Raster, Punkten, Werten und Beschriftungen

    const others = overlay && overlay.chart.n === n ? overlay.chart.v.slice(0, n) : [];
    const outer = Math.max(1, ...chart.v.slice(0, n), ...others);
    const reach = Math.max(R, R * outer + chart.ps + (chart.vals ? 14 + chart.fs * .8 : 0));

    let [left, top, right, bottom] = [CX - reach, CY - reach, CX + reach, CY + reach];

    labels.forEach(({ box }) => {
        left = Math.min(left, box[0]);
        top = Math.min(top, box[1]);
        right = Math.max(right, box[2]);
        bottom = Math.max(bottom, box[3]);
    });

    // Titel: erste Zeile bei y = 52; reicht die Zeichnung höher, rückt er darüber

    let title = null;

    if (chart.title) {

        const size = chart.fs * 1.6;
        const lines = wrapText(localName(chart.title), SIZE - 2 * MARGIN, size, true);
        const gap = size * 1.15;
        const lift = Math.max(0, 52 + (lines.length - 1) * gap + size * .3 + 10 - top);
        const y = 52 - lift;
        const width = Math.max(...lines.map(line => estimateWidth(line, size, true)));

        title = { size, lines, gap, y };

        left = Math.min(left, CX - width / 2);
        right = Math.max(right, CX + width / 2);
        top = Math.min(top, y - size * .8);
    }

    // Fußzeile (Sektor-Legende, Legende der Überlagerung): rückt unter die Zeichnung, wenn nötig

    const overlaid = overlay && overlay.chart.n === n ? overlay : null;
    const legend = legendSize(compact);
    const legendRows = chart.secOn && chart.secLegend ? legendRowsOf(chart, legend).length : 0;
    const overlayRows = overlaid ? 1 + (chart.max !== overlaid.chart.max ? 1 : 0) : 0;

    let shift = 0;

    if (legendRows || overlayRows) {

        // Oberkante der obersten Fußzeile (Grundlinien siehe legendMarkup und overlayLegend)
        const firstBase = legendRows
            ? SIZE - 18 - footerLift(chart, overlaid, legend) - (legendRows - 1) * legend * 1.6
            : SIZE - 18 - (overlayRows > 1 ? legend * 1.6 : 0);
        const footerTop = firstBase - legend - 1;

        shift = Math.max(0, bottom + 10 - footerTop);
        bottom = Math.max(bottom, SIZE - 8 + shift);
    }

    // Ausschnitt: mindestens die Zeichenfläche, sonst quadratisch um alles herum vergrößert

    const pad = 8;
    const x0 = Math.min(0, left - pad);
    const y0 = Math.min(0, top - pad);
    const x1 = Math.max(SIZE, right + pad);
    const y1 = Math.max(SIZE, bottom + pad);
    const side = Math.max(x1 - x0, y1 - y0);

    const viewBox = [x0 - (side - (x1 - x0)) / 2, y0 - (side - (y1 - y0)) / 2, side, side].map(value => Math.round(value * 10) / 10);

    return { labels, title, shift, viewBox };
}

// ----------------------------------------
// Zeichnung
// ----------------------------------------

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

// Schriftgröße der Legenden; in der Kompaktansicht (schmale Bildschirme) größer
const legendSize = compact => compact ? 26 : 15;

// Abstand der Sektor-Legende über der Legende der Überlagerung (eine oder zwei Zeilen)
const footerLift = (chart, overlaid, size) => overlaid ? size * 1.75 + (chart.max !== overlaid.chart.max ? size * 1.35 : 0) : 0;

// Sektor-Legende in Zeilen mit höchstens ~700 Einheiten Breite.
function legendRowsOf(chart, size) {

    const items = chart.sectors.filter(item => item.name.trim());
    const rows = [];

    let used = 0;

    items.forEach(item => {

        const width = estimateWidth(localName(item.name.trim()), size) + size * 2;

        if (!rows.length || (used + width > 700 && rows[rows.length - 1].length)) {
            rows.push([]);
            used = 0;
        }

        rows[rows.length - 1].push({ item, width });
        used += width + 14;
    });

    return rows;
}

function legendMarkup(chart, lift, size) {

    const rows = legendRowsOf(chart, size);
    const k = size / 15;

    let markup = "";

    rows.forEach((row, index) => {

        const total = row.reduce((sum, entry) => sum + entry.width + 14, -14);
        const y = SIZE - 18 - lift - (rows.length - 1 - index) * size * 1.6;

        let x = (SIZE - total) / 2;

        row.forEach(({ item, width }) => {

            markup += `<circle cx="${fmt(x + 7 * k)}" cy="${fmt(y - 5 * k)}" r="${fmt(7 * k)}" fill="${item.color}" fill-opacity=".85"/>` +
                `<text x="${fmt(x + 20 * k)}" y="${fmt(y)}" font-size="${size}" fill="${chart.tc}">${esc(localName(item.name.trim()))}</text>`;

            x += width + 14;
        });
    });

    return markup;
}

export const OVERLAY_COLOR = "#E67E22";

// Legende der Überlagerung: Linienmuster und Name beider Diagramme, bei verschiedenen Skalen ein Hinweis.
function overlayLegend(chart, overlay, size) {

    const other = overlay.chart;
    const color = overlay.color || OVERLAY_COLOR;
    const k = size / 15;

    const entries = [
        { name: localName((chart.name || chart.title || "").trim()) || tr("netChart.chart"), color: chart.lc, dash: false },
        { name: localName((other.name || other.title || "").trim()) || tr("netChart.chart"), color, dash: true }
    ];

    const widthOf = text => estimateWidth(text, size) + 46 * k;
    const total = entries.reduce((sum, entry) => sum + widthOf(entry.name) + 18, -18);
    const y = SIZE - 18;

    let x = (SIZE - total) / 2;
    let markup = "";

    entries.forEach(entry => {

        markup += `<line x1="${fmt(x)}" y1="${fmt(y - 5 * k)}" x2="${fmt(x + 30 * k)}" y2="${fmt(y - 5 * k)}" stroke="${entry.color}" stroke-width="${fmt(4 * k)}"${entry.dash ? ` stroke-dasharray="${fmt(8 * k)} ${fmt(5 * k)}"` : ""} stroke-linecap="round"/>` +
            `<text x="${fmt(x + 38 * k)}" y="${y}" font-size="${size}" fill="${chart.tc}">${esc(entry.name)}</text>`;

        x += widthOf(entry.name) + 18;
    });

    // Unterschiedliche Skalen: Die Diagramme werden relativ zu ihrer jeweiligen Skala gezeichnet.

    if (chart.max !== other.max) {
        markup += `<text x="${SIZE / 2}" y="${fmt(y - size * 1.6)}" text-anchor="middle" font-size="${fmt(size * .8)}" fill="${chart.sc}">${esc(tr("netChart.differentScales", { max: chart.max, max2: other.max }))}</text>`;
    }

    return markup;
}

// Mehrzeiliger Text: eine Zeile wie bisher, mehrere als <tspan> mit eigener Lage.
function textLines(rows, x, attributes) {

    if (rows.length === 1) {
        return `<text${attributes} x="${fmt(x)}" y="${fmt(rows[0].y)}" dy=".35em">${esc(rows[0].text)}</text>`;
    }

    return `<text${attributes}>` +
        rows.map(row => `<tspan x="${fmt(x)}" y="${fmt(row.y)}" dy=".35em">${esc(row.text)}</tspan>`).join("") +
        "</text>";
}

// Inhalt und Ausschnitt des SVG.
//   interactive: Beschriftungen bearbeitbar, Greifflächen für die Punkte, Markierung des gezogenen Punkts.
//   compact:     Nummern statt Namen (für schmale Bildschirme; die Namen stehen dann in einer Liste darunter).
export function renderChartParts(chart, { interactive = false, dragging = -1, overlay = null, compact = false } = {}) {

    const n = chart.n;
    const R = chart.R;
    const P = Array.from({ length: n }, (_, i) => pointAt(chart, i, R * chart.v[i]));
    const ranges = chart.secOn ? sectorRanges(chart) : [];
    const layout = chartLayout(chart, { overlay, compact });
    const [vx, vy, side] = layout.viewBox;

    let s = `<rect x="${vx}" y="${vy}" width="${side}" height="${side}" fill="${chart.bg}"/>`;

    if (layout.title) {

        const { size, lines, gap, y } = layout.title;
        const attributes = `${interactive ? ' data-e="t"' : ""} text-anchor="middle" font-size="${fmt(size)}" font-weight="700" fill="${chart.tc}"`;

        s += lines.length === 1
            ? `<text${attributes} x="400" y="${fmt(y)}">${esc(lines[0])}</text>`
            : `<text${attributes}>${lines.map((line, k) => `<tspan x="400" y="${fmt(y + k * gap)}">${esc(line)}</tspan>`).join("")}</text>`;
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

    // Skalenwerte an den Ringen: zwischen der ersten und zweiten Achse, mit Rand in Hintergrundfarbe

    if (chart.rv) {

        const a = -Math.PI / 2 + Math.PI / n;
        const along = chart.round ? 1 : Math.cos(Math.PI / n);     // Vieleck: Mitte der Kante
        const size = compact ? 20 : Math.max(10, chart.fs * .65);

        for (let k = 1; k <= chart.ring; k++) {

            const r = R * k / chart.ring * along;
            const value = decimal(+(chart.max * k / chart.ring).toFixed(1));

            s += `<text data-ring="${k}" x="${fmt(CX + r * Math.cos(a))}" y="${fmt(CY + r * Math.sin(a))}" text-anchor="middle" dy=".35em" font-size="${fmt(size)}" fill="${chart.sc}" stroke="${chart.bg}" stroke-width="${fmt(size * .3)}" stroke-linejoin="round" paint-order="stroke">${value}</text>`;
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

    const overlaid = overlay && overlay.chart.n === n ? overlay : null;

    if (overlaid) {

        const color = overlaid.color || OVERLAY_COLOR;
        const shifted = { ...chart, v: overlaid.chart.v };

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

    // Beschriftungen (umgebrochen, siehe chartLayout)

    layout.labels.forEach(label => {

        const { i, x, anchor, size, bold, sector } = label;
        const fill = sector ? readableOn(sector.color, chart.bg) : chart.tc;
        const names = label.rows.filter(row => !row.sub);
        const subs = label.rows.filter(row => row.sub);

        s += textLines(names, x, `${interactive ? ` data-e="n${i}"` : ""} text-anchor="${anchor}" font-size="${fmt(size)}"${bold ? ' font-weight="600"' : ""} fill="${fill}"`);

        if (subs.length) {
            s += textLines(subs, x, `${interactive ? ` data-e="s${i}"` : ""} text-anchor="${anchor}" font-size="${chart.sfs}" fill="${chart.sc}"`);
        }

        if (chart.vals) {
            const q = pointAt(chart, i, R * chart.v[i] + chart.ps + 14);
            s += `<text x="${fmt(q[0])}" y="${fmt(q[1])}" text-anchor="middle" dy=".35em" font-size="${fmt(chart.fs * .8)}" fill="${chart.tc}">${decimal(+(chart.v[i] * chart.max).toFixed(1))}</text>`;
        }
    });

    // Fußzeile (Legenden), bei Bedarf unter die Zeichnung verschoben

    let footer = "";

    const legend = legendSize(compact);

    if (chart.secOn && chart.secLegend) footer += legendMarkup(chart, footerLift(chart, overlaid, legend), legend);

    if (overlaid) footer += overlayLegend(chart, overlaid, legend);

    if (footer) s += layout.shift ? `<g transform="translate(0 ${fmt(layout.shift)})">${footer}</g>` : footer;

    if (interactive) {
        P.forEach((p, i) => {

            const value = decimal(+(chart.v[i] * chart.max).toFixed(1));

            // Tastatur: Pfeiltasten ändern den Wert (siehe generator.js), Schieberegler-Rolle für Screenreader
            s += `<circle data-i="${i}" cx="${fmt(p[0])}" cy="${fmt(p[1])}" r="${Math.max(chart.ps + 16, 26)}" fill="transparent" tabindex="0" role="slider" ` +
                `aria-label="${esc(localName(chart.names[i] || defaultName("Kategorie", i + 1)))}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="${+(chart.max * maxFactor(chart)).toFixed(1)}" ` +
                `aria-valuenow="${+(chart.v[i] * chart.max).toFixed(1)}" aria-valuetext="${tr("netChart.valueOfMax", { value, max: chart.max })}"/>`;
        });
    }

    return { markup: s, viewBox: layout.viewBox.join(" ") };
}

// Nur der Inhalt (ohne <svg>-Hülle); der passende Ausschnitt steht in renderChartParts.
export function renderChart(chart, options) {
    return renderChartParts(chart, options).markup;
}

// Eigenständiges SVG (Export): feste Größe, ohne Bedienelemente.
export function chartSvgMarkup(chart, pixels = 1600, { overlay = null } = {}) {

    const label = overlay
        ? tr("netChart.overlayName", { first: localName(chart.name || chart.title), second: localName(overlay.chart.name || overlay.chart.title) })
        : localName(chart.name || chart.title) || tr("netChart.radarChartName");

    const { markup, viewBox } = renderChartParts(chart, { interactive: false, overlay });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${pixels}" height="${pixels}" font-family="Outfit, Arial, sans-serif">` +
        `<title>${esc(label)}</title>` + markup + "</svg>";
}

// Wert einer Kategorie in Skaleneinheiten.
export const valueOf = (chart, i) => +(chart.v[i] * chart.max).toFixed(1);
