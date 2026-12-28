
import {
    CRITERIA,
    DIMENSIONS,
    readableColor,
    screenColor
} from "./criteria.js";
import { unitContext } from "./model.js";
import { getStyle } from "./diagram-settings.js";
import { t as tr } from "./t.js";

const CENTER = 400;
const BASE_RADIUS = 220;
const STEP_SIZE = 30;
const MAX_RADIUS = 370;

// Ab dieser Zahl von Achsen (z. B. viele ausgewählte Symptome) stehen die Beschriftungen radial außen am Diagramm.
// Ist das Diagramm schmal (Smartphone), bleibt nur die Kennung stehen, dafür größer. Der Name steht dann im Tooltip,
// in der Bewertungsleiste und in der Kennungsliste unter dem Diagramm (renderRadarKey).
export const DENSE_LABELS = 18;

// Unter dieser Breite (in Pixeln) zeigt ein Diagramm mit vielen Achsen nur die Kennungen.
const COMPACT_WIDTH = 640;

// Bis 18 Achsen: Unter dieser Breite wären die Namen am Diagramm unleserlich klein. Auf der Startseite stehen dann
// Nummern in lesbarer Größe am Diagramm und die Namen in der Liste darunter (renderRadarKey).
const NUMBERS_WIDTH = 520;

const NUMBER_PIXELS = 14;

// Letzte Zeichnung je Diagramm, damit Vollbild und Export sie mit Namen wiederholen können (js/radar-labels.js)
const drawn = new WeakMap();

// Dieselbe Bewertung in ein anderes SVG zeichnen (dort ohne Breitenmessung, also immer mit Namen).
export function redrawRadar(from, to) {

    const last = drawn.get(from);

    if (!last) return false;

    renderRadar(to, last.timepoint, () => {}, () => {}, last.selectedId);

    return true;
}

// Gemessene Breite des Diagramms in Pixeln (0, wenn es nicht angezeigt wird, etwa beim Rendern fürs PDF).
function renderedWidth(svg) {

    try {
        return svg.getBoundingClientRect().width || 0;
    } catch {
        return 0;
    }
}

const SVG_NS = "http://www.w3.org/2000/svg";

const SHORT_LABELS = {

    E1: [tr("criteria.E1.name")],
    E2: [tr("labels.valueAdded")],
    E3: [tr("radar.economicStructure")],
    E4: [tr("labels.infrastructure")],
    E5: [tr("labels.prices"), tr("labels.income")],

    O1: [tr("labels.biodiversity")],
    O2: [tr("labels.landUse")],
    O3: [tr("labels.resource"), tr("labels.use")],
    O4: [tr("labels.environmental"), tr("labels.pollution")],
    O5: [tr("labels.climate"), tr("labels.emissions")],

    S1: [tr("labels.qualityOfLife")],
    S2: [tr("radar.cultureIdentity")],
    S3: [tr("labels.cultural"), tr("labels.exchange")],
    S4: [tr("labels.social"), tr("labels.justice")],
    S5: [tr("labels.socialAdjective"), tr("labels.cohesion")]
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

    return (-90 + (index + 0.5) * 360 / CRITERIA.length) *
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

// Kennungsliste unter dem Diagramm: Kennung und vollständiger Name, ein Klick wählt das Symptom aus.
// Erscheint nur bei vielen Achsen (dort stehen am Diagramm nur Kennungen oder Kurznamen) und merkt sich, ob sie geöffnet war.
// labels = "numbers" (schmaler Bildschirm, wenige Achsen): kurze Liste mit Nummern in zwei Spalten.
export function renderRadarKey(host, onSelect = () => {}, selectedId = null, labels = "") {

    if (!host) return;

    if (labels === "numbers") return renderNumberKey(host, onSelect, selectedId);

    delete host.dataset.labels;

    // Beim ersten Zeichnen auf dem Smartphone aufgeklappt: Dort sind die Beschriftungen im Diagramm zu klein zum Lesen.
    const hadList = !!host.querySelector("details");
    const wasOpen = hadList
        ? host.querySelector("details").open
        : (window.matchMedia?.("(max-width: 700px)").matches ?? false);

    host.replaceChildren();

    host.hidden = CRITERIA.length <= DENSE_LABELS;

    if (host.hidden) return;

    const details = document.createElement("details");
    const summary = document.createElement("summary");

    details.open = wasOpen;
    summary.textContent = tr("radar.idsAndNames", { CRITERIA: CRITERIA.length });
    details.appendChild(summary);

    DIMENSIONS.forEach(dimension => {

        const items = CRITERIA.filter(item => item.dimension === dimension.id);

        if (!items.length) return;

        const group = document.createElement("section");
        const heading = document.createElement("h4");

        heading.textContent = dimension.name;
        heading.style.color = screenColor(dimension.color);
        group.appendChild(heading);

        const list = document.createElement("ul");

        items.forEach(item => {

            const entry = document.createElement("li");
            const button = document.createElement("button");
            const code = document.createElement("strong");

            button.type = "button";
            button.dataset.criterion = item.id;
            button.setAttribute("aria-current", String(item.id === selectedId));

            code.textContent = item.id;
            button.append(code, " " + item.name);
            button.addEventListener("click", () => onSelect(item.id));

            entry.appendChild(button);
            list.appendChild(entry);
        });

        group.appendChild(list);
        details.appendChild(group);
    });

    host.appendChild(details);
}

function renderNumberKey(host, onSelect, selectedId) {

    const list = document.createElement("ol");

    host.dataset.labels = "numbers";
    host.hidden = false;
    list.setAttribute("aria-label", tr("rating.numbersAndNames"));

    CRITERIA.forEach((item, index) => {

        const entry = document.createElement("li");
        const button = document.createElement("button");
        const number = document.createElement("strong");
        const color = DIMENSIONS.find(dimension => dimension.id === item.dimension)?.color;

        button.type = "button";
        button.dataset.criterion = item.id;
        button.title = item.name;
        button.setAttribute("aria-current", String(item.id === selectedId));

        number.textContent = index + 1;
        number.style.color = screenColor(color);

        button.append(number, " " + (SHORT_LABELS[item.id]?.join(" ") || item.short || item.name));
        button.addEventListener("click", () => onSelect(item.id));

        entry.appendChild(button);
        list.appendChild(entry);
    });

    host.replaceChildren(list);
}

export function renderRadar(

    svg,
    timepoint,
    onChange,
    onSelect,
    selectedId,
    onDragStart = () => {},
    onDragEnd = () => {},
    { numbers = false } = {}

) {

    svg.replaceChildren();
    drawn.set(svg, { timepoint, selectedId });

    // Beschreibung für Screenreader: alle Kriterien mit ihrer Bewertung als Text

    svg.setAttribute("role", "img");

    svg.setAttribute(
        "aria-label",
        tr("chart.radarDescription", { total: CRITERIA.length, context: unitContext() }) + " " + CRITERIA.map(item => {
            const value = timepoint.assessments[item.id]?.value;
            return item.name + ": " + (Number.isInteger(value)
                ? (value > 0 ? "+" : "") + value
                : tr("slides.notRated"));
        }).join("; ") + "."
    );

    const s = getStyle();
    document.documentElement.toggleAttribute("data-line-patterns", s.linePatterns);

    // Platz für die neuen Beschriftungen

    // Bei vielen Achsen stehen die Namen radial außen am Diagramm und brauchen mehr Platz.
    // Schmale Diagramme (Smartphone): nur Kennungen, dafür in lesbarer Größe (rund 10 Pixel auf dem Bildschirm).
    const dense = CRITERIA.length > DENSE_LABELS;
    const width = renderedWidth(svg);
    const compact = dense && width > 0 && width < COMPACT_WIDTH;
    const compactSize = compact ? Math.min(44, Math.round(10 / (width / 900))) : 0;
    const numbered = numbers && !dense && width > 0 && width < NUMBERS_WIDTH;

    svg.setAttribute(
        "viewBox",
        compact || numbered ? "-50 -50 900 900" : dense ? "-285 -185 1370 1170" : "-135 -75 1070 950"
    );

    svg.dataset.labels = numbered ? "numbers" : compact ? "codes" : dense ? "dense" : "full";

    // Nachhaltigkeitsdimensionen

    DIMENSIONS.forEach((dimension, index) => {

        const first = CRITERIA.findIndex(
            item => item.dimension === dimension.id
        );

        if (first < 0) return;

        const count = CRITERIA.filter(
            item => item.dimension === dimension.id
        ).length;

        const span = count * 360 / CRITERIA.length;

        const start =
            (-90 + first * 360 / CRITERIA.length) *
            Math.PI / 180;

        const end = start + span * Math.PI / 180;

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
                0 ${span > 180 ? 1 : 0} 1 ${x2} ${y2} Z`,

            fill: (s["dim_" + dimension.id] ?? dimension.color),

            "fill-opacity": 0.06,

            stroke: (s["dim_" + dimension.id] ?? dimension.color),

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

            stroke: value === 0 ? s.zeroColor : s.gridColor,

            "stroke-width": value === 0 ? s.zeroWidth : s.gridWidth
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

            stroke: s.axisColor,

            "stroke-width": s.axisWidth
        }));

        // Schmaler Bildschirm: Nummer am Ende der Achse, der Name steht in der Liste unter dem Diagramm.
        if (numbered) {

            const number = element("text", {
                x: CENTER + 412 * Math.cos(angle),
                y: CENTER + 412 * Math.sin(angle),
                "text-anchor": "middle",
                "dominant-baseline": "central",
                "font-size": Math.min(56, Math.round(NUMBER_PIXELS / (width / 900))),
                "font-weight": 700,
                fill: readableColor(s["dim_" + dimension.id] ?? dimension.color),
                "data-color": (s["dim_" + dimension.id] ?? dimension.color).toLowerCase(),      // für designs.css
                cursor: "pointer",
                "data-improved": "true",
                "data-criterion": criterion.id
            });

            const numberTitle = element("title");

            number.textContent = index + 1;
            numberTitle.textContent = criterion.name;
            number.append(numberTitle);
            number.addEventListener("click", () => onSelect(criterion.id));
            svg.appendChild(number);

            return;
        }

        // Viele Achsen (zum Beispiel ausgewählte Symptome): Kennung und Kurzname radial, klein und lesbar.
        // data-improved: js/labels.js lässt diese Beschriftung unverändert.
        if (dense) {

            const degrees = angle * 180 / Math.PI;
            const left = Math.cos(angle) < 0;

            const denseLabel = element("text", {
                transform: `translate(${CENTER + 388 * Math.cos(angle)} ${CENTER + 388 * Math.sin(angle)}) rotate(${left ? degrees + 180 : degrees})`,
                "text-anchor": left ? "end" : "start",
                "dominant-baseline": "central",
                "font-size": compact ? compactSize : 13,
                "font-weight": 700,
                fill: (s["dim_" + dimension.id] ?? dimension.color),
                cursor: "pointer",
                "data-improved": "true",
                "data-criterion": criterion.id
            });

            const denseCode = element("tspan");
            denseCode.textContent = criterion.id;

            const denseTitle = element("title");
            denseTitle.textContent = criterion.name;

            denseLabel.append(denseCode);

            if (!compact) {

                const denseName = element("tspan", { "font-weight": 400, dx: 5 });
                denseName.textContent = criterion.short || criterion.name;

                denseLabel.append(denseName);
            }

            denseLabel.append(denseTitle);
            denseLabel.addEventListener("click", () => onSelect(criterion.id));
            svg.appendChild(denseLabel);

            return;
        }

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

            fill: (s["dim_" + dimension.id] ?? dimension.color),

            cursor: "pointer"
        });

        const code = element("tspan", {

            x: labelX,

            dy: 0,

            "font-size": 13
        });

        code.textContent = criterion.id;

        label.appendChild(code);

        const lines = SHORT_LABELS[criterion.id] ||
            (criterion.short ? [criterion.short] : [criterion.name]);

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

    // Die Kurve besteht aus vielen kurzen Stücken. Damit das Strichmuster (Verschlechterung gestrichelt,
    // keine Veränderung gepunktet) über die Stücke hinweg durchläuft, wird die zurückgelegte Länge mitgezählt.
    let run = 0;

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

            // Nicht nur Farbe: Verschlechterung gestrichelt, keine Veränderung gepunktet, Verbesserung durchgezogen
            const pattern = !s.linePatterns ? null : middle < 0 ? [11, 8] : middle === 0 ? [1.5, 8] : null;

            const attributes = {

                x1: p.x,
                y1: p.y,

                x2: q.x,
                y2: q.y,

                stroke: middle > 0 ? s.positive : middle < 0 ? s.negative : s.neutral,

                "stroke-width": s.lineWidth,

                "stroke-linecap": pattern && middle < 0 ? "butt" : "round"
            };

            if (pattern) {

                attributes["stroke-dasharray"] = pattern.join(" ");
                attributes["stroke-dashoffset"] = (run % (pattern[0] + pattern[1])).toFixed(2);
            }

            run += Math.hypot(q.x - p.x, q.y - p.y);

            svg.appendChild(element("line", attributes));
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

        if (selected) {

            svg.appendChild(element("circle", {

                cx: point.x,
                cy: point.y,
                r: s.pointSize + 10,
                fill: s.selectColor,
                "fill-opacity": 0.25,
                "pointer-events": "none"
            }));
        }

        const circle = element("circle", {

            cx: point.x,

            cy: point.y,

            r: s.pointSize,

            fill: value === null ? s.emptyPointFill : s.pointColor,

            stroke: s.pointColor,

            "stroke-width": 2,

            cursor: "grab"
        });

        const hit = element("circle", {

            cx: point.x,

            cy: point.y,

            r: Math.max(s.pointSize + 16, 26),

            fill: "transparent",

            cursor: "grab"
        });

        circle.setAttribute("pointer-events", "none");

        const tooltip = element("title");

        tooltip.textContent =

            criterion.name + ": " +

            (value === null
                ? tr("design.notRated")
                : value);

        hit.appendChild(tooltip);

        hit.addEventListener(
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

        svg.appendChild(hit);
    });
}
