
import { CRITERIA, DIMENSIONS, CATEGORY_MODE } from "./criteria.js";

const custom = CATEGORY_MODE === "custom";
import { renderRadar } from "./radar.js";
import { renderTriangle } from "./triangle.js";
import { renderReportPdf } from "./pdf-report-render.js";
import { MIN_COVERAGE, coverageNote, setLabelOf, symptomsActive } from "./model.js";
import { SET_SYMPTOMS, SYMPTOMS_NOTE } from "./symptoms.js";
import { downloadBlob, safeName } from "./svg-raster.js";

import {
    renderIndividualRadar,
    renderIndividualTriangle
} from "./individual-graphics.js";

const NS = "http://www.w3.org/2000/svg";

const COLORS = {
    economy: "#2563A6",
    ecology: "#25834E",
    society: "#D58A26"
};

const COLOR_MAP = {
    "#5383bb": "#2563A6",
    "#41936b": "#25834E",
    "#c18b32": "#D58A26",
    "#29864f": "#35D05B",
    "#c74444": "#FF5252",
    "#888888": "#999999",
    "#222222": "#111111"
};

function element(tag, text = "", parent = null, className = "") {

    const node = document.createElement(tag);

    node.textContent = text;

    if (className) node.className = className;

    if (parent) parent.appendChild(node);

    return node;
}

function svgNode(tag, attributes = {}, text = "") {

    const node = document.createElementNS(NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        node.setAttribute(key, value);
    });

    node.textContent = text;

    return node;
}

export function name(project) {

    return project.destination || "Unbenannte Destination";
}

export function year(value) {

    return value ?? "Nicht festgelegt";
}

function score(value, decimals = 0) {

    if (!Number.isFinite(value)) return "Nicht bewertet";

    return (value > 0 ? "+" : "") +
        value.toFixed(decimals).replace(".", ",");
}

function isIndividual(project) {

    return project.mode === "individual";
}

function modelName(project) {

    return isIndividual(project)
        ? "Individualmodell · Variante B"
        : "Standardmodell";
}

export function sortedPoints(project) {

    return [...project.timepoints].sort(
        (a, b) => (a.year ?? Infinity) - (b.year ?? Infinity)
    );
}

function development(project, point, criterion) {

    const current = point.assessments[criterion.id]?.value;

    if (!isIndividual(project)) return current;

    const baseline =
        project.baselineAssessments[criterion.id]?.value;

    return Number.isFinite(current) &&
        Number.isFinite(baseline)
        ? current - baseline
        : null;
}

// Datenabdeckung als Text; unter MIN_COVERAGE bewertete Kriterien werden ausdrücklich genannt.

// Beim Standard-Set „n/5“, beim Symptom-Set „n von m“ (m = ausgewählte Symptome der Dimension).
function coverageShort(count, total = 5) {
    return `${symptomsActive() ? `${count} von ${total}` : `${count}/5`}${count > 0 && count < MIN_COVERAGE ? ", gering" : ""}`;
}

function coverageText(count, total = 5) {
    return `${symptomsActive() ? `${count} von ${total}` : `${count}/5`}${count > 0 && count < MIN_COVERAGE ? " – geringe Datenabdeckung" : ""}`;
}

// Hinweis unter der Dimensionstabelle, wenn eine Dimension zu wenige bewertete Kriterien hat.

function addCoverageNote(parent, point, project) {

    const results = DIMENSIONS.map(dimension => {
        const result = dimensionResult(project, point, dimension);
        return { name: dimension.name, assessed: result.count, total: result.total };
    });

    const text = coverageNote(results);

    if (text) element("p", text, parent, "muted");
}

function dimensionResult(project, point, dimension) {

    const values = CRITERIA
        .filter(c => c.dimension === dimension.id)
        .map(c => development(project, point, c))
        .filter(Number.isFinite);

    return {
        average: values.length
            ? values.reduce((a, b) => a + b, 0) / values.length
            : null,

        count: values.length,
        total: CRITERIA.filter(c => c.dimension === dimension.id).length
    };
}

function addField(parent, label, value) {

    element("strong", label, parent);

    element(
        "p",
        value?.trim() || "Keine Angabe",
        parent,
        value?.trim() ? "note" : "missing"
    );
}

function createSourceRegistry() {

    const sources = [];

    return {

        register(items = []) {

            const numbers = [];

            items.forEach(item => {

                const source = String(item).trim();

                if (!source) return;

                let index = sources.indexOf(source);

                if (index === -1) {

                    sources.push(source);

                    index = sources.length - 1;
                }

                if (!numbers.includes(index + 1)) {

                    numbers.push(index + 1);
                }
            });

            return numbers;
        },

        list: sources
    };
}

function addSources(parent, items, registry) {

    const numbers = registry.register(items);

    element(
        "p",
        numbers.length
            ? "Quellen: " + numbers.map(n => `[${n}]`).join(", ")
            : "Quellen: Keine angegeben",
        parent,
        "source-reference"
    );
}

function prepareGraphic(svg, project, type) {

    svg.removeAttribute("id");

    svg.setAttribute("xmlns", NS);

    svg.setAttribute("font-family", "Arial, sans-serif");

    svg.querySelectorAll("*").forEach(node => {

        ["fill", "stroke"].forEach(attribute => {

            const old = node.getAttribute(attribute);

            if (!old) return;

            const replacement = COLOR_MAP[old.toLowerCase()];

            if (replacement) {

                node.setAttribute(attribute, replacement);
            }
        });

        node.removeAttribute("cursor");
    });

    if (type === "radar") {

        svg.setAttribute("viewBox", "-190 -110 1180 1020");

        svg.querySelectorAll("text").forEach(label => {

            const first = label.firstElementChild;

            if (
                first?.tagName.toLowerCase() === "tspan" &&
                /^[EOS][1-5]$/.test(first.textContent.trim())
            ) {

                const next = first.nextElementSibling;

                if (next) next.setAttribute("dy", "0");

                first.remove();
            }
        });
    }

    svg.querySelectorAll("title").forEach(node => node.remove());

    svg.style.pointerEvents = "none";

    return svg;
}

export function createGraphic(project, point, type) {

    const svg = svgNode("svg");

    if (type === "radar") {

        if (isIndividual(project)) {

            renderIndividualRadar(svg, project, point);

        } else {

            renderRadar(
                svg,
                point,
                () => {},
                () => {},
                null
            );
        }

    } else {

        if (isIndividual(project)) {

            renderIndividualTriangle(svg, project, point);

        } else {

            svg.setAttribute("viewBox", "0 0 400 400");

            renderTriangle(svg, point);
        }
    }

    return prepareGraphic(svg, project, type);
}

function addGraphic(parent, project, point, type) {

    const figure = element("figure", "", parent);

    figure.className = type === "triangle"
        ? "triangle-figure"
        : "radar-figure";

    const title = type === "radar"
        ? "HEFF-Kreisdiagramm"
        : "Nachhaltigkeitsdreieck";

    element("h3", title, figure);

    figure.appendChild(
        createGraphic(project, point, type)
    );

    element(
        "figcaption",
        `HEFF-Modell · ${name(project)} · ` +
        `${year(point.year)} · ${modelName(project)}`,
        figure
    );

    if (type === "radar") {

        element(
            "p",
            isIndividual(project)
                ? "Grau: Ausgangssituation · Schwarz: Untersuchungsjahr · Grün (durchgezogen): Verbesserung · Rot (gestrichelt): Verschlechterung · Hohle Punkte: nicht bewertet"
                : "Grauer Referenzkreis: Ausgangssituation · Grün (durchgezogen): Verbesserung · Rot (gestrichelt): Verschlechterung · Hohle Punkte: nicht bewertet",
            figure,
            "graphic-legend"
        );
    }
}

function table(parent, headings, rows) {

    const result = element("table", "", parent);

    const head = element("thead", "", result);

    const header = element("tr", "", head);

    headings.forEach(text => element("th", text, header));

    const body = element("tbody", "", result);

    rows.forEach(values => {

        const row = element("tr", "", body);

        values.forEach(value => {

            element("td", String(value ?? "–"), row);
        });
    });

    return result;
}

function addCover(report, projects, metadata) {

    const cover = element("section", "", report, "cover");

    element("p", "HEFF-Modell", cover, "brand");

    element("p", "TOURISMUSFOLGENANALYSE", cover, "eyebrow");

    element(
        "h1",
        metadata.title || (
            projects.length > 1
                ? "Destinationsvergleich"
                : (custom ? "Analyse" : "Tourismusfolgenanalyse")
        ),
        cover
    );

    // Kein zweites Mal denselben Namen zeigen, wenn der Titel bereits die Destination nennt.
    if ((metadata.title || "").trim() !== projects.map(name).join(" · ")) {

        element(
            "h2",
            projects.map(name).join(" · "),
            cover
        );
    }

    element("p", modelName(projects[0]), cover, "subtitle");

    // Verwendetes Kriterien-Set (nur Standardmodell)
    if (!isIndividual(projects[0])) {
        element("p", "Kriterien-Set: " + setLabelOf(projects[0]), cover, "subtitle");
    }

    const information = element("div", "", cover, "cover-info");

    if (metadata.author?.trim()) {

        addField(information, "Verfasser", metadata.author);
    }

    if (metadata.institution?.trim()) {

        addField(
            information,
            "Schule / Institution",
            metadata.institution
        );
    }

    addField(
        information,
        "Erstellungsdatum",
        new Date().toLocaleDateString("de-DE")
    );

    projects.forEach(project => {

        addField(
            information,
            projects.length > 1
                ? "Untersuchungszeitraum – " + name(project)
                : "Untersuchungszeitraum",

            [
                year(project.baselineYear),
                ...sortedPoints(project).map(p => year(p.year))
            ].join(" → ")
        );
    });

    element(
        "p",
        "HEFF-Modell · Projektformat Version 1",
        cover,
        "muted"
    );

    if (
        location.protocol === "https:" &&
        !["localhost", "127.0.0.1"].includes(location.hostname)
    ) {

        element(
            "p",
            new URL(".", location.href).href,
            cover,
            "muted"
        );
    }
}

function addMethodology(parent, project) {

    const section = element(
        "section", "", parent, "report-section"
    );

    element("h2", "Methodische Grundlagen", section);

    element(
        "p",
        (custom
            ? `Die Untersuchung strukturiert sich anhand von ${CRITERIA.length} selbst gewählten Kategorien in ${DIMENSIONS.length} Gruppen (${DIMENSIONS.map(item => item.name).join(", ")}).`
            : symptomsActive()
                ? `Die Untersuchung strukturiert sich anhand des Kriterien-Sets „Symptome des globalen Wandels“: ${CRITERIA.length} ausgewählte Symptome in den drei Dimensionen Ökonomie, Ökologie und Soziales. Das Set gilt für alle Untersuchungsjahre des Projekts. ${SYMPTOMS_NOTE}`
                : "Das HEFF-Modell strukturiert die Untersuchung von Tourismusfolgen anhand von 15 Kriterien (Standard-Set) in den drei Nachhaltigkeitsdimensionen Ökonomie, Ökologie und Soziales."),
        section
    );

    if (isIndividual(project)) {

        element(
            "p",
            "Im Individualmodell werden Ausgangssituation und Untersuchungssituation unabhängig auf einer Zustandsskala von −5 bis +5 bewertet. Die Entwicklung ergibt sich aus Untersuchungswert minus Ausgangswert und liegt zwischen −10 und +10.",
            section
        );

        element(
            "p",
            "Das Nachhaltigkeitsdreieck zeigt die mittleren Zustandsbewertungen. Für die Berechnung der Entwicklung werden ausschließlich Kriterien mit vorhandener Ausgangs- und Untersuchungsbewertung berücksichtigt.",
            section
        );

    } else {

        element(
            "p",
            "Im Standardmodell bildet die Ausgangssituation den Referenzwert 0. Veränderungen gegenüber dieser Situation werden auf einer Skala von −5 bis +5 bewertet.",
            section
        );

        element(
            "p",
            "Das Nachhaltigkeitsdreieck stellt die arithmetischen Mittelwerte der bewerteten Kriterien innerhalb der jeweiligen Dimension dar.",
            section
        );
    }

    element(
        "p",
        symptomsActive()
            ? "Alle ausgewählten Symptome einer Dimension werden gleich gewichtet. Fehlende Bewertungen werden nicht als Nullwerte behandelt, sondern von der Mittelwertberechnung ausgeschlossen. Auf der Skala ist +5 immer eine starke Verbesserung und −5 eine starke Verschlechterung; nimmt ein Problem ab, ist das positiv."
            : "Alle fünf Kriterien einer Dimension werden gleich gewichtet. Fehlende Bewertungen werden nicht als Nullwerte behandelt, sondern von der Mittelwertberechnung ausgeschlossen.",
        section
    );

    element(
        "p",
        symptomsActive()
            ? "Sind in einer Dimension weniger als drei Symptome bewertet, weist der Bericht auf eine geringe Datenabdeckung hin. Die Berechnung bleibt dabei unverändert."
            : "Sind in einer Dimension weniger als drei der fünf Kriterien bewertet, weist der Bericht auf eine geringe Datenabdeckung hin. Die Berechnung bleibt dabei unverändert.",
        section
    );

    element("h3", "Grenzen der Aussagekraft", section);

    [
        "Die Ergebnisse hängen von der Qualität der Daten, Quellen und vorgenommenen Bewertungen ab.",
        "Unterschiedliche Datenabdeckungen können die Vergleichbarkeit von Mittelwerten einschränken.",
        (custom
            ? "Beobachtete Veränderungen sind nicht automatisch ausschließlich auf einen einzelnen Einflussfaktor zurückzuführen."
            : "Beobachtete Veränderungen sind nicht automatisch ausschließlich auf den Tourismus zurückzuführen."),
        "Eine positive Entwicklung bedeutet nicht zwangsläufig einen insgesamt nachhaltigen Zustand.",
        "Das Modell ist bislang nicht wissenschaftlich validiert."
    ].forEach(text => element("p", "• " + text, section));
}

function addBaseline(parent, project, registry) {

    // Standardmodell: Ohne eine einzige Notiz zur Ausgangssituation entfällt der ganze Abschnitt (spart leere Seiten).
    if (!isIndividual(project) &&
        !CRITERIA.some(c => project.baselineNotes?.[c.id]?.trim())) return;

    const section = element(
        "section", "", parent, "report-section"
    );

    element(
        "h2",
        "Ausgangssituation · " + year(project.baselineYear),
        section
    );

    DIMENSIONS.forEach(dimension => {

        const heading = element("h3", dimension.name, section);

        heading.style.color =
            COLORS[dimension.id] || dimension.color;

        CRITERIA
            .filter(c => c.dimension === dimension.id)
            .filter(c => isIndividual(project) || project.baselineNotes?.[c.id]?.trim())
            .forEach(criterion => {

                const box = element(
                    "div", "", section, "criterion"
                );

                element("h4", criterion.name, box);

                if (isIndividual(project)) {

                    const assessment =
                        project.baselineAssessments[criterion.id];

                    element(
                        "p",
                        "Zustandsbewertung: " + score(assessment.value),
                        box,
                        "score"
                    );

                    addField(box, "Situation", assessment.situation);

                    addField(
                        box,
                        "Begründung",
                        assessment.justification
                    );

                    addSources(box, assessment.sources, registry);

                } else {

                    addField(
                        box,
                        "Ausgangssituation",
                        project.baselineNotes[criterion.id]
                    );
                }
            });
    });
}

function addYear(parent, project, point, registry) {

    const section = element(
        "section", "", parent, "report-section"
    );

    element(
        "h2",
        "Untersuchungsjahr · " + year(point.year),
        section
    );

    if (point.title?.trim()) {

        element("p", point.title, section);
    }

    const assessed = CRITERIA.filter(
        c => Number.isFinite(
            development(project, point, c)
        )
    ).length;

    element(
        "p",
        `Auswertbare Entwicklungen: ${assessed}/${CRITERIA.length}`,
        section,
        "muted"
    );

    addGraphic(section, project, point, "radar");

    addGraphic(section, project, point, "triangle");

    element("h3", "Ergebnisse der Nachhaltigkeitsdimensionen", section);

    table(
        section,
        ["Dimension", "Mittlere Entwicklung", "Datenabdeckung"],

        DIMENSIONS.map(dimension => {

            const result =
                dimensionResult(project, point, dimension);

            return [
                dimension.name,
                score(result.average, 1),
                coverageText(result.count, result.total)
            ];
        })
    );

    addCoverageNote(section, point, project);

    DIMENSIONS.forEach(dimension => {

        const heading = element("h3", dimension.name, section);

        heading.style.color =
            COLORS[dimension.id] || dimension.color;

        CRITERIA
            .filter(c => c.dimension === dimension.id)
            .forEach(criterion => {

                const assessment =
                    point.assessments[criterion.id];

                const box = element(
                    "div", "", section, "criterion"
                );

                box.style.borderLeftColor =
                    COLORS[dimension.id] || dimension.color;

                element("h4", criterion.name, box);

                if (isIndividual(project)) {

                    element(
                        "p",
                        "Ausgangswert: " + score(
                            project.baselineAssessments[criterion.id].value
                        ),
                        box
                    );

                    element(
                        "p",
                        "Untersuchungswert: " + score(assessment.value),
                        box
                    );
                }

                element(
                    "p",
                    "Entwicklung: " +
                    score(development(project, point, criterion)),
                    box,
                    "score"
                );

                addField(
                    box,
                    "Situation im Untersuchungsjahr",
                    assessment.situation
                );

                addField(
                    box,
                    "Begründung der Bewertung",
                    assessment.justification
                );

                addSources(box, assessment.sources, registry);
            });
    });
}

// Verlaufsdiagramm (Entwicklung der Dimensionen über die Jahre) als SVG.
// Gibt null zurück, wenn kein Untersuchungsjahr festgelegt ist.

export function createDevelopmentGraphic(project) {

    const points = sortedPoints(project);

    const dated = points.filter(
        point => Number.isInteger(point.year)
    );

    if (!dated.length) return null;

    const years = dated.map(p => p.year);

    if (Number.isInteger(project.baselineYear)) {

        years.push(project.baselineYear);
    }

    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);

    const maxScore = isIndividual(project) ? 10 : 5;

    const svg = svgNode("svg", {
        viewBox: "0 0 900 450",
        "font-family": "Arial, sans-serif"
    });

    function x(value) {

        return 80 +
            (value - minYear) /
            Math.max(1, maxYear - minYear) * 760;
    }

    function y(value) {

        return 40 + (maxScore - value) /
            (maxScore * 2) * 300;
    }

    for (let value = -maxScore; value <= maxScore; value += maxScore / 5) {

        svg.appendChild(svgNode("line", {
            x1: 80,
            y1: y(value),
            x2: 840,
            y2: y(value),
            stroke: value === 0 ? "#999999" : "#dddddd",
            "stroke-width": value === 0 ? 2 : 1
        }));

        svg.appendChild(svgNode("text", {
            x: 65,
            y: y(value) + 5,
            "text-anchor": "end",
            "font-size": 13,
            fill: "#555555"
        }, String(value)));
    }

    const uniqueYears = [...new Set(years)].sort((a, b) => a - b);

    const labelStep = Math.max(
        1,
        Math.ceil(uniqueYears.length / 12)
    );

    uniqueYears.forEach((value, index) => {

        if (
            index % labelStep !== 0 &&
            index !== uniqueYears.length - 1
        ) return;

        svg.appendChild(svgNode("text", {
            x: x(value),
            y: 365,
            "text-anchor": "middle",
            "font-size": 13,
            fill: "#555555"
        }, String(value)));
    });

    DIMENSIONS.forEach((dimension, index) => {

        const color = COLORS[dimension.id] || dimension.color;

        const values = dated.map(point => ({
            year: point.year,
            value: dimensionResult(
                project, point, dimension
            ).average
        }));

        if (Number.isInteger(project.baselineYear)) {

            const hasBaseline = !isIndividual(project) ||
                CRITERIA.some(c =>
                    c.dimension === dimension.id &&
                    Number.isFinite(
                        project.baselineAssessments[c.id]?.value
                    )
                );

            values.unshift({
                year: project.baselineYear,
                value: hasBaseline ? 0 : null
            });
        }

        let previous = null;

        values.forEach(item => {

            if (!Number.isFinite(item.value)) {

                previous = null;
                return;
            }

            if (previous) {

                svg.appendChild(svgNode("line", {
                    x1: x(previous.year),
                    y1: y(previous.value),
                    x2: x(item.year),
                    y2: y(item.value),
                    stroke: color,
                    "stroke-width": 3
                }));
            }

            svg.appendChild(svgNode("circle", {
                cx: x(item.year),
                cy: y(item.value),
                r: 5,
                fill: color
            }));

            previous = item;
        });

        svg.appendChild(svgNode("text", {
            x: 100 + index * 260,
            y: 420,
            fill: color,
            "font-size": 17,
            "font-weight": 600
        }, dimension.name));
    });

    return svg;
}

function addDevelopment(parent, project) {

    const section = element(
        "section", "", parent, "report-section compact"
    );

    element("h2", "Zeitliche Entwicklung", section);

    const points = sortedPoints(project);

    table(
        section,
        ["Untersuchungsjahr", ...DIMENSIONS.map(d => d.name)],

        points.map(point => [

            year(point.year),

            ...DIMENSIONS.map(dimension => {

                const result =
                    dimensionResult(project, point, dimension);

                return score(result.average, 1) +
                    ` (${coverageShort(result.count, result.total)})`;
            })
        ])
    );

    const svg = createDevelopmentGraphic(project);

    if (!svg) {

        element(
            "p",
            "Für ein zeitliches Verlaufsdiagramm fehlen festgelegte Untersuchungsjahre.",
            section,
            "muted"
        );

        return;
    }

    const figure = element("figure", "", section);

    figure.appendChild(svg);

    element(
        "figcaption",
        "Zeitlicher Verlauf der mittleren Entwicklungen",
        figure
    );

    element(
        "p",
        "Die Linien verbinden festgelegte Untersuchungszeitpunkte. Zwischenwerte stellen keine zusätzlichen erhobenen Bewertungen dar.",
        section,
        "muted"
    );
}

function addProject(parent, project, registry) {

    const section = element(
        "section", "", parent, "project-section"
    );

    element("h2", name(project), section);

    element("p", modelName(project), section, "muted");

    if (project.description?.trim()) {

        addField(
            section,
            "Beschreibung der Destination",
            project.description
        );
    }

    addBaseline(section, project, registry);

    addDevelopment(section, project);

    sortedPoints(project).forEach(point => {

        addYear(section, project, point, registry);
    });
}

function addComparison(parent, entries) {

    const section = element(
        "section", "", parent, "report-section"
    );

    element("h2", "Vergleich der ausgewählten Untersuchungsjahre", section);

    element(
        "p",
        "Die folgenden Ergebnisse beziehen sich auf die für den Vergleich ausgewählten Untersuchungszeitpunkte. Die vollständigen Einzelanalysen folgen anschließend.",
        section
    );

    table(
        section,
        ["Destination", "Ausgangsjahr", "Untersuchungsjahr"],

        entries.map(({ project, point }) => [

            name(project),
            year(project.baselineYear),
            year(point.year)
        ])
    );

    element("h3", "Vergleich der Nachhaltigkeitsdimensionen", section);

    table(
        section,

        ["Dimension", ...entries.map(e => name(e.project))],

        DIMENSIONS.map(dimension => [

            dimension.name,

            ...entries.map(({ project, point }) => {

                const result =
                    dimensionResult(project, point, dimension);

                return score(result.average, 1) +
                    ` (${coverageShort(result.count, result.total)})`;
            })
        ])
    );

    element("h3", `Vergleich aller ${CRITERIA.length} ${symptomsActive() ? "Symptome" : "Kriterien"}`, section);

    table(
        section,

        ["Kriterium", ...entries.map(e => name(e.project))],

        CRITERIA.map(criterion => [

            criterion.name,

            ...entries.map(({ project, point }) =>
                score(development(project, point, criterion))
            )
        ])
    );

    entries.forEach(({ project, point }) => {

        const group = element("section", "", section, "report-section");

        element(
            "h3",
            name(project) + " · " + year(point.year),
            group
        );

        addGraphic(group, project, point, "radar");

        addGraphic(group, project, point, "triangle");
    });

    element(
        "p",
        "Unterschiedliche Ausgangsjahre, Untersuchungszeiträume, Datenabdeckungen und Bewertungsmaßstäbe können die Vergleichbarkeit einschränken.",
        section,
        "method-note"
    );
}

function addBibliography(parent, registry) {

    const section = element(
        "section", "", parent, "report-section compact"
    );

    element("h2", "Quellenverzeichnis", section);

    if (!registry.list.length) {

        element(
            "p",
            "Für diese Untersuchung wurden keine Quellen angegeben.",
            section
        );

        return;
    }

    registry.list.forEach((source, index) => {

        element(
            "p",
            `[${index + 1}] ${source}`,
            section,
            "bibliography-entry"
        );
    });
}

export function createPDFReport(projects, metadata = {}, entries = []) {

    if (!projects.length) {

        throw new Error("Keine Projekte für den Export vorhanden.");
    }

    const report = element("article", "", null, "heff-report");

    const registry = createSourceRegistry();

    addCover(report, projects, metadata);

    addMethodology(report, projects[0]);

    if (entries.length > 1) {

        addComparison(report, entries);
    }

    projects.forEach(project => {

        addProject(report, project, registry);
    });

    if (metadata.summary?.trim()) {

        const section = element(
            "section", "", report, "report-section compact"
        );

        element("h2", "Abschließende Zusammenfassung", section);

        element("p", metadata.summary, section, "note");
    }

    addBibliography(report, registry);

    return report;
}

// PDF-Datei erzeugen und herunterladen (ohne Druckfenster des Browsers).

export async function downloadPDFReport(
    projects,
    metadata = {},
    entries = []
) {

    const report = createPDFReport(
        projects,
        metadata,
        entries
    );

    const blob = await renderReportPdf(report, {
        title: metadata.title || "HEFF-Bericht",
        author: metadata.author || "",
        institution: metadata.institution || ""
    });

    const base = projects.length > 1
        ? "Destinationsvergleich"
        : name(projects[0]);

    downloadBlob(blob, "HEFF-" + safeName(base, "Analyse") + "-Bericht.pdf");
}
