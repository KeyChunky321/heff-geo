// Informationsseiten: Anleitung, Über das Modell, Methodik, Kriterien, Grenzen, Support.
// Welche Seite angezeigt wird, steht im HTML: <body data-info-page="methodology">.
// Die Texte stammen unverändert aus dem früheren Seitenmenü (navigation.js);
// die Anleitung kommt aus guide-content.js (gemeinsame Quelle mit dem PDF).

import {
    CRITERIA,
    DIMENSIONS,
    CATEGORY_MODE,
    readableColor
} from "./criteria.js";

import { SYMPTOMS, SYMPTOMS_NAME, SYMPTOMS_NOTE } from "./symptoms.js";
import { activeSetLabel, symptomsActive } from "./model.js";

import {
    SCORE_LABELS,
    createCriterionGuide,
    createElement,
    formatScore
} from "./methodology.js";

import { GUIDE } from "./guide-content.js";

import {
    guideSectionsToHtml,
    guideTocToHtml
} from "./guide-render.js";

import { pageName } from "./site-map.js";
import { hiddenPageFiles } from "./class-config.js";
import { t, language } from "./t.js";

// Anleitung in der gewählten Sprache (Sprachwahl aus js/t.js)
const PDF_NAME = {
    en: "HEFF-User-Guide.pdf",
    es: "HEFF-Manual-de-uso.pdf"
}[language()] ?? "HEFF-Bedienungsanleitung.pdf"; // i18n-ok: Dateiname der fertigen PDF
const METHOD_NAME = {
    en: "HEFF-Methodology-Example-Phuket.pdf",
    es: "HEFF-Ejemplo-Phuket.pdf"
}[language()] ?? "HEFF-Methodik-Beispiel-Phuket.pdf"; // i18n-ok: Dateiname der fertigen PDF
const MATERIAL_NAME = {
    en: "HEFF-Teaching-Material.pdf",
    es: "HEFF-Material-didactico.pdf"
}[language()] ?? "HEFF-Unterrichtsmaterial.pdf"; // i18n-ok: Dateiname der fertigen PDF
const PDF_FILE = "downloads/" + PDF_NAME;

const content = document.getElementById("info-content");

// ----------------------------------------
// Bausteine
// ----------------------------------------

function addHeading(text, level = 2) {
    content.appendChild(createElement("h" + level, text));
}

function addParagraph(text) {
    content.appendChild(createElement("p", text));
}

function addList(items, ordered = false) {

    const list = document.createElement(ordered ? "ol" : "ul");

    items.forEach(item => list.appendChild(createElement("li", item)));

    content.appendChild(list);
}

// „Weiterlesen“: Links zu inhaltlich passenden Seiten.

function addRelated(files) {

    const nav = document.createElement("nav");

    nav.className = "related-pages";
    nav.setAttribute("aria-label", t("info.readMore"));

    // Seiten, die die Lehrkraft für die Klasse ausgeblendet hat, werden nicht verlinkt (sonst führt der Link ins Leere).
    // Bei einer Änderung der Klassen-Einstellungen wird die Liste neu aufgebaut.
    const fill = () => {

        const hidden = hiddenPageFiles();
        const list = document.createElement("ul");

        files.filter(file => !hidden.includes(file)).forEach(file => {

            const item = document.createElement("li");
            const link = document.createElement("a");

            link.href = "./" + file;
            link.textContent = pageName(file);

            item.appendChild(link);
            list.appendChild(item);
        });

        nav.replaceChildren(createElement("h2", t("info.readMore")), list);
        nav.hidden = !list.children.length;
    };

    fill();

    window.addEventListener("heff:class-config", fill);

    content.appendChild(nav);
}

// Download-Schaltfläche: ein gewöhnlicher Link auf die PDF-Datei.
// Funktioniert auf jedem Webserver, auch nach der Veröffentlichung.

function downloadLink(file, name, text) {

    const link = document.createElement("a");

    link.className = "button button-primary guide-download";
    link.href = "./" + file;
    link.setAttribute("download", name);
    link.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
             stroke="currentColor" stroke-width="1.9"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 4 V15"/><path d="M7 11 L12 16 L17 11"/><path d="M5 20 H19"/>
        </svg>
        <span></span>
    `;
    link.querySelector("span").textContent = text;

    return link;
}

// ----------------------------------------
// Anleitung (mit PDF-Download)
// ----------------------------------------

function showGuide() {

    addHeading(GUIDE.title, 1);

    const lead = createElement("p", GUIDE.subtitle, "page-lead");

    content.appendChild(lead);

    const download = downloadLink(PDF_FILE, PDF_NAME, t("infoPages.downloadGuide"));

    const actions = document.createElement("div");

    actions.className = "guide-actions";
    actions.appendChild(download);

    actions.appendChild(downloadLink("downloads/" + METHOD_NAME, METHOD_NAME, t("info.methodExamplePdf")));
    actions.appendChild(createElement(
        "span",
        t("info.offlineReading"),
        "guide-actions-note"
    ));

    content.appendChild(actions);

    const vars = { criteriaCount: CRITERIA.length };

    const body = document.createElement("div");

    body.innerHTML =
        guideTocToHtml(GUIDE, vars) +
        guideSectionsToHtml(GUIDE, vars);

    content.append(...body.childNodes);

    addRelated([
        "methodik.html",
        "kriterien.html",
        "grenzen.html",
        "support.html"
    ]);
}

// ----------------------------------------
// Hintergrund
// ----------------------------------------

function showAbout() {

    addHeading(t("pages.about.name"), 1);

    addParagraph(
        t("info.aboutModel")
    );

    addHeading(t("info.objective"));

    addParagraph(
        t("info.aboutSystematic")
    );

    addList([
        t("info.goalIdentifyChanges"),
        t("info.goalCompareYears"),
        t("info.goalTradeOffs"),
        t("info.goalTraceable")
    ]);

    addHeading(t("info.structure"));

    if (CATEGORY_MODE !== "custom") addParagraph(t("info.currentSetShown", { activeSetLabel: activeSetLabel() }));

    DIMENSIONS.forEach(dimension => {

        const heading = createElement("h3", dimension.name);

        heading.style.color = readableColor(dimension.color);

        content.appendChild(heading);

        addList(
            CRITERIA
                .filter(item => item.dimension === dimension.id)
                .map(item => item.name)
        );
    });

    addHeading(t("info.developmentStatus"));

    addParagraph(
        t("info.underDevelopment")
    );

    addRelated(["methodik.html", "kriterien.html", "grenzen.html", "anleitung.html"]);
}

function showMethodology() {

    addHeading(t("pages.method.name"), 1);

    addHeading(t("info.frameworkHeading"));

    addParagraph(
        t("info.frameworkText")
    );

    addHeading(t("info.relativeHeading"));

    addParagraph(
        t("info.relativeText")
    );

    addParagraph(
        t("info.positiveNotSustainable")
    );

    addHeading(t("info.scaleHeading"));

    const table = document.createElement("table");

    table.className = "method-anchor-table";

    for (let value = 5; value >= -5; value--) {

        const row = document.createElement("tr");

        const score = createElement("td", formatScore(value));

        score.className = value > 0
            ? "positive"
            : value < 0
                ? "negative"
                : "neutral";

        row.append(score, createElement("td", SCORE_LABELS[value]));

        table.appendChild(row);
    }

    content.appendChild(table);

    addParagraph(
        t("info.unratedSeparate")
    );

    addHeading(t("info.dataHeading"));

    addParagraph(
        t("info.dataText")
    );

    addHeading(t("info.attributionHeading"));

    addParagraph(
        t("info.attributionText")
    );

    addHeading(t("info.dimensionHeading"));

    addParagraph(
        t("info.dimensionText")
    );

    content.appendChild(createElement(
        "div",
        t("info.dimensionFormula"),
        "method-formula"
    ));

    addParagraph(
        t("info.weightingExplained")
    );

    addParagraph(
        t("info.lowCoverageText")
    );

    addParagraph(
        t("info.simplifyingAssumption")
    );

    addHeading(t("info.interpretationHeading"));

    addParagraph(
        t("info.triangleSummary")
    );

    addRelated(["kriterien.html", "grenzen.html", "anleitung.html"]);
}

function showCriteria() {

    addHeading(t("pages.criteria.name"), 1);

    addParagraph(
        CATEGORY_MODE === "custom"
            ? t("info.categoryOverview", { CRITERIA: CRITERIA.length, DIMENSIONS: DIMENSIONS.length })
            : symptomsActive()
                ? t("info.activeSet", { SYMPTOMS_NAME: SYMPTOMS_NAME, CRITERIA: CRITERIA.length })
                : t("info.standardCriteriaAre")
    );

    if (CATEGORY_MODE !== "custom") {
        addParagraph(t("info.currentSet", { activeSetLabel: activeSetLabel() }));
    }

    DIMENSIONS.forEach(dimension => {

        const heading = createElement("h2", dimension.name);

        heading.style.color = readableColor(dimension.color);

        content.appendChild(heading);

        CRITERIA
            .filter(item => item.dimension === dimension.id)
            .forEach(criterion => {

                const details = document.createElement("details");

                details.className = "method-criterion-details";

                details.append(
                    createElement("summary", criterion.name),
                    createCriterionGuide(criterion.id, 3)
                );

                content.appendChild(details);
            });
    });

    // Zweites Set: Symptome des globalen Wandels (nur Symptome, ohne Zuordnung zu Syndromen)
    if (CATEGORY_MODE !== "custom") {

        const chosen = new Set(CRITERIA.map(item => item.id));
        const rest = symptomsActive() ? SYMPTOMS.filter(item => !chosen.has(item.id)) : SYMPTOMS;

        if (rest.length) {

            addHeading(symptomsActive() ? t("info.furtherSymptoms") : `Zweites Set: ${SYMPTOMS_NAME}`);

            addParagraph(
                symptomsActive()
                    ? t("info.hiddenSymptoms")
                    : t("info.alternativeSet", { SYMPTOMS: SYMPTOMS.length })
            );

            addParagraph(SYMPTOMS_NOTE);

            DIMENSIONS.forEach(dimension => {

                const items = rest.filter(item => item.dimension === dimension.id);

                if (!items.length) return;

                const heading = createElement("h3", dimension.name);

                heading.style.color = readableColor(dimension.color);
                content.appendChild(heading);

                items.forEach(symptom => {

                    const details = document.createElement("details");

                    details.className = "method-criterion-details";
                    details.append(createElement("summary", symptom.name), createCriterionGuide(symptom.id, 4));
                    content.appendChild(details);
                });
            });
        }
    }

    addRelated(["methodik.html", "grenzen.html", "anleitung.html"]);
}

function showLimitations() {

    addHeading(t("pages.limits.name"), 1);

    const limitations = [

        [t("info.subjectivity"),
            t("info.limitSubjective")],

        [t("info.dataAvailability"),
            t("info.limitMissingData")],

        [t("info.causality"),
            t("info.limitNotAllTourism")],

        [t("info.relativeDevelopment"),
            t("info.limitImprovement")],

        [t("info.equalWeighting"),
            t("info.limitWeighting")],

        [t("info.arithmeticOffsetting"),
            t("info.limitOffsetting")],

        [t("info.overlaps"),
            t("info.limitInterdependence")],

        [t("info.interpolation"),
            t("info.limitInterpolation")],

        [t("info.scientificValidation"),
            t("info.limitValidation")]
    ];

    limitations.forEach(([title, text]) => {
        addHeading(title, 2);
        addParagraph(text);
    });

    addRelated(["methodik.html", "ueber-das-modell.html", "anleitung.html"]);
}

// ----------------------------------------
// Für Lehrkräfte: Unterrichtsmaterial und erste Schritte
// ----------------------------------------

function showTeachers() {

    addHeading(t("pages.teachers.name"), 1);
    content.appendChild(createElement("p", t("teachersPage.lead"), "page-lead"));

    addHeading(t("teachersPage.material"));

    const actions = document.createElement("div");

    actions.className = "guide-actions";
    actions.append(
        downloadLink("downloads/" + MATERIAL_NAME, MATERIAL_NAME, t("teachersPage.download")),
        createElement("span", t("teachersPage.printNote"), "guide-actions-note")
    );
    content.appendChild(actions);

    addList([
        t("teachersPage.partAssignment"),
        t("teachersPage.partSchedule"),
        t("teachersPage.partGrid")
    ]);

    addParagraph(t("teachersPage.adapt"));

    addHeading(t("teachersPage.firstSteps"));

    addList([
        t("teachersPage.stepExample"),
        t("teachersPage.stepChoose"),
        t("teachersPage.stepSaveFile"),
        t("teachersPage.stepExport")
    ], true);

    addHeading(t("teachersPage.classes"));
    addParagraph(t("teachersPage.classesText"));

    const area = document.createElement("a");

    area.className = "button";
    area.href = "./admin.html";
    area.textContent = t("teachersPage.openArea");
    content.appendChild(area);

    addRelated(["anleitung.html", "methodik.html", "kriterien.html", "datenschutz.html"]);
}

// ----------------------------------------
// Support
// ----------------------------------------

function showSupport() {

    addHeading(t("pages.support.name"), 1);

    addParagraph(
        t("info.supportScope")
    );

    addParagraph(
        t("info.contactPending")
    );

    addHeading(t("info.technicalProblems"));

    addList([
        t("info.tipBackup"),
        t("info.reloadTheWebsite"),
        t("info.tipBrowser"),
        t("info.tipErrorMessage")
    ]);

    addRelated(["anleitung.html", "impressum.html", "datenschutz.html"]);
}

// ----------------------------------------

const PAGES = {
    guide: showGuide,
    about: showAbout,
    methodology: showMethodology,
    criteria: showCriteria,
    limitations: showLimitations,
    teachers: showTeachers,
    support: showSupport
};

const render = PAGES[document.body.dataset.infoPage];

if (content && render) {
    render();
} else if (content) {
    addHeading(t("info.pageNotFound"), 1);
    addParagraph(t("info.pageMissing"));
}
