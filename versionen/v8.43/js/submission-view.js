// Lehrkräfte-Bereich: eine Abgabe ansehen, ohne sie herunterzuladen. Nur Anzeige: Die Abgabe und das eigene Projekt
// der Lehrkraft im Browser bleiben unverändert. Alle Inhalte stammen von Schülerinnen und Schülern und werden nur als
// Text eingesetzt (textContent), nie als HTML.

import { STANDARD_CRITERIA, criteriaSetOf } from "./criteria.js";
import { createChart, drawChart, format } from "./group-compare.js";
import { SET_SYMPTOMS, symptomCriteria } from "./symptoms.js";
import { t } from "./t.js";

function create(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent?.appendChild(node);
    return node;
}

export function openSubmission(name, project) {

    const { set, selection } = criteriaSetOf(project);
    const criteria = set === SET_SYMPTOMS ? symptomCriteria(selection) : STANDARD_CRITERIA;
    const points = [...project.timepoints].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));

    const dialog = create("dialog", "heff-tool-dialog submission-dialog", document.body);
    const heading = create("div", "heff-tool-heading", dialog);
    const title = create("h2", null, heading, `${name} · ${project.destination || t("teacher.destinationMissing")}`);
    const close = create("button", null, heading, t("teacher.close"));

    title.id = "submission-title";
    dialog.setAttribute("aria-labelledby", title.id);
    close.type = "button";
    close.addEventListener("click", () => dialog.close());

    const body = create("div", "submission-body", dialog);

    create("p", "muted", body, t("teacher.readOnlyCopy"));
    if (project.description) create("p", null, body, project.description);

    // Untersuchungsjahr: das letzte ist vorgewählt
    const label = create("label", "submission-year", body, `${t("timeline.studyYear")} `);
    const year = create("select", null, label);

    points.forEach((point, index) => year.add(new Option(point.year ?? t("timeline.noYear"), index, false, index === points.length - 1)));

    if (project.baselineYear != null) create("p", "muted", body, `${t("timeline.baselineYear")}: ${project.baselineYear}`);

    const chart = createChart(body, t("graphics.radarChart"));

    create("p", "muted", body, t("groupCompare.ringIsZero"));

    const table = create("table", "compare-table", create("div", "compare-scroll", body));

    function show() {

        const { assessments = {} } = points[year.value];
        const valueOf = id => Number.isFinite(assessments[id]?.value) ? assessments[id].value : null;

        drawChart(chart, [{ values: criteria.map(({ id }) => valueOf(id)), color: "#1f6fb4" }], criteria);

        table.replaceChildren();

        const head = create("tr", null, create("thead", null, table));

        [t("groupCompare.criterionNumber"), t("rating.rating"), t("pdf.initialSituation"), t("pdf.situation"), t("pdf.justification"), t("home.sources")]
            .forEach(text => { create("th", null, head, text).scope = "col"; });

        const rows = create("tbody", null, table);

        criteria.forEach((criterion, index) => {

            const entry = assessments[criterion.id] ?? {};
            const row = create("tr", null, rows);

            create("th", null, row, `${index + 1}. ${criterion.name}`).scope = "row";
            create("td", "submission-score", row, format(valueOf(criterion.id)));
            create("td", null, row, project.baselineNotes?.[criterion.id] ?? "");
            create("td", null, row, entry.situation ?? "");
            create("td", null, row, entry.justification ?? "");
            create("td", null, row, (entry.sources ?? []).join("\n"));
        });
    }

    year.addEventListener("change", show);
    show();

    dialog.addEventListener("close", () => dialog.remove());
    dialog.showModal();
}
