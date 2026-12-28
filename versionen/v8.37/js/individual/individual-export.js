
import { CRITERIA } from "../criteria.js";

import {
    isValidScore,
    calculateDevelopment
} from "./individual-model.js";

import { scoreText, svgNode } from "./individual-graphics.js";

function download(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function filename(project, extension) {

    const name = (project.destination || "Analyse")
        .replace(/[^\p{L}\p{N}-]+/gu, "-");

    return `HEFF-Individual-${name}.${extension}`;
}

export function exportIndividualProject(project) {

    download(

        new Blob(
            [JSON.stringify(project, null, 2)],
            { type: "application/json" }
        ),

        filename(project, "json")
    );
}

function validYear(value) {

    return value === null || Number.isSafeInteger(value);
}

function normalizeAssessments(data) {

    if (!data || typeof data !== "object") {

        throw new Error("Bewertungsdaten fehlen.");
    }

    return Object.fromEntries(CRITERIA.map(criterion => {

        const a = data[criterion.id];

        if (
            !a ||
            !isValidScore(a.value) ||
            typeof a.situation !== "string" ||
            typeof a.justification !== "string" ||
            !Array.isArray(a.sources) ||
            !a.sources.every(s => typeof s === "string")
        ) {

            throw new Error(
                "Ungültige Bewertung: " + criterion.name
            );
        }

        return [criterion.id, {

            value: a.value,
            situation: a.situation,
            justification: a.justification,
            sources: [...a.sources]
        }];
    }));
}

export async function importIndividualProject(file) {

    if (file.size > 10 * 1024 * 1024) {

        throw new Error("Die Projektdatei ist zu groß.");
    }

    const data = JSON.parse(await file.text());

    if (
        data?.mode !== "individual" ||
        data.version !== 1 ||
        typeof data.destination !== "string" ||
        !validYear(data.baselineYear) ||
        !Array.isArray(data.timepoints) ||
        !data.timepoints.length
    ) {

        throw new Error(
            "Keine gültige HEFF-Individualprojektdatei."
        );
    }

    const ids = new Set();
    const years = new Set();

    const timepoints = data.timepoints.map(point => {

        if (
            typeof point.id !== "string" ||
            !point.id ||
            ids.has(point.id) ||
            !validYear(point.year)
        ) {

            throw new Error("Ungültiger Untersuchungszeitpunkt.");
        }

        ids.add(point.id);

        if (point.year !== null) {

            if (
                years.has(point.year) ||
                (
                    data.baselineYear !== null &&
                    point.year <= data.baselineYear
                )
            ) {

                throw new Error("Ungültige Jahresfolge.");
            }

            years.add(point.year);
        }

        return {

            id: point.id,
            year: point.year,

            title: typeof point.title === "string"
                ? point.title : "",

            assessments: normalizeAssessments(
                point.assessments
            )
        };
    });

    if (!ids.has(data.activeTimepointId)) {

        throw new Error("Aktiver Untersuchungszeitpunkt fehlt.");
    }

    return {

        version: 1,
        mode: "individual",

        id: crypto.randomUUID(),

        destination: data.destination,

        description: typeof data.description === "string"
            ? data.description : "",

        baselineYear: data.baselineYear,

        baselineAssessments: normalizeAssessments(
            data.baselineAssessments
        ),

        timepoints,

        activeTimepointId: data.activeTimepointId,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

// SVG mit weißem Hintergrund vorbereiten

function prepareGraphic(svg, project, subtitle) {

    const clone = svg.cloneNode(true);

    const [x, y, width, height] = svg
        .getAttribute("viewBox")
        .split(/\s+/)
        .map(Number);

    clone.removeAttribute("id");
    clone.removeAttribute("style");

    clone.setAttribute(
        "xmlns",
        "http://www.w3.org/2000/svg"
    );

    clone.setAttribute(
        "viewBox",
        `${x - 20} ${y - 100} ${width + 40} ${height + 120}`
    );

    clone.setAttribute("width", width + 40);
    clone.setAttribute("height", height + 120);

    clone.prepend(svgNode("rect", {

        x: x - 20,
        y: y - 100,
        width: width + 40,
        height: height + 120,
        fill: "#ffffff"
    }));

    clone.appendChild(svgNode("text", {

        x: x + width / 2,
        y: y - 60,
        "text-anchor": "middle",
        "font-size": 25,
        "font-weight": 700,
        fill: "#222222"

    }, project.destination || "HEFF-Individualmodell"));

    clone.appendChild(svgNode("text", {

        x: x + width / 2,
        y: y - 30,
        "text-anchor": "middle",
        "font-size": 16,
        fill: "#555555"

    }, subtitle));

    return clone;
}

export async function exportIndividualGraphic(
    svg,
    project,
    format,
    subtitle
) {

    const prepared = prepareGraphic(svg, project, subtitle);

    const blob = new Blob(

        [new XMLSerializer().serializeToString(prepared)],

        { type: "image/svg+xml;charset=utf-8" }
    );

    if (format === "svg") {

        download(blob, filename(project, "svg"));
        return;
    }

    const url = URL.createObjectURL(blob);

    try {

        const image = new Image();

        await new Promise((resolve, reject) => {

            image.onload = resolve;
            image.onerror = reject;
            image.src = url;
        });

        const canvas = document.createElement("canvas");

        const width = Number(prepared.getAttribute("width"));
        const height = Number(prepared.getAttribute("height"));

        const scale = Math.min(
            2,
            4096 / width,
            4096 / height
        );

        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);

        const context = canvas.getContext("2d");

        context.drawImage(
            image, 0, 0, canvas.width, canvas.height
        );

        const png = await new Promise(resolve => {

            canvas.toBlob(resolve, "image/png");
        });

        if (!png) throw new Error("PNG-Erstellung fehlgeschlagen.");

        download(png, filename(project, "png"));

    } finally {

        URL.revokeObjectURL(url);
    }
}

export function printIndividualReport(project, graphics = []) {

    const report = document.createElement("article");

    report.id = "individual-print-report";

    function add(tag, text, parent = report) {

        const element = document.createElement(tag);

        element.textContent = text;

        parent.appendChild(element);

        return element;
    }

    add("h1", "HEFF – Individualmodell");

    add("h2", project.destination || "Unbenannte Destination");

    add("p", "Ausgangsjahr: " +
        (project.baselineYear ?? "Nicht festgelegt"));

    graphics.forEach(({ svg, subtitle }) => {

        const graphic = prepareGraphic(svg, project, subtitle);

        report.appendChild(graphic);
    });

    add("h2", "Ausgangssituation");

    CRITERIA.forEach(criterion => {

        const a = project.baselineAssessments[criterion.id];

        const section = document.createElement("section");

        report.appendChild(section);

        add("h3", criterion.name + " · " + scoreText(a.value), section);

        if (a.situation) add("p", a.situation, section);

        if (a.justification) add("p", a.justification, section);

        if (a.sources.length) {

            add("p", "Quellen: " + a.sources.join("\n"), section);
        }
    });

    [...project.timepoints]
        .sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity))
        .forEach(point => {

            add("h2", "Untersuchungsjahr: " +
                (point.year ?? "Nicht festgelegt"));

            CRITERIA.forEach(criterion => {

                const a = point.assessments[criterion.id];

                const section = document.createElement("section");

                report.appendChild(section);

                add("h3", criterion.name, section);

                add("p", "Zustand: " + scoreText(a.value), section);

                add("p", "Entwicklung: " + scoreText(
                    calculateDevelopment(project, point, criterion.id)
                ), section);

                if (a.situation) add("p", a.situation, section);

                if (a.justification) add("p", a.justification, section);

                if (a.sources.length) {

                    add("p", "Quellen: " + a.sources.join("\n"), section);
                }
            });
        });

    document.getElementById("individual-print-report")?.remove();

    document.body.appendChild(report);

    window.print();
}
