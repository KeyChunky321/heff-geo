import { decimal } from "./locale.js";

import { calculateAllDimensions, hasLowCoverage, lowCoverageHint } from "./model.js";
import { DIMENSIONS } from "./criteria.js";
import { getStyle } from "./diagram-settings.js";
import { t } from "./t.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const CENTER_X = 200;
const CENTER_Y = 226;

// Die Spitze (Wert +5) liegt unter der obersten Beschriftung, damit sich Linien und Text nicht überdecken.
const BASE_RADIUS = 92;
const STEP_SIZE = 14.5;

function element(tag, attributes = {}) {

    const node = document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        node.setAttribute(key, value);
    });

    return node;
}

function getPoint(index, value) {

    const angle = (-90 + index * 360 / DIMENSIONS.length) * Math.PI / 180;

    const radius = BASE_RADIUS + value * STEP_SIZE;

    return {
        x: CENTER_X + radius * Math.cos(angle),
        y: CENTER_Y + radius * Math.sin(angle)
    };
}

function getColor(value) {

    if (value === null) return "#aaaaaa";
    if (value > 0) return "#29864f";
    if (value < 0) return "#c74444";

    return "#888888";
}

function formatValue(value) {

    if (value === null) return t("design.notRated");

    return (value > 0 ? "+" : "")
        + decimal(value.toFixed(1));
}

export function renderTriangle(svg, timepoint) {

    svg.replaceChildren();

    const s = getStyle();

    const results = calculateAllDimensions(timepoint);

    // Beschreibung für Screenreader: Mittelwerte der Dimensionen als Text

    svg.setAttribute("role", "img");

    svg.setAttribute(
        "aria-label",
        t("rating.triangle") + ". " + results.map(result =>
            `${result.name}: ${formatValue(result.average)}`
            + (result.average === null ? "" : ` (${t("triangle.assessedCount", { assessed: result.assessed, total: result.total })}${hasLowCoverage(result) ? ", " + t("labels.lowDataCoverage") : ""})`)
        ).join("; ")
    );

    // Hintergrund und Bewertungsskala

    for (let value = -5; value <= 5; value++) {

        const points = DIMENSIONS.map((_, index) => {

            const point = getPoint(index, value);

            return `${point.x},${point.y}`;

        }).join(" ");

        svg.appendChild(element("polygon", {
            points: points,
            fill: "none",
            stroke: value === 0 ? "#888888" : "#dddddd",
            "stroke-width": value === 0 ? 2 : 0.8,
            "stroke-dasharray": value === 0
                ? "5 4"
                : "none"
        }));
    }

    // Drei Bewertungsachsen

    DIMENSIONS.forEach((dimension, index) => {

        const outer = getPoint(index, 5);

        svg.appendChild(element("line", {
            x1: CENTER_X,
            y1: CENTER_Y,
            x2: outer.x,
            y2: outer.y,
            stroke: "#cccccc",
            "stroke-width": 1
        }));
    });

    // Ergebnisdreieck

    if (results.every(result => result.average !== null)) {

        const points = results.map((result, index) => {

            const point = getPoint(index, result.average);

            return `${point.x},${point.y}`;

        }).join(" ");

        svg.appendChild(element("polygon", {
            points: points,
            fill: s.triangleColor,
            "fill-opacity": 0.15,
            stroke: s.triangleColor,
            "stroke-width": s.triangleWidth
        }));
    }

    // Individuelle Dimensionswerte

    results.forEach((result, index) => {

        if (result.average === null) return;

        const point = getPoint(index, result.average);

        svg.appendChild(element("circle", {
            cx: point.x,
            cy: point.y,
            r: 6,
            fill: getColor(result.average),
            stroke: "#ffffff",
            "stroke-width": 1.5
        }));
    });

    // Beschriftungen

    const count = DIMENSIONS.length;

    svg.setAttribute(
        "viewBox",
        count === 3 ? "0 0 400 400" : "-70 -40 540 470"
    );

    const labels = count === 3
        ? [
            { x: 200, y: 14 },
            { x: 320, y: 326 },
            { x: 80, y: 326 }
        ]
        : DIMENSIONS.map((_, index) => {

            const angle = (-90 + index * 360 / count) * Math.PI / 180;

            return {
                x: 200 + 175 * Math.cos(angle),
                y: 205 + 175 * Math.sin(angle)
            };
        });

    results.forEach((result, index) => {

        const position = labels[index];

        const name = element("text", {
            x: position.x,
            y: position.y,
            "text-anchor": "middle",
            "font-size": 12,
            "font-weight": 600,
            fill: (s["dim_" + DIMENSIONS[index].id] ?? DIMENSIONS[index].color)
        });

        name.textContent = result.name;

        svg.appendChild(name);

        const score = element("text", {
            x: position.x,
            y: position.y + 20,
            "text-anchor": "middle",
            "font-size": 14,
            "font-weight": 700,
            fill: getColor(result.average)
        });

        score.textContent = formatValue(result.average);

        svg.appendChild(score);

        const coverage = element("text", {
            x: position.x,
            y: position.y + 36,
            "text-anchor": "middle",
            "font-size": 10,
            fill: "#777777"
        });

        // Weniger als drei bewertete Kriterien: auffällig markieren (Warnzeichen, fett, dunkles Gelb)

        const low = hasLowCoverage(result);

        coverage.textContent =
            `${low ? "⚠ " : ""}${t("labels.ratedCount", { rated: result.assessed, total: result.total })}`;

        if (low) {
            coverage.setAttribute("fill", "#92400E");
            coverage.setAttribute("font-weight", "700");

            const hint = element("title", {});
            hint.textContent = lowCoverageHint();
            coverage.appendChild(hint);
        }

        svg.appendChild(coverage);
    });

    // Separate Skalenangabe

    const scaleLabel = element("text", {
        x: 200,
        y: 390,
        "text-anchor": "middle",
        "font-size": 11,
        fill: "#64748B"
    });

    scaleLabel.textContent =
        t("triangle.ratingScale");

    svg.appendChild(scaleLabel);
}
