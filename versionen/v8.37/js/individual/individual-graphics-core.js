
import { CRITERIA, DIMENSIONS, CATEGORY_MODE } from "../criteria.js";
import { getStyle } from "../diagram-settings.js";

import {
    calculateDevelopment,
    calculateIndividualDimensions
} from "./individual-model.js";

const NS = "http://www.w3.org/2000/svg";

const BLUE = "#5383bb";

const labels = [
    ["Beschäftigung"],
    ["Wertschöpfung"],
    ["Wirtschaftsstruktur"],
    ["Infrastruktur"],
    ["Preise &", "Einkommen"],
    ["Biodiversität"],
    ["Flächennutzung"],
    ["Ressourcen-", "verbrauch"],
    ["Umwelt-", "verschmutzung"],
    ["Klima &", "Emissionen"],
    ["Lebensqualität"],
    ["Kultur & Identität"],
    ["Kultureller", "Austausch"],
    ["Soziale", "Gerechtigkeit"],
    ["Sozialer", "Zusammenhalt"]
];

function labelLines(criterion, index) {

    return CATEGORY_MODE === "custom"
        ? [criterion.short || criterion.name]
        : labels[index];
}

export function svgNode(tag, attributes = {}, text = "") {

    const node = document.createElementNS(NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        node.setAttribute(key, value);
    });

    if (text !== "") node.textContent = text;

    return node;
}

export function scoreText(value, decimals = 0) {

    if (!Number.isFinite(value)) return "Nicht bewertet";

    return (value > 0 ? "+" : "") +
        value.toFixed(decimals).replace(".", ",");
}

function color(value) {

    if (!Number.isFinite(value)) return getStyle().neutral;

    return value > 0 ? getStyle().positive : value < 0 ? getStyle().negative : getStyle().neutral;
}

function angle(index) {

    return (-90 + (index + 0.5) * 360 / CRITERIA.length) * Math.PI / 180;
}

function point(index, value = 0) {

    const radius = 220 + value * 30;

    return {
        x: 400 + radius * Math.cos(angle(index)),
        y: 400 + radius * Math.sin(angle(index))
    };
}

function line(svg, a, b, stroke, width = 1) {

    svg.appendChild(svgNode("line", {
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        stroke,
        "stroke-width": width,
        "stroke-linecap": "round"
    }));
}

function interpolate(a, b, t) {

    return a + (b - a) * t;
}

// ======================================
// INDIVIDUELLES HEFF-KREISDIAGRAMM
// ======================================

export function renderIndividualRadar(
    svg,
    project,
    timepoint,
    options = {}
) {

    const {
        layer = "comparison",
        selected = null,
        editable = false,
        onSelect = () => {},
        onChange = () => {},
        onStart = () => {},
        onEnd = () => {}
    } = options;

    svg.replaceChildren();

    svg.setAttribute("viewBox", "-190 -110 1180 1020");
    svg.setAttribute("font-family", "Arial, sans-serif");

    const s = getStyle();

    // Drei Nachhaltigkeitsdimensionen

    DIMENSIONS.forEach((dimension, index) => {

        const first = CRITERIA.findIndex(
            item => item.dimension === dimension.id
        );

        if (first < 0) return;

        const span = CRITERIA.filter(
            item => item.dimension === dimension.id
        ).length * 360 / CRITERIA.length;

        const start = (-90 + first * 360 / CRITERIA.length) * Math.PI / 180;
        const end = start + span * Math.PI / 180;

        const x1 = 400 + 370 * Math.cos(start);
        const y1 = 400 + 370 * Math.sin(start);

        const x2 = 400 + 370 * Math.cos(end);
        const y2 = 400 + 370 * Math.sin(end);

        svg.appendChild(svgNode("path", {

            d: `M 400 400 L ${x1} ${y1}
                A 370 370 0 ${span > 180 ? 1 : 0} 1 ${x2} ${y2} Z`,

            fill: (getStyle()["dim_" + dimension.id] ?? dimension.color),
            "fill-opacity": 0.06,
            stroke: (getStyle()["dim_" + dimension.id] ?? dimension.color),
            "stroke-opacity": 0.25
        }));
    });

    // Skalenringe

    for (let value = -5; value <= 5; value++) {

        svg.appendChild(svgNode("circle", {

            cx: 400,
            cy: 400,
            r: 220 + value * 30,

            fill: "none",
            stroke: value === 0 ? s.zeroColor : s.gridColor,
            "stroke-width": value === 0 ? s.zeroWidth : s.gridWidth
        }));
    }

    CRITERIA.forEach((criterion, index) => {

        line(
            svg, point(index, -5), point(index, 5),
            s.axisColor,
            s.axisWidth
        );

        const a = angle(index);

        const x = 400 + 405 * Math.cos(a);
        let y = 400 + 405 * Math.sin(a);

        const horizontal = Math.cos(a);

        const anchor = horizontal > 0.15
            ? "start"
            : horizontal < -0.15
                ? "end"
                : "middle";

        const dimension = DIMENSIONS.find(
            item => item.id === criterion.dimension
        );

        if (Math.sin(a) < -0.5) {

            y -= 19 * (labelLines(criterion, index).length - 1) + 8;

        } else if (Math.sin(a) > 0.5) {

            y += 15;
        }

        const text = svgNode("text", {

            x,
            y,
            "text-anchor": anchor,
            "font-size": 16,
            "font-weight": 600,
            fill: (getStyle()["dim_" + dimension.id] ?? dimension.color),
            stroke: "#ffffff",
            "stroke-width": 7,
            "paint-order": "stroke fill"
        });

        labelLines(criterion, index).forEach((label, j) => {

            text.appendChild(svgNode("tspan", {

                x,
                dy: j === 0 ? 0 : 19

            }, label));
        });

        if (editable) {

            text.style.cursor = "pointer";

            text.addEventListener("click", () => {
                onSelect(criterion.id);
            });
        }

        svg.appendChild(text);
    });

    // Graue Ausgangslinie

    CRITERIA.forEach((criterion, index) => {

        const next = CRITERIA[(index + 1) % CRITERIA.length];

        const a = project.baselineAssessments[criterion.id].value;
        const b = project.baselineAssessments[next.id].value;

        if (!Number.isFinite(a) || !Number.isFinite(b)) return;

        for (let j = 0; j < 24; j++) {

            const t = j / 24;
            const u = (j + 1) / 24;

            line(
                svg,
                point(index + t, interpolate(a, b, t)),
                point(index + u, interpolate(a, b, u)),
                getStyle().neutral,
                3
            );
        }
    });

    // Untersuchungsverlauf:
    // Farbe abhängig von der individuellen Referenz.

    CRITERIA.forEach((criterion, index) => {

        const next = CRITERIA[(index + 1) % CRITERIA.length];

        const a = timepoint.assessments[criterion.id].value;
        const b = timepoint.assessments[next.id].value;

        const baseA =
            project.baselineAssessments[criterion.id].value;

        const baseB =
            project.baselineAssessments[next.id].value;

        if (!Number.isFinite(a) || !Number.isFinite(b)) return;

        const comparable =
            Number.isFinite(baseA) && Number.isFinite(baseB);

        const d1 = comparable ? a - baseA : null;
        const d2 = comparable ? b - baseB : null;

        const cuts = Array.from(
            { length: 25 },
            (_, j) => j / 24
        );

        // Exakter Farbwechsel beim Schnitt
        // mit der grauen Referenzlinie.

        if (comparable && d1 * d2 < 0) {

            cuts.push(-d1 / (d2 - d1));
        }

        cuts.sort((x, y) => x - y);

        for (let j = 0; j < cuts.length - 1; j++) {

            const t = cuts[j];
            const u = cuts[j + 1];

            if (u - t < 1e-10) continue;

            const difference = comparable
                ? interpolate(d1, d2, (t + u) / 2)
                : null;

            line(
                svg,
                point(index + t, interpolate(a, b, t)),
                point(index + u, interpolate(a, b, u)),
                color(difference),
                s.lineWidth
            );
        }
    });

    // Bewertungspunkte

    function drawPoints(currentLayer) {

        CRITERIA.forEach((criterion, index) => {

            const assessment = currentLayer === "baseline"
                ? project.baselineAssessments[criterion.id]
                : timepoint.assessments[criterion.id];

            const value = assessment.value;

            const p = point(index, value ?? 0);

            const active = editable && layer === currentLayer;

            const isSelected =
                active && selected === criterion.id;

            const baseColor = currentLayer === "baseline"
                ? getStyle().neutral
                
                : s.pointColor;

            if (isSelected) {

                svg.appendChild(svgNode("circle", {
                    cx: p.x,
                    cy: p.y,
                    r: s.pointSize + 10,
                    fill: s.selectColor,
                    "fill-opacity": 0.25,
                    "pointer-events": "none"
                }));
            }

            let hit = null;

            const circle = svgNode("circle", {
                cx: p.x,
                cy: p.y,

                r: s.pointSize,

                fill: value === null ? s.emptyPointFill : baseColor,

                stroke: baseColor,
                "stroke-width": 2,

                opacity: editable && !active ? 0.65 : 1
            });

            circle.appendChild(svgNode(

                "title",
                {},

                criterion.name + ": " +
                scoreText(value)
            ));

            if (active) {

                hit = svgNode("circle", {
                    cx: p.x,
                    cy: p.y,
                    r: Math.max(s.pointSize + 16, 26),
                    fill: "transparent"
                });

                hit.style.cursor = "grab";
                circle.style.pointerEvents = "none";

                hit.addEventListener("pointerdown", event => {

                    if (!event.isPrimary || event.button !== 0) return;

                    event.preventDefault();

                    const pointerId = event.pointerId;

                    svg.setPointerCapture(pointerId);

                    onStart();

                    onSelect(criterion.id);

                    function move(e) {

                        if (e.pointerId !== pointerId) return;

                        const matrix = svg.getScreenCTM();

                        if (!matrix) return;

                        const p = svg.createSVGPoint();

                        p.x = e.clientX;
                        p.y = e.clientY;

                        const local = p.matrixTransform(matrix.inverse());

                        const a = angle(index);

                        const radius =
                            (local.x - 400) * Math.cos(a) +
                            (local.y - 400) * Math.sin(a);

                        const score = Math.max(
                            -5,
                            Math.min(
                                5,
                                Math.round((radius - 220) / 30)
                            )
                        );

                        onChange(criterion.id, score);
                    }

                    function stop(e) {

                        if (e.pointerId !== pointerId) return;

                        svg.removeEventListener("pointermove", move);
                        svg.removeEventListener("pointerup", stop);
                        svg.removeEventListener("pointercancel", stop);
                        svg.removeEventListener("lostpointercapture", stop);

                        if (svg.hasPointerCapture(pointerId)) {

                            svg.releasePointerCapture(pointerId);
                        }

                        onEnd();
                    }

                    svg.addEventListener("pointermove", move);
                    svg.addEventListener("pointerup", stop);
                    svg.addEventListener("pointercancel", stop);
                    svg.addEventListener("lostpointercapture", stop);
                });
            }

            svg.appendChild(circle);

            if (hit) svg.appendChild(hit);
        });
    }

    // Die aktive Ebene wird zuletzt gezeichnet,
    // damit auch überlappende Punkte bedienbar sind.

    if (layer === "baseline") {

        drawPoints("comparison");
        drawPoints("baseline");

    } else {

        drawPoints("baseline");
        drawPoints("comparison");
    }
}

// ======================================
// NACHHALTIGKEITSENTWICKLUNGSDREIECK
// ======================================

export function renderIndividualTriangle(svg, project, timepoint) {

    svg.replaceChildren();

    svg.setAttribute("viewBox", "0 0 440 420");
    svg.setAttribute("font-family", "Arial, sans-serif");

    const dimensions =
        calculateIndividualDimensions(project, timepoint);

    function p(index, value) {

        const a = (-90 + index * 120) * Math.PI / 180;

        const r = 90 + value * 7;

        return {
            x: 220 + r * Math.cos(a),
            y: 205 + r * Math.sin(a)
        };
    }

    for (let value = -10; value <= 10; value += 2) {

        svg.appendChild(svgNode("polygon", {

            points: [0, 1, 2].map(i => {

                const v = p(i, value);

                return `${v.x},${v.y}`;

            }).join(" "),

            fill: "none",

            stroke: value === 0 ? "#888888" : "#dddddd",

            "stroke-width": value === 0 ? 2 : 0.8,

            "stroke-dasharray": value === 0 ? "5 4" : ""
        }));
    }

    dimensions.forEach((dimension, index) => {

        line(svg, p(index, -10), p(index, 10), "#bfc5cc");

        const pos = [
            { x: 220, y: 15 },
            { x: 337, y: 320 },
            { x: 103, y: 320 }
        ][index];

        svg.appendChild(svgNode("text", {

            x: pos.x,
            y: pos.y,
            "text-anchor": "middle",
            "font-size": 15,
            "font-weight": 600,
            fill: DIMENSIONS[index].color

        }, dimension.name));

        svg.appendChild(svgNode("text", {

            x: pos.x,
            y: pos.y + 22,
            "text-anchor": "middle",
            "font-size": 18,
            "font-weight": 700,
            fill: color(dimension.average)

        }, scoreText(dimension.average, 1)));

        svg.appendChild(svgNode("text", {

            x: pos.x,
            y: pos.y + 41,
            "text-anchor": "middle",
            "font-size": 11,
            fill: "#737b85"

        }, `${dimension.assessed}/${dimension.total} Kriterien`));
    });

    if (dimensions.every(d => Number.isFinite(d.average))) {

        svg.appendChild(svgNode("polygon", {

            points: dimensions.map((d, i) => {

                const v = p(i, d.average);

                return `${v.x},${v.y}`;

            }).join(" "),

            fill: BLUE,
            "fill-opacity": 0.15,
            stroke: BLUE,
            "stroke-width": 2.5
        }));
    }

    dimensions.forEach((dimension, index) => {

        if (!Number.isFinite(dimension.average)) return;

        const pos = p(index, dimension.average);

        svg.appendChild(svgNode("circle", {

            cx: pos.x,
            cy: pos.y,
            r: 6,
            fill: color(dimension.average)
        }));
    });

    [-10, 0, 10].forEach(value => {

        const pos = p(0, value);

        svg.appendChild(svgNode("text", {

            x: pos.x + 10,
            y: pos.y + 4,
            "font-size": 11,
            fill: "#737b85"

        }, scoreText(value)));
    });
}

// ======================================
// VERLAUFSANALYSE
// ======================================

export function renderIndividualChart(
    svg,
    project,
    selection = "dimensions",
    criterionId = CRITERIA[0].id
) {

    svg.replaceChildren();

    svg.setAttribute("viewBox", "0 0 900 450");
    svg.setAttribute("font-family", "Arial, sans-serif");

    const points = project.timepoints
        .filter(p => Number.isInteger(p.year))
        .sort((a, b) => a.year - b.year);

    const years = points.map(p => p.year);

    if (Number.isInteger(project.baselineYear)) {

        years.push(project.baselineYear);
    }

    if (!years.length) {

        svg.appendChild(svgNode("text", {

            x: 450,
            y: 225,
            "text-anchor": "middle",
            fill: "#737b85"

        }, "Lege zunächst Untersuchungsjahre fest."));

        return;
    }

    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);

    const x = year => minYear === maxYear
        ? 450
        : 70 + (year - minYear) /
            (maxYear - minYear) * 780;

    const y = value => 40 + (10 - value) / 20 * 340;

    for (let value = -10; value <= 10; value += 2) {

        line(

            svg,

            { x: 70, y: y(value) },
            { x: 850, y: y(value) },

            value === 0 ? "#888888" : "#dddddd",

            value === 0 ? 2 : 1
        );

        svg.appendChild(svgNode("text", {

            x: 55,
            y: y(value) + 4,
            "text-anchor": "end",
            "font-size": 12,
            fill: "#555555"

        }, scoreText(value)));
    }

    [...new Set(years)].sort((a, b) => a - b)
        .forEach(year => {

            svg.appendChild(svgNode("text", {

                x: x(year),
                y: 410,
                "text-anchor": "middle",
                "font-size": 12,
                fill: "#555555"

            }, String(year)));
        });

    const series = selection === "dimensions"

        ? DIMENSIONS.map(d => ({
            name: d.name,
            color: d.color,
            value: point => calculateIndividualDimensions(
                project, point
            ).find(item => item.id === d.id).average,

            hasBaseline: CRITERIA.some(c =>
                c.dimension === d.id &&
                Number.isFinite(
                    project.baselineAssessments[c.id].value
                )
            )
        }))

        : [{
            name: CRITERIA.find(c => c.id === criterionId).name,
            color: BLUE,

            value: point => calculateDevelopment(
                project, point, criterionId
            ),

            hasBaseline: Number.isFinite(
                project.baselineAssessments[criterionId].value
            )
        }];

    series.forEach(seriesItem => {

        let previous = null;

        if (
            Number.isInteger(project.baselineYear) &&
            seriesItem.hasBaseline
        ) {

            previous = {
                x: x(project.baselineYear),
                y: y(0)
            };

            svg.appendChild(svgNode("circle", {
                cx: previous.x,
                cy: previous.y,
                r: 5,
                fill: seriesItem.color
            }));
        }

        points.forEach(point => {

            const value = seriesItem.value(point);

            if (!Number.isFinite(value)) {

                previous = null;
                return;
            }

            const pos = {
                x: x(point.year),
                y: y(value)
            };

            if (previous) {

                line(svg, previous, pos, seriesItem.color, 2.5);
            }

            const dot = svgNode("circle", {

                cx: pos.x,
                cy: pos.y,
                r: 5,
                fill: seriesItem.color
            });

            dot.appendChild(svgNode(

                "title",
                {},

                `${seriesItem.name} · ${point.year}: ` +
                scoreText(value, 1)
            ));

            svg.appendChild(dot);

            previous = pos;
        });
    });

    series.forEach((item, i) => {

        svg.appendChild(svgNode("text", {

            x: 90 + i * 250,
            y: 20,
            fill: item.color,
            "font-size": 13,
            "font-weight": 600

        }, item.name));
    });
}
