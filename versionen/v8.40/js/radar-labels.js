// Achsenbeschriftungen des Netzdiagramms mit Kurznamen, dazu eine Fassung mit Namen für Vollbild und Export:
// Auf schmalen Bildschirmen stehen im Diagramm nur Nummern oder Kennungen (js/radar.js).

import {
    CRITERIA,
    DIMENSIONS
} from "./criteria.js";

import { redrawRadar } from "./radar.js";
import { t } from "./t.js";

const SVG_NS =
    "http://www.w3.org/2000/svg";

export const CENTER = 400;

const LABEL_RADIUS = 405;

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

export function svgElement(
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

export function getAngle(index) {

    return (-90 + (index + 0.5) * 360 / CRITERIA.length) *
        Math.PI / 180;
}

// Dimension eines Kriteriums bestimmen

export function getDimension(criterion) {

    return DIMENSIONS.find(

        item =>
            item.id === criterion.dimension
    );
}

// Achsenbeschriftungen verbessern

export function improveRadarLabels(svg) {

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

// Netzdiagramm mit ausgeschriebenen Namen: Zeigt das Original nur Nummern oder Kennungen, entsteht eine eigene
// Zeichnung (nicht im Dokument), sonst kommt das Original zurück.
export function radarWithNames(svg) {

    if (!["numbers", "codes"].includes(svg?.dataset?.labels)) return svg;

    const copy = document.createElementNS(SVG_NS, "svg");

    if (!redrawRadar(svg, copy)) return svg;

    improveRadarLabels(copy);

    return copy;
}
