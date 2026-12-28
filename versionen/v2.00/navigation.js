
import { CRITERIA, DIMENSIONS,
    CATEGORY_MODE
} from "./criteria.js";

import {
    SCORE_LABELS,
    createCriterionGuide,
    createElement,
    formatScore
} from "./methodology.js";

// ========================================
// HAUPTMENÜ
// ========================================

const header = document.querySelector(".header");
const brand = header.querySelector(".brand");

const menuButton = document.createElement("button");

menuButton.id = "main-menu-button";
menuButton.type = "button";

menuButton.setAttribute("aria-label", "Hauptmenü öffnen");
menuButton.setAttribute("aria-expanded", "false");
menuButton.setAttribute("aria-controls", "main-menu");

menuButton.innerHTML = `
    <svg viewBox="0 0 24 24"
         width="25"
         height="25"
         fill="none"
         stroke="currentColor"
         stroke-width="1.8"
         stroke-linecap="round"
         aria-hidden="true">

        <path d="M4 6 H20"/>
        <path d="M4 12 H20"/>
        <path d="M4 18 H20"/>

    </svg>
`;

brand.before(menuButton);

// Seitliches Menü

const menu = document.createElement("dialog");

menu.id = "main-menu";

menu.setAttribute("aria-label", "Hauptnavigation");

menu.innerHTML = `
    <div class="menu-heading">

        <div class="menu-brand">HEFF</div>

        <button id="main-menu-close"
                type="button"
                aria-label="Menü schließen">
            ×
        </button>

    </div>

    <div class="menu-caption">
        ANWENDUNG
    </div>

    <button data-page="model">
        Modell
    </button>

    <button data-page="instructions">
        Bedienungsanleitung
    </button>

    <div class="menu-caption">
        HINTERGRUND
    </div>

    <button data-page="about">
        Über das HEFF-Modell
    </button>

    <button data-page="methodology">
        Methodik
    </button>

    <button data-page="criteria">
        Bewertungskriterien
    </button>

    <button data-page="limitations">
        Grenzen des Modells
    </button>

    <div class="menu-caption">
        WEITERES
    </div>

    <button data-page="support">
        Feedback & Support
    </button>

    <button data-page="language">
        Sprache
    </button>

    <button data-page="legal">
        Impressum & Datenschutz
    </button>

    <div class="menu-footer">
        HEFF-Modell<br>
        Entwicklungsversion
    </div>
`;

document.body.appendChild(menu);

function openMenu() {

    if (menu.open) return;

    menu.showModal();

    menuButton.setAttribute(
        "aria-expanded",
        "true"
    );
}

function closeMenu() {

    if (menu.open) {
        menu.close();
    }
}

menuButton.addEventListener("click", openMenu);

menu.querySelector("#main-menu-close")
    .addEventListener("click", closeMenu);

menu.addEventListener("close", () => {

    menuButton.setAttribute(
        "aria-expanded",
        "false"
    );
});

menu.addEventListener("click", event => {

    if (event.target !== menu) return;

    const rect = menu.getBoundingClientRect();

    if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
    ) {
        closeMenu();
    }
});

// ========================================
// INFORMATIONSSEITEN
// ========================================

const infoDialog = document.createElement("dialog");

infoDialog.id = "heff-info-dialog";

infoDialog.innerHTML = `
    <div class="info-dialog-header">

        <div class="info-brand">
            HEFF
        </div>

        <button id="info-close"
                type="button"
                aria-label="Informationsseite schließen">
            ×
        </button>

    </div>

    <article id="heff-info-content"></article>

    <div class="info-dialog-footer">

        <button id="info-back"
                type="button">
            Zurück zum Modell
        </button>

    </div>
`;

document.body.appendChild(infoDialog);

const infoContent = infoDialog.querySelector(
    "#heff-info-content"
);

infoDialog.querySelector("#info-close")
    .addEventListener("click", () => infoDialog.close());

infoDialog.querySelector("#info-back")
    .addEventListener("click", () => infoDialog.close());

function addHeading(text, level = 2) {

    infoContent.appendChild(
        createElement("h" + level, text)
    );
}

function addParagraph(text) {

    infoContent.appendChild(
        createElement("p", text)
    );
}

function addList(items, ordered = false) {

    const list = document.createElement(
        ordered ? "ol" : "ul"
    );

    items.forEach(item => {

        list.appendChild(
            createElement("li", item)
        );
    });

    infoContent.appendChild(list);
}

// Über das Modell

function showAbout() {

    addHeading("Über das HEFF-Modell", 1);

    addParagraph(
        "Das HEFF-Modell ist ein mehrdimensionales, indikatorengestütztes Bewertungs- und Visualisierungsmodell zur Untersuchung von Tourismusfolgen."
    );

    addHeading("Zielsetzung");

    addParagraph(
        "Das Modell ermöglicht die systematische Untersuchung ökonomischer, ökologischer und soziokultureller Veränderungen einer Destination."
    );

    addList([
        "Positive und negative Entwicklungen identifizieren",
        "Unterschiedliche Untersuchungsjahre vergleichen",
        "Zielkonflikte zwischen Nachhaltigkeitsdimensionen erkennen",
        "Bewertungen anhand nachvollziehbarer Informationen begründen"
    ]);

    addHeading("Aufbau");

    DIMENSIONS.forEach(dimension => {

        const heading = createElement(
            "h3",
            dimension.name
        );

        heading.style.color = dimension.color;

        infoContent.appendChild(heading);

        addList(
            CRITERIA
                .filter(item =>
                    item.dimension === dimension.id
                )
                .map(item => item.name)
        );
    });

    addHeading("Entwicklungsstand");

    addParagraph(
        "Das HEFF-Modell befindet sich in Entwicklung. Die Methodik ist bislang nicht unabhängig wissenschaftlich validiert."
    );
}

// Bedienungsanleitung

function showInstructions() {

    addHeading("Bedienungsanleitung", 1);

    addHeading("Eine Analyse erstellen");

    addList([

        "Trage den Namen der Destination ein.",

        "Lege ein geeignetes Ausgangsjahr fest.",

        "Bestimme das Untersuchungsjahr.",

        `Wähle eines der ${CRITERIA.length} Bewertungskriterien aus.`,

        "Untersuche die Ausgangssituation und die Situation im Untersuchungsjahr.",

        "Lege einen Bewertungswert zwischen −5 und +5 fest.",

        "Begründe deine Bewertung und dokumentiere deine Quellen.",

        "Wiederhole diesen Vorgang für die übrigen Kriterien."

    ], true);

    addHeading("Zeitliche Entwicklung");

    addParagraph(
        "Über die Zeitachsenfunktion können weitere Untersuchungsjahre ergänzt werden. Im Animationsmodus und in der Verlaufsanalyse lassen sich die Entwicklungen visualisieren."
    );

    addHeading("Präsentationsmodus");

    addParagraph(
        "Im Präsentationsmodus kannst du deine Anmerkungen direkt mit dem HEFF-Diagramm verbinden. Vorhandene Notizen werden automatisch angezeigt und können individuell ausgeblendet werden."
    );

    addHeading("Projekte speichern");

    addParagraph(
        "Dein Projekt wird lokal im Browser gespeichert. Über Projekt speichern kannst du zusätzlich eine JSON-Datei sichern und später wieder öffnen."
    );

    addHeading("Darstellungen exportieren");

    addParagraph(
        "Über Darstellung exportieren kannst du Diagramme als PNG oder SVG speichern und PDF-Dokumente über die Druckfunktion des Browsers erstellen."
    );

    addHeading("Bewertungshilfe");

    addParagraph(
        "Über das Informationssymbol im Bewertungsbereich erhältst du passende Indikatoren, Bewertungsbeispiele und Vorschläge für Datenquellen."
    );
}

// Wissenschaftliche Methodik

function showMethodology() {

    addHeading("Methodik", 1);

    addHeading("1. Untersuchungsrahmen");

    addParagraph(
        "Vor der Bewertung müssen die räumliche Abgrenzung der Destination, das Ausgangsjahr und der Untersuchungszeitraum festgelegt werden."
    );

    addHeading("2. Relative Bewertung");

    addParagraph(
        "Die aktuelle Modellvariante untersucht Veränderungen gegenüber einer gemeinsamen Ausgangssituation. Der Referenzwert 0 bezeichnet keine wesentliche Veränderung."
    );

    addParagraph(
        "Eine positive Entwicklung ist nicht automatisch mit einem absolut nachhaltigen Zustand gleichzusetzen."
    );

    addHeading("3. Bewertungsskala");

    const table = document.createElement("table");

    table.className = "method-anchor-table";

    for (let value = 5; value >= -5; value--) {

        const row = document.createElement("tr");

        const score = createElement(
            "td",
            formatScore(value)
        );

        score.className = value > 0
            ? "positive"
            : value < 0
                ? "negative"
                : "neutral";

        row.append(
            score,
            createElement("td", SCORE_LABELS[value])
        );

        table.appendChild(row);
    }

    infoContent.appendChild(table);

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
        "Die Dimensionswerte des Nachhaltigkeitsentwicklungsdreiecks werden als arithmetisches Mittel der tatsächlich bewerteten Kriterien berechnet."
    );

    const formula = createElement(
        "div",
        "Dimensionswert = Summe der Bewertungswerte ÷ Anzahl bewerteter Kriterien",
        "method-formula"
    );

    infoContent.appendChild(formula);

    addParagraph(
        "Alle Kriterien einer Dimension werden gleich gewichtet. Nicht bewertete Kriterien werden nicht in die Berechnung einbezogen."
    );

    addParagraph(
        "Die Berechnung setzt vereinfachend voraus, dass die Abstände zwischen den Bewertungsstufen vergleichbar sind."
    );

    addHeading("7. Interpretation");

    addParagraph(
        "Das Nachhaltigkeitsentwicklungsdreieck ist eine zusammenfassende Darstellung. Es sollte immer gemeinsam mit den einzelnen Kriterien und ihren Begründungen interpretiert werden."
    );
}

// Alle Bewertungskriterien

function showCriteria() {

    addHeading("Bewertungskriterien", 1);

    addParagraph(
        (CATEGORY_MODE === "custom"
            ? `Die ${CRITERIA.length} Kategorien sind ${DIMENSIONS.length} Gruppen zugeordnet. Öffne eine Kategorie, um ihre Beschreibung einzusehen.`
            : "Die 15 Kriterien sind den drei Nachhaltigkeitsdimensionen zugeordnet. Öffne ein Kriterium, um seine Definition, mögliche Indikatoren und Bewertungsbeispiele einzusehen.")
    );

    DIMENSIONS.forEach(dimension => {

        const heading = createElement(
            "h2",
            dimension.name
        );

        heading.style.color = dimension.color;

        infoContent.appendChild(heading);

        CRITERIA.filter(
            item => item.dimension === dimension.id
        ).forEach(criterion => {

            const details = document.createElement("details");

            details.className = "method-criterion-details";

            const summary = createElement(
                "summary",
                criterion.name
            );

            details.append(
                summary,
                createCriterionGuide(criterion.id)
            );

            infoContent.appendChild(details);
        });
    });
}

// Grenzen des Modells

function showLimitations() {

    addHeading("Grenzen des Modells", 1);

    const limitations = [

        [
            "Subjektivität",
            "Bewertungen können trotz einheitlicher Bewertungsanker unterschiedlich ausfallen."
        ],

        [
            "Datenverfügbarkeit",
            "Fehlende oder nicht vergleichbare Daten begrenzen die Aussagekraft der Ergebnisse."
        ],

        [
            "Kausalität",
            "Nicht jede Veränderung einer Destination ist auf den Tourismus zurückzuführen."
        ],

        [
            "Relative Entwicklung",
            "Eine Verbesserung gegenüber dem Ausgangszustand bedeutet nicht zwangsläufig Nachhaltigkeit."
        ],

        [
            "Gleichgewichtung",
            "Die gleichmäßige Gewichtung aller Kriterien ist eine methodische Vereinfachung."
        ],

        [
            "Rechnerischer Ausgleich",
            "Positive und negative Einzelbewertungen können sich im Dimensionsmittel gegenseitig ausgleichen."
        ],

        [
            "Überschneidungen",
            "Einzelne Kriterien können miteinander zusammenhängen und teilweise dieselben Entwicklungen erfassen."
        ],

        [
            "Interpolation",
            "Animierte Zwischenwerte sind mathematische Annäherungen und keine tatsächlich erhobenen Bewertungen."
        ],

        [
            "Wissenschaftliche Validierung",
            "Die Methodik und ihre Bewertungsanker müssen noch systematisch überprüft werden."
        ]
    ];

    limitations.forEach(([title, text]) => {

        addHeading(title, 3);
        addParagraph(text);
    });
}

// Support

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
}

// Sprache

function showLanguage() {

    addHeading("Sprache", 1);

    addParagraph("Deutsch – derzeit verfügbar");

    addParagraph("English – in Planung");
}

// Rechtliche Informationen

function showLegal() {

    addHeading("Impressum & Datenschutz", 1);

    addParagraph(
        "Die vollständigen rechtlichen Informationen werden vor der öffentlichen Veröffentlichung ergänzt."
    );

    addHeading("Lokale Projektspeicherung");

    addParagraph(
        "Die aktuelle Anwendung speichert Projektdaten lokal im Browser. Es ist kein Benutzerkonto erforderlich."
    );

    addParagraph(
        "Die endgültige Datenschutzerklärung muss auch die später verwendete Hosting-Infrastruktur berücksichtigen."
    );
}

const pages = {

    about: showAbout,
    instructions: showInstructions,
    methodology: showMethodology,
    criteria: showCriteria,
    limitations: showLimitations,
    support: showSupport,
    language: showLanguage,
    legal: showLegal
};

function openPage(page) {

    closeMenu();

    if (page === "model") {
        return;
    }

    const render = pages[page];

    if (!render) return;

    infoContent.replaceChildren();

    render();

    infoDialog.showModal();

    infoDialog.scrollTop = 0;
}

menu.querySelectorAll("[data-page]")
    .forEach(button => {

        button.addEventListener("click", () => {

            openPage(button.dataset.page);
        });
    });

// ========================================
// BEWERTUNGSHILFE IM SPLITSCREEN
// ========================================

const assessment = document.getElementById("assessment");

let guideOpen = false;
let lastCriterionId = null;

// Aktuell ausgewähltes Kriterium ermitteln

function getSelectedCriterion() {

    const points = [

        ...document.querySelectorAll(
            "#radar > circle[cursor='grab']"
        )
    ];

    const selectedIndex = points.findIndex(point =>

        point.getAttribute("stroke") === "#5383bb" &&
        Number(point.getAttribute("stroke-width")) === 4
    );

    if (selectedIndex >= 0) {

        return CRITERIA[selectedIndex];
    }

    return null;
}

// Informationssymbol erstellen

function createInfoIcon() {

    const icon = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("width", "19");
    icon.setAttribute("height", "19");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "1.7");
    icon.setAttribute("aria-hidden", "true");

    icon.innerHTML = `
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 11 V17"/>
        <circle cx="12" cy="7.5" r="0.7"
                fill="currentColor"/>
    `;

    return icon;
}

function updateAssessmentGuide() {

    const criterion = getSelectedCriterion();

    const scoreInput = document.getElementById("score");

    const existing = assessment.querySelector(
        "#assessment-method-guide"
    );

    if (!criterion || !scoreInput) {

        existing?.remove();

        return;
    }

    if (existing?.dataset.criterionId === criterion.id) {

        return;
    }

    existing?.remove();

    if (lastCriterionId !== criterion.id) {

        guideOpen = false;
        lastCriterionId = criterion.id;
    }

    const details = document.createElement("details");

    details.id = "assessment-method-guide";

    details.dataset.criterionId = criterion.id;

    details.open = guideOpen;

    const summary = document.createElement("summary");

    summary.append(

        createInfoIcon(),

        createElement("span", "Bewertungshilfe"),

        createElement(
            "span",
            "⌄",
            "guide-chevron"
        )
    );

    details.append(

        summary,

        createCriterionGuide(criterion.id)
    );

    details.addEventListener("toggle", () => {

        guideOpen = details.open;
    });

    // Möglichst direkt unter der Bewertung
    // und vor den Notizfeldern platzieren.

    const scoreField = scoreInput.closest(".field");

    if (
        scoreField &&
        assessment.contains(scoreField)
    ) {

        scoreField.after(details);

    } else {

        const baselineInput =
            document.getElementById("baseline-note");

        const baselineLabel =
            assessment.querySelector(
                "label[for='baseline-note']"
            );

        if (baselineLabel) {

            baselineLabel.before(details);

        } else if (baselineInput) {

            baselineInput.before(details);

        } else {

            assessment.appendChild(details);
        }
    }
}

// Automatisch bei Kriterienwechsel aktualisieren

let scheduled = false;

function scheduleGuideUpdate() {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {

        scheduled = false;

        updateAssessmentGuide();
    });
}

const observer = new MutationObserver(
    scheduleGuideUpdate
);

observer.observe(assessment, {

    childList: true,
    subtree: true
});

observer.observe(

    document.getElementById("radar"),

    {
        childList: true,
        subtree: true
    }
);

updateAssessmentGuide();

// ========================================
// GESTALTUNG
// ========================================

const styles = document.createElement("style");

styles.textContent = `

    #main-menu-button {

        display: inline-flex;
        align-items: center;
        justify-content: center;

        width: 42px;
        height: 42px;

        padding: 0;

        border: none;
        background: transparent;
        color: #20252b;

        border-radius: 8px;

        flex-shrink: 0;
    }

    #main-menu-button:hover {

        background: #eef1f5;
    }

    #main-menu {

        position: fixed;

        top: 0;
        left: 0;
        bottom: 0;

        margin: 0;

        width: min(320px, 85vw);
        height: 100dvh;

        max-width: none;
        max-height: none;

        padding: 22px;

        border: none;
        border-right: 1px solid #dfe3e8;

        background: #ffffff;
        color: #20252b;

        overflow-y: auto;

        box-shadow: 8px 0 35px rgba(0,0,0,.12);
    }

    #main-menu::backdrop,
    #heff-info-dialog::backdrop {

        background: rgba(20,25,35,.4);
    }

    .menu-heading {

        display: flex;
        align-items: center;
        justify-content: space-between;

        padding-bottom: 20px;
        margin-bottom: 20px;

        border-bottom: 1px solid #dfe3e8;
    }

    .menu-brand {

        font-size: 26px;
        font-weight: 800;
        letter-spacing: 4px;
    }

    #main-menu-close,
    #info-close {

        font-size: 25px;
        padding: 2px 12px;
        border: none;
        background: transparent;
    }

    .menu-caption {

        font-size: 11px;
        font-weight: 600;
        letter-spacing: 1px;

        color: #737b85;

        margin: 24px 0 8px;
    }

    #main-menu button[data-page] {

        display: block;

        width: 100%;

        text-align: left;

        padding: 13px 12px;

        border: none;
        border-radius: 7px;

        background: transparent;
        color: #20252b;

        font-size: 14px;
    }

    #main-menu button[data-page]:hover {

        background: #eef1f5;
    }

    .menu-footer {

        margin-top: 35px;
        padding-top: 20px;

        border-top: 1px solid #dfe3e8;

        color: #737b85;

        font-size: 12px;
        line-height: 1.6;
    }

    #heff-info-dialog {

        width: min(850px, calc(100% - 30px));

        max-height: 90dvh;

        padding: 0;

        border: 1px solid #dfe3e8;
        border-radius: 16px;

        background: #ffffff;
        color: #20252b;

        overflow-y: auto;
    }

    .info-dialog-header {

        position: sticky;
        top: 0;

        z-index: 2;

        display: flex;
        align-items: center;
        justify-content: space-between;

        padding: 16px 28px;

        background: #ffffff;

        border-bottom: 1px solid #dfe3e8;
    }

    .info-brand {

        font-weight: 800;
        letter-spacing: 3px;
    }

    #heff-info-content {

        padding: 12px 32px 30px;

        line-height: 1.75;

        overflow-wrap: anywhere;
    }

    #heff-info-content h1 {

        font-size: 29px;
        line-height: 1.25;
    }

    #heff-info-content h2 {

        margin-top: 28px;
        font-size: 20px;
    }

    #heff-info-content h3 {

        margin-top: 22px;
        font-size: 16px;
    }

    #heff-info-content li {

        margin-bottom: 7px;
    }

    .info-dialog-footer {

        padding: 20px 32px;

        border-top: 1px solid #dfe3e8;
    }

    .method-formula {

        background: #f4f5f7;

        padding: 18px;

        border-radius: 8px;

        font-weight: 600;
        text-align: center;
    }

    .method-criterion-details {

        margin: 10px 0;

        padding: 14px;

        border: 1px solid #dfe3e8;
        border-radius: 8px;
    }

    .method-criterion-details summary {

        cursor: pointer;
        font-weight: 600;
    }

    #assessment-method-guide {

        margin: 16px 0;

        border: 1px solid #dfe3e8;
        border-radius: 8px;

        background: #f7f8fa;

        overflow: hidden;
    }

    #assessment-method-guide > summary {

        display: flex;
        align-items: center;

        gap: 9px;

        padding: 12px;

        cursor: pointer;

        font-size: 13px;
        font-weight: 600;

        color: #5383bb;

        list-style: none;
    }

    #assessment-method-guide > summary::-webkit-details-marker {

        display: none;
    }

    .guide-chevron {

        margin-left: auto;

        font-size: 18px;
    }

    #assessment-method-guide[open] .guide-chevron {

        transform: rotate(180deg);
    }

    .method-guide-content {

        padding: 12px;

        font-size: 13px;
        line-height: 1.6;

        color: #444b54;

        overflow-wrap: anywhere;
    }

    .method-guide-content h4 {

        font-size: 13px;

        margin: 18px 0 7px;
    }

    .method-guide-content ul {

        padding-left: 19px;
    }

    .method-guide-content li {

        margin-bottom: 5px;
    }

    .method-anchor-table {

        width: 100%;

        border-collapse: collapse;

        font-size: 13px;
    }

    .method-anchor-table td {

        padding: 10px 7px;

        border-bottom: 1px solid #dfe3e8;

        vertical-align: top;
    }

    .method-anchor-table td:first-child {

        width: 35px;

        font-weight: 700;

        white-space: nowrap;
    }

    .method-small {

        color: #737b85;

        font-size: 11px;

        line-height: 1.6;
    }

    @media (max-width: 600px) {

        #heff-info-content {

            padding: 10px 18px 24px;
        }

        #heff-info-content h1 {

            font-size: 24px;
        }

        .info-dialog-header,
        .info-dialog-footer {

            padding: 14px 18px;
        }

        #main-menu-button {

            width: 36px;
            height: 36px;
        }
    }
`;

document.head.appendChild(styles);
