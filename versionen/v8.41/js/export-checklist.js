// Prüfliste vor dem Export: zeigt je Untersuchungsjahr, was noch fehlt (Bewertung, Begründung, Quellen)
// und wo die Datenabdeckung gering ist. Sie ist ein Hinweis; exportiert werden kann immer.

import { CRITERIA, DIMENSIONS } from "./criteria.js";
import { calculateAllDimensions, hasLowCoverage } from "./model.js";
import { t } from "./t.js";

const create = (tag, text, parent, className) => {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className;
    parent?.appendChild(node);
    return node;
};

const hasText = value => typeof value === "string" && value.trim() !== "";

// Prüfung eines Zeitpunkts: Listen der Kriterien mit fehlenden Angaben.

export function checkTimepoint(timepoint) {

    const missing = { value: [], justification: [], sources: [] };

    CRITERIA.forEach(criterion => {

        const assessment = timepoint.assessments?.[criterion.id];

        if (!Number.isInteger(assessment?.value)) {
            missing.value.push(criterion.name);
            return;
        }

        // Zweideutige Symptome brauchen eine Begründung, weil die Richtung der Verbesserung offen ist (die Zähler bleiben gleich).
        if (!hasText(assessment.justification)) missing.justification.push(criterion.ambiguous ? t("checklist.ambiguousNeedsReason", { criterion: criterion.name }) : criterion.name);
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

    create("h3", t("checklist.checklistBeforeExport"), section).id = "heff-pdf-check-title";

    const sorted = project => [...project.timepoints].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));

    let open = 0;

    projects.forEach(project => {

        if (projects.length > 1) create("h4", project.destination?.trim() || t("chart.unnamedDestination"), section);

        const list = create("ul", null, section, "heff-pdf-check-list");

        sorted(project).forEach(timepoint => {

            const result = checkTimepoint(timepoint);
            const item = create("li", null, list, result.complete && !result.low.length ? "heff-check-ok" : "heff-check-open");

            const label = timepoint.year ?? t("timeline.noYear");

            create("strong", String(label), item);
            create("span", ` ${t("checklist.summary", { rated: result.rated, justified: result.justified, sourced: result.sourced, total: result.total })}`, item);

            const details = [
                [t("design.notRated"), result.missing.value],
                [t("checklist.withoutJustification"), result.missing.justification],
                [t("checklist.noSources"), result.missing.sources]
            ].filter(([, names]) => names.length);

            if (result.low.length) {
                details.push([t("checklist.lowDataCoverage"), result.low.map(r => `${r.name} (${r.assessed}/${r.total})`)]);
            }

            if (!details.length) {
                create("span", ` ${t("checklist.complete")}`, item, "heff-check-done");
                return;
            }

            open += details.length;

            const box = create("details", null, item);

            create("summary", t("checklist.openItems", { names: details.reduce((sum, [, names]) => sum + names.length, 0) }), box);

            const inner = create("ul", null, box);

            details.forEach(([title, names]) => create("li", `${title}: ${names.join(", ")}`, inner));
        });
    });

    create("p", open
        ? t("checklist.hintOnly")
        : t("checklist.allComplete"),
        section, "heff-check-summary");

    return section;
}

