import { t } from "./t.js";
// QR-Code-Erzeugung ohne Fremdbibliothek (lokal im Browser, es werden keine Daten übertragen).
//
// Umfang: Bytemodus (UTF-8), Fehlerkorrektur M, Versionen 1–10 (bis 213 Zeichen). Das reicht für Klassen-Links.
// Aufbau nach ISO/IEC 18004; die Ausgabe wird in tools/test-core.mjs gegen feste Referenzwerte und im Browser-Test
// mit einem unabhängigen QR-Leser (OpenCV) geprüft.
//
//   qrMatrix(link)                 → Feld aus Zeilen mit true (dunkel) und false (hell)
//   qrSvgText(text, { margin: 4 })                → SVG als Text (zum Speichern)
//   qrSvgElement(text, { margin: 4 })             → SVG-Element (zum Einfügen in die Seite)

// Je Version: [Korrekturbytes je Block, [[Anzahl Blöcke, Datenbytes je Block], …]] bei Fehlerkorrektur M
const BLOCKS_M = {
    1: [10, [[1, 16]]], 2: [16, [[1, 28]]], 3: [26, [[1, 44]]], 4: [18, [[2, 32]]], 5: [24, [[2, 43]]],
    6: [16, [[4, 27]]], 7: [18, [[4, 31]]], 8: [22, [[2, 38], [2, 39]]], 9: [22, [[3, 36], [2, 37]]], 10: [26, [[4, 43], [1, 44]]]
};

// Mittelpunkte der Ausrichtungsmuster
const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };

export const MAX_QR_BYTES = 213;

// ---------- Rechnen im Galois-Körper GF(256) für die Fehlerkorrektur ----------

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);

(() => {
    let value = 1;
    for (let i = 0; i < 255; i++) {
        EXP[i] = value;
        LOG[value] = i;
        value <<= 1;
        if (value & 0x100) value ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

const multiply = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;

function generator(degree) {

    const result = new Array(degree).fill(0);

    result[degree - 1] = 1;

    let root = 1;

    for (let i = 0; i < degree; i++) {
        for (let j = 0; j < degree; j++) {
            result[j] = multiply(result[j], root);
            if (j + 1 < degree) result[j] ^= result[j + 1];
        }
        root = multiply(root, 2);
    }

    return result;
}

function remainder(data, divisor) {

    const result = new Array(divisor.length).fill(0);

    for (const byte of data) {
        const factor = byte ^ result.shift();
        result.push(0);
        divisor.forEach((coefficient, i) => { result[i] ^= multiply(coefficient, factor); });
    }

    return result;
}

const dataBytes = version => BLOCKS_M[version][1].reduce((sum, [count, size]) => sum + count * size, 0);

// ---------- Bewertung einer Maske (Regeln 1 bis 4 der Norm) ----------

function penalty(modules) {

    const size = modules.length;
    let score = 0;

    const lines = [];

    for (let i = 0; i < size; i++) {
        lines.push(modules[i]);
        lines.push(modules.map(row => row[i]));
    }

    const finder = [true, false, true, true, true, false, true, false, false, false, false];
    const finderReverse = [...finder].reverse();

    for (const line of lines) {

        let run = 1;

        for (let i = 1; i <= size; i++) {
            if (i < size && line[i] === line[i - 1]) { run++; continue; }
            if (run >= 5) score += 3 + (run - 5);
            run = 1;
        }

        for (let i = 0; i + 11 <= size; i++) {
            const part = line.slice(i, i + 11);
            if (part.every((value, k) => value === finder[k]) || part.every((value, k) => value === finderReverse[k])) score += 40;
        }
    }

    for (let y = 0; y < size - 1; y++) {
        for (let x = 0; x < size - 1; x++) {
            const value = modules[y][x];
            if (value === modules[y][x + 1] && value === modules[y + 1][x] && value === modules[y + 1][x + 1]) score += 3;
        }
    }

    const dark = modules.flat().filter(Boolean).length;
    const percent = dark * 100 / (size * size);

    score += Math.floor(Math.abs(percent - 50) / 5) * 10;

    return score;
}

const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
    (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
];

// ---------- Hauptfunktion ----------

export function qrMatrix(text) {

    const bytes = new TextEncoder().encode(String(text));

    let version = 1;

    while (version <= 10 && 4 + (version < 10 ? 8 : 16) + bytes.length * 8 > dataBytes(version) * 8) version++;

    if (version > 10) throw new Error(t("qrCode.textTooLong", { max: MAX_QR_BYTES }));

    // Datenbits: Modus „Byte“, Länge, Daten, Abschluss, Füllbytes
    const bits = [];
    const push = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1); };

    push(0b0100, 4);
    push(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(byte => push(byte, 8));

    const capacity = dataBytes(version) * 8;

    push(0, Math.min(4, capacity - bits.length));
    while (bits.length % 8) bits.push(0);

    for (let pad = 0xEC; bits.length < capacity; pad ^= 0xEC ^ 0x11) push(pad, 8);

    const data = [];

    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));

    // In Blöcke teilen, Fehlerkorrektur berechnen, Blöcke verschränken
    const [eccLength, groups] = BLOCKS_M[version];
    const divisor = generator(eccLength);
    const blocks = [];

    let offset = 0;

    for (const [count, size] of groups) {
        for (let i = 0; i < count; i++) {
            const part = data.slice(offset, offset + size);
            offset += size;
            blocks.push({ data: part, ecc: remainder(part, divisor) });
        }
    }

    const codewords = [];
    const longest = Math.max(...blocks.map(block => block.data.length));

    for (let i = 0; i < longest; i++) blocks.forEach(block => { if (i < block.data.length) codewords.push(block.data[i]); });
    for (let i = 0; i < eccLength; i++) blocks.forEach(block => codewords.push(block.ecc[i]));

    // Matrix aufbauen
    const size = 17 + 4 * version;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

    const setFunction = (x, y, dark) => {
        if (x < 0 || y < 0 || x >= size || y >= size) return;
        modules[y][x] = dark;
        reserved[y][x] = true;
    };

    for (let i = 0; i < size; i++) {
        setFunction(6, i, i % 2 === 0);
        setFunction(i, 6, i % 2 === 0);
    }

    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
        for (let dy = -4; dy <= 4; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
                const distance = Math.max(Math.abs(dx), Math.abs(dy));
                setFunction(cx + dx, cy + dy, distance !== 2 && distance !== 4);
            }
        }
    }

    const positions = ALIGN[version];

    positions.forEach((cy, i) => positions.forEach((cx, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === positions.length - 1) || (i === positions.length - 1 && j === 0)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));

    const bit = (value, index) => ((value >>> index) & 1) === 1;

    // Formatinformation (Fehlerkorrektur M = 00, Maske)
    function drawFormat(mask) {

        const formatData = (0b00 << 3) | mask;

        let rest = formatData;

        for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);

        const formatBits = ((formatData << 10) | rest) ^ 0x5412;

        for (let i = 0; i <= 5; i++) setFunction(8, i, bit(formatBits, i));

        setFunction(8, 7, bit(formatBits, 6));
        setFunction(8, 8, bit(formatBits, 7));
        setFunction(7, 8, bit(formatBits, 8));

        for (let i = 9; i < 15; i++) setFunction(14 - i, 8, bit(formatBits, i));
        for (let i = 0; i < 8; i++) setFunction(size - 1 - i, 8, bit(formatBits, i));
        for (let i = 8; i < 15; i++) setFunction(8, size - 15 + i, bit(formatBits, i));

        setFunction(8, size - 8, true);
    }

    drawFormat(0);

    if (version >= 7) {

        let rest = version;

        for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);

        const versionBits = (version << 12) | rest;

        for (let i = 0; i < 18; i++) {
            const a = size - 11 + i % 3;
            const b = Math.floor(i / 3);
            setFunction(a, b, bit(versionBits, i));
            setFunction(b, a, bit(versionBits, i));
        }
    }

    // Daten im Zickzack einsetzen (von unten rechts, zwei Spalten breit)
    let index = 0;

    for (let right = size - 1; right >= 1; right -= 2) {

        if (right === 6) right = 5;

        for (let vertical = 0; vertical < size; vertical++) {
            for (let j = 0; j < 2; j++) {

                const x = right - j;
                const upward = ((right + 1) & 2) === 0;
                const y = upward ? size - 1 - vertical : vertical;

                if (!reserved[y][x] && index < codewords.length * 8) {
                    modules[y][x] = bit(codewords[index >>> 3], 7 - (index & 7));
                    index++;
                }
            }
        }
    }

    // Beste Maske wählen
    let best = null;

    for (let mask = 0; mask < 8; mask++) {

        const candidate = modules.map(row => [...row]);

        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!reserved[y][x] && MASKS[mask](x, y)) candidate[y][x] = !candidate[y][x];

        // Formatinformation dieser Maske eintragen
        const saved = modules.map(row => [...row]);

        modules.forEach((row, y) => row.forEach((_, x) => { modules[y][x] = candidate[y][x]; }));
        drawFormat(mask);

        const result = modules.map(row => [...row]);
        const score = penalty(result);

        modules.forEach((row, y) => row.forEach((_, x) => { modules[y][x] = saved[y][x]; }));

        if (!best || score < best.score) best = { score, result };
    }

    return best.result;
}

// ---------- Ausgabe als SVG ----------

// Pfad aus waagerechten Streifen (ein Rechteck je zusammenhängender Reihe dunkler Module)
function pathOf(matrix, margin) {

    const parts = [];

    matrix.forEach((row, y) => {

        let x = 0;

        while (x < row.length) {

            if (!row[x]) { x++; continue; }

            let end = x;

            while (end < row.length && row[end]) end++;

            parts.push(`M${x + margin} ${y + margin}h${end - x}v1h${x - end}z`);

            x = end;
        }
    });

    return parts.join("");
}

export function qrSvgText(text, { margin = 4, dark = "#000000", light = "#ffffff", label = t("teacher.qrCode") } = {}) {

    const matrix = qrMatrix(text);
    const total = matrix.length + margin * 2;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * 8}" height="${total * 8}" shape-rendering="crispEdges" role="img" aria-label="${label}">` +
        `<rect width="${total}" height="${total}" fill="${light}"/><path d="${pathOf(matrix, margin)}" fill="${dark}"/></svg>`;
}

export function qrSvgElement(text, { margin = 4, label = t("teacher.qrCode") } = {}) {

    const matrix = qrMatrix(text);
    const total = matrix.length + margin * 2;
    const ns = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(ns, "svg");
    const background = document.createElementNS(ns, "rect");
    const path = document.createElementNS(ns, "path");

    svg.setAttribute("viewBox", `0 0 ${total} ${total}`);
    svg.setAttribute("shape-rendering", "crispEdges");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);

    background.setAttribute("width", String(total));
    background.setAttribute("height", String(total));
    background.setAttribute("fill", "#ffffff");

    path.setAttribute("d", pathOf(matrix, margin));
    path.setAttribute("fill", "#000000");

    svg.append(background, path);

    return svg;
}
