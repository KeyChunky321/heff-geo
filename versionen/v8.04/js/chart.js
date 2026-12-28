
import {
    CRITERIA,
    DIMENSIONS
} from "./criteria.js";

import {
    calculateDimension,
    unitWord
} from "./model.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function svgElement(tag, attributes = {}, content = "") {

    const element =
        document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {

        element.setAttribute(key, value);
    });

    element.textContent = content;

    return element;
}

export function createChart(container) {

    let project = null;
    let mode = "dimensions";
    let selectedYear = null;

    const selectedDimensions = new Set(
        DIMENSIONS.map(item => item.id)
    );

    const selectedCriteria = new Set([CRITERIA[0].id]);

    container.innerHTML = `

        <section class="panel">

            <h2>Verlaufsanalyse</h2>

            <p id="chart-destination"></p>

            <p class="hint">

                Untersuche die langfristige Entwicklung
                der Nachhaltigkeitsdimensionen oder
                einzelner Bewertungskriterien.

            </p>

            <label for="chart-mode">
                Analyseebene
            </label>

            <select id="chart-mode">

                <option value="dimensions">
                    Nachhaltigkeitsdimensionen
                </option>

                <option value="criteria">
                    Einzelne Bewertungskriterien
                </option>

            </select>

            <div id="chart-selection"></div>

        </section>

        <section class="panel">

            <h2>Zeitliche Entwicklung</h2>

            <div id="chart-empty"></div>

            <svg id="development-chart"
                 viewBox="0 0 900 450"
                 role="group"
                 aria-label="Verlaufsdiagramm">

            </svg>

            <div id="chart-years"></div>

            <p class="hint">

                Die Linien verbinden die eingegebenen
                Untersuchungszeitpunkte. Zwischenwerte
                stellen keine eigenständig erhobenen
                Bewertungen dar.

            </p>

        </section>

        <section class="panel">

            <h2 id="chart-detail-title">
                Untersuchungsergebnisse
            </h2>

            <div id="chart-details"></div>

        </section>
    `;

    const svg =
        container.querySelector("#development-chart");

    const modeSelect =
        container.querySelector("#chart-mode");

    const selection =
        container.querySelector("#chart-selection");

    const details =
        container.querySelector("#chart-details");

    const yearsContainer =
        container.querySelector("#chart-years");

    const emptyMessage =
        container.querySelector("#chart-empty");

    const destination =
        container.querySelector("#chart-destination");

    const detailTitle =
        container.querySelector("#chart-detail-title");

    function formatValue(value) {

        if (!Number.isFinite(value)) {

            return "Nicht bewertet";
        }

        const rounded =
            Math.round(value * 100) / 100;

        return (rounded > 0 ? "+" : "") +
            rounded.toLocaleString("de-DE", {

                maximumFractionDigits: 2
            });
    }

    function getTimepoints() {

        const points = project.timepoints

            .filter(item =>
                Number.isInteger(item.year)
            )

            .sort((a, b) => a.year - b.year);

        if (
            Number.isInteger(project.baselineYear) &&
            points.length > 0 &&
            project.baselineYear < points[0].year
        ) {

            points.unshift({

                id: "baseline",
                year: project.baselineYear,
                baseline: true
            });
        }

        return points;
    }

    function getCriterionColor(criterion) {

        const colors = [

            "#2563eb",
            "#0891b2",
            "#4338ca",
            "#64748b",
            "#0284c7",

            "#15803d",
            "#65a30d",
            "#0f766e",
            "#047857",
            "#84a32a",

            "#b45309",
            "#9333ea",
            "#be185d",
            "#c2410c",
            "#a16207"
        ];

        const index = CRITERIA.findIndex(
            item => item.id === criterion.id
        );

        // Das Symptom-Set kann mehr als fünfzehn Reihen haben: Weitere Farben werden gleichmäßig über den Farbkreis verteilt
        // (die ersten fünfzehn bleiben wie im Standard-Set).
        if (index < 0) return colors[0];

        return index < colors.length
            ? colors[index]
            : `hsl(${Math.round((index * 137.508) % 360)}, 55%, 38%)`;
    }

    function getSeries() {

        if (mode === "dimensions") {

            return DIMENSIONS

                .filter(item =>
                    selectedDimensions.has(item.id)
                )

                .map(item => ({

                    id: item.id,
                    name: item.name,
                    color: item.color
                }));
        }

        return CRITERIA

            .filter(item =>
                selectedCriteria.has(item.id)
            )

            .map(item => ({

                id: item.id,
                name: item.id + " – " + item.name,
                color: getCriterionColor(item)
            }));
    }

    function getValue(timepoint, series) {

        if (timepoint.baseline) {

            return 0;
        }

        if (mode === "dimensions") {

            return calculateDimension(
                timepoint,
                series.id
            ).average;
        }

        return timepoint.assessments[
            series.id
        ]?.value ?? null;
    }

    function renderSelection() {

        selection.replaceChildren();

        const activeSet = mode === "dimensions"
            ? selectedDimensions
            : selectedCriteria;

        const items = mode === "dimensions"
            ? DIMENSIONS
            : CRITERIA;

        const groups = mode === "dimensions"
            ? [{ name: "", items: items }]
            : DIMENSIONS.map(dimension => ({

                name: dimension.name,

                items: items.filter(
                    item =>
                        item.dimension === dimension.id
                )
            }));

        groups.forEach(group => {

            const section =
                document.createElement("div");

            section.className = "chart-option-group";

            if (group.name) {

                const heading =
                    document.createElement("h4");

                heading.textContent = group.name;

                section.appendChild(heading);
            }

            group.items.forEach(item => {

                const label =
                    document.createElement("label");

                label.className = "chart-option";

                const checkbox =
                    document.createElement("input");

                checkbox.type = "checkbox";

                checkbox.checked =
                    activeSet.has(item.id);

                const color =
                    document.createElement("span");

                color.className = "chart-color";

                color.style.background =
                    mode === "dimensions"
                        ? item.color
                        : getCriterionColor(item);

                const text =
                    document.createElement("span");

                text.textContent =
                    mode === "dimensions"
                        ? item.name
                        : item.id + " – " + item.name;

                checkbox.addEventListener(
                    "change",
                    () => {

                        if (checkbox.checked) {

                            activeSet.add(item.id);

                        } else {

                            activeSet.delete(item.id);
                        }

                        renderChart();
                    }
                );

                label.append(
                    checkbox,
                    color,
                    text
                );

                section.appendChild(label);
            });

            selection.appendChild(section);
        });
    }

    function renderDetails(points, series) {

        details.replaceChildren();

        const timepoint = points.find(
            item => item.year === selectedYear
        );

        if (!timepoint) {

            detailTitle.textContent =
                "Untersuchungsergebnisse";

            details.textContent =
                "Wähle einen Untersuchungszeitpunkt.";

            return;
        }

        detailTitle.textContent =
            "Untersuchungsergebnisse " +
            timepoint.year;

        if (timepoint.baseline) {

            details.textContent =

                "Ausgangssituation: Der Wert 0 " +
                "entspricht dem definierten " +
                "Referenzzustand und ist keine " +
                "eigenständig erhobene Bewertung.";

            return;
        }

        if (series.length === 0) {

            details.textContent =
                "Wähle mindestens eine Datenreihe.";

            return;
        }

        series.forEach(item => {

            const row =
                document.createElement("div");

            row.className = "chart-detail-row";

            const color =
                document.createElement("span");

            color.className = "chart-color";

            color.style.background = item.color;

            const name =
                document.createElement("span");

            name.textContent = item.name;

            const value =
                document.createElement("strong");

            const score =
                getValue(timepoint, item);

            value.textContent = formatValue(score);

            if (score > 0) {

                value.style.color = "#29864f";

            } else if (score < 0) {

                value.style.color = "#c74444";
            }

            row.append(color, name, value);

            if (mode === "dimensions") {

                const coverage =
                    calculateDimension(
                        timepoint,
                        item.id
                    );

                const note =
                    document.createElement("small");

                note.textContent =
                    coverage.assessed + "/" +
                    coverage.total +

                    " " + unitWord() + " bewertet";

                row.appendChild(note);
            }

            details.appendChild(row);
        });
    }

    function renderYears(points) {

        yearsContainer.replaceChildren();

        points.forEach(point => {

            const button =
                document.createElement("button");

            button.textContent = point.year;

            button.setAttribute(
                "aria-pressed",
                String(point.year === selectedYear)
            );

            button.addEventListener("click", () => {

                selectedYear = point.year;

                renderChart();
            });

            yearsContainer.appendChild(button);
        });
    }

    function renderChart() {

        svg.replaceChildren();

        const points = getTimepoints();
        const series = getSeries();

        if (points.length === 0) {

            emptyMessage.textContent =

                "Lege zunächst im Bearbeitungsmodus " +
                "ein Untersuchungsjahr fest.";

            svg.hidden = true;

            renderYears(points);
            renderDetails(points, series);

            return;
        }

        svg.hidden = false;

        emptyMessage.textContent =
            series.length === 0
                ? "Wähle mindestens eine Datenreihe."
                : "";

        if (!points.some(
            item => item.year === selectedYear
        )) {

            selectedYear =
                points[points.length - 1].year;
        }

        const left = 65;
        const right = 855;
        const top = 25;
        const bottom = 385;

        const width = right - left;
        const height = bottom - top;

        const minYear = points[0].year;

        const maxYear =
            points[points.length - 1].year;

        function x(year) {

            if (minYear === maxYear) {

                return left + width / 2;
            }

            return left +
                (year - minYear) /
                (maxYear - minYear) * width;
        }

        function y(value) {

            return top +
                (5 - value) / 10 * height;
        }

        // Hintergrund und Bewertungsskala

        for (let value = -5; value <= 5; value++) {

            svg.appendChild(svgElement("line", {

                x1: left,
                x2: right,
                y1: y(value),
                y2: y(value),

                stroke: value === 0
                    ? "#888888"
                    : "#e2e5e9",

                "stroke-width": value === 0 ? 2 : 1
            }));

            svg.appendChild(svgElement("text", {

                x: left - 15,
                y: y(value) + 5,

                "text-anchor": "end",
                "font-size": 15,
                fill: "#555555"

            }, value > 0 ? "+" + value : value));
        }

        // Zeitachse

        let lastLabelX = -Infinity;

        points.forEach(point => {

            const position = x(point.year);

            svg.appendChild(svgElement("line", {

                x1: position,
                x2: position,
                y1: top,
                y2: bottom,

                stroke: "#e2e5e9",
                "stroke-width": 1
            }));

            if (position - lastLabelX >= 55) {

                svg.appendChild(svgElement("text", {

                    x: position,
                    y: bottom + 28,

                    "text-anchor": "middle",
                    "font-size": 15,
                    fill: "#555555"

                }, point.year));

                lastLabelX = position;
            }
        });

        // Markierung des ausgewählten Jahres

        svg.appendChild(svgElement("line", {

            x1: x(selectedYear),
            x2: x(selectedYear),
            y1: top,
            y2: bottom,

            stroke: "#888888",
            "stroke-width": 1.5,
            "stroke-dasharray": "5 5"
        }));

        // Datenreihen

        series.forEach(item => {

            let previous = null;

            points.forEach(point => {

                const value = getValue(point, item);

                if (!Number.isFinite(value)) {

                    // Fehlende Daten unterbrechen
                    // die Verbindungslinie.

                    previous = null;

                    return;
                }

                const current = {

                    x: x(point.year),
                    y: y(value)
                };

                if (previous) {

                    svg.appendChild(svgElement("line", {

                        x1: previous.x,
                        y1: previous.y,

                        x2: current.x,
                        y2: current.y,

                        stroke: item.color,

                        "stroke-width": 3,

                        "stroke-linecap": "round"
                    }));
                }

                previous = current;
            });
        });

        // Anklickbare Datenpunkte

        series.forEach(item => {

            points.forEach(point => {

                const value = getValue(point, item);

                if (!Number.isFinite(value)) return;

                const group = svgElement("g", {

                    cursor: "pointer",
                    tabindex: "0",
                    role: "button",

                    "aria-label":
                        item.name + ", " +
                        point.year + ", " +
                        formatValue(value)
                });

                const hitArea = svgElement("circle", {

                    cx: x(point.year),
                    cy: y(value),

                    r: 16,
                    fill: "transparent"
                });

                const circle = svgElement("circle", {

                    cx: x(point.year),
                    cy: y(value),

                    r: point.year === selectedYear
                        ? 7
                        : 5,

                    fill: item.color,
                    stroke: "#ffffff",
                    "stroke-width": 2
                });

                const title = svgElement(
                    "title",
                    {},
                    item.name + " · " +
                    point.year + ": " +
                    formatValue(value)
                );

                function selectPoint() {

                    selectedYear = point.year;

                    renderChart();
                }

                group.addEventListener(
                    "click",
                    selectPoint
                );

                group.addEventListener(
                    "keydown",
                    event => {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            selectPoint();
                        }
                    }
                );

                group.append(
                    hitArea,
                    circle,
                    title
                );

                svg.appendChild(group);
            });
        });

        renderYears(points);

        renderDetails(points, series);
    }

    modeSelect.addEventListener("change", () => {

        mode = modeSelect.value;

        renderSelection();

        renderChart();
    });

    function update(newProject) {

        project = newProject;

        destination.textContent =
            project.destination ||
            "Unbenannte Destination";

        renderSelection();

        renderChart();
    }

    return {
        update
    };
}
