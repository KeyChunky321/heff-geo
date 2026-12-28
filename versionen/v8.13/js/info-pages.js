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

// Anleitung in der gewählten Sprache (i18n.js setzt das lang-Attribut)
const PDF_NAME = {
    en: "HEFF-User-Guide.pdf",
    es: "HEFF-Manual-de-uso.pdf"
}[document.documentElement.lang] ?? "HEFF-Bedienungsanleitung.pdf";
const METHOD_NAME = {
    en: "HEFF-Methodology-Example-Phuket.pdf",
    es: "HEFF-Ejemplo-Phuket.pdf"
}[document.documentElement.lang] ?? "HEFF-Methodik-Beispiel-Phuket.pdf";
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
    nav.setAttribute("aria-label", "Weiterlesen");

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

        nav.replaceChildren(createElement("h2", "Weiterlesen"), list);
        nav.hidden = !list.children.length;
    };

    fill();

    window.addEventListener("heff:class-config", fill);

    content.appendChild(nav);
}

// ----------------------------------------
// Anleitung (mit PDF-Download)
// ----------------------------------------

function showGuide() {

    addHeading(GUIDE.title, 1);

    const lead = createElement("p", GUIDE.subtitle, "page-lead");

    content.appendChild(lead);

    // Download-Schaltfläche: ein gewöhnlicher Link auf die PDF-Datei.
    // Funktioniert auf jedem Webserver, auch nach der Veröffentlichung.

    const download = document.createElement("a");

    download.className = "button button-primary guide-download";
    download.href = "./" + PDF_FILE;
    download.setAttribute("download", PDF_NAME);
    download.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
             stroke="currentColor" stroke-width="1.9"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 4 V15"/><path d="M7 11 L12 16 L17 11"/><path d="M5 20 H19"/>
        </svg>
        <span>Anleitung als PDF herunterladen</span>
    `;

    const actions = document.createElement("div");

    actions.className = "guide-actions";
    actions.appendChild(download);

    const method = download.cloneNode(true);
    method.href = "./downloads/" + METHOD_NAME;
    method.setAttribute("download", METHOD_NAME);
    method.querySelector("span").textContent = "Methodik am Beispiel Phuket (PDF)";
    actions.appendChild(method);
    actions.appendChild(createElement(
        "span",
        "PDF zum Ausdrucken und Offline-Lesen – gleicher Inhalt wie diese Seite",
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

    addHeading("Über das HEFF-Modell", 1);

    addParagraph(
        "Das HEFF-Modell ist ein mehrdimensionales, indikatorengestütztes Bewertungs- und Visualisierungsmodell zur Untersuchung von Tourismusfolgen."
    );

    addHeading("Zielsetzung");

    addParagraph(
        "Das Modell ermöglicht die systematische Untersuchung ökonomischer, ökologischer und sozialer Veränderungen einer Destination."
    );

    addList([
        "Positive und negative Entwicklungen identifizieren",
        "Unterschiedliche Untersuchungsjahre vergleichen",
        "Zielkonflikte zwischen Nachhaltigkeitsdimensionen erkennen",
        "Bewertungen anhand nachvollziehbarer Informationen begründen"
    ]);

    addHeading("Aufbau");

    if (CATEGORY_MODE !== "custom") addParagraph(`Gezeigt wird das aktuelle Kriterien-Set: ${activeSetLabel()}.`);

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

    addHeading("Entwicklungsstand");

    addParagraph(
        "Das HEFF-Modell befindet sich in Entwicklung. Die Methodik ist bislang nicht unabhängig wissenschaftlich validiert."
    );

    addRelated(["methodik.html", "kriterien.html", "grenzen.html", "anleitung.html"]);
}

function showMethodology() {

    addHeading("Methodik", 1);

    addHeading("1. Untersuchungsrahmen");

    addParagraph(
        "Vor der Bewertung müssen die räumliche Abgrenzung der Destination, das Ausgangsjahr und der Untersuchungszeitraum festgelegt werden."
    );

    addHeading("2. Relative Bewertung");

    addParagraph(
        "Das Standardmodell untersucht Veränderungen gegenüber einer gemeinsamen Ausgangssituation. Der Referenzwert 0 bezeichnet keine wesentliche Veränderung."
    );

    addParagraph(
        "Eine positive Entwicklung ist nicht automatisch mit einem absolut nachhaltigen Zustand gleichzusetzen."
    );

    addHeading("3. Bewertungsskala");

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
        "Nicht bewertete Kriterien werden gesondert gekennzeichnet und dürfen nicht mit dem Wert 0 gleichgesetzt werden."
    );

    addHeading("4. Datengrundlage");

    addParagraph(
        "Die Bewertung kann auf quantitativen Daten und qualitativen Informationen beruhen. Quellen, räumliche Bezugsgrößen und Erhebungsmethoden sollten möglichst vergleichbar sein."
    );

    addHeading("5. Zuordnung zum Tourismus");

    addParagraph(
        "Zeitliche Veränderungen allein beweisen keinen ursächlichen Zusammenhang mit dem Tourismus. Andere Einflussfaktoren müssen bei der Begründung berücksichtigt werden."
    );

    addHeading("6. Dimensionswerte");

    addParagraph(
        "Die Dimensionswerte des Nachhaltigkeitsdreiecks werden als arithmetisches Mittel der tatsächlich bewerteten Kriterien berechnet."
    );

    content.appendChild(createElement(
        "div",
        "Dimensionswert = Summe der Bewertungswerte ÷ Anzahl bewerteter Kriterien",
        "method-formula"
    ));

    addParagraph(
        "Alle Kriterien einer Dimension werden gleich gewichtet. Nicht bewertete Kriterien werden nicht in die Berechnung einbezogen."
    );

    addParagraph(
        "Sind in einer Dimension weniger als drei der fünf Kriterien bewertet (beim zweiten Set „Symptome des globalen Wandels“: weniger als drei Symptome), weist das Modell auf eine geringe Datenabdeckung hin (Warnzeichen am Dreieck und Hinweistext). Der Mittelwert wird dann trotzdem berechnet, ist aber nur eingeschränkt aussagekräftig."
    );

    addParagraph(
        "Die Berechnung setzt vereinfachend voraus, dass die Abstände zwischen den Bewertungsstufen vergleichbar sind."
    );

    addHeading("7. Interpretation");

    addParagraph(
        "Das Nachhaltigkeitsdreieck ist eine zusammenfassende Darstellung. Es sollte immer gemeinsam mit den einzelnen Kriterien und ihren Begründungen interpretiert werden."
    );

    addRelated(["kriterien.html", "grenzen.html", "anleitung.html"]);
}

function showCriteria() {

    addHeading("Bewertungskriterien", 1);

    addParagraph(
        CATEGORY_MODE === "custom"
            ? `Die ${CRITERIA.length} Kategorien sind ${DIMENSIONS.length} Gruppen zugeordnet. Öffne eine Kategorie, um ihre Beschreibung einzusehen.`
            : symptomsActive()
                ? `Aktiv ist das Set „${SYMPTOMS_NAME}“ mit ${CRITERIA.length} ausgewählten Symptomen, geordnet nach den drei Nachhaltigkeitsdimensionen. Öffne ein Symptom, um seine Beschreibung, den Hinweis zur Bewertung und Bewertungsbeispiele einzusehen. Darunter stehen die übrigen Symptome des Sets.`
                : "Die 15 Kriterien des Standard-Sets sind den drei Nachhaltigkeitsdimensionen zugeordnet. Öffne ein Kriterium, um seine Definition, mögliche Indikatoren und Bewertungsbeispiele einzusehen."
    );

    if (CATEGORY_MODE !== "custom") {
        addParagraph(`Aktuelles Kriterien-Set: ${activeSetLabel()}. Das Set wählst du im Standardmodell unter „Kriterien-Set“ (oder deine Lehrkraft legt es für die Klasse fest).`);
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

            addHeading(symptomsActive() ? "Weitere Symptome des Sets (nicht ausgewählt)" : `Zweites Set: ${SYMPTOMS_NAME}`);

            addParagraph(
                symptomsActive()
                    ? "Diese Symptome sind für dein Projekt gerade nicht ausgewählt. Bereits eingegebene Bewertungen bleiben gespeichert."
                    : `Alternativ zum Standard-Set kannst du ${SYMPTOMS.length} Symptome des globalen Wandels bewerten und dir die zum Untersuchungsgebiet passenden auswählen. Die Skala und die Berechnung bleiben gleich: +5 ist immer eine starke Verbesserung, −5 eine starke Verschlechterung.`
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

    addHeading("Grenzen des Modells", 1);

    const limitations = [

        ["Subjektivität",
            "Bewertungen können trotz einheitlicher Bewertungsanker unterschiedlich ausfallen."],

        ["Datenverfügbarkeit",
            "Fehlende oder nicht vergleichbare Daten begrenzen die Aussagekraft der Ergebnisse."],

        ["Kausalität",
            "Nicht jede Veränderung einer Destination ist auf den Tourismus zurückzuführen."],

        ["Relative Entwicklung",
            "Eine Verbesserung gegenüber dem Ausgangszustand bedeutet nicht zwangsläufig Nachhaltigkeit."],

        ["Gleichgewichtung",
            "Die gleichmäßige Gewichtung aller Kriterien ist eine methodische Vereinfachung."],

        ["Rechnerischer Ausgleich",
            "Positive und negative Einzelbewertungen können sich im Dimensionsmittel gegenseitig ausgleichen."],

        ["Überschneidungen",
            "Einzelne Kriterien können miteinander zusammenhängen und teilweise dieselben Entwicklungen erfassen."],

        ["Interpolation",
            "Animierte Zwischenwerte sind mathematische Annäherungen und keine tatsächlich erhobenen Bewertungen."],

        ["Wissenschaftliche Validierung",
            "Die Methodik und ihre Bewertungsanker müssen noch systematisch überprüft werden."]
    ];

    limitations.forEach(([title, text]) => {
        addHeading(title, 2);
        addParagraph(text);
    });

    addRelated(["methodik.html", "ueber-das-modell.html", "anleitung.html"]);
}

// ----------------------------------------
// Support
// ----------------------------------------

function showSupport() {

    addHeading("Feedback & Support", 1);

    addParagraph(
        "Dieser Bereich ist für Fragen zur Bedienung, Fehlermeldungen und Verbesserungsvorschläge vorgesehen."
    );

    addParagraph(
        "Eine Kontaktmöglichkeit wird vor der öffentlichen Veröffentlichung ergänzt."
    );

    addHeading("Bei technischen Problemen");

    addList([
        "Sichere dein Projekt als JSON-Datei.",
        "Lade die Website erneut.",
        "Überprüfe, ob dein Browser aktuell ist.",
        "Dokumentiere gegebenenfalls die Fehlermeldung."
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
    support: showSupport
};

const render = PAGES[document.body.dataset.infoPage];

if (content && render) {
    render();
} else if (content) {
    addHeading("Seite nicht gefunden", 1);
    addParagraph("Diese Informationsseite gibt es nicht.");
}
