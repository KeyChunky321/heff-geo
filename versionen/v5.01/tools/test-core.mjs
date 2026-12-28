// Automatische Prüfung der rechnerischen Kerne (ohne Browser):
//   npm test
//
// Geprüft werden: Geometrie der Verbindungslinien, Sektoren, Gültigkeitsprüfung gespeicherter
// Diagramme, ZIP-Erzeugung, Textbreiten und Aufbau der PDF-Datei.

import assert from "node:assert/strict";

import {
    N, CX, CY, createChart, sanitizeChart, normalizeSectors, setSectorCount, sectorRanges,
    sectorOf, outlinePath, segmentPath, renderChart, chartSvgMarkup, pointAt
} from "../js/net-chart.js";

import { createZip, crc32 } from "../js/zip-writer.js";
import { PdfDocument, PdfFlow, textWidth, toWinAnsi } from "../js/pdf-writer.js";

let passed = 0;

const pending = [];

function test(name, fn) {

    const fail = error => {
        console.error("FEHLER  " + name + "\n        " + error.message);
        process.exitCode = 1;
    };

    try {

        const result = fn();

        if (result?.then) pending.push(result.then(() => { passed++; }, fail));
        else passed++;

    } catch (error) {
        fail(error);
    }
}

// Punkte eines Pfades mit Bögen (A) und Strecken (L) abtasten und Abstände zum Mittelpunkt liefern.
function radii(path, samples = 40) {

    const tokens = path.match(/[MLAZ][^MLAZ]*/g);
    const result = [];

    let current = null;

    for (const token of tokens) {

        const type = token[0];
        const numbers = token.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number);

        if (type === "M" || type === "L") {
            current = numbers;
            result.push(Math.hypot(current[0] - CX, current[1] - CY));
        } else if (type === "A") {

            // Bogen mit Mittelpunkt (CX, CY): alle Zwischenpunkte haben den Radius rx, wenn der Bogen
            // um den Mittelpunkt läuft. Prüfung: Endpunkt auf dem Radius und Radius gleich rx.
            const [rx, ry, , , , x, y] = numbers;
            assert.ok(Math.abs(rx - ry) < 1e-9);
            result.push(Math.hypot(x - CX, y - CY), rx);
            current = [x, y];
        }
    }

    return result;
}

test("Alle Werte maximal: Linie liegt exakt auf dem äußeren Kreis", () => {

    for (const n of [3, 4, 5, 6, 8, 12, 24]) {

        const chart = createChart({ n });

        chart.v.fill(1);

        const values = radii(outlinePath(chart));

        values.forEach(value => assert.ok(Math.abs(value - chart.R) < 0.01, `n=${n}: Radius ${value}`));
    }
});

test("Alle Werte gleich (z. B. 40 %): Kreis um den Mittelpunkt", () => {

    const chart = createChart({ n: 7 });

    chart.v.fill(0.4);

    radii(outlinePath(chart)).forEach(value => assert.ok(Math.abs(value - chart.R * 0.4) < 0.01));
});

test("Verschiedene Werte: Spirale bleibt zwischen den Radien der Endpunkte", () => {

    const chart = createChart({ n: 6 });

    chart.v = [1, 0.2, 0.7, 0.7, 0.05, 0.9, ...chart.v.slice(6)];

    for (let i = 0; i < 6; i++) {

        const lo = Math.min(chart.v[i], chart.v[(i + 1) % 6]) * chart.R - 0.05;
        const hi = Math.max(chart.v[i], chart.v[(i + 1) % 6]) * chart.R + 0.05;

        const path = "M" + pointAt(chart, i, chart.R * chart.v[i]).slice(0, 2).join(",") + segmentPath(chart, i);

        radii(path).forEach(value => assert.ok(value >= lo && value <= hi, `Segment ${i}: ${value}`));
    }
});

test("Der Umriss ist geschlossen und beginnt beim ersten Punkt", () => {

    const chart = createChart();

    assert.match(outlinePath(chart), /^M[\d.,]+.*Z$/);
});

test("Gerade Verbindung enthält nur Strecken", () => {

    const chart = createChart({ line: "straight" });

    assert.doesNotMatch(outlinePath(chart), /A/);
});

test("Sektoren: Summe entspricht immer der Kategorienzahl", () => {

    for (const n of [3, 5, 6, 11, 24]) {
        for (let k = 1; k <= Math.min(n, 12); k++) {

            const chart = createChart({ n, secCount: k });

            assert.equal(chart.sectors.length, k);
            assert.equal(chart.sectors.reduce((sum, s) => sum + s.count, 0), n);
            assert.ok(chart.sectors.every(s => s.count >= 1));
        }
    }
});

test("Sektor-Anzahl ändern: andere Sektoren gleichen aus, Summe bleibt", () => {

    const chart = createChart({ n: 12, secCount: 4 });

    setSectorCount(chart, 0, 7);

    assert.equal(chart.sectors[0].count, 7);
    assert.equal(chart.sectors.reduce((sum, s) => sum + s.count, 0), 12);
    assert.ok(chart.sectors.every(s => s.count >= 1));

    setSectorCount(chart, 1, 99);   // zu groß: begrenzt, damit folgende Sektoren mindestens 1 behalten

    assert.equal(chart.sectors.reduce((sum, s) => sum + s.count, 0), 12);
    assert.ok(chart.sectors.every(s => s.count >= 1));
});

test("Weniger Kategorien als Sektoren: Sektorzahl wird begrenzt", () => {

    const chart = createChart({ n: 24, secCount: 12 });

    chart.n = 5;
    normalizeSectors(chart);

    assert.equal(chart.sectors.length, 5);
    assert.equal(chart.sectors.reduce((sum, s) => sum + s.count, 0), 5);
});

test("Sektoren decken alle Kategorien lückenlos ab", () => {

    const chart = createChart({ n: 10, secCount: 3 });
    const ranges = sectorRanges(chart);

    assert.equal(ranges[0].first, 0);
    assert.equal(ranges.at(-1).last, 9);

    ranges.slice(1).forEach((range, i) => assert.equal(range.first, ranges[i].last + 1));

    for (let i = 0; i < 10; i++) assert.ok(sectorOf(chart, i));
});

test("Zeichnung mit Sektoren, Vieleck und Legende erzeugt gültiges SVG-Markup", () => {

    for (const round of [true, false]) {
        for (const k of [1, 2, 5]) {

            const chart = createChart({ n: 10, round, secOn: true, secCount: k });
            const svg = chartSvgMarkup(chart);

            assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
            assert.ok((svg.match(/fill-opacity/g) || []).length >= k);
        }
    }
});

test("Ausgangslage wird dicker gezeichnet, wenn hervorgehoben", () => {

    const on = renderChart(createChart({ bl: true, blh: true, blw: 6 }));
    const off = renderChart(createChart({ bl: true, blh: false, blw: 6 }));

    assert.match(on, /data-baseline="1"[^>]*stroke-width="6"/);
    assert.match(off, /data-baseline="1"[^>]*stroke-width="1.5"/);
    assert.doesNotMatch(renderChart(createChart({ bl: false })), /data-baseline/);
});

test("Standard: Hervorhebung der Ausgangslage ist eingeschaltet", () => {

    const chart = createChart();

    assert.equal(chart.bl, true);
    assert.equal(chart.blh, true);
});

test("Ungültige gespeicherte Daten werden repariert", () => {

    const chart = sanitizeChart({
        n: 999, max: -4, lc: "rot", v: [5, -2, "x"], names: [1, "A"], secOn: "ja", line: "wild",
        sectors: [{ name: 5, color: "blau", count: -3 }]
    });

    assert.equal(chart.n, 24);
    assert.equal(chart.max, 2);
    assert.equal(chart.lc, "#3869A5");
    assert.equal(chart.v[0], 1);
    assert.equal(chart.v[1], 0);
    assert.equal(chart.v[2], 0.5);
    assert.equal(chart.line, "arc");
    assert.equal(chart.secOn, false);
    assert.equal(chart.names.length, N);
    assert.equal(chart.sectors.reduce((sum, s) => sum + s.count, 0), chart.n);

    assert.doesNotThrow(() => sanitizeChart(null));
    assert.doesNotThrow(() => sanitizeChart("text"));
});

test("Zufallstest: viele Einstellungskombinationen ergeben immer gültige Zeichnungen", () => {

    // Einfacher, wiederholbarer Zufallsgenerator (gleiche Folge bei jedem Lauf)
    let seed = 20260101;
    const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const pick = list => list[Math.floor(random() * list.length)];
    const color = () => "#" + Math.floor(random() * 0xFFFFFF).toString(16).padStart(6, "0");

    for (let run = 0; run < 1500; run++) {

        const n = 3 + Math.floor(random() * 22);

        const chart = sanitizeChart({
            n, max: 2 + Math.floor(random() * 19), R: 80 + random() * 190, ring: 1 + Math.floor(random() * 10),
            round: random() < .5, over: random() < .5, ext: 1.1 + random() * .9, line: pick(["arc", "straight"]),
            two: random() < .5, bl: random() < .7, blh: random() < .5, blw: 1 + random() * 13, bv: random() * 100,
            secOn: random() < .7, secCount: 1 + Math.floor(random() * 12), vals: random() < .5,
            lc: color(), bg: color(), tc: color(),
            v: Array.from({ length: 24 }, () => random() * (random() < .3 ? 2 : 1)),
            subs: Array.from({ length: 24 }, () => random() < .3 ? "Unterüberschrift" : ""),
            sectors: Array.from({ length: 12 }, () => ({ name: random() < .2 ? "" : "Bereich", color: color(), count: 1 + Math.floor(random() * 8) }))
        });

        const svg = chartSvgMarkup(chart);

        assert.doesNotMatch(svg, /NaN|undefined|Infinity|null/, `Lauf ${run}: ungültiger Wert im SVG`);

        assert.equal(chart.sectors.reduce((sum, item) => sum + item.count, 0), chart.n, `Lauf ${run}: Sektorsumme`);

        // Jeder Wert des Umrisses liegt im erlaubten Bereich (höchstens R · Überstand)
        const limit = chart.R * (chart.over ? chart.ext : 1) + 0.5;

        radii(outlinePath(chart)).forEach(value => assert.ok(value <= limit, `Lauf ${run}: Radius ${value} > ${limit}`));
    }
});

test("Texte mit Sonderzeichen werden im SVG maskiert", () => {

    const chart = createChart();

    chart.names[0] = '<script>"&';

    assert.doesNotMatch(renderChart(chart), /<script>/);
});

test("ZIP: Aufbau, Dateinamen (UTF-8), doppelte Namen und Prüfsumme", async () => {

    assert.equal(crc32(new TextEncoder().encode("123456789")), 0xCBF43926);

    const blob = createZip([
        { name: "Größe.txt", data: "Hallo" },
        { name: "Größe.txt", data: "Welt" },
        { name: "b.bin", data: Uint8Array.from([1, 2, 3]) }
    ]);

    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const eocd = bytes.length - 22;

    assert.equal(view.getUint32(eocd, true), 0x06054B50);
    assert.equal(view.getUint16(eocd + 10, true), 3);

    const text = new TextDecoder().decode(bytes);

    assert.ok(text.includes("Größe.txt"));
    assert.ok(text.includes("Größe (2).txt"));
});

test("PDF: Textbreiten und Zeichensatz", () => {

    assert.ok(Math.abs(textWidth("Hello", 10) - 22.78) < 0.001);
    assert.ok(textWidth("Hello", 10, true) > textWidth("Hello", 10));
    assert.deepEqual([...toWinAnsi("äöüß€–")], [0xE4, 0xF6, 0xFC, 0xDF, 0x80, 0x96]);
    assert.equal(toWinAnsi("−5")[0], 0x2D);
});

test("PDF: Umbruch, lange Wörter, Seitenwechsel und Fußzeile", async () => {

    const doc = new PdfDocument({ title: "Test" });
    const flow = new PdfFlow(doc, { footer: (page, number, total) => page.text(`Seite ${number} von ${total}`, 40, 800, { size: 8 }) });

    flow.heading(1, "Überschrift");

    for (let i = 0; i < 80; i++) flow.paragraph("Ein längerer Absatz mit Text. ".repeat(6), { size: 10.5 });

    flow.paragraph("x".repeat(400));
    flow.table(["A", "B"], Array.from({ length: 60 }, (_, i) => [`Zeile ${i}`, "Wert"]));

    flow.finish();

    assert.ok(doc.pages.length > 3);

    // Kein Text unterhalb des Seitenrandes (Fußzeile ausgenommen)
    doc.pages.forEach(page => {
        for (const op of page.ops) {
            const match = /^([\d.]+) ([\d.]+) Td$/.exec(op);
            if (match) assert.ok(Number(match[2]) > 20, "Text zu weit unten: " + match[2]);
        }
    });

    const blob = await doc.save();
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const head = new TextDecoder("latin1").decode(bytes.slice(0, 8));
    const tail = new TextDecoder("latin1").decode(bytes.slice(-6));

    assert.equal(head.slice(0, 5), "%PDF-");
    assert.ok(tail.includes("%%EOF"));
});

await Promise.all(pending);

if (process.exitCode) {
    console.error("\nEs gab Fehler.");
} else {
    console.log(`OK: ${passed} Prüfungen bestanden.`);
}
