
import {
    CRITERIA,
    DIMENSIONS
} from "./criteria.js";

const CENTER = 400;
const BASE_RADIUS = 220;
const STEP_SIZE = 30;
const MAX_RADIUS = 370;

const SVG_NS = "http://www.w3.org/2000/svg";

const SHORT_LABELS = {

    E1: ["Beschäftigung"],
    E2: ["Wertschöpfung"],
    E3: ["Wirtschaftsstruktur"],
    E4: ["Infrastruktur"],
    E5: ["Preise &", "Einkommen"],

    O1: ["Biodiversität"],
    O2: ["Flächennutzung"],
    O3: ["Ressourcen-", "verbrauch"],
    O4: ["Umwelt-", "verschmutzung"],
    O5: ["Klima &", "Emissionen"],

    S1: ["Lebensqualität"],
    S2: ["Kultur & Identität"],
    S3: ["Kultureller", "Austausch"],
    S4: ["Soziale", "Gerechtigkeit"],
    S5: ["Sozialer", "Zusammenhalt"]
};

function element(tag, attributes = {}) {

    const node =
        document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(
        ([key, value]) => {

            node.setAttribute(key, value);
        }
    );

    return node;
}

function getAngle(index) {

    return (-78 + index * 24) *
        Math.PI / 180;
}

function getPoint(index, value = 0) {

    const angle = getAngle(index);

    const radius =
        BASE_RADIUS + value * STEP_SIZE;

    return {

        x: CENTER + radius * Math.cos(angle),

        y: CENTER + radius * Math.sin(angle)
    };
}

export function renderRadar(

    svg,
    timepoint,
    onChange,
    onSelect,
    selectedId,
    onDragStart = () => {},
    onDragEnd = () => {}

) {

    svg.replaceChildren();

    // Platz für die neuen Beschriftungen

    svg.setAttribute(
        "viewBox",
        "-135 -75 1070 950"
    );

    // Nachhaltigkeitsdimensionen

    DIMENSIONS.forEach((dimension, index) => {

        const start =
            (-90 + index * 120) *
            Math.PI / 180;

        const end =
            start + 120 * Math.PI / 180;

        const x1 =
            CENTER + MAX_RADIUS * Math.cos(start);

        const y1 =
            CENTER + MAX_RADIUS * Math.sin(start);

        const x2 =
            CENTER + MAX_RADIUS * Math.cos(end);

        const y2 =
            CENTER + MAX_RADIUS * Math.sin(end);

        svg.appendChild(element("path", {

            d: `M ${CENTER} ${CENTER}
                L ${x1} ${y1}
                A ${MAX_RADIUS} ${MAX_RADIUS}
                0 0 1 ${x2} ${y2} Z`,

            fill: dimension.color,

            "fill-opacity": 0.06,

            stroke: dimension.color,

            "stroke-opacity": 0.25
        }));
    });

    // Bewertungsskala

    for (let value = -5; value <= 5; value++) {

        svg.appendChild(element("circle", {

            cx: CENTER,

            cy: CENTER,

            r: BASE_RADIUS + value * STEP_SIZE,

            fill: "none",

            stroke: value === 0
                ? "#888888"
                : "#dddddd",

            "stroke-width": value === 0
                ? 3
                : 0.8
        }));
    }

    // Achsen und Beschriftungen

    CRITERIA.forEach((criterion, index) => {

        const outer = getPoint(index, 5);

        const inner = getPoint(index, -5);

        const angle = getAngle(index);

        const dimension = DIMENSIONS.find(
            item => item.id === criterion.dimension
        );

        svg.appendChild(element("line", {

            x1: inner.x,
            y1: inner.y,

            x2: outer.x,
            y2: outer.y,

            stroke: "#bfc5cc",

            "stroke-width": 1
        }));

        const labelX =
            CENTER + 395 * Math.cos(angle);

        const labelY =
            CENTER + 395 * Math.sin(angle);

        const horizontal = Math.cos(angle);

        const anchor = horizontal > 0.25

            ? "start"

            : horizontal < -0.25

                ? "end"

                : "middle";

        const label = element("text", {

            x: labelX,

            y: labelY,

            "text-anchor": anchor,

            "font-size": 15,

            "font-weight": 600,

            fill: dimension.color,

            cursor: "pointer"
        });

        const code = element("tspan", {

            x: labelX,

            dy: 0,

            "font-size": 13
        });

        code.textContent = criterion.id;

        label.appendChild(code);

        const lines =
            SHORT_LABELS[criterion.id] ||
            [criterion.name];

        lines.forEach(line => {

            const span = element("tspan", {

                x: labelX,

                dy: 17
            });

            span.textContent = line;

            label.appendChild(span);
        });

        const title = element("title");

        title.textContent = criterion.name;

        label.appendChild(title);

        label.addEventListener("click", () => {

            onSelect(criterion.id);
        });

        svg.appendChild(label);
    });

    // Verbindungslinien

    CRITERIA.forEach((criterion, index) => {

        const first =
            timepoint.assessments[
                criterion.id
            ].value;

        const nextCriterion =
            CRITERIA[
                (index + 1) % CRITERIA.length
            ];

        const second =
            timepoint.assessments[
                nextCriterion.id
            ].value;

        if (
            !Number.isFinite(first) ||
            !Number.isFinite(second)
        ) return;

        const cuts = Array.from(

            { length: 25 },

            (_, i) => i / 24
        );

        if (first * second < 0) {

            cuts.push(
                -first / (second - first)
            );
        }

        cuts.sort((a, b) => a - b);

        for (
            let j = 0;
            j < cuts.length - 1;
            j++
        ) {

            const t = cuts[j];

            const u = cuts[j + 1];

            if (u - t < 1e-10) continue;

            const v =
                first + (second - first) * t;

            const w =
                first + (second - first) * u;

            const p = getPoint(index + t, v);

            const q = getPoint(index + u, w);

            const middle = (v + w) / 2;

            svg.appendChild(element("line", {

                x1: p.x,
                y1: p.y,

                x2: q.x,
                y2: q.y,

                stroke: middle > 0

                    ? "#29864f"

                    : middle < 0

                        ? "#c74444"

                        : "#888888",

                "stroke-width": 3,

                "stroke-linecap": "round"
            }));
        }
    });

    // Bewertungspunkte

    CRITERIA.forEach((criterion, index) => {

        const value =
            timepoint.assessments[
                criterion.id
            ].value;

        const point =
            getPoint(index, value ?? 0);

        const selected =
            criterion.id === selectedId;

        const circle = element("circle", {

            cx: point.x,

            cy: point.y,

            r: selected ? 10 : 8,

            fill: value === null

                ? "#ffffff"

                : "#222222",

            stroke: selected

                ? "#5383bb"

                : "#222222",

            "stroke-width": selected ? 4 : 2,

            cursor: "grab"
        });

        const tooltip = element("title");

        tooltip.textContent =

            criterion.name + ": " +

            (value === null
                ? "Nicht bewertet"
                : value);

        circle.appendChild(tooltip);

        circle.addEventListener(
            "pointerdown",
            event => {

                if (
                    !event.isPrimary ||
                    event.button !== 0
                ) return;

                event.preventDefault();

                const pointerId =
                    event.pointerId;

                svg.setPointerCapture(pointerId);

                onDragStart(criterion.id);

                onSelect(criterion.id);

                function move(e) {

                    if (
                        e.pointerId !== pointerId
                    ) return;

                    const matrix =
                        svg.getScreenCTM();

                    if (!matrix) return;

                    const position =
                        svg.createSVGPoint();

                    position.x = e.clientX;

                    position.y = e.clientY;

                    const local =
                        position.matrixTransform(
                            matrix.inverse()
                        );

                    const angle =
                        getAngle(index);

                    const radius =

                        (local.x - CENTER) *
                        Math.cos(angle) +

                        (local.y - CENTER) *
                        Math.sin(angle);

                    const score = Math.max(

                        -5,

                        Math.min(

                            5,

                            Math.round(
                                (radius - BASE_RADIUS) /
                                STEP_SIZE
                            )
                        )
                    );

                    onChange(
                        criterion.id,
                        score
                    );
                }

                function stop(e) {

                    if (
                        e.pointerId !== pointerId
                    ) return;

                    svg.removeEventListener(
                        "pointermove",
                        move
                    );

                    svg.removeEventListener(
                        "pointerup",
                        stop
                    );

                    svg.removeEventListener(
                        "pointercancel",
                        stop
                    );

                    svg.removeEventListener(
                        "lostpointercapture",
                        stop
                    );

                    onDragEnd(criterion.id);

                    if (
                        svg.hasPointerCapture(pointerId)
                    ) {

                        svg.releasePointerCapture(
                            pointerId
                        );
                    }
                }

                svg.addEventListener(
                    "pointermove",
                    move
                );

                svg.addEventListener(
                    "pointerup",
                    stop
                );

                svg.addEventListener(
                    "pointercancel",
                    stop
                );

                svg.addEventListener(
                    "lostpointercapture",
                    stop
                );
            }
        );

        svg.appendChild(circle);
    });
}
