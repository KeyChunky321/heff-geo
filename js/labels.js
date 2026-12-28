import { createStyleSheet } from "./dom-style.js";

import {
    CRITERIA,
    DIMENSIONS
} from "./criteria.js";

import {
    peekProject
} from "./storage.js";

import {
    MIN_COVERAGE
} from "./model.js";
import { t } from "./t.js";

const SVG_NS =
    "http://www.w3.org/2000/svg";

const CENTER = 400;

const LABEL_RADIUS = 405;

const BASE_RADIUS = 220;

const STEP_SIZE = 30;

// Kurze, verständliche Achsenbeschriftungen

const SHORT_LABELS = {

    E1: [t("criteria.E1.name")],

    E2: [t("labels.valueAdded")],

    E3: [t("labels.economic"), t("labels.structure")],

    E4: [t("labels.infrastructure")],

    E5: [t("labels.prices"), t("labels.income")],

    O1: [t("labels.biodiversity")],

    O2: [t("labels.landUse")],

    O3: [t("labels.resource"), t("labels.use")],

    O4: [t("labels.environmental"), t("labels.pollution")],

    O5: [t("labels.climate"), t("labels.emissions")],

    S1: [t("labels.qualityOfLife")],

    S2: [t("labels.culture"), t("labels.identity")],

    S3: [t("labels.cultural"), t("labels.exchange")],

    S4: [t("labels.social"), t("labels.justice")],

    S5: [t("labels.socialAdjective"), t("labels.cohesion")]
};

// SVG-Element erstellen

function svgElement(
    tag,
    attributes = {}
) {

    const element =
        document.createElementNS(
            SVG_NS,
            tag
        );

    Object.entries(attributes).forEach(
        ([key, value]) => {

            element.setAttribute(
                key,
                value
            );
        }
    );

    return element;
}

// Winkel einer Achse berechnen

function getAngle(index) {

    return (-90 + (index + 0.5) * 360 / CRITERIA.length) *
        Math.PI / 180;
}

// Dimension eines Kriteriums bestimmen

function getDimension(criterion) {

    return DIMENSIONS.find(

        item =>
            item.id === criterion.dimension
    );
}

// Achsenbeschriftungen verbessern

function improveRadarLabels(svg) {

    if (!svg) return;

    const labels = [

        ...svg.querySelectorAll(":scope > text")

    ];

    labels.forEach(label => {

        if (
            label.dataset.improved === "true"
        ) return;

        const first =
            label.firstElementChild;

        if (!first) return;

        const criterionId =
            first.textContent.trim();

        const index = CRITERIA.findIndex(

            item => item.id === criterionId
        );

        if (index === -1) return;

        const criterion =
            CRITERIA[index];

        const dimension =
            getDimension(criterion);

        const angle =
            getAngle(index);

        const cos =
            Math.cos(angle);

        const sin =
            Math.sin(angle);

        const x =
            CENTER + LABEL_RADIUS * cos;

        let y =
            CENTER + LABEL_RADIUS * sin;

        const lines =
            SHORT_LABELS[criterionId] ||
            (criterion.short ? [criterion.short] : [criterion.name]);

        // Beschriftungen oberhalb des Kreises
        // nach oben wachsen lassen.

        if (sin < -0.3) {

            y -= (lines.length - 1) * 19;

            y -= 8;

        } else if (sin > 0.3) {

            y += 15;

        } else {

            y -= (lines.length - 1) * 9;
        }

        const anchor = cos > 0.15

            ? "start"

            : cos < -0.15

                ? "end"

                : "middle";

        label.replaceChildren();

        label.setAttribute("x", x);

        label.setAttribute("y", y);

        label.setAttribute(
            "text-anchor",
            anchor
        );

        label.setAttribute(
            "font-size",
            "16"
        );

        label.setAttribute(
            "font-weight",
            "600"
        );

        label.setAttribute(
            "fill",
            dimension.color
        );

        // Weißer Texthintergrund:
        // Verbindungslinien bleiben hinter
        // den Buchstaben unsichtbar.

        label.setAttribute(
            "stroke",
            "#ffffff"
        );

        label.setAttribute(
            "stroke-width",
            "8"
        );

        label.setAttribute(
            "stroke-linejoin",
            "round"
        );

        label.setAttribute(
            "stroke-linecap",
            "round"
        );

        label.setAttribute(
            "paint-order",
            "stroke fill"
        );

        lines.forEach((line, lineIndex) => {

            const span = svgElement("tspan", {

                x: x,

                dy: lineIndex === 0
                    ? 0
                    : 19
            });

            span.textContent = line;

            label.appendChild(span);
        });

        label.setAttribute(
            "aria-label",
            criterion.name
        );

        label.dataset.criterionId =
            criterionId;

        label.dataset.improved =
            "true";
    });

    // Mehr Platz für Beschriftungen
    // im normalen Kreisdiagramm.

    const viewBox =
        svg.getAttribute("viewBox");

    if (
        viewBox === "-135 -75 1070 950"
    ) {

        svg.setAttribute(

            "viewBox",

            "-190 -110 1180 1020"
        );
    }
}

// Variablennamen aus dem
// Bewertungsbereich entfernen

function improveAssessment() {

    const assessment =
        document.getElementById(
            "assessment"
        );

    if (!assessment) return;

    const paragraph =
        assessment.querySelector("p");

    if (!paragraph) return;

    const oldText =
        paragraph.textContent.trim();

    const newText = oldText.replace(

        /^[EOS][1-5]\s*[·–:\-]?\s*/,

        ""
    );

    if (oldText !== newText) {

        paragraph.textContent = newText;
    }

    const heading =
        assessment.querySelector("h3");

    if (heading) {

        const oldHeading =
            heading.textContent;

        const newHeading =
            oldHeading.replace(

                /^[EOS][1-5]\s*[·–:\-]?\s*/,

                ""
            );

        if (oldHeading !== newHeading) {

            heading.textContent =
                newHeading;
        }
    }
}

// Variablennamen aus der
// Verlaufsanalyse entfernen

function improveChartLabels() {

    document.querySelectorAll(

        "#chart-selection span, " +

        "#chart-details span, " +

        "#development-chart title"

    ).forEach(node => {

        const oldText =
            node.textContent;

        const newText = oldText.replace(

            /^[EOS][1-5]\s*[–-]\s*/,

            ""
        );

        if (oldText !== newText) {

            node.textContent = newText;
        }
    });

    document.querySelectorAll(

        "#development-chart [aria-label]"

    ).forEach(node => {

        const oldLabel =
            node.getAttribute("aria-label");

        const newLabel = oldLabel.replace(

            /^[EOS][1-5]\s*[–-]\s*/,

            ""
        );

        if (oldLabel !== newLabel) {

            node.setAttribute(

                "aria-label",

                newLabel
            );
        }
    });
}

// Verbindungslinien im
// Präsentationsmodus verbessern

function improvePresentationLines() {

    const svg =
        document.getElementById(
            "presentation-radar"
        );

    const presentationView =
        document.getElementById(
            "presentation-view"
        );

    if (
        !svg ||
        !presentationView ||
        presentationView.hidden
    ) return;

    const groups = [

        ...svg.querySelectorAll(":scope > g")

    ];

    const lineLayer = groups.find(

        group =>
            group.querySelector("polyline")
    );

    if (!lineLayer) return;

    if (
        lineLayer.dataset.improved === "true"
    ) return;

    const boxLayer = groups.find(

        group =>
            group.querySelector("rect")
    );

    if (!boxLayer) return;

    const oldLines = [

        ...lineLayer.querySelectorAll(
            "polyline"
        )

    ];

    // Bewertungspunkte des Kreises

    const points = [

        ...svg.querySelectorAll(
            ":scope > circle[cursor='grab']"
        )

    ];

    // Textboxen der Anmerkungen

    const boxes = [

        ...boxLayer.querySelectorAll("rect")

    ];

    if (
        points.length !== CRITERIA.length ||
        boxes.length !== oldLines.length
    ) return;

    const newLayer =
        svgElement("g");

    newLayer.dataset.improved = "true";

    oldLines.forEach((oldLine, index) => {

        const coordinates =
            oldLine.getAttribute("points")

                .trim()

                .split(/\s+/)

                .map(pair =>
                    pair.split(",").map(Number)
                );

        if (coordinates.length < 4) return;

        const startX =
            coordinates[0][0];

        const anchorY =
            coordinates[0][1];

        const endX =
            coordinates[
                coordinates.length - 1
            ][0];

        const endY =
            coordinates[
                coordinates.length - 1
            ][1];

        const isLeft =
            startX < CENTER;

        // Das zugehörige Kriterium anhand
        // der ursprünglichen Achse bestimmen.

        let bestIndex = -1;

        let bestDistance = Infinity;

        CRITERIA.forEach(
            (criterion, criterionIndex) => {

                const angle =
                    getAngle(criterionIndex);

                const left =
                    Math.cos(angle) < 0;

                if (left !== isLeft) return;

                const expectedY =

                    CENTER +

                    395 * Math.sin(angle);

                const distance = Math.abs(

                    expectedY - anchorY
                );

                if (distance < bestDistance) {

                    bestDistance = distance;

                    bestIndex = criterionIndex;
                }
            }
        );

        if (bestIndex === -1) return;

        const point =
            points[bestIndex];

        const criterion =
            CRITERIA[bestIndex];

        const dimension =
            getDimension(criterion);

        const pointX = Number(

            point.getAttribute("cx")
        );

        const pointY = Number(

            point.getAttribute("cy")
        );

        const angle =
            getAngle(bestIndex);

        // Die Linie beginnt direkt am
        // schwarzen Bewertungspunkt.

        const outerX =

            CENTER +

            390 * Math.cos(angle);

        const outerY =

            CENTER +

            390 * Math.sin(angle);

        const laneX = isLeft

            ? -205 - index * 3

            : 1005 + index * 3;

        const path = svgElement("path", {

            d:

                `M ${pointX} ${pointY} ` +

                `L ${outerX} ${outerY} ` +

                `L ${laneX} ${outerY} ` +

                `L ${laneX} ${endY} ` +

                `L ${endX} ${endY}`,

            fill: "none",

            stroke: dimension.color,

            "stroke-width": 2,

            "stroke-opacity": 0.75,

            "stroke-linejoin": "round",

            "stroke-linecap": "round"
        });

        newLayer.appendChild(path);
    });

    // Alte Verbindungslinien ersetzen

    lineLayer.remove();

    // Neue Linien vor den Beschriftungen
    // und Bewertungspunkten einfügen.

    const firstLabel =
        svg.querySelector(":scope > text");

    if (firstLabel) {

        svg.insertBefore(

            newLayer,

            firstLabel
        );

    } else {

        svg.insertBefore(

            newLayer,

            boxLayer
        );
    }

    // Alle Achsenbeschriftungen nach
    // vorne verschieben.

    svg.querySelectorAll(

        ":scope > text"

    ).forEach(label => {

        svg.insertBefore(

            label,

            boxLayer
        );
    });

    // Bewertungspunkte über den Linien
    // sichtbar halten.

    points.forEach(point => {

        svg.insertBefore(

            point,

            boxLayer
        );
    });

    // Textboxen ganz vorne anzeigen.

    svg.appendChild(boxLayer);
}

// Kleine Vollständigkeitsanzeige

const progress =
    document.createElement("div");

progress.id =
    "analysis-progress";

progress.dataset.feature = "progress";

progress.innerHTML = `

    <div class="progress-heading">

        <span>${t("labels.analysisProgress")}</span>

        <strong id="progress-count">
            ${t("labels.ratedCount", { rated: 0, total: CRITERIA.length })}
        </strong>

    </div>

    <div class="progress-track">

        <div id="progress-fill"></div>

    </div>

    <div class="progress-details">

        <span id="progress-justified">
            ${t("labels.justifiedCount", { justified: 0, total: CRITERIA.length })}
        </span>

        <span id="progress-sources">
            ${t("labels.sourcedCount", { sourced: 0, total: CRITERIA.length })}
        </span>
    </div>
    <ul class="progress-dimensions"
        id="progress-dimensions"
        aria-label="${t("labels.progressByDimension")}"></ul>
`;

const diagramPanel =
    document.querySelector(
        ".diagram-panel"
    );

const diagramHeader =
    diagramPanel.querySelector(
        ".diagram-header"
    );

diagramHeader.after(progress);

let lastProgressState = "";

// Fortschritt je Dimension: kleine Balken mit Anzahl bewerteter Kriterien (ab drei von fünf ausreichend)
function renderDimensionProgress(perDimension) {

    const list = document.getElementById("progress-dimensions");

    list.replaceChildren(...DIMENSIONS.map(dimension => {

        const count = perDimension.get(dimension.id) ?? 0;
        const total = CRITERIA.filter(item => item.dimension === dimension.id).length;
        const low = count > 0 && count < MIN_COVERAGE;

        const item = document.createElement("li");
        const label = document.createElement("span");
        const track = document.createElement("span");
        const fill = document.createElement("span");
        const number = document.createElement("strong");

        label.textContent = dimension.name;
        label.className = "progress-dimension-name";

        track.className = "progress-dimension-track";
        track.setAttribute("aria-hidden", "true");

        fill.className = "progress-dimension-fill";
        fill.style.width = (total ? count / total * 100 : 0) + "%";
        fill.style.background = dimension.color;
        track.appendChild(fill);

        number.textContent = `${count}/${total}`;
        number.className = low ? "progress-dimension-low" : "";

        item.append(label, track, number);

        if (low) {
            const hint = document.createElement("span");
            hint.className = "progress-dimension-hint";
            hint.textContent = t("labels.lowDataCoverage");
            item.appendChild(hint);
        }

        return item;
    }));
}

// Fortschritt aktualisieren
function updateProgress() {

    const animationMode =
        document.body.classList.contains(
            "animation-mode"
        );

    progress.hidden = animationMode;

    if (animationMode) return;

    const project =
        peekProject();

    const timepoint =
        project.timepoints.find(

            item =>
                item.id ===
                project.activeTimepointId
        );

    if (!timepoint) return;

    let assessed = 0;
    let justified = 0;
    let sourced = 0;

    // Bewertete Kriterien je Dimension (für die kleinen Balken)
    const perDimension = new Map(DIMENSIONS.map(dimension => [dimension.id, 0]));

    CRITERIA.forEach(criterion => {

        const assessment =
            timepoint.assessments[
                criterion.id
            ];

        if (!assessment) return;

        if (
            Number.isFinite(
                assessment.value
            )
        ) {

            assessed++;
            perDimension.set(
                criterion.dimension,
                (perDimension.get(criterion.dimension) ?? 0) + 1
            );

            if (
                assessment.justification.trim()
            ) {

                justified++;
            }

            if (
                assessment.sources.some(

                    source =>
                        source.trim() !== ""
                )
            ) {

                sourced++;
            }
        }
    });

    const state =
        `${assessed}-${justified}-${sourced}-${[...perDimension.values()].join(".")}`;

    if (state === lastProgressState) {

        return;
    }

    lastProgressState = state;

    const total =
        CRITERIA.length;

    document.getElementById(

        "progress-count"

    ).textContent =

        t("labels.ratedCount", { rated: assessed, total });

    document.getElementById(

        "progress-justified"

    ).textContent =

        t("labels.justifiedCount", { justified, total });

    document.getElementById(

        "progress-sources"

    ).textContent =

        t("labels.sourcedCount", { sourced, total });

    renderDimensionProgress(perDimension);

    const fill =
        document.getElementById(
            "progress-fill"
        );

    fill.style.width =

        (assessed / total * 100) + "%";

    fill.style.background =

        assessed === total

            ? "#29864f"

            : "#5383bb";
}

// Gestaltung der Fortschrittsanzeige

const styles =
    createStyleSheet();

styles.textContent = `

    #analysis-progress {

        margin-top: 16px;

        margin-bottom: 12px;

        padding: 11px 13px;

        background: #f7f8fa;

        border: 1px solid #e7e9ed;

        border-radius: 8px;
    }

    .progress-heading {

        display: flex;

        justify-content: space-between;

        align-items: center;

        gap: 10px;

        font-size: 12px;

        color: #5B6675;
    }

    .progress-heading strong {

        color: #444b54;

        font-weight: 600;
    }

    .progress-track {

        height: 5px;

        background: #e2e5e9;

        border-radius: 10px;

        margin: 8px 0;

        overflow: hidden;
    }

    #progress-fill {

        width: 0;

        height: 100%;

        background: #5383bb;

        border-radius: 10px;

        transition: width 0.2s;
    }

    .progress-details {

        display: flex;

        justify-content: space-between;

        flex-wrap: wrap;

        gap: 5px 12px;

        font-size: 11px;

        color: #5B6675;
    }

    body.animation-mode #analysis-progress {

        display: none !important;
    }

    @media (max-width: 600px) {

        #analysis-progress {

            padding: 9px 10px;
        }

        .progress-heading {

            font-size: 11px;
        }

        .progress-details {

            font-size: 10px;
        }
    }
`;


// Alle Verbesserungen anwenden

function applyImprovements() {

    improveRadarLabels(

        document.getElementById("radar")
    );

    improveRadarLabels(

        document.getElementById(
            "presentation-radar"
        )
    );

    improveAssessment();

    improveChartLabels();

    improvePresentationLines();

    updateProgress();
}

// Änderungen effizient zusammenfassen

let scheduled = false;

function scheduleUpdate() {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {

        scheduled = false;

        applyImprovements();
    });
}

// Automatische Aktualisierung

const observer =
    new MutationObserver(

        scheduleUpdate
    );

observer.observe(

    document.querySelector("main"),

    {

        childList: true,

        subtree: true
    }
);

observer.observe(document.body, {

    attributes: true,

    attributeFilter: ["class"]
});

// Änderungen an Notizen und Quellen

document.addEventListener(

    "input",

    scheduleUpdate
);

document.addEventListener(

    "change",

    scheduleUpdate
);

// Navigation und Projektwechsel

document.addEventListener(

    "click",

    scheduleUpdate
);

// Erste Aktualisierung

applyImprovements();
