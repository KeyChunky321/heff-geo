// Automatische Prüfung der rechnerischen Kerne (ohne Browser):
//   npm test
//
// Geprüft werden: Geometrie der Verbindungslinien, Sektoren, Gültigkeitsprüfung gespeicherter
// Diagramme, ZIP-Erzeugung, Textbreiten und Aufbau der PDF-Datei.

import assert from "node:assert/strict";

import {
    N, CX, CY, SIZE, createChart, sanitizeChart, normalizeSectors, setSectorCount, sectorRanges,
    sectorOf, outlinePath, segmentPath, renderChart, chartSvgMarkup, pointAt,
    wrapText, estimateWidth, chartLayout, rescaleValues, parseTable
} from "../js/net-chart.js";
import { chartsCsv } from "../js/net-export.js";
import { createHistory } from "../js/history.js";

import { createZip, crc32 } from "../js/zip-writer.js";
import { escapeHtml } from "../js/escape.js";
import { PdfDocument, PdfFlow, textWidth, toWinAnsi } from "../js/pdf-writer.js";

import { SYMPTOMS, OPEN_HINT, SET_SYMPTOMS, SET_STANDARD, SYMPTOM_IDS, normalizeSelection, normalizeSet } from "../js/symptoms.js";
import { CRITERIA, STANDARD_CRITERIA, MIN_SYMPTOMS, criteriaSetOf, syncCriteria } from "../js/criteria.js";
import { createProject, ensureCriteria, setAssessmentValue, calculateAllDimensions, coverageNote, createTimepoint, unitWord } from "../js/model.js";
import { comparisonPlan, withSet } from "../js/set-compare.js";
import { cleanCriteriaSetting } from "../js/class-features.js";
import { importProject } from "../js/export.js";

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

// ---------- Beschriftung, Ausschnitt und Skala (v8.36) ----------

const LONG_NAMES = ["Wirtschaftliche Entwicklung der Region", "Umweltqualität", "Soziale Gerechtigkeit und Teilhabe",
    "Infrastruktur", "Kulturelles Erbe und Identität", "Arbeitsmarkt", "Donaudampfschifffahrtsgesellschaftskapitän"];

const inside = (box, [x, y, w, h]) => box[0] >= x - .01 && box[1] >= y - .01 && box[2] <= x + w + .01 && box[3] <= y + h + .01;

test("Gemeinsame Maskierung: alle HTML-Sonderzeichen, auch leere Werte", () => {

    assert.equal(escapeHtml(`<a href="x" title='y'>&</a>`), "&#60;a href=&#34;x&#34; title=&#39;y&#39;&#62;&#38;&#60;/a&#62;");
    assert.equal(escapeHtml(null), "");
    assert.equal(escapeHtml(0), "0");
});

test("Zeilenumbruch: Zeilen passen in die Breite, der Text bleibt vollständig", () => {

    for (const text of LONG_NAMES) {
        for (const width of [60, 120, 200, 400]) {

            const lines = wrapText(text, width, 17);

            assert.equal(lines.join(" "), text);
            lines.forEach(line => assert.ok(!line.includes(" ") ? true : estimateWidth(line, 17) <= width, `${line} (${width})`));
        }
    }

    assert.deepEqual(wrapText("", 100, 17), [""]);
});

test("Standarddiagramm: Ausschnitt bleibt die Zeichenfläche 800 × 800", () => {

    assert.deepEqual(chartLayout(createChart()).viewBox, [0, 0, SIZE, SIZE]);
    assert.match(chartSvgMarkup(createChart()), /viewBox="0 0 800 800"/);
});

test("Lange Beschriftungen: nichts ragt aus dem Ausschnitt, der Ausschnitt bleibt quadratisch", () => {

    for (const n of [3, 6, 7, 12, 24]) {
        for (const R of [80, 230, 270]) {

            const chart = createChart({ n, R, ld: 60, secOn: true, title: "Titel" });

            chart.names = Array.from({ length: N }, (_, i) => LONG_NAMES[i % LONG_NAMES.length]);
            chart.subs = chart.subs.map((_, i) => i % 2 ? "Unterüberschrift mit mehreren Wörtern" : "");

            const layout = chartLayout(chart);

            assert.equal(layout.viewBox[2], layout.viewBox[3]);
            layout.labels.forEach(label => assert.ok(inside(label.box, layout.viewBox), `n=${n} R=${R} Kategorie ${label.i}`));
        }
    }
});

test("Lange Beschriftungen werden umgebrochen statt breiter", () => {

    const chart = createChart({ n: 6 });

    chart.names[2] = "Soziale Gerechtigkeit und Teilhabe";

    const label = chartLayout(chart).labels[2];

    assert.ok(label.rows.length >= 2);
    assert.ok(label.box[2] <= SIZE, `rechter Rand ${label.box[2]}`);
    assert.match(renderChart(chart), /<tspan[^>]*>Soziale/);
});

test("Titel und Legende überdecken die Beschriftungen nicht", () => {

    const chart = createChart({ n: 6, R: 270, ld: 80, secOn: true, title: "Ein sehr langer Titel, der umbrechen muss, weil er nicht in eine einzige Zeile passt" });

    chart.names[0] = "Wirtschaftliche Entwicklung der Region und des Umlands";
    chart.names[3] = "Infrastruktur, Verkehr und Versorgung der Bevölkerung";

    const layout = chartLayout(chart);
    const top = layout.labels[0].box[1];
    const bottom = layout.labels[3].box[3];
    const { y, lines, gap, size } = layout.title;

    assert.ok(lines.length >= 2);
    assert.ok(y + (lines.length - 1) * gap + size * .3 < top, "Titel über der obersten Beschriftung");
    assert.ok(layout.shift > 0, "Legende rückt nach unten");
    assert.ok(SIZE - 18 - 16 + layout.shift > bottom, "Legende unter der untersten Beschriftung");
    assert.ok(layout.viewBox[1] < 0 && layout.viewBox[1] + layout.viewBox[3] > SIZE);
});

test("Kompaktansicht: Nummern statt Namen, ohne Unterüberschriften", () => {

    const chart = createChart({ n: 5 });

    chart.subs[0] = "Unterzeile";

    const labels = chartLayout(chart, { compact: true }).labels;

    assert.deepEqual(labels.map(label => label.rows.map(row => row.text).join("|")), ["1", "2", "3", "4", "5"]);
    assert.ok(labels.every(label => label.size >= 30));
});

test("Kategorienzahl ändern: eigene Sektor-Aufteilung bleibt erhalten", () => {

    const chart = createChart({ n: 12, secCount: 3 });

    setSectorCount(chart, 0, 6);               // 6 / 3 / 3

    chart.n = 14;
    normalizeSectors(chart);
    assert.deepEqual(chart.sectors.map(s => s.count), [6, 3, 5]);

    chart.n = 9;
    normalizeSectors(chart);
    assert.deepEqual(chart.sectors.map(s => s.count), [6, 2, 1]);

    chart.secCount = 4;                        // neuer Sektor: gleichmäßig neu verteilt
    normalizeSectors(chart);
    assert.deepEqual(chart.sectors.map(s => s.count), [3, 2, 2, 2]);
});

test("Neue Skala: Zahlenwerte bleiben gleich, gekürzt auf die neue Obergrenze", () => {

    const values = [0.7, 0.2, 1, 0];

    assert.deepEqual(rescaleValues(values, 10, 4).map(v => +(v * 4).toFixed(6)), [4, 2, 4, 0]);
    assert.deepEqual(rescaleValues(values, 10, 20).map(v => +(v * 20).toFixed(6)), [7, 2, 10, 0]);
    assert.deepEqual(rescaleValues([1.3], 10, 5, 1.3).map(v => +(v * 5).toFixed(6)), [6.5]);
});

// ---------- Neue Funktionen (v8.38) ----------

test("Tabelle einfügen: Tabulator, Dezimalkomma, Kopfzeile, Unterüberschrift, Begrenzung", () => {

    const result = parseTable("Kategorie\tWert\tHinweis\nUmwelt\t7,5\tLuft\nWirtschaft\t12\n\nSoziales\t-1", 10);

    assert.equal(result.header, true);
    assert.deepEqual(result.rows, [
        { name: "Umwelt", sub: "Luft", value: 7.5 },
        { name: "Wirtschaft", sub: "", value: 10 },
        { name: "Soziales", sub: "", value: 0 }
    ]);
    assert.equal(result.clamped, 2);
});

test("Tabelle einfügen: Semikolon, Komma, Zahlen als Namen, fehlende Werte, Obergrenze 24", () => {

    assert.deepEqual(parseTable("A;3\nB;4,5", 10).rows.map(r => r.value), [3, 4.5]);
    assert.deepEqual(parseTable("A,3\nB,4.5", 10).rows.map(r => r.value), [3, 4.5]);
    assert.deepEqual(parseTable("2030\t4\n2040\t6", 10).rows.map(r => [r.name, r.value]), [["2030", 4], ["2040", 6]]);
    assert.deepEqual(parseTable("Nur Namen\nOhne Werte\nDrei", 10).rows.map(r => r.value), [null, null, null]);
    assert.equal(parseTable("Nur Namen\nOhne Werte", 10).header, false);
    assert.equal(parseTable("Wert über Überstand\t13", 10, 1.3).rows[0].value, 13);

    const many = parseTable(Array.from({ length: 30 }, (_, i) => `K${i}\t1`).join("\n"), 10);

    assert.equal(many.rows.length, N);
    assert.equal(many.ignored, 6);
});

test("CSV: Kopfzeile, eine Zeile je Kategorie, Sektor, Anführungszeichen maskiert", () => {

    const chart = createChart({ n: 3, secOn: true, secCount: 1 });

    chart.names[0] = 'Name mit "Zitat"';
    chart.v[0] = 0.75;

    const lines = chartsCsv([chart]).replace(/^\uFEFF/, "").split("\r\n");

    assert.equal(lines.length, 4);
    assert.match(lines[1], /"Name mit ""Zitat"""/);
    assert.match(lines[1], /"7,5";"10"$/);
    assert.equal(lines[1].split(";").length, lines[0].split(";").length);
});

test("Verlauf: Rückgängig und Wiederholen, neuer Schritt löscht Wiederholen, Obergrenze", () => {

    const history = createHistory(3);

    ["a", "b", "c", "d", "e"].reduce((before, after) => { history.recordChange({ before, after }); return after; }, "0");

    assert.equal(history.undo().after, "e");
    assert.equal(history.undo().after, "d");
    assert.equal(history.undo().after, "c");
    assert.equal(history.undo(), null);          // höchstens 3 Schritte
    assert.equal(history.redo().after, "c");

    history.recordChange({ before: "c", after: "x" });

    assert.equal(history.canRedo(), false);

    history.recordChange({ before: "x", after: "x" });   // keine Änderung: kein Schritt

    assert.equal(history.undo().after, "x");
});

test("Skalenwerte an den Ringen: Standard an, Werte der Ringe, abschaltbar", () => {

    const on = renderChart(createChart({ ring: 4, max: 10 }));

    assert.deepEqual([...on.matchAll(/data-ring="\d+"[^>]*>([^<]+)</g)].map(m => m[1]), ["2,5", "5", "7,5", "10"]);
    assert.doesNotMatch(renderChart(createChart({ rv: false })), /data-ring/);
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


// ---------- Symptom-Set (zweites Kriterien-Set) ----------

const resetSet = () => syncCriteria({});

test("Symptomdaten: 50 Symptome mit festen Kennungen, Dimensionen, Hinweisen; kein Entwurfsfeld", () => {

    assert.equal(SYMPTOMS.length, 50);
    assert.equal(new Set(SYMPTOM_IDS).size, 50);

    // Kennungen: E01–E14, O01–O23 ohne O06 (entfallen), S01–S14; jede Kennung genau einmal
    const expected = new Set([
        ...Array.from({ length: 14 }, (_, i) => "E" + String(i + 1).padStart(2, "0")),
        ...Array.from({ length: 23 }, (_, i) => "O" + String(i + 1).padStart(2, "0")).filter(id => id !== "O06"),
        ...Array.from({ length: 14 }, (_, i) => "S" + String(i + 1).padStart(2, "0"))
    ]);

    assert.deepEqual(new Set(SYMPTOM_IDS), expected);
    assert.ok(!SYMPTOM_IDS.includes("O06"), "O06 ist entfallen");

    const dimensionOf = { E: "economy", O: "ecology", S: "society" };

    for (const item of SYMPTOMS) {

        assert.equal(item.dimension, dimensionOf[item.id[0]], item.id);
        assert.ok(item.name.trim().length > 3, item.id + " Name");
        assert.ok(item.short.length > 0 && item.short.length <= 24, item.id + " Kurzname: " + item.short);
        assert.ok(item.description.trim().length > 20, item.id + " Beschreibung");
        assert.ok(["ab", "zu", "offen"].includes(item.direction), item.id + " Richtung");
        assert.ok(typeof item.hint === "string" && item.hint.length > 10, item.id + " Hinweis");
        assert.equal("draft" in item, false, item.id + " darf kein draft-Feld haben");
        assert.equal(item.set, SET_SYMPTOMS);
        assert.equal(item.ambiguous, item.direction === "offen");

        if (item.ambiguous) assert.equal(item.hint, OPEN_HINT, item.id + " zweideutig braucht OPEN_HINT");
        else assert.ok(item.hint.startsWith("Zählt als Verbesserung: "), item.id + " Hinweistext");
    }

    assert.ok(SYMPTOMS.some(item => item.ambiguous), "mindestens ein zweideutiges Symptom");
    assert.ok(!JSON.stringify(SYMPTOMS).includes("Syndrom"), "Syndrome erscheinen nirgends");
});

test("normalizeSelection und normalizeSet: nur bekannte Kennungen, ohne Doppelte, in Katalogreihenfolge", () => {

    assert.deepEqual(normalizeSelection(["S02", "E03", "XYZ", "E03", "O05", 7, null]), ["E03", "O05", "S02"]);
    assert.deepEqual(normalizeSelection("E01"), []);
    assert.deepEqual(normalizeSelection(undefined), []);
    assert.deepEqual(normalizeSelection({ E01: true }), []);
    assert.equal(normalizeSet("symptoms"), SET_SYMPTOMS);
    assert.equal(normalizeSet("quatsch"), SET_STANDARD);
    assert.equal(normalizeSet(undefined), SET_STANDARD);
});

test("criteriaSetOf: unter MIN_SYMPTOMS wird die ganze Liste genommen, Altprojekte zählen als Standard-Set", () => {

    assert.equal(MIN_SYMPTOMS, 3);
    assert.deepEqual(criteriaSetOf({}), { set: SET_STANDARD, selection: [] });
    assert.deepEqual(criteriaSetOf(undefined), { set: SET_STANDARD, selection: [] });
    assert.equal(criteriaSetOf({ criteriaSet: "unbekannt", symptomSelection: ["E01", "E02", "E03"] }).set, SET_STANDARD);

    for (const few of [[], ["E01"], ["E01", "O01"]]) {
        const result = criteriaSetOf({ criteriaSet: SET_SYMPTOMS, symptomSelection: few });
        assert.equal(result.set, SET_SYMPTOMS);
        assert.equal(result.selection.length, 50);
    }

    assert.deepEqual(criteriaSetOf({ criteriaSet: SET_SYMPTOMS, symptomSelection: ["O02", "E01", "S01"] }).selection, ["E01", "O02", "S01"]);
});

test("Geringe Datenabdeckung: Standard-Set „weniger als 3 von 5 Kriterien“, Symptom-Set „weniger als 3 Symptome“", () => {

    try {
        const project = ensureCriteria(createProject());
        const point = project.timepoints[0];

        assert.equal(CRITERIA.length, 15);
        assert.equal(unitWord(), "Kriterien");

        setAssessmentValue(project, point.id, "E1", 2);
        setAssessmentValue(project, point.id, "E2", -1);

        const standard = coverageNote(calculateAllDimensions(point));

        assert.ok(standard.includes("weniger als 3 von 5 Kriterien"), standard);

        syncCriteria({ criteriaSet: SET_SYMPTOMS, symptomSelection: ["E01", "E02", "E03", "E04", "O01", "O02", "O03", "S01", "S02", "S03"] });
        ensureCriteria(project);

        assert.equal(CRITERIA.length, 10);
        assert.equal(unitWord(), "Symptome");

        // genau 2 Symptome in der Dimension Ökonomie bewertet → geringe Abdeckung, andere Dimensionen noch gar nicht
        setAssessmentValue(project, point.id, "E01", 3);
        setAssessmentValue(project, point.id, "E02", -2);

        const symptoms = coverageNote(calculateAllDimensions(point));

        assert.ok(symptoms.includes("weniger als 3 Symptome"), symptoms);
        assert.equal(symptoms.includes("von 5"), false, symptoms);

        // 3 Symptome in Ökonomie: keine geringe Abdeckung mehr
        setAssessmentValue(project, point.id, "E03", 1);
        assert.equal(coverageNote(calculateAllDimensions(point)), "");
    } finally {
        resetSet();
    }
});

test("Wechsel des Sets verliert nichts: Bewertungen beider Sets bleiben im Projekt", () => {

    try {
        const project = ensureCriteria(createProject());
        const point = project.timepoints[0];

        setAssessmentValue(project, point.id, "E1", 4);
        setAssessmentValue(project, point.id, "O1", -3);

        project.criteriaSet = SET_SYMPTOMS;
        project.symptomSelection = ["E01", "E02", "E03"];
        syncCriteria(project);
        ensureCriteria(project);

        assert.deepEqual(CRITERIA.map(item => item.id), ["E01", "E02", "E03"]);

        setAssessmentValue(project, point.id, "E01", 5);

        // Auswahl ändern: E01 fällt weg, die Bewertung bleibt gespeichert
        project.symptomSelection = ["E02", "E03", "O01"];
        syncCriteria(project);
        ensureCriteria(project);

        assert.equal(point.assessments.E01.value, 5);

        // zurück zum Standard-Set: Bewertungen sind unverändert da
        project.criteriaSet = SET_STANDARD;
        syncCriteria(project);

        assert.equal(CRITERIA.length, 15);
        assert.equal(point.assessments.E1.value, 4);
        assert.equal(point.assessments.O1.value, -3);
        assert.equal(point.assessments.E01.value, 5);

        // und wieder zu den Symptomen: alles noch da
        project.criteriaSet = SET_SYMPTOMS;
        project.symptomSelection = ["E01", "E02", "E03"];
        syncCriteria(project);

        assert.equal(point.assessments.E01.value, 5);
    } finally {
        resetSet();
    }
});

test("Altprojekt ohne Set-Angabe zählt als Standard-Set und behält die 15 Kriterien", () => {

    try {
        const old = ensureCriteria(createProject());

        delete old.criteriaSet;
        delete old.symptomSelection;
        syncCriteria(old);

        assert.equal(criteriaSetOf(old).set, SET_STANDARD);
        assert.equal(CRITERIA.length, 15);
        assert.ok(CRITERIA.every((item, index) => item === STANDARD_CRITERIA[index]));
    } finally {
        resetSet();
    }
});

test("comparisonPlan: gleiches Set, verschiedene Sets, zu wenige gemeinsame Symptome", () => {

    const standardA = { destination: "Alpha" };
    const standardB = { destination: "Beta", criteriaSet: SET_STANDARD };
    const symptomsA = { destination: "Gamma", criteriaSet: SET_SYMPTOMS, symptomSelection: ["E01", "E02", "E03", "O01"] };
    const symptomsB = { destination: "Delta", criteriaSet: SET_SYMPTOMS, symptomSelection: ["E01", "E02", "E03", "S01"] };
    const symptomsC = { destination: "Epsilon", criteriaSet: SET_SYMPTOMS, symptomSelection: ["E01", "O05", "S02"] };

    // Standard-Set: immer die 15 Kriterien, ohne Hinweis
    const standard = comparisonPlan([standardA, standardB]);

    assert.equal(standard.ok, true);
    assert.equal(standard.set, SET_STANDARD);
    assert.equal(standard.criteria, STANDARD_CRITERIA);
    assert.equal(standard.note, "");
    assert.equal(standard.noSwitch, false);

    // verschiedene Sets: abgelehnt, Begründung nennt Projekte samt Set und dass nichts verändert wurde
    const mixed = comparisonPlan([standardA, symptomsA]);

    assert.equal(mixed.ok, false);
    assert.ok(mixed.reason.includes("Alpha") && mixed.reason.includes("Gamma"), mixed.reason);
    assert.ok(mixed.reason.includes("Standard-Set") && mixed.reason.includes("Symptome des globalen Wandels"), mixed.reason);
    assert.ok(mixed.reason.includes("nichts verändert"), mixed.reason);

    // gleiche Symptom-Auswahl: alle Symptome, kein Hinweis
    const same = comparisonPlan([symptomsA, { ...symptomsA, destination: "Gamma 2" }]);

    assert.equal(same.ok, true);
    assert.deepEqual(same.selection, ["E01", "E02", "E03", "O01"]);
    assert.equal(same.note, "");

    // abweichende Auswahlen: gemeinsame Symptome, Hinweis
    const partly = comparisonPlan([symptomsA, symptomsB]);

    assert.equal(partly.ok, true);
    assert.deepEqual(partly.selection, ["E01", "E02", "E03"]);
    assert.deepEqual(partly.criteria.map(item => item.id), ["E01", "E02", "E03"]);
    assert.ok(partly.note.length > 0);

    // weniger als MIN_SYMPTOMS gemeinsame Symptome
    const few = comparisonPlan([symptomsA, symptomsC]);

    assert.equal(few.ok, false);
    assert.ok(few.reason.includes("mindestens 3") && few.reason.includes("nichts verändert"), few.reason);

    // Individualmodell: kein Wechsel
    const individual = comparisonPlan([standardA, symptomsA], { individual: true });

    assert.equal(individual.ok, true);
    assert.equal(individual.noSwitch, true);
});

test("withSet: setzt das Set nur während fn (synchron, Promise, Fehler) und stellt das aktive Set wieder her", async () => {

    try {
        const plan = comparisonPlan([
            { destination: "A", criteriaSet: SET_SYMPTOMS, symptomSelection: ["E01", "E02", "E03", "O01"] },
            { destination: "B", criteriaSet: SET_SYMPTOMS, symptomSelection: ["E01", "E02", "E03", "S01"] }
        ]);

        assert.equal(CRITERIA.length, 15);

        assert.equal(withSet(plan, () => CRITERIA.length), 3);
        assert.equal(CRITERIA.length, 15);

        assert.throws(() => withSet(plan, () => { throw new Error("Fehler"); }), /Fehler/);
        assert.equal(CRITERIA.length, 15);

        const inside = await withSet(plan, async () => { await Promise.resolve(); return CRITERIA.length; });

        assert.equal(inside, 3);
        assert.equal(CRITERIA.length, 15);

        // ein aktives Symptom-Set wird nach einem Standard-Vergleich wiederhergestellt
        syncCriteria({ criteriaSet: SET_SYMPTOMS, symptomSelection: ["O02", "O03", "O04", "S05"] });

        const standardPlan = comparisonPlan([{ destination: "X" }, { destination: "Y" }]);

        assert.equal(withSet(standardPlan, () => CRITERIA.length), 15);
        assert.deepEqual(CRITERIA.map(item => item.id), ["O02", "O03", "O04", "S05"]);

        // Individualmodell: nichts wird umgestellt
        const none = comparisonPlan([{ destination: "X" }], { individual: true });

        assert.equal(withSet(none, () => CRITERIA.length), 4);
    } finally {
        resetSet();
    }
});

// Die folgenden Tests ändern das aktive Set; deshalb erst starten, wenn alle asynchronen Tests davor fertig sind.
await Promise.all(pending);

const asFile = data => { const text = JSON.stringify(data); return { size: text.length, text: async () => text }; };

test("cleanCriteriaSetting: Klassen-Set und Vorauswahl werden bereinigt, ungültige Werte fallen auf „Schüler wählen“", () => {

    assert.deepEqual(cleanCriteriaSetting(undefined), { criteriaSet: "choice", symptomPreselection: [] });
    assert.deepEqual(cleanCriteriaSetting({}), { criteriaSet: "choice", symptomPreselection: [] });
    assert.equal(cleanCriteriaSetting({ criteriaSet: "quatsch" }).criteriaSet, "choice");
    assert.equal(cleanCriteriaSetting({ criteriaSet: "standard" }).criteriaSet, "standard");
    assert.equal(cleanCriteriaSetting({ criteriaSet: "symptoms" }).criteriaSet, "symptoms");
    assert.deepEqual(cleanCriteriaSetting({ criteriaSet: "symptoms", symptomPreselection: ["S02", "E03", "XYZ", "E03", 7] }).symptomPreselection, ["E03", "S02"]);
    assert.deepEqual(cleanCriteriaSetting({ symptomPreselection: "E01" }).symptomPreselection, []);
});

test("Projektdatei: Set und Auswahl überstehen Export und Import, Bewertungen beider Sets bleiben", async () => {

    try {
        const project = ensureCriteria(createProject());
        const point = project.timepoints[0];

        setAssessmentValue(project, point.id, "E1", 3);

        project.criteriaSet = SET_SYMPTOMS;
        project.symptomSelection = ["E01", "E02", "E03", "O01"];
        syncCriteria(project);
        ensureCriteria(project);
        setAssessmentValue(project, point.id, "E01", -4);
        setAssessmentValue(project, point.id, "O01", 2);

        const file = JSON.parse(JSON.stringify(project));
        const loaded = await importProject(asFile(file));

        assert.equal(loaded.criteriaSet, SET_SYMPTOMS);
        assert.deepEqual(loaded.symptomSelection, ["E01", "E02", "E03", "O01"]);

        const loadedPoint = loaded.timepoints[0];

        assert.equal(loadedPoint.assessments.E01.value, -4);
        assert.equal(loadedPoint.assessments.O01.value, 2);
        assert.equal(loadedPoint.assessments.E1.value, 3, "Bewertung des Standard-Sets geht beim Import nicht verloren");
    } finally {
        resetSet();
    }
});

await Promise.all(pending);

test("Projektdatei ohne Set-Angabe (Altdatei) wird als Standard-Set importiert", async () => {

    try {
        const old = JSON.parse(JSON.stringify(ensureCriteria(createProject())));

        delete old.criteriaSet;
        delete old.symptomSelection;

        const loaded = await importProject(asFile(old));

        assert.equal(loaded.criteriaSet, SET_STANDARD);
        assert.deepEqual(loaded.symptomSelection, []);
        assert.equal(criteriaSetOf(loaded).set, SET_STANDARD);
    } finally {
        resetSet();
    }
});

await Promise.all(pending);

test("Auswahl von 3 bis 50 Symptomen: CRITERIA folgt der Auswahl, Berechnung bleibt ohne NaN", () => {

    try {
        for (const count of [3, 10, 25, 50]) {

            const ids = SYMPTOM_IDS.slice(0, count);
            const project = ensureCriteria(createProject());
            const point = project.timepoints[0];

            project.criteriaSet = SET_SYMPTOMS;
            project.symptomSelection = ids;
            syncCriteria(project);
            ensureCriteria(project);

            assert.equal(CRITERIA.length, criteriaSetOf(project).selection.length, "Anzahl " + count);

            ids.forEach((id, index) => setAssessmentValue(project, point.id, id, (index % 11) - 5));

            const results = calculateAllDimensions(point);
            const text = JSON.stringify(results);

            assert.equal(text.includes("NaN"), false, text);
            assert.equal(text.includes("undefined"), false, text);
        }
    } finally {
        resetSet();
    }
});

test("Zweideutige Symptome verlangen ausdrücklich eine Begründung; jedes Symptom hat einen Hinweis", () => {

    const open = SYMPTOMS.filter(item => item.ambiguous);

    assert.ok(open.length >= 3, "es gibt mehrere zweideutige Symptome");
    assert.ok(OPEN_HINT.includes("begründe"), OPEN_HINT);

    for (const item of open) assert.equal(item.hint, OPEN_HINT, item.id);
    for (const item of SYMPTOMS) assert.ok(item.hint.length > 10, item.id);

    // Der Hinweis ist auch an den Kriterien selbst angehängt, damit die Bewertungsansicht ihn zeigen kann
    syncCriteria({ criteriaSet: SET_SYMPTOMS, symptomSelection: SYMPTOM_IDS.slice() });

    try {
        for (const item of CRITERIA) {
            assert.ok(item.hint && item.hint.length > 10, item.id + " Hinweis am Kriterium");
            assert.equal(!!item.ambiguous, SYMPTOMS.find(entry => entry.id === item.id).ambiguous, item.id);
        }
    } finally {
        resetSet();
    }
});

await Promise.all(pending);

if (process.exitCode) {
    console.error("\nEs gab Fehler.");
} else {
    console.log(`OK: ${passed} Prüfungen bestanden.`);
}
