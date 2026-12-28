// Prüfliste vor dem Export: zeigt je Untersuchungsjahr, was noch fehlt (Bewertung, Begründung, Quellen)
// und wo die Datenabdeckung gering ist. Sie ist ein Hinweis; exportiert werden kann immer.

import { CRITERIA, DIMENSIONS } from "./criteria.js";
import { calculateAllDimensions, hasLowCoverage } from "./model.js";

const create = (tag, text, parent, className) => {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className;
    parent?.appendChild(node);
    return node;
};

const hasText = value => typeof value === "string" && value.trim() !== "";

// Auswertung eines Zeitpunkts: Listen der Kriterien mit fehlenden Angaben.

export function checkTimepoint(timepoint) {

    const missing = { value: [], justification: [], sources: [] };

    CRITERIA.forEach(criterion => {

        const assessment = timepoint.assessments?.[criterion.id];

        if (!Number.isInteger(assessment?.value)) {
            missing.value.push(criterion.name);
            return;
        }

        // Zweideutige Symptome brauchen eine Begründung, weil die Richtung der Verbesserung offen ist (die Zähler bleiben gleich).
        if (!hasText(assessment.justification)) missing.justification.push(criterion.ambiguous ? `${criterion.name} (zweideutig: Begründung nötig)` : criterion.name);
        if (!(assessment.sources ?? []).some(hasText)) missing.sources.push(criterion.name);
    });

    const total = CRITERIA.length;

    return {
        missing,
        rated: total - missing.value.length,
        justified: total - missing.value.length - missing.justification.length,
        sourced: total - missing.value.length - missing.sources.length,
        total,
        low: calculateAllDimensions(timepoint).filter(hasLowCoverage),
        complete: !missing.value.length && !missing.justification.length && !missing.sources.length
    };
}

// DOM der Prüfliste für ein oder mehrere Projekte.

export function createChecklist(projects) {

    const section = document.createElement("section");

    section.className = "heff-pdf-checklist";
    section.setAttribute("aria-labelledby", "heff-pdf-check-title");

    create("h3", "Prüfliste vor dem Export", section).id = "heff-pdf-check-title";

    const sorted = project => [...project.timepoints].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));

    let open = 0;

    projects.forEach(project => {

        if (projects.length > 1) create("h4", project.destination?.trim() || "Unbenannte Destination", section);

        const list = create("ul", null, section, "heff-pdf-check-list");

        sorted(project).forEach(timepoint => {

            const result = checkTimepoint(timepoint);
            const item = create("li", null, list, result.complete && !result.low.length ? "heff-check-ok" : "heff-check-open");

            const label = timepoint.year ?? "Ohne Jahreszahl";

            create("strong", String(label), item);
            create("span", ` – ${result.rated}/${result.total} bewertet, ${result.justified}/${result.total} begründet, ${result.sourced}/${result.total} mit Quellen`, item);

            const details = [
                ["Nicht bewertet", result.missing.value],
                ["Ohne Begründung", result.missing.justification],
                ["Ohne Quellen", result.missing.sources]
            ].filter(([, names]) => names.length);

            if (result.low.length) {
                details.push(["Geringe Datenabdeckung", result.low.map(r => `${r.name} (${r.assessed}/${r.total})`)]);
            }

            if (!details.length) {
                create("span", " ✓ vollständig", item, "heff-check-done");
                return;
            }

            open += details.length;

            const box = create("details", null, item);

            create("summary", `Offene Punkte (${details.reduce((sum, [, names]) => sum + names.length, 0)})`, box);

            const inner = create("ul", null, box);

            details.forEach(([title, names]) => create("li", `${title}: ${names.join(", ")}`, inner));
        });
    });

    create("p", open
        ? "Die Punkte sind nur ein Hinweis. Das PDF kann trotzdem erstellt werden."
        : "Alles vollständig: Es fehlen keine Bewertungen, Begründungen oder Quellen.",
        section, "heff-check-summary");

    return section;
}

// Zuordnung: Dimension → Name (für andere Module)
export const dimensionName = id => DIMENSIONS.find(dimension => dimension.id === id)?.name ?? id;
