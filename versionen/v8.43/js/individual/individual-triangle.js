
import { CRITERIA, DIMENSIONS } from "../criteria.js";
import { getStyle } from "../diagram-settings.js";

const NS = "http://www.w3.org/2000/svg";

function node(tag, attributes = {}, text = "") {

    const element = document.createElementNS(NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });

    element.textContent = text;

    return element;
}

function average(values) {

    return values.length
        ? values.reduce((a, b) => a + b, 0) / values.length
        : null;
}

function format(value) {

    if (!Number.isFinite(value)) return "–";

    return (value > 0 ? "+" : "") +
        value.toFixed(1).replace(".", ",");
}

export function calculateTriangleStates(project, timepoint) {

    return DIMENSIONS.map(dimension => {

        const criteria = CRITERIA.filter(
            c => c.dimension === dimension.id
        );

        const baseline = [];
        const comparison = [];
        const differences = [];

        criteria.forEach(criterion => {

            const a =
                project.baselineAssessments[criterion.id].value;

            const b =
                timepoint.assessments[criterion.id].value;

            if (Number.isFinite(a)) baseline.push(a);

            if (Number.isFinite(b)) comparison.push(b);

            if (Number.isFinite(a) && Number.isFinite(b)) {

                differences.push(b - a);
            }
        });

        return {

            ...dimension,

            baseline: average(baseline),

            comparison: average(comparison),

            development: average(differences),

            baselineCount: baseline.length,

            comparisonCount: comparison.length,

            pairedCount: differences.length
        };
    });
}

export function renderIndividualTriangle(
    svg,
    project,
    timepoint
) {

    svg.replaceChildren();

    svg.setAttribute("viewBox", "0 0 460 475");

    svg.setAttribute("font-family", "Arial, sans-serif");

    const dimensions = calculateTriangleStates(
        project, timepoint
    );

    const interpolated = !Number.isInteger(timepoint.year)
        && Number.isFinite(timepoint.year);

    function point(index, value) {

        const angle =
            (-90 + index * 360 / DIMENSIONS.length) * Math.PI / 180;

        const radius = 95 + value * 14;

        return {

            x: 230 + radius * Math.cos(angle),

            y: 210 + radius * Math.sin(angle)
        };
    }

    function line(a, b, stroke, width = 1) {

        svg.appendChild(node("line", {

            x1: a.x,
            y1: a.y,

            x2: b.x,
            y2: b.y,

            stroke,

            "stroke-width": width
        }));
    }

    // Hintergrundskala

    for (let value = -5; value <= 5; value++) {

        svg.appendChild(node("polygon", {

            points: DIMENSIONS.map((_, index) => {

                const p = point(index, value);

                return `${p.x},${p.y}`;

            }).join(" "),

            fill: "none",

            stroke: value === 0 ? "#999999" : "#dddddd",

            "stroke-width": value === 0 ? 1.5 : 0.8,

            "stroke-dasharray": value === 0 ? "4 4" : ""
        }));
    }

    dimensions.forEach((dimension, index) => {

        line(

            point(index, -5),

            point(index, 5),

            "#bfc5cc"
        );
    });

    // Ausgangsform und Untersuchungsform

    function drawShape(key, color, opacity) {

        if (dimensions.every(
            d => Number.isFinite(d[key])
        )) {

            svg.appendChild(node("polygon", {

                points: dimensions.map((d, index) => {

                    const p = point(index, d[key]);

                    return `${p.x},${p.y}`;

                }).join(" "),

                fill: color,

                "fill-opacity": opacity,

                stroke: color,

                "stroke-width": 2.5,

                "stroke-linejoin": "round"
            }));
        }

        dimensions.forEach((dimension, index) => {

            if (!Number.isFinite(dimension[key])) return;

            const p = point(index, dimension[key]);

            svg.appendChild(node("circle", {

                cx: p.x,

                cy: p.y,

                r: 5.5,

                fill: color,

                stroke: "#ffffff",

                "stroke-width": 1
            }));
        });
    }

    drawShape("baseline", "#999999", 0.14);

    drawShape("comparison", getStyle().triangleColor, 0.13);

    // Beschriftungen

    const count = DIMENSIONS.length;

    if (count !== 3) {
        svg.setAttribute("viewBox", "-90 -40 640 540");
    }

    const positions = count === 3
        ? [{ x: 230, y: 16 }, { x: 350, y: 330 }, { x: 110, y: 330 }]
        : DIMENSIONS.map((_, index) => {

            const a = (-90 + index * 360 / count) * Math.PI / 180;

            return {
                x: 230 + 185 * Math.cos(a),
                y: 215 + 185 * Math.sin(a)
            };
        });

    dimensions.forEach((dimension, index) => {

        const pos = positions[index];

        svg.appendChild(node("text", {

            x: pos.x,

            y: pos.y,

            "text-anchor": "middle",

            "font-size": 15,

            "font-weight": 700,

            fill: getStyle()["dim_" + dimension.id] ?? dimension.color

        }, dimension.name));

        if (interpolated) return;

        svg.appendChild(node("text", {

            x: pos.x,

            y: pos.y + 18,

            "text-anchor": "middle",

            "font-size": 12,

            fill: "#555555"

        }, `${format(dimension.baseline)} → ` +
            format(dimension.comparison)));

        const differenceColor =

            dimension.development > 0 ? "#29864f" :

            dimension.development < 0 ? "#c74444" :

            "#777777";

        svg.appendChild(node("text", {

            x: pos.x,

            y: pos.y + 35,

            "text-anchor": "middle",

            "font-size": 12,

            "font-weight": 600,

            fill: differenceColor

        }, "Entwicklung: " +
            format(dimension.development)));

        svg.appendChild(node("text", {

            x: pos.x,

            y: pos.y + 50,

            "text-anchor": "middle",

            "font-size": 10,

            fill: "#777777"

        }, `Vergleichbar: ${dimension.pairedCount}/${CRITERIA.filter(item => item.dimension === dimension.id).length}`));
    });

    // Legende

    line(

        { x: 75, y: 418 },

        { x: 95, y: 418 },

        "#999999",

        3
    );

    svg.appendChild(node("text", {

        x: 102,

        y: 422,

        "font-size": 11,

        fill: "#555555"

    }, "Ausgangssituation"));

    line(

        { x: 250, y: 418 },

        { x: 270, y: 418 },

        getStyle().triangleColor,

        3
    );

    svg.appendChild(node("text", {

        x: 277,

        y: 422,

        "font-size": 11,

        fill: "#555555"

    }, "Untersuchungsjahr"));

    // Separate Skalenangaben

    svg.appendChild(node("text", {

        x: 230,

        y: 447,

        "text-anchor": "middle",

        "font-size": 11,

        fill: "#64748B"

    }, "Zustandsbewertung: −5 bis +5"));

    svg.appendChild(node("text", {

        x: 230,

        y: 463,

        "text-anchor": "middle",

        "font-size": 11,

        fill: "#64748B"

    }, "Entwicklung: −10 bis +10"));
}
