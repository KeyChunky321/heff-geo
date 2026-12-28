
import { CRITERIA } from "./criteria.js";
import { SYMPTOMS, OPEN_HINT, SYMPTOMS_NOTE } from "./symptoms.js";

export const SCORE_LABELS = {

    "-5": "Außerordentlich starke Verschlechterung",
    "-4": "Sehr starke Verschlechterung",
    "-3": "Starke Verschlechterung",
    "-2": "Moderate Verschlechterung",
    "-1": "Geringfügige Verschlechterung",

    "0": "Keine wesentliche Veränderung",

    "1": "Geringfügige Verbesserung",
    "2": "Moderate Verbesserung",
    "3": "Starke Verbesserung",
    "4": "Sehr starke Verbesserung",
    "5": "Außerordentlich starke Verbesserung"
};

export const METHODOLOGY = {

    E1: {

        definition:
            "Entwicklung der Beschäftigungsmöglichkeiten für die Bevölkerung der Destination.",

        indicators: [
            "Anzahl der Arbeitsplätze",
            "Arbeitslosenquote",
            "Beschäftigung der lokalen Bevölkerung",
            "Saisonabhängigkeit der Beschäftigung"
        ],

        sources: [
            "Arbeitsmarktstatistiken",
            "Regionale Wirtschaftsberichte",
            "Unternehmensbefragungen"
        ],

        negative: [
            "Leichter Rückgang der Beschäftigungsmöglichkeiten",
            "Deutlicher Verlust von Arbeitsplätzen",
            "Tiefgreifender und langfristiger Einbruch der Beschäftigung"
        ],

        positive: [
            "Leichte Zunahme der Beschäftigungsmöglichkeiten",
            "Deutliche Schaffung zusätzlicher Arbeitsplätze",
            "Umfassende und langfristige Verbesserung der Beschäftigungsmöglichkeiten"
        ]
    },

    E2: {

        definition:
            "Entwicklung der wirtschaftlichen Wertschöpfung, die innerhalb der Destination verbleibt.",

        indicators: [
            "Anteil lokal geführter Unternehmen",
            "Regionale Lieferketten",
            "Verbleib touristischer Einnahmen",
            "Kapitalabfluss an externe Unternehmen"
        ],

        sources: [
            "Wirtschaftsstatistiken",
            "Unternehmensberichte",
            "Studien zu touristischen Einnahmen"
        ],

        negative: [
            "Leicht zunehmender Kapitalabfluss",
            "Deutlich sinkender regionaler Anteil an touristischen Erträgen",
            "Weitgehender Abfluss wirtschaftlicher Erträge aus der Region"
        ],

        positive: [
            "Leicht steigende regionale Wertschöpfung",
            "Deutliche Stärkung lokaler Wirtschaftskreisläufe",
            "Umfassende und langfristige Stärkung der regionalen Wertschöpfung"
        ]
    },

    E3: {

        definition:
            "Entwicklung der wirtschaftlichen Vielfalt, Stabilität und Krisenfestigkeit der Destination.",

        indicators: [
            "Vielfalt der Wirtschaftszweige",
            "Abhängigkeit vom Tourismus",
            "Anteil des Tourismus an der Wirtschaftsleistung",
            "Anfälligkeit gegenüber wirtschaftlichen Krisen"
        ],

        sources: [
            "Branchenstatistiken",
            "Regionale Wirtschaftsberichte",
            "Studien zur wirtschaftlichen Resilienz"
        ],

        negative: [
            "Leicht zunehmende wirtschaftliche Abhängigkeit",
            "Deutliche Verdrängung anderer Wirtschaftszweige",
            "Extreme touristische Abhängigkeit und hohe Krisenanfälligkeit"
        ],

        positive: [
            "Leichte Erweiterung wirtschaftlicher Tätigkeiten",
            "Deutliche Diversifizierung der Wirtschaftsstruktur",
            "Langfristig vielfältige und krisenfeste Wirtschaftsstruktur"
        ]
    },

    E4: {

        definition:
            "Entwicklung der Infrastruktur und Investitionen unter Berücksichtigung ihres Nutzens für die Destination.",

        indicators: [
            "Verkehrsinfrastruktur",
            "Wasser- und Energieversorgung",
            "Öffentliche Investitionen",
            "Zugänglichkeit der Infrastruktur für Einheimische"
        ],

        sources: [
            "Kommunale Entwicklungspläne",
            "Investitionsberichte",
            "Verkehrs- und Versorgungsstatistiken"
        ],

        negative: [
            "Leichte Verschlechterung der Infrastruktur",
            "Deutliche Überlastung wichtiger Infrastrukturen",
            "Schwerwiegende und langfristige Versorgungseinschränkungen"
        ],

        positive: [
            "Einzelne infrastrukturelle Verbesserungen",
            "Deutlicher Ausbau nutzbarer Infrastruktur",
            "Umfassende und langfristige Verbesserung der Infrastruktur"
        ]
    },

    E5: {

        definition:
            "Entwicklung der wirtschaftlichen Lebensbedingungen unter Berücksichtigung von Einkommen, Preisen und Kaufkraft.",

        indicators: [
            "Reale Einkommensentwicklung",
            "Lebenshaltungskosten",
            "Miet- und Immobilienpreise",
            "Kaufkraft der lokalen Bevölkerung"
        ],

        sources: [
            "Preisindizes",
            "Einkommensstatistiken",
            "Wohnungsmarktberichte"
        ],

        negative: [
            "Leichter Verlust an Kaufkraft",
            "Deutlich steigende finanzielle Belastung",
            "Massiver Verlust wirtschaftlicher Handlungsmöglichkeiten"
        ],

        positive: [
            "Leichte Verbesserung der Kaufkraft",
            "Deutliche Verbesserung der finanziellen Lebensbedingungen",
            "Umfassende und langfristige Verbesserung der realen Kaufkraft"
        ]
    },

    O1: {

        definition:
            "Entwicklung der Artenvielfalt, natürlichen Lebensräume und ökologischen Funktionsfähigkeit.",

        indicators: [
            "Artenvielfalt",
            "Größe und Qualität natürlicher Lebensräume",
            "Gefährdung heimischer Arten",
            "Wirksamkeit von Naturschutzmaßnahmen"
        ],

        sources: [
            "Naturschutzberichte",
            "Artenmonitoring",
            "Ökologische Untersuchungen"
        ],

        negative: [
            "Leichte Beeinträchtigung natürlicher Lebensräume",
            "Deutlicher Verlust von Arten und Lebensräumen",
            "Schwerwiegende oder irreversible Zerstörung von Ökosystemen"
        ],

        positive: [
            "Leichte Verbesserung des Lebensraumschutzes",
            "Deutliche ökologische Regeneration",
            "Umfassende Wiederherstellung und Sicherung natürlicher Ökosysteme"
        ]
    },

    O2: {

        definition:
            "Entwicklung der Flächennutzung und der ökologischen sowie landschaftlichen Qualität einer Destination.",

        indicators: [
            "Flächenversiegelung",
            "Ausdehnung bebauter Flächen",
            "Zerschneidung der Landschaft",
            "Verlust natürlicher und landwirtschaftlicher Flächen"
        ],

        sources: [
            "Satellitenbilder",
            "Flächennutzungspläne",
            "Geographische Informationssysteme"
        ],

        negative: [
            "Leicht zunehmende Flächenbeanspruchung",
            "Deutliche Versiegelung und Landschaftsveränderung",
            "Großflächige und langfristige Zerstörung wertvoller Landschaften"
        ],

        positive: [
            "Einzelne Verbesserungen der Flächennutzung",
            "Deutliche Reduzierung landschaftlicher Belastungen",
            "Umfassende Renaturierung und nachhaltige Flächennutzung"
        ]
    },

    O3: {

        definition:
            "Entwicklung der Beanspruchung natürlicher Ressourcen im Verhältnis zu ihrer Verfügbarkeit.",

        indicators: [
            "Wasserverbrauch",
            "Energieverbrauch",
            "Rohstoffverbrauch",
            "Ressourcenverfügbarkeit und Regenerationsfähigkeit"
        ],

        sources: [
            "Wasserverbrauchsstatistiken",
            "Energieberichte",
            "Ressourcen- und Umweltstudien"
        ],

        negative: [
            "Leicht steigende Ressourcenbelastung",
            "Deutliche Überbeanspruchung natürlicher Ressourcen",
            "Schwerwiegende Ressourcenknappheit oder dauerhafte Übernutzung"
        ],

        positive: [
            "Leichte Verringerung der Ressourcenbelastung",
            "Deutlich effizientere und ressourcenschonendere Nutzung",
            "Umfassende Reduzierung der Ressourcenbeanspruchung"
        ]
    },

    O4: {

        definition:
            "Entwicklung der Belastung von Luft, Wasser und Boden sowie weiterer lokaler Umweltbelastungen.",

        indicators: [
            "Abfallaufkommen",
            "Wasserqualität",
            "Luftschadstoffe",
            "Bodenverschmutzung",
            "Lärmbelastung"
        ],

        sources: [
            "Umweltmessungen",
            "Abfallstatistiken",
            "Gewässerqualitätsberichte"
        ],

        negative: [
            "Leicht zunehmende Umweltbelastung",
            "Deutliche Verschlechterung der Umweltqualität",
            "Massive und langfristige Umweltverschmutzung"
        ],

        positive: [
            "Leichte Reduzierung der Umweltbelastung",
            "Deutliche Verbesserung der Umweltqualität",
            "Umfassende und langfristige Verringerung der Umweltverschmutzung"
        ]
    },

    O5: {

        definition:
            "Entwicklung der klimarelevanten Treibhausgasemissionen im festgelegten Untersuchungsrahmen.",

        indicators: [
            "Tourismusbedingte Treibhausgasemissionen",
            "Verkehrsbedingte Emissionen",
            "Energiebedingte Emissionen",
            "Absolute Emissionen und Emissionsintensität"
        ],

        sources: [
            "Treibhausgasbilanzen",
            "Verkehrsstatistiken",
            "Energie- und Klimaberichte"
        ],

        negative: [
            "Leichte Zunahme der Treibhausgasemissionen",
            "Deutlicher Anstieg klimarelevanter Emissionen",
            "Massiver und langfristiger Anstieg der Emissionen"
        ],

        positive: [
            "Leichte Verringerung der Treibhausgasemissionen",
            "Deutliche Reduzierung klimarelevanter Emissionen",
            "Umfassende und langfristige Emissionsminderung"
        ]
    },

    S1: {

        definition:
            "Entwicklung der Lebensqualität und Sicherheit der lokalen Bevölkerung.",

        indicators: [
            "Wohnsituation",
            "Gesundheitsversorgung",
            "Subjektives und objektives Sicherheitsempfinden",
            "Zugang zu öffentlichen Einrichtungen",
            "Zufriedenheit der Bevölkerung"
        ],

        sources: [
            "Bevölkerungsbefragungen",
            "Sozialberichte",
            "Gesundheits- und Sicherheitsstatistiken"
        ],

        negative: [
            "Leichte Beeinträchtigung der Lebensqualität",
            "Deutliche Verschlechterung der Lebensbedingungen",
            "Schwerwiegende und langfristige Einschränkung der Lebensqualität"
        ],

        positive: [
            "Leichte Verbesserung der Lebensbedingungen",
            "Deutliche Steigerung der Lebensqualität",
            "Umfassende und langfristige Verbesserung der Lebensbedingungen"
        ]
    },

    S2: {

        definition:
            "Entwicklung und Erhalt kultureller Identität, Traditionen und materiellen sowie immateriellen Kulturerbes.",

        indicators: [
            "Erhalt kultureller Traditionen",
            "Schutz historischer Bauwerke",
            "Kulturelle Selbstbestimmung",
            "Kommerzialisierung kultureller Praktiken"
        ],

        sources: [
            "Kulturberichte",
            "Interviews mit der Bevölkerung",
            "Denkmalschutzberichte"
        ],

        negative: [
            "Leichte Beeinträchtigung kultureller Praktiken",
            "Deutlicher Verlust kultureller Selbstbestimmung",
            "Schwerwiegender oder irreversibler Verlust kulturellen Erbes"
        ],

        positive: [
            "Leichte Stärkung kultureller Praktiken",
            "Deutlicher Erhalt und Förderung des Kulturerbes",
            "Umfassende Stärkung kultureller Identität und Selbstbestimmung"
        ]
    },

    S3: {

        definition:
            "Entwicklung des gegenseitigen Verständnisses und Austauschs zwischen unterschiedlichen kulturellen Gruppen.",

        indicators: [
            "Interkulturelle Begegnungen",
            "Gegenseitiges Verständnis",
            "Sprachlicher Austausch",
            "Vorurteile und interkulturelle Konflikte"
        ],

        sources: [
            "Bevölkerungsbefragungen",
            "Interviews",
            "Sozialwissenschaftliche Studien"
        ],

        negative: [
            "Leichte Zunahme interkultureller Spannungen",
            "Deutliche Verschlechterung des gegenseitigen Verständnisses",
            "Schwerwiegende und dauerhafte interkulturelle Konflikte"
        ],

        positive: [
            "Leichte Verbesserung des kulturellen Austauschs",
            "Deutliche Förderung gegenseitigen Verständnisses",
            "Umfassender und langfristig bereichernder interkultureller Austausch"
        ]
    },

    S4: {

        definition:
            "Entwicklung gesellschaftlicher Teilhabe, sozialer Gerechtigkeit und fairer Arbeitsbedingungen.",

        indicators: [
            "Verteilung touristischer Vorteile und Belastungen",
            "Chancengerechtigkeit",
            "Arbeitsbedingungen",
            "Arbeitnehmerrechte",
            "Gesellschaftliche Mitbestimmung"
        ],

        sources: [
            "Sozialstatistiken",
            "Arbeitsmarktstudien",
            "Berichte zu Arbeitsbedingungen"
        ],

        negative: [
            "Leichte Zunahme sozialer Benachteiligung",
            "Deutliche Verschärfung sozialer Ungleichheiten",
            "Massive soziale Ausgrenzung oder systematische Ausbeutung"
        ],

        positive: [
            "Leichte Verbesserung gesellschaftlicher Teilhabe",
            "Deutliche Verbesserung sozialer Gerechtigkeit",
            "Umfassende und langfristige Stärkung sozialer Teilhabe und fairer Arbeitsbedingungen"
        ]
    },

    S5: {

        definition:
            "Entwicklung gesellschaftlicher Beziehungen, lokaler Gemeinschaften und des sozialen Zusammenhalts.",

        indicators: [
            "Gemeinschaftsgefühl",
            "Gesellschaftliche Konflikte",
            "Soziale Integration",
            "Verdrängung der lokalen Bevölkerung",
            "Stabilität lokaler Gemeinschaften"
        ],

        sources: [
            "Bevölkerungsbefragungen",
            "Sozialraumanalysen",
            "Demographische Statistiken"
        ],

        negative: [
            "Leichte Schwächung lokaler Gemeinschaften",
            "Deutliche gesellschaftliche Spannungen und Verdrängung",
            "Schwerwiegende Auflösung gewachsener Gemeinschaftsstrukturen"
        ],

        positive: [
            "Leichte Stärkung des Gemeinschaftsgefühls",
            "Deutliche Verbesserung des sozialen Zusammenhalts",
            "Umfassende und langfristige Stärkung lokaler Gemeinschaften"
        ]
    }
};

// Bewertungsanker eines Kriteriums

export function getAnchors(criterionId) {

    const data = METHODOLOGY[criterionId];

    if (!data) return [];

    return [

        { value: 5, text: data.positive[2] },
        { value: 3, text: data.positive[1] },
        { value: 1, text: data.positive[0] },

        {
            value: 0,
            text: "Keine wesentliche Veränderung gegenüber der Ausgangssituation"
        },

        { value: -1, text: data.negative[0] },
        { value: -3, text: data.negative[1] },
        { value: -5, text: data.negative[2] }
    ];
}

// Vorzeichen eines Bewertungswertes

export function formatScore(value) {

    return value > 0 ? "+" + value : String(value);
}

// HTML-Element mit Text erzeugen

export function createElement(tag, text, className) {

    const element = document.createElement(tag);

    if (text !== undefined) {
        element.textContent = text;
    }

    if (className) {
        element.className = className;
    }

    return element;
}

// Liste erzeugen

function createList(items) {

    const list = document.createElement("ul");

    items.forEach(item => {
        list.appendChild(createElement("li", item));
    });

    return list;
}

// Bewertungshilfe für ein Kriterium erzeugen

// headingLevel: Ebene der Zwischenüberschriften (auf der Kriterienseite h3 unter der Dimension,
// im Seitenfenster der Bewertungshilfe h4).

// Bewertungsanker eines Symptoms (zweites Kriterien-Set). Die Skala bleibt gleich: +5 ist immer eine starke
// Verbesserung, −5 eine starke Verschlechterung. Bei „ab“ ist eine Abnahme des Symptoms positiv, bei „zu“ eine
// Zunahme; bei „offen“ entscheiden die Schüler selbst und begründen es. Die Texte sind allgemein formuliert und mit KI-Unterstützung erarbeitet (siehe SYMPTOMS_NOTE).
export function symptomAnchors(symptom) {

    if (symptom.direction === "offen") {
        return [
            { value: 5, text: "Nach deiner begründeten Festlegung ist die Entwicklung eine außerordentlich starke Verbesserung." },
            { value: 3, text: "Nach deiner Festlegung ist die Entwicklung eine starke Verbesserung." },
            { value: 1, text: "Nach deiner Festlegung ist die Entwicklung eine geringfügige Verbesserung." },
            { value: 0, text: "Keine wesentliche Veränderung gegenüber der Ausgangssituation" },
            { value: -1, text: "Nach deiner Festlegung ist die Entwicklung eine geringfügige Verschlechterung." },
            { value: -3, text: "Nach deiner Festlegung ist die Entwicklung eine starke Verschlechterung." },
            { value: -5, text: "Nach deiner begründeten Festlegung ist die Entwicklung eine außerordentlich starke Verschlechterung." }
        ];
    }

    const good = symptom.direction === "zu" ? "zu" : "ab";
    const bad = good === "zu" ? "ab" : "zu";

    return [
        { value: 5, text: `Die Ausprägung nimmt außerordentlich stark ${good}.` },
        { value: 3, text: `Die Ausprägung nimmt deutlich ${good}.` },
        { value: 1, text: `Die Ausprägung nimmt geringfügig ${good}.` },
        { value: 0, text: "Keine wesentliche Veränderung gegenüber der Ausgangssituation" },
        { value: -1, text: `Die Ausprägung nimmt geringfügig ${bad}.` },
        { value: -3, text: `Die Ausprägung nimmt deutlich ${bad}.` },
        { value: -5, text: `Die Ausprägung nimmt außerordentlich stark ${bad}.` }
    ];
}

// Bewertungshilfe für ein Symptom (zweites Set): Beschreibung, was als Verbesserung zählt, Anker, Hinweis zu Quellen.
export function createSymptomGuide(symptom, headingLevel = 4) {

    const heading = "h" + headingLevel;
    const container = createElement("div", undefined, "method-guide-content");

    container.appendChild(createElement("p", symptom.description));
    container.appendChild(createElement("p", SYMPTOMS_NOTE, "method-small"));

    container.appendChild(createElement(heading, "Was zählt als Verbesserung?"));
    container.appendChild(createElement("p", symptom.direction === "offen" ? OPEN_HINT : symptom.hint.replace(/^Zählt als Verbesserung: /, "")));

    container.appendChild(createElement(heading, "Bewertungsbeispiele"));

    const table = document.createElement("table");

    table.className = "method-anchor-table";

    symptomAnchors(symptom).forEach(anchor => {

        const row = document.createElement("tr");
        const score = createElement("td", formatScore(anchor.value));

        score.className = anchor.value > 0 ? "positive" : anchor.value < 0 ? "negative" : "neutral";
        row.append(score, createElement("td", anchor.text));
        table.appendChild(row);
    });

    container.appendChild(table);

    container.appendChild(createElement("p", "Die Zwischenwerte ermöglichen eine differenziertere Einordnung. Begründe deine Bewertung mit Beobachtungen und nenne deine Quellen.", "method-small"));

    return container;
}

export function createCriterionGuide(criterionId, headingLevel = 4) {

    const heading = "h" + headingLevel;

    const data = METHODOLOGY[criterionId];

    if (!data) {

        const symptom = SYMPTOMS.find(item => item.id === criterionId);

        if (symptom) return createSymptomGuide(symptom, headingLevel);
    }

    const container = createElement(
        "div",
        undefined,
        "method-guide-content"
    );

    if (!data) return container;

    container.appendChild(
        createElement("p", data.definition)
    );

    container.appendChild(
        createElement(heading, "Mögliche Indikatoren")
    );

    container.appendChild(
        createList(data.indicators)
    );

    container.appendChild(
        createElement(heading, "Bewertungsbeispiele")
    );

    const table = document.createElement("table");

    table.className = "method-anchor-table";

    getAnchors(criterionId).forEach(anchor => {

        const row = document.createElement("tr");

        const score = createElement(
            "td",
            formatScore(anchor.value)
        );

        score.className = anchor.value > 0
            ? "positive"
            : anchor.value < 0
                ? "negative"
                : "neutral";

        row.append(
            score,
            createElement("td", anchor.text)
        );

        table.appendChild(row);
    });

    container.appendChild(table);

    container.appendChild(
        createElement(
            "p",
            "Die Zwischenwerte ermöglichen eine differenziertere Einordnung.",
            "method-small"
        )
    );

    container.appendChild(
        createElement(heading, "Mögliche Datenquellen")
    );

    container.appendChild(
        createList(data.sources)
    );

    container.appendChild(
        createElement(
            "p",
            "Die Beispiele dienen der Orientierung. Berücksichtige die konkrete Destination, den Untersuchungszeitraum und die Qualität deiner Quellen.",
            "method-small"
        )
    );

    return container;
}
