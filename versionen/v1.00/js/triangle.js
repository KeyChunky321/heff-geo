
import { calculateAllDimensions } from "./model.js";
import { DIMENSIONS } from "./criteria.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const CENTER_X = 200;
const CENTER_Y = 200;

const BASE_RADIUS = 100;
const STEP_SIZE = 16;

function element(tag, attributes = {}) {

    const node = document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        node.setAttribute(key, value);
    });

    return node;
}

function getPoint(index, value) {

    const angle = (-90 + index * 120) * Math.PI / 180;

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

    if (value === null) return "Nicht bewertet";

    return (value > 0 ? "+" : "")
        + value.toFixed(1).replace(".", ",");
}

export function renderTriangle(svg, timepoint) {

    svg.replaceChildren();

    const results = calculateAllDimensions(timepoint);

    // Hintergrund und Bewertungsskala

    for (let value = -5; value <= 5; value++) {

        const points = [0, 1, 2].map(index => {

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
            fill: "#5383bb",
            "fill-opacity": 0.15,
            stroke: "#5383bb",
            "stroke-width": 2.5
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

    const labels = [
        { x: 200, y: 10 },
        { x: 310, y: 315 },
        { x: 90, y: 315 }
    ];

    results.forEach((result, index) => {

        const position = labels[index];

        const name = element("text", {
            x: position.x,
            y: position.y,
            "text-anchor": "middle",
            "font-size": 12,
            "font-weight": 600,
            fill: DIMENSIONS[index].color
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

        coverage.textContent =
            `${result.assessed}/${result.total} bewertet`;

        svg.appendChild(coverage);
    });

    // Separate Skalenangabe

    const scaleLabel = element("text", {
        x: 200,
        y: 382,
        "text-anchor": "middle",
        "font-size": 11,
        fill: "#64748B"
    });

    scaleLabel.textContent =
        "Bewertungsskala: −5 bis +5";

    svg.appendChild(scaleLabel);
}
