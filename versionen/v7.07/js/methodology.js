
import { CRITERIA } from "./criteria.js";
import { SYMPTOMS, OPEN_HINT } from "./symptoms.js";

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

// Bewertungshilfen des Symptom-Sets, gleicher Aufbau wie METHODOLOGY.
// negative/positive: jeweils Stufe 1, 3, 5.
const entry = (definition, indicators, sources, negative, positive) => ({
    definition, indicators: indicators.split("|"), sources: sources.split("|"),
    negative: negative.split("|"), positive: positive.split("|")
});

export const SYMPTOM_METHODOLOGY = {
    E01: entry("Entwicklung der Abhängigkeit der regionalen Wirtschaft von einzelnen Branchen, Unternehmen oder äußeren Geldgebern.",
        "Anteil der größten Branche an Beschäftigung und Wertschöpfung|Anzahl und Vielfalt der Wirtschaftszweige|Anteil auswärtiger Eigentümer und Investoren|Bedeutung externer Fördermittel",
        "Wirtschaftsstatistiken|Regionale Wirtschaftsberichte|Unternehmensregister",
        "Leicht wachsende Abhängigkeit von einzelnen Branchen oder Geldgebern|Deutlich einseitigere Ausrichtung der Wirtschaft|Nahezu vollständige und langfristige Abhängigkeit von einer Branche oder einem Geldgeber",
        "Leicht breitere Aufstellung der Wirtschaft|Deutlicher Aufbau weiterer tragfähiger Wirtschaftszweige|Umfassend und langfristig vielfältige, eigenständige Wirtschaft"),
    E02: entry("Entwicklung der dauerhaften Arbeitslosigkeit, die durch den Umbau der Wirtschaft und nicht durch Konjunkturschwankungen entsteht.",
        "Langzeitarbeitslosenquote|Arbeitsplatzverluste in schrumpfenden Branchen|Abstand zwischen vorhandenen und gefragten Qualifikationen|Angebote zur Umschulung und Weiterbildung",
        "Arbeitsmarktstatistiken|Berichte der Arbeitsverwaltung|Regionale Strukturberichte",
        "Leichte Zunahme der dauerhaften Arbeitslosigkeit|Deutlicher Wegfall von Arbeitsplätzen ohne ausreichenden Ersatz|Massive und verfestigte Arbeitslosigkeit in weiten Teilen der Bevölkerung",
        "Leichter Rückgang der dauerhaften Arbeitslosigkeit|Deutlich bessere Vermittlung in neue Tätigkeiten|Umfassender und langfristiger Abbau der strukturellen Arbeitslosigkeit"),
    E03: entry("Entwicklung der Unterschiede bei Einkommen, Besitz und Chancen zwischen Bevölkerungsgruppen oder Teilräumen.",
        "Unterschiede bei Einkommen und Vermögen|Armutsquote|Zugang zu Bildung, Gesundheit und Infrastruktur|Gefälle zwischen Zentren und ländlichen Räumen",
        "Sozialstatistiken|Regional- und Armutsberichte|Befragungen der Bevölkerung",
        "Leicht wachsende Unterschiede|Deutliche Vertiefung der Kluft zwischen Gruppen oder Räumen|Extreme und dauerhaft verfestigte Ungleichheit",
        "Leichte Verringerung der Unterschiede|Deutliche Angleichung von Einkommen und Chancen|Umfassender und langfristiger Abbau der Disparitäten"),
    E04: entry("Entwicklung überlieferter bäuerlicher Anbau- und Nutzungsformen, etwa durch Aufgabe oder Umstellung von Betrieben und Flächen.",
        "Anzahl traditionell wirtschaftender Betriebe|Traditionell bewirtschaftete Fläche|Altersstruktur und Hofnachfolge|Sicherung von Ernährung und Einkommen",
        "Agrarstatistiken|Landnutzungskarten und Satellitenbilder|Gespräche mit Landwirtschaftsbetrieben",
        "Der Wandel der Landwirtschaft wirkt sich leicht nachteilig auf das Gebiet aus|Deutliche Nachteile für Versorgung, Landschaft oder Einkommen|Umfassende und schwer umkehrbare Nachteile für Versorgung, Landschaft und Einkommen",
        "Der Wandel der Landwirtschaft wirkt sich leicht vorteilhaft auf das Gebiet aus|Deutliche Vorteile für Versorgung, Landschaft oder Einkommen|Umfassende und langfristige Vorteile für Versorgung, Landschaft und Einkommen"),
    E05: entry("Entwicklung von Umfang und Art des Tourismus in der Region.",
        "Ankünfte und Übernachtungen|Gäste je Einwohner|Verteilung über das Jahr|Akzeptanz bei der Bevölkerung",
        "Tourismusstatistiken|Berichte der Tourismusorganisationen|Befragungen von Einheimischen und Gästen",
        "Umfang oder Art des Tourismus passen etwas schlechter zum Gebiet|Deutliche Nachteile durch Überlastung oder wegbrechende Nachfrage|Der Tourismus schadet dem Gebiet umfassend und langfristig",
        "Umfang oder Art des Tourismus passen etwas besser zum Gebiet|Deutlich mehr Nutzen bei geringeren Belastungen|Umfassend und langfristig verträglicher Tourismus mit großem Nutzen für die Region"),
    E06: entry("Entwicklung der Verkehrswege und des Verkehrsaufkommens.",
        "Verkehrsmenge|Länge und Zustand der Verkehrswege|Erreichbarkeit mit öffentlichen Verkehrsmitteln|Lärm, Staus und Unfälle",
        "Verkehrszählungen|Verkehrs- und Nahverkehrspläne|Eigene Beobachtungen",
        "Leicht nachteilige Veränderung von Erreichbarkeit oder Belastung|Deutlich mehr Belastung oder schlechtere Anbindung|Schwere und dauerhafte Probleme durch Verkehr oder fehlende Anbindung",
        "Leicht vorteilhafte Veränderung von Erreichbarkeit oder Belastung|Deutlich bessere Anbindung oder spürbare Entlastung|Umfassend und langfristig gute Erreichbarkeit bei geringer Belastung"),
    E07: entry("Entwicklung des Einsatzes von Maschinen und Motorfahrzeugen in Produktion und Alltag.",
        "Fahrzeuge und Maschinen je Einwohner oder Betrieb|Arbeitsproduktivität|Wegfall oder Entstehen von Tätigkeiten|Kraftstoffverbrauch",
        "Zulassungsstatistiken|Agrar- und Industriestatistiken|Befragungen in Betrieben",
        "Leichte Nachteile für Arbeit, Umwelt oder Alltag|Deutliche Nachteile, etwa Arbeitsplatzverluste oder höhere Belastungen|Umfassende und langfristige Schäden durch den Einsatz von Maschinen und Fahrzeugen",
        "Leichte Erleichterungen für Arbeit und Alltag|Deutlicher Nutzen bei vertretbaren Folgen|Umfassender und langfristiger Nutzen bei geringen Belastungen"),
    E08: entry("Entwicklung der Menge an Energie und Rohstoffen, die für Produktion und Konsum verbraucht wird.",
        "Energieverbrauch je Einwohner|Rohstoffverbrauch|Anteil erneuerbarer Energien|Recyclingquote und Effizienz",
        "Energiebilanzen|Umweltstatistiken|Berichte der Versorgungsunternehmen",
        "Leicht steigender Verbrauch|Deutlich steigender Verbrauch ohne Effizienzgewinne|Massiv und dauerhaft steigender Verbrauch, vor allem nicht erneuerbarer Energien und Rohstoffe",
        "Leicht sinkender oder effizienterer Verbrauch|Deutliche Einsparungen und Effizienzgewinne|Umfassende und langfristige Senkung des Verbrauchs"),
    E09: entry("Entwicklung technischer Maßnahmen gegen Umweltbelastungen, zum Beispiel Kläranlagen, Filter oder Abfallbehandlung.",
        "Anschlussgrad an Kläranlagen|Einsatz von Filtertechnik|Anlagen zur Abfallbehandlung|Investitionen in Umwelttechnik",
        "Umweltberichte|Angaben der Kommunen|Statistiken zu Wasser und Abfall",
        "Leichte Verschlechterung bei Wartung oder Abdeckung|Deutlicher Abbau oder Ausfall von Umweltschutzanlagen|Weitgehender und dauerhafter Zusammenbruch des technischen Umweltschutzes",
        "Leichter Ausbau einzelner Maßnahmen|Deutlicher Ausbau von Anlagen und Technik|Flächendeckender und dauerhaft wirksamer technischer Umweltschutz"),
    S01: entry("Entwicklung der Erkrankungen und Beschwerden, die durch Umweltbelastungen entstehen.",
        "Atemwegserkrankungen und Allergien|Erkrankungen durch verunreinigtes Wasser|Belastung durch Lärm und Hitze|Zugang zu medizinischer Versorgung",
        "Gesundheitsstatistiken|Berichte der Gesundheitsämter|Befragungen von Bevölkerung und Arztpraxen",
        "Leichte Zunahme umweltbedingter Beschwerden|Deutliche Zunahme umweltbedingter Erkrankungen|Schwere und dauerhafte Gesundheitsschäden in weiten Teilen der Bevölkerung",
        "Leichter Rückgang umweltbedingter Beschwerden|Deutlich weniger umweltbedingte Erkrankungen|Umfassende und langfristige Beseitigung wesentlicher Gesundheitsrisiken"),
    S02: entry("Entwicklung der Zahl der Menschen in der Region.",
        "Einwohnerzahl und Bevölkerungsdichte|Geburten und Sterbefälle|Altersstruktur|Auslastung von Wohnraum und Infrastruktur",
        "Bevölkerungsstatistiken|Volkszählungen|Angaben der Kommunen",
        "Die Bevölkerungsentwicklung bringt dem Gebiet leichte Nachteile|Deutliche Probleme durch Überlastung oder Überalterung und Leerstand|Die Bevölkerungsentwicklung gefährdet Versorgung oder Lebensqualität umfassend und langfristig",
        "Die Bevölkerungsentwicklung bringt dem Gebiet leichte Vorteile|Deutlich ausgewogenere Altersstruktur oder bessere Auslastung|Umfassend und langfristig tragfähige Bevölkerungsentwicklung"),
    S03: entry("Entwicklung der Zu- und Abwanderung, vor allem vom Land in die Stadt.",
        "Zuzüge und Fortzüge|Abwanderung junger Menschen|Leerstand in ländlichen Orten|Gründe für Zuzug oder Wegzug",
        "Wanderungsstatistiken|Angaben der Kommunen|Befragungen von Zugezogenen und Einheimischen",
        "Die Wanderung wirkt sich leicht nachteilig auf das Gebiet aus|Deutliche Nachteile, etwa Verlust von Fachkräften oder überlastete Orte|Entleerung oder Überlastung ganzer Teilräume mit schwer umkehrbaren Folgen",
        "Die Wanderung wirkt sich leicht vorteilhaft auf das Gebiet aus|Deutliche Vorteile, etwa Zuzug benötigter Arbeitskräfte oder Verbleib junger Menschen|Umfassend und langfristig ausgewogene Wanderung zum Nutzen der Region"),
    S04: entry("Entwicklung des Wachstums der Städte und der Ausdehnung der Bebauung in die Landschaft.",
        "Siedlungsfläche|Anteil der städtischen Bevölkerung|Bebauung am Ortsrand und entlang der Küsten oder Straßen|Versorgung der neuen Siedlungsgebiete",
        "Luftbilder und Satellitenbilder|Flächennutzungspläne|Bevölkerungs- und Flächenstatistiken",
        "Leichte Nachteile durch die Siedlungsentwicklung|Deutliche Zersiedelung oder Versorgungslücken|Weitgehend ungeordnete Siedlungsentwicklung mit dauerhaften Schäden",
        "Leichte Vorteile durch die Siedlungsentwicklung|Deutlich besser geordnete und versorgte Siedlungen|Umfassend und langfristig flächensparende, gut versorgte Siedlungsentwicklung"),
    S05: entry("Entwicklung von Umsiedlungen, bei denen Menschen ihren Wohnort gegen ihren Willen verlassen müssen.",
        "Zahl der betroffenen Personen|Ursachen der Umsiedlung|Entschädigung und Ersatzwohnraum|Beteiligung der Betroffenen",
        "Berichte von Behörden|Berichte von Menschenrechtsorganisationen|Medienberichte und Gespräche mit Betroffenen",
        "Einzelne zusätzliche Zwangsumsiedlungen oder Verdrängungen|Deutlich mehr Menschen werden gegen ihren Willen umgesiedelt|Massenhafte und dauerhafte Vertreibung ganzer Gemeinschaften",
        "Leichter Rückgang von Zwangsumsiedlungen|Deutlich weniger Betroffene und besserer Schutz|Umfassendes und langfristiges Ende von Zwangsumsiedlungen"),
    S06: entry("Entwicklung von Ausschluss, Streit und Konflikten in der Gesellschaft.",
        "Teilhabe verschiedener Gruppen|Konflikte um Land, Wasser oder Arbeit|Diskriminierung|Vertrauen und Zusammenhalt",
        "Befragungen der Bevölkerung|Berichte sozialer Einrichtungen|Medienberichte",
        "Leichte Zunahme von Spannungen oder Ausgrenzung|Deutliche Konflikte und Benachteiligung einzelner Gruppen|Tiefe und dauerhafte Spaltung der Gesellschaft",
        "Leichter Abbau von Spannungen oder Ausgrenzung|Deutlich bessere Teilhabe und Konfliktlösung|Umfassend und langfristig friedliches, gleichberechtigtes Zusammenleben"),
    S07: entry("Entwicklung der Sicherheit dessen, wovon Menschen leben, etwa Boden, Wasser oder Arbeit.",
        "Zugang zu Land und Wasser|Möglichkeiten für Einkommen und Selbstversorgung|Ernährungssicherheit|Abhängigkeit von Hilfen",
        "Sozial- und Agrarstatistiken|Berichte von Hilfsorganisationen|Befragungen betroffener Haushalte",
        "Leichte Einschränkung von Lebensgrundlagen|Deutlicher Verlust von Lebensgrundlagen für viele Menschen|Weitgehender und dauerhafter Verlust der Lebensgrundlagen",
        "Leichte Sicherung oder Verbesserung der Lebensgrundlagen|Deutlich sicherere Lebensgrundlagen|Umfassend und langfristig gesicherte Lebensgrundlagen"),
    S08: entry("Entwicklung der Übernahme von Konsumgewohnheiten und Lebensweisen aus westlichen Industrieländern.",
        "Verbreitung importierter Waren und internationaler Ketten|Veränderung von Ernährung und Freizeit|Bedeutung örtlicher Bräuche und Sprache|Abfall- und Ressourcenverbrauch",
        "Handels- und Konsumstatistiken|Befragungen verschiedener Generationen|Eigene Beobachtungen",
        "Der Wandel der Lebensstile bringt leichte Nachteile|Deutlicher Verlust örtlicher Kultur oder höhere Belastungen|Umfassende und dauerhafte Verdrängung örtlicher Lebensweisen mit großen Schäden",
        "Der Wandel der Lebensstile bringt leichte Vorteile|Deutliche Vorteile bei gewahrter örtlicher Kultur|Umfassender und langfristiger Gewinn an Lebensqualität und kultureller Vielfalt"),
    S09: entry("Entwicklung der Bereitschaft und Möglichkeit, für Arbeit, Freizeit oder Ausbildung weite Wege zurückzulegen.",
        "Pendlerzahlen und Pendelwege|Ausbildung oder Studium außerhalb der Region|Freizeit- und Urlaubsreisen|Verfügbare Verkehrsmittel",
        "Pendlerstatistiken|Mobilitätsbefragungen|Eigene Umfragen",
        "Die veränderte Mobilität bringt leichte Nachteile|Deutliche Belastungen oder eingeschränkte Chancen|Umfassende und dauerhafte Nachteile für Gemeinschaft, Umwelt oder Chancen",
        "Die veränderte Mobilität bringt leichte Vorteile|Deutlich bessere Chancen bei vertretbaren Belastungen|Umfassend und langfristig große Chancen bei geringen Belastungen"),
    S10: entry("Entwicklung von Wissen und Bewusstsein der Bevölkerung für globale Umwelt- und Entwicklungsprobleme.",
        "Bildungs- und Informationsangebote|Engagement in Initiativen und Vereinen|Umweltbewusstes Verhalten im Alltag|Berücksichtigung in politischen Entscheidungen",
        "Befragungen der Bevölkerung|Angaben von Schulen und Initiativen|Lokale Medien und Ratsprotokolle",
        "Leicht nachlassendes Interesse|Deutlich weniger Wissen, Angebote oder Engagement|Weitgehender und dauerhafter Verlust des Problembewusstseins",
        "Leicht wachsendes Interesse|Deutlich mehr Wissen und Engagement|Breit verankertes, dauerhaft handlungswirksames Bewusstsein"),
    O01: entry("Entwicklung der schleichenden Schädigung von Ökosystemen, ohne dass sie ganz zerstört werden.",
        "Zustand von Wäldern, Gewässern und Küstenlebensräumen|Vorkommen empfindlicher Arten|Trittschäden und Störungen|Größe zusammenhängender Lebensräume",
        "Umweltberichte|Daten von Naturschutzbehörden|Eigene Kartierungen",
        "Leichte zusätzliche Schäden an einzelnen Lebensräumen|Deutliche Schädigung mehrerer Ökosysteme|Schwere, großflächige und kaum umkehrbare Schädigung",
        "Leichte Erholung einzelner Lebensräume|Deutliche Erholung mehrerer Ökosysteme|Umfassende und langfristige Erholung der Ökosysteme"),
    O02: entry("Entwicklung der Umwandlung natürlicher Flächen in andere Nutzungen, etwa durch Abholzung oder Erschließung.",
        "Waldfläche|Anteil naturnaher Flächen|Neu erschlossene Flächen|Umfang der Renaturierung",
        "Satellitenbilder|Landnutzungsstatistiken|Flächennutzungspläne",
        "Geringer Verlust natürlicher Flächen|Deutlicher Verlust durch Rodung oder Erschließung|Weitgehender und kaum umkehrbarer Verlust natürlicher Flächen",
        "Etwas geringerer Verlust oder kleine Renaturierungen|Deutlich weniger Verlust und spürbare Renaturierung|Umfassender und langfristiger Stopp des Verlusts mit großflächiger Wiederherstellung"),
    O03: entry("Entwicklung der Zahl der Arten und der Vielfalt innerhalb der Arten.",
        "Anzahl und Häufigkeit ausgewählter Arten|Gefährdete Arten|Vorkommen eingeschleppter Arten|Schutzgebiete",
        "Rote Listen|Monitoringberichte|Daten von Naturschutzverbänden",
        "Leichter Rückgang einzelner Arten|Deutlicher Rückgang mehrerer Arten|Massiver und unumkehrbarer Verlust von Arten und Vielfalt",
        "Leichte Erholung einzelner Bestände|Deutliche Zunahme der Bestände und wirksamer Schutz|Umfassend und langfristig gesicherte oder wachsende Vielfalt"),
    O04: entry("Entwicklung der Nutzung von Holz, Fisch, Weideland und anderen Ressourcen im Verhältnis dazu, was nachwachsen kann.",
        "Fangmengen und Bestände|Holzeinschlag und Zuwachs|Viehbesatz je Fläche|Regeln und Kontrollen",
        "Fischerei- und Forststatistiken|Agrarstatistiken|Gespräche mit Nutzenden",
        "Leicht steigende Übernutzung|Deutliche Überschreitung des Nachwachsens|Zusammenbruch wichtiger Bestände",
        "Leicht geringere Übernutzung|Deutliche Annäherung an eine nachhaltige Nutzung|Umfassend und dauerhaft nachhaltige Nutzung mit erholten Beständen"),
    O05: entry("Entwicklung von Abtrag und Qualitätsverlust des Bodens durch Wasser, Wind oder Nutzung.",
        "Erosionsrinnen und Rutschungen|Abtragsmenge|Bedeckung des Bodens mit Pflanzen|Schutzmaßnahmen",
        "Bodenkundliche Berichte|Luftbilder|Eigene Beobachtungen",
        "Leicht zunehmender Bodenabtrag|Deutliche Erosionsschäden|Großflächiger und unumkehrbarer Verlust von Boden",
        "Leicht zurückgehender Abtrag|Deutlich weniger Erosion durch Schutzmaßnahmen|Umfassend und langfristig gesicherte Böden"),
    O06: entry("Entwicklung der Bodenverdichtung durch Maschinen oder Tritt, durch die Wasser und Luft schlechter eindringen.",
        "Stauende Nässe|Einsatz schwerer Maschinen|Stark begangene oder befahrene Flächen|Eindringwiderstand des Bodens",
        "Bodenuntersuchungen|Angaben aus der Landwirtschaft|Eigene Versickerungsversuche",
        "Leichte Verdichtung einzelner Flächen|Deutliche Verdichtung größerer Flächen|Schwere, weit verbreitete und dauerhafte Verdichtung",
        "Leichte Lockerung oder Schonung einzelner Flächen|Deutlich weniger verdichtete Flächen|Umfassend und langfristig wiederhergestellte Bodenstruktur"),
    O07: entry("Entwicklung der Abdeckung des Bodens mit Beton, Asphalt oder Gebäuden.",
        "Versiegelte Fläche|Neubau von Straßen, Parkplätzen und Gebäuden|Entsiegelte Flächen|Überschwemmungen nach Starkregen",
        "Flächenstatistiken|Luftbilder|Bebauungspläne",
        "Geringe zusätzliche Versiegelung|Deutliche Zunahme versiegelter Flächen|Sehr starke, dauerhafte Versiegelung großer Gebiete",
        "Kaum neue Versiegelung und erste Entsiegelung|Deutliche Entsiegelung von Flächen|Umfassender und langfristiger Rückbau versiegelter Flächen"),
    O08: entry("Entwicklung der Fähigkeit des Bodens, Pflanzen mit Nährstoffen und Wasser zu versorgen.",
        "Ernteerträge|Humusgehalt|Düngerbedarf|Fruchtfolgen",
        "Bodenanalysen|Agrarstatistiken|Gespräche mit Landwirtschaftsbetrieben",
        "Leichte Abnahme der Fruchtbarkeit|Deutlicher Verlust mit sinkenden Erträgen|Weitgehend und dauerhaft unfruchtbare Böden",
        "Leichte Verbesserung der Fruchtbarkeit|Deutlicher Humusaufbau|Umfassend und langfristig fruchtbare Böden"),
    O09: entry("Entwicklung der Anreicherung von Salzen oder basisch wirkenden Stoffen im Boden.",
        "Salzgehalt und pH-Wert|Salzkrusten|Bewässerungsart und Entwässerung|Aufgegebene Flächen",
        "Bodenanalysen|Berichte der Agrarbehörden|Eigene Beobachtungen",
        "Leicht steigende Salzgehalte|Deutliche Versalzung mit Ertragseinbußen|Großflächig und dauerhaft unbrauchbare Böden",
        "Leicht sinkende Salzgehalte|Deutlich weniger versalzte Flächen|Umfassende und langfristige Sanierung der Böden"),
    O10: entry("Entwicklung des pH-Werts von Böden oder Gewässern durch Säureeinträge.",
        "pH-Werte|Säurebildende Emissionen|Schäden an Pflanzen und Gewässerleben|Kalkungen",
        "Umweltmessnetze|Boden- und Gewässeranalysen|Umweltberichte",
        "Leicht zunehmende Versauerung|Deutliche Versauerung mit sichtbaren Schäden|Schwere und dauerhafte Versauerung",
        "Leicht zurückgehende Versauerung|Deutliche Erholung der pH-Werte|Umfassende und langfristige Erholung"),
    O11: entry("Entwicklung der Belastung von Böden und Gewässern mit zu vielen Nährstoffen oder Schadstoffen.",
        "Nitrat- und Phosphatwerte|Algenblüten|Einsatz von Dünger und Pflanzenschutzmitteln|Bekannte Altlasten",
        "Gewässerberichte|Messdaten der Behörden|Agrarstatistiken",
        "Leicht steigende Einträge|Deutliche Überdüngung oder Schadstoffbelastung|Umkippende Gewässer oder großflächig vergiftete Böden",
        "Leicht sinkende Einträge|Deutlich geringere Belastung|Umfassend und langfristig unbelastete Böden und Gewässer"),
    O12: entry("Entwicklung der Verfügbarkeit von nutzbarem Süßwasser für Menschen, Landwirtschaft und Natur.",
        "Wasserverbrauch|Versorgungsengpässe|Verluste im Leitungsnetz|Niederschlag und Abfluss",
        "Wasserversorger|Klima- und Gewässerdaten|Befragungen der Bevölkerung",
        "Gelegentlich knapperes Wasser|Deutliche Engpässe und Nutzungskonflikte|Dauerhafter, schwerer Wassermangel",
        "Leicht entspannte Versorgung|Deutlich sicherere Versorgung durch Einsparung oder Schutz|Umfassend und langfristig gesicherte Versorgung"),
    O13: entry("Entwicklung der Höhe und Veränderung des Grundwasserspiegels.",
        "Pegelstände|Entnahmemengen|Trockenfallende Brunnen oder Quellen|Eindringen von Salzwasser",
        "Grundwassermessstellen|Wasserbehörden|Gespräche mit Brunnennutzenden",
        "Leichtes Absinken oder stärkere Schwankungen|Deutliches Absinken mit trockenen Brunnen|Massive und kaum umkehrbare Erschöpfung",
        "Leichte Stabilisierung|Deutliche Erholung der Pegel|Umfassend und langfristig ausgeglichener Grundwasserhaushalt"),
    O14: entry("Entwicklung der Belastung von Flüssen, Seen, Meer und Grundwasser mit Schadstoffen.",
        "Wasserqualität|Anschluss an Kläranlagen|Badeverbote|Müll und Ölspuren in Gewässern",
        "Gewässergüteberichte|Badewassermessungen|Eigene Untersuchungen",
        "Leicht zunehmende Verschmutzung|Deutliche Verschlechterung der Wasserqualität|Schwere und dauerhafte Verseuchung der Gewässer",
        "Leicht sauberere Gewässer|Deutlich bessere Wasserqualität|Umfassend und langfristig sehr gute Wasserqualität"),
    O15: entry("Entwicklung der Schadstoffbelastung in der Luft vor Ort, etwa durch Verkehr, Industrie oder Heizen.",
        "Feinstaub und Stickstoffdioxid|Smogtage|Verkehrsmenge|Art der Heizungen und Anlagen",
        "Luftmessnetze|Umweltberichte|Eigene Beobachtungen",
        "Leicht schlechtere Luft|Deutlich höhere Schadstoffwerte|Dauerhaft gesundheitsgefährdende Luft",
        "Leicht sauberere Luft|Deutlich geringere Schadstoffwerte|Umfassend und langfristig saubere Luft"),
    O16: entry("Entwicklung der Belastung der unteren Atmosphäre über größere Räume, etwa durch bodennahes Ozon.",
        "Ozonwerte|Ausstoß von Vorläuferstoffen|Überschreitungen von Grenzwerten|Ferntransport von Schadstoffen",
        "Überregionale Messnetze|Berichte der Umweltämter|Wetterdienste",
        "Leicht steigende Belastung|Deutlich häufigere Grenzwertüberschreitungen|Dauerhaft sehr hohe Belastung großer Räume",
        "Leicht sinkende Belastung|Deutlich seltenere Überschreitungen|Umfassend und langfristig geringe Belastung"),
    O17: entry("Entwicklung des Ausstoßes von Treibhausgasen und der Folgen des Klimawandels im Gebiet.",
        "Treibhausgasemissionen|Temperatur und Niederschlag|Extremwetterereignisse|Klimaschutz und Anpassung",
        "Wetterdienste|Emissionsbilanzen|Klimaberichte",
        "Leicht steigende Emissionen oder Folgen|Deutlich stärkere Emissionen und spürbare Schäden|Massive, langfristige Folgen bei weiter stark steigenden Emissionen",
        "Leicht sinkende Emissionen oder bessere Anpassung|Deutliche Minderung der Emissionen und Schäden|Umfassende und langfristige Senkung nahe Klimaneutralität"),
    O18: entry("Entwicklung der Ablagerung und Anreicherung von Abfällen und Schadstoffen in der Umwelt.",
        "Abfallmenge je Einwohner|Wilde Deponien und Müll in der Landschaft|Recyclingquote|Sichere Entsorgung",
        "Abfallbilanzen|Angaben der Kommunen|Eigene Müllzählungen",
        "Leicht zunehmende Ablagerungen|Deutlich mehr Abfall in der Umwelt|Massive und dauerhafte Belastung durch Deponien und Schadstoffe",
        "Leicht weniger Ablagerungen|Deutlich weniger Abfall durch Vermeidung und Verwertung|Umfassend und langfristig geordnete Entsorgung mit kaum Ablagerungen")
};

export function getAnchors(criterionId) {

    const data = METHODOLOGY[criterionId] || SYMPTOM_METHODOLOGY[criterionId];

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
// Zunahme; bei „offen“ entscheiden die Schüler selbst und begründen es.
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

    const data = METHODOLOGY[criterionId] || SYMPTOM_METHODOLOGY[criterionId];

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

    // Symptome: Hinweis, was als Verbesserung zählt (zweideutige Symptome verlangen eine Begründung)
    const hinted = SYMPTOMS.find(item => item.id === criterionId);

    if (hinted) {
        container.appendChild(createElement("p", hinted.ambiguous ? OPEN_HINT : hinted.hint, "method-small"));
    }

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
