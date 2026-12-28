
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
        "Weltbank: World Development Indicators (databank.worldbank.org)|OECD Regional Statistics (Anteile der Branchen an Beschäftigung und Wertschöpfung)|Statistikamt und Wirtschaftsberichte der Region|Wirtschaftsförderung oder Industrie- und Handelskammer vor Ort",
        "Leicht wachsende Abhängigkeit von einzelnen Branchen oder Geldgebern|Deutlich einseitigere Ausrichtung der Wirtschaft|Nahezu vollständige und langfristige Abhängigkeit von einer Branche oder einem Geldgeber",
        "Leicht breitere Aufstellung der Wirtschaft|Deutlicher Aufbau weiterer tragfähiger Wirtschaftszweige|Umfassend und langfristig vielfältige, eigenständige Wirtschaft"),
    E02: entry("Entwicklung der dauerhaften Arbeitslosigkeit, die durch den Umbau der Wirtschaft und nicht durch Konjunkturschwankungen entsteht.",
        "Langzeitarbeitslosenquote|Arbeitsplatzverluste in schrumpfenden Branchen|Abstand zwischen vorhandenen und gefragten Qualifikationen|Angebote zur Umschulung und Weiterbildung",
        "ILOSTAT der Internationalen Arbeitsorganisation (ilostat.ilo.org)|Eurostat: Langzeitarbeitslosigkeit (ec.europa.eu/eurostat)|Weltbank: World Development Indicators (Arbeitslosenquote)|Statistiken der nationalen Arbeitsverwaltung",
        "Leichte Zunahme der dauerhaften Arbeitslosigkeit|Deutlicher Wegfall von Arbeitsplätzen ohne ausreichenden Ersatz|Massive und verfestigte Arbeitslosigkeit in weiten Teilen der Bevölkerung",
        "Leichter Rückgang der dauerhaften Arbeitslosigkeit|Deutlich bessere Vermittlung in neue Tätigkeiten|Umfassender und langfristiger Abbau der strukturellen Arbeitslosigkeit"),
    E03: entry("Entwicklung der Unterschiede bei Einkommen, Besitz und Chancen zwischen Bevölkerungsgruppen oder Teilräumen.",
        "Unterschiede bei Einkommen und Vermögen|Armutsquote|Zugang zu Bildung, Gesundheit und Infrastruktur|Gefälle zwischen Zentren und ländlichen Räumen",
        "Weltbank: Poverty and Inequality Platform (pip.worldbank.org)|World Inequality Database (wid.world)|UNDP: Human Development Reports (hdr.undp.org)|Eurostat: Einkommensverteilung und Armutsgefährdung",
        "Leicht wachsende Unterschiede|Deutliche Vertiefung der Kluft zwischen Gruppen oder Räumen|Extreme und dauerhaft verfestigte Ungleichheit",
        "Leichte Verringerung der Unterschiede|Deutliche Angleichung von Einkommen und Chancen|Umfassender und langfristiger Abbau der Disparitäten"),
    E04: entry("Entwicklung überlieferter bäuerlicher Anbau- und Nutzungsformen, etwa durch Aufgabe oder Umstellung von Betrieben und Flächen.",
        "Anzahl traditionell wirtschaftender Betriebe|Traditionell bewirtschaftete Fläche|Altersstruktur und Hofnachfolge|Sicherung von Ernährung und Einkommen",
        "FAOSTAT der Welternährungsorganisation (fao.org/faostat)|Agrarzensus des Landes, in Europa Eurostat: Farm Structure Survey|Copernicus Land Monitoring Service: CORINE Land Cover (land.copernicus.eu)|Gespräche mit Landwirtinnen und Landwirten oder der Landwirtschaftskammer",
        "Der Wandel der Landwirtschaft wirkt sich leicht nachteilig auf das Gebiet aus|Deutliche Nachteile für Versorgung, Landschaft oder Einkommen|Umfassende und schwer umkehrbare Nachteile für Versorgung, Landschaft und Einkommen",
        "Der Wandel der Landwirtschaft wirkt sich leicht vorteilhaft auf das Gebiet aus|Deutliche Vorteile für Versorgung, Landschaft oder Einkommen|Umfassende und langfristige Vorteile für Versorgung, Landschaft und Einkommen"),
    E05: entry("Entwicklung von Umfang und Art des Tourismus in der Region.",
        "Ankünfte und Übernachtungen|Gäste je Einwohner|Verteilung über das Jahr|Akzeptanz bei der Bevölkerung",
        "UN Tourism (früher UNWTO): Tourism Statistics Database|Eurostat: Tourismusstatistiken (Ankünfte, Übernachtungen)|Statistikamt oder Tourismusverband der Region|Befragungen von Einheimischen und Gästen",
        "Umfang oder Art des Tourismus passen etwas schlechter zum Gebiet|Deutliche Nachteile durch Überlastung oder wegbrechende Nachfrage|Der Tourismus schadet dem Gebiet umfassend und langfristig",
        "Umfang oder Art des Tourismus passen etwas besser zum Gebiet|Deutlich mehr Nutzen bei geringeren Belastungen|Umfassend und langfristig verträglicher Tourismus mit großem Nutzen für die Region"),
    E06: entry("Entwicklung der Verkehrswege (auch für den Tourismus) und des Verkehrsaufkommens.",
        "Verkehrsmenge|Länge und Zustand der Verkehrswege|Erreichbarkeit mit öffentlichen Verkehrsmitteln|Lärm, Staus und Unfälle",
        "Eurostat: Verkehrsstatistiken|International Transport Forum (ITF/OECD): Transport Statistics|OpenStreetMap (openstreetmap.org) für Straßen- und Wegenetz|Verkehrszählungen und Verkehrsentwicklungspläne der Region",
        "Leicht nachteilige Veränderung von Erreichbarkeit oder Belastung|Deutlich mehr Belastung oder schlechtere Anbindung|Schwere und dauerhafte Probleme durch Verkehr oder fehlende Anbindung",
        "Leicht vorteilhafte Veränderung von Erreichbarkeit oder Belastung|Deutlich bessere Anbindung oder spürbare Entlastung|Umfassend und langfristig gute Erreichbarkeit bei geringer Belastung"),
    E07: entry("Entwicklung des Einsatzes von Maschinen und Motorfahrzeugen in Produktion und Alltag.",
        "Fahrzeuge und Maschinen je Einwohner oder Betrieb|Arbeitsproduktivität|Wegfall oder Entstehen von Tätigkeiten|Kraftstoffverbrauch",
        "FAOSTAT: Maschinenbestand in der Landwirtschaft (fao.org/faostat)|Zulassungsstatistiken (z. B. Kraftfahrt-Bundesamt, ACEA)|Weltbank: Fahrzeuge je 1.000 Einwohner|Befragungen in Betrieben und Gemeinden",
        "Leichte Nachteile für Arbeit, Umwelt oder Alltag|Deutliche Nachteile, etwa Arbeitsplatzverluste oder höhere Belastungen|Umfassende und langfristige Schäden durch den Einsatz von Maschinen und Fahrzeugen",
        "Leichte Erleichterungen für Arbeit und Alltag|Deutlicher Nutzen bei vertretbaren Folgen|Umfassender und langfristiger Nutzen bei geringen Belastungen"),
    E08: entry("Entwicklung der Menge an Energie, Flächen und Rohstoffen, die für Produktion und Konsum verbraucht wird.",
        "Energieverbrauch je Einwohner|Rohstoffverbrauch|Flächenverbrauch durch Siedlung, Gewerbe und Verkehr|Anteil erneuerbarer Energien und Recyclingquote",
        "Our World in Data: Energy und Land Use (ourworldindata.org)|Internationale Energieagentur: Data and Statistics (iea.org)|Global Footprint Network: Ecological Footprint (footprintnetwork.org)|Eurostat: Energie-, Material- und Flächenstatistiken",
        "Leicht steigender Verbrauch|Deutlich steigender Verbrauch von Energie, Fläche oder Rohstoffen ohne Effizienzgewinne|Massiv und dauerhaft steigender Verbrauch, vor allem nicht erneuerbarer Energien, Flächen und Rohstoffe",
        "Leicht sinkender oder effizienterer Verbrauch|Deutliche Einsparungen und Effizienzgewinne|Umfassende und langfristige Senkung des Verbrauchs"),
    E09: entry("Entwicklung technischer Maßnahmen gegen Umweltbelastungen, zum Beispiel Kläranlagen, Filter oder Abfallbehandlung.",
        "Anschlussgrad an Kläranlagen|Einsatz von Filtertechnik|Anlagen zur Abfallbehandlung|Investitionen in Umwelttechnik",
        "Eurostat: Abwasser- und Abfallbehandlung|WHO/UNICEF Joint Monitoring Programme (washdata.org) zur Abwasserentsorgung|Umweltberichte der Umweltbehörde (z. B. Umweltbundesamt)|Angaben der Kommunen zu Kläranlagen und Filtern",
        "Leichte Verschlechterung bei Wartung oder Abdeckung|Deutlicher Abbau oder Ausfall von Umweltschutzanlagen|Weitgehender und dauerhafter Zusammenbruch des technischen Umweltschutzes",
        "Leichter Ausbau einzelner Maßnahmen|Deutlicher Ausbau von Anlagen und Technik|Flächendeckender und dauerhaft wirksamer technischer Umweltschutz"),
    E10: entry("Entwicklung des Anteils von Dienstleistungen (tertiärer Sektor) an Wirtschaft und Beschäftigung gegenüber Landwirtschaft und Industrie.",
        "Beschäftigte nach Wirtschaftssektoren|Anteil der Dienstleistungen an der Wertschöpfung|Rückgang von Landwirtschaft und Industrie|Vielfalt der Dienstleistungsangebote",
        "Weltbank: Wertschöpfung nach Sektoren (World Development Indicators)|ILOSTAT: Beschäftigung nach Wirtschaftssektoren (ilostat.ilo.org)|Eurostat: Strukturelle Unternehmensstatistik|Statistikamt der Region",
        "Die Verschiebung zu Dienstleistungen bringt dem Gebiet leichte Nachteile|Deutliche Nachteile, etwa wegbrechende Produktion oder einseitige Ausrichtung|Umfassende und langfristige Nachteile, etwa Verlust von Arbeitsplätzen in anderen Sektoren",
        "Die Verschiebung zu Dienstleistungen bringt dem Gebiet leichte Vorteile|Deutliche Vorteile, etwa neue qualifizierte Arbeitsplätze|Umfassend und langfristig ausgewogene Wirtschaftsstruktur"),
    E11: entry("Entwicklung der Leistung je Beschäftigtem oder je eingesetzter Ressource in Produktion und Dienstleistung.",
        "Wertschöpfung je Beschäftigtem|Ertrag je Fläche|Ressourceneinsatz je Produkt|Wegfall oder Entstehen von Arbeitsplätzen",
        "OECD: Productivity Statistics (oecd.org)|ILOSTAT: Arbeitsproduktivität (ilostat.ilo.org)|FAOSTAT: Erträge je Fläche (fao.org/faostat)|Betriebsbefragungen und regionale Wirtschaftsberichte",
        "Die Produktivitätsentwicklung bringt dem Gebiet leichte Nachteile|Deutliche Nachteile, etwa Arbeitsplatzverluste oder höhere Umweltbelastung|Umfassende und langfristige Nachteile für Beschäftigte oder Umwelt",
        "Die Produktivitätsentwicklung bringt dem Gebiet leichte Vorteile|Deutlich mehr Wohlstand bei vertretbaren Folgen|Umfassend und langfristig höhere Leistung bei geringer Belastung"),
    E12: entry("Entwicklung der Einbindung der regionalen Wirtschaft in weltweite Märkte für Güter, Dienstleistungen und Kapital.",
        "Exportanteil und Importabhängigkeit|Ausländische Investitionen und Eigentümer|Abhängigkeit von Weltmarktpreisen|Konkurrenz durch internationale Anbieter",
        "UNCTADstat (unctadstat.unctad.org)|WTO: Statistics Database (stats.wto.org)|Weltbank: Handel in Prozent des Bruttoinlandsprodukts|Außenhandelsstatistiken des Landes oder der Region",
        "Die Marktöffnung bringt dem Gebiet leichte Nachteile|Deutliche Nachteile, etwa Verdrängung heimischer Betriebe|Umfassende und langfristige Abhängigkeit von Weltmarktschwankungen",
        "Die Marktöffnung bringt dem Gebiet leichte Vorteile|Deutlich mehr Absatzchancen und Einkommen|Umfassend und langfristig stabile Einbindung mit breitem Nutzen"),
    E13: entry("Entwicklung von Verbreitung und Nutzung der Informationstechnologie in Wirtschaft, Bildung und Alltag.",
        "Internetzugang und Breitbandabdeckung|Digitale Angebote in Betrieben und Verwaltung|Neue Arbeitsplätze und wegfallende Tätigkeiten|Digitale Kompetenz der Bevölkerung",
        "ITU DataHub der Internationalen Fernmeldeunion (datahub.itu.int)|Weltbank: Internetnutzer und Mobilfunkverträge|Eurostat: Digitale Wirtschaft und Gesellschaft|Our World in Data: Technology Adoption (ourworldindata.org)",
        "Die Entwicklung bringt dem Gebiet leichte Nachteile, etwa ungleichen Zugang|Deutliche Nachteile, etwa Arbeitsplatzverluste oder digitale Spaltung|Umfassende und langfristige Nachteile für Teilhabe oder Arbeit",
        "Die Entwicklung bringt dem Gebiet leichte Vorteile|Deutlich besserer Zugang zu Wissen, Diensten und Arbeit|Umfassender und langfristiger Nutzen für alle Bevölkerungsgruppen"),
    E14: entry("Entwicklung der Gefahren, die durch den Einsatz komplexer Technik entstehen, zum Beispiel Störfälle, Ausfälle oder Datenmissbrauch.",
        "Störfälle und Unfälle in Anlagen|Abhängigkeit von störanfälliger Technik|Angriffe auf IT-Systeme|Sicherheitsvorschriften und Kontrollen",
        "EM-DAT, Internationale Katastrophendatenbank (emdat.be), enthält auch technische Unfälle|Berichte der Störfall- und Aufsichtsbehörden|Bundesamt für Sicherheit in der Informationstechnik: Lagebericht (bsi.bund.de)|Presse- und Fallberichte zu Störfällen und Ausfällen",
        "Leicht steigendes Risiko|Deutlich mehr Störfälle oder Abhängigkeit von riskanter Technik|Schwere Technikunfälle oder großflächige Ausfälle mit langfristigen Folgen",
        "Leicht sinkendes Risiko|Deutlich sicherere Technik und bessere Kontrolle|Umfassend und langfristig geringe Technikrisiken"),
    O01: entry("Entwicklung der schleichenden Schädigung von Ökosystemen, ohne dass sie ganz zerstört werden.",
        "Zustand von Wäldern, Gewässern und Küstenlebensräumen|Vorkommen empfindlicher Arten|Trittschäden und Störungen|Größe zusammenhängender Lebensräume",
        "IPBES: Globaler Bericht zu Biodiversität und Ökosystemleistungen (ipbes.net)|Yale Environmental Performance Index (epi.yale.edu)|Copernicus Land Monitoring Service (land.copernicus.eu)|Berichte der Naturschutzbehörde oder des Schutzgebiets",
        "Leichte zusätzliche Schäden an einzelnen Lebensräumen|Deutliche Schädigung mehrerer Ökosysteme|Schwere, großflächige und kaum umkehrbare Schädigung",
        "Leichte Erholung einzelner Lebensräume|Deutliche Erholung mehrerer Ökosysteme|Umfassende und langfristige Erholung der Ökosysteme"),
    O02: entry("Entwicklung der Umwandlung natürlicher Flächen in andere Nutzungen, zum Beispiel für Siedlung, Landwirtschaft, Bergbau oder Tourismus.",
        "Flächenbilanz naturnaher Gebiete|Neue Bau-, Acker- oder Abbauflächen|Zerschneidung von Landschaften|Schutzgebiete und Renaturierung",
        "Copernicus Land Monitoring Service: CORINE Land Cover (land.copernicus.eu)|ESA WorldCover (esa-worldcover.org)|Global Forest Watch (globalforestwatch.org)|Flächenstatistik des Landes oder der Kommune",
        "Leicht zunehmende Umwandlung natürlicher Flächen|Deutlicher Verlust natürlicher Flächen|Großflächiger und kaum umkehrbarer Verlust natürlicher Ökosysteme",
        "Leicht geringerer Flächenverlust|Deutlich weniger Umwandlung, Flächen werden geschützt|Umfassend und langfristig kein weiterer Verlust, teils Renaturierung"),
    O19: entry("Entwicklung der Rodung und des Einschlags von Wäldern und Gehölzen.",
        "Waldfläche und Baumbestand|Holzeinschlag und Brennholznutzung|Rodung für Acker, Weide oder Bergbau|Aufforstung und Schutz",
        "Global Forest Watch: Tree Cover Loss (globalforestwatch.org)|Our World in Data: Forests and Deforestation (ourworldindata.org)|FAO: Global Forest Resources Assessment (fao.org/forest-resources-assessment)|Forstberichte der zuständigen Landesbehörde",
        "Leicht zunehmende Rodung|Deutlicher Waldverlust|Großflächige und dauerhafte Entwaldung",
        "Leicht weniger Rodung|Deutlich weniger Waldverlust, Aufforstung beginnt|Umfassend und langfristig stabiler oder wachsender Waldbestand"),
    O03: entry("Entwicklung der Zahl der Arten in der Region.",
        "Artenzahlen und Rote Listen|Bestände leitender Arten|Größe und Vernetzung von Lebensräumen|Gebietsfremde Arten",
        "IUCN Red List of Threatened Species (iucnredlist.org)|Living Planet Index (livingplanetindex.org)|GBIF, Global Biodiversity Information Facility (gbif.org)|Berichte der Naturschutzbehörden und Naturschutzverbände",
        "Leichter Rückgang einzelner Arten|Deutliches Artensterben|Massiver und unumkehrbarer Verlust vieler Arten",
        "Leichte Stabilisierung gefährdeter Arten|Deutliche Erholung von Beständen|Umfassend und langfristig gesicherte Artenvielfalt"),
    O20: entry("Entwicklung der Vielfalt innerhalb von Arten, etwa bei Wildpopulationen, Nutzpflanzen und Nutztieren.",
        "Zahl alter Sorten und Rassen|Größe und Vernetzung von Populationen|Anteil weniger Hochleistungssorten|Saatgutbanken und Erhaltungsprogramme",
        "FAO: DAD-IS, Domestic Animal Diversity Information System (fao.org/dad-is)|FAO: WIEWS zu pflanzengenetischen Ressourcen (fao.org/wiews)|IUCN Red List of Threatened Species (iucnredlist.org)|Berichte zu Sorten- und Rassenvielfalt der Agrarbehörde",
        "Leichter Verlust von Sorten oder Beständen|Deutliche Verarmung, wenige Sorten oder Rassen dominieren|Massive und kaum umkehrbare genetische Verarmung",
        "Leichte Stabilisierung gefährdeter Sorten oder Bestände|Deutlich mehr Vielfalt durch Erhaltungsmaßnahmen|Umfassend und langfristig gesicherte genetische Vielfalt"),
    O04: entry("Entwicklung der Nutzung biologischer Ressourcen wie Holz, Fisch oder Wild im Verhältnis zum Nachwachsen.",
        "Fangmengen und Holzeinschlag|Bestandsentwicklung genutzter Arten|Nachhaltigkeitssiegel|Nutzungsquoten und Schonzeiten",
        "FAO: FishStat zu Fischerei und Aquakultur (fao.org/fishery)|Our World in Data: Fish and Overfishing (ourworldindata.org)|Bestandsberichte der Fischerei- und Forstbehörden (im Nordostatlantik z. B. ICES)|Nachhaltigkeitssiegel wie MSC (Fisch) und FSC (Holz)",
        "Nutzung leicht über dem Nachwachsen|Deutliche Übernutzung mit sinkenden Beständen|Zusammenbruch von Beständen durch dauerhafte Übernutzung",
        "Nutzung nähert sich dem Nachwachsen leicht an|Deutlich nachhaltigere Nutzung, Bestände erholen sich|Umfassend und langfristig nachhaltige Nutzung"),
    O21: entry("Entwicklung der Beweidung von Flächen über das Maß hinaus, das die Pflanzendecke verträgt.",
        "Viehbesatz je Fläche|Zustand der Pflanzendecke|Kahle Stellen und Trittschäden|Regeln und Wechsel der Weideflächen",
        "FAOSTAT: Viehbestand und Weideflächen (fao.org/faostat)|UNCCD: Global Land Outlook (unccd.int)|Satellitenbilder zur Vegetation (Copernicus Browser, NASA Worldview)|Gespräche mit Weidebetrieben",
        "Leicht höherer Viehbesatz|Deutlicher Verlust der Pflanzendecke|Großflächig kahle Weiden und beginnende Wüstenbildung",
        "Leicht angepasster Viehbesatz|Deutlich erholte Weideflächen|Umfassend und langfristig tragfähige Beweidung"),
    O05: entry("Entwicklung von Abtrag und Verlust von Boden durch Wasser, Wind oder Nutzung, einschließlich Verdichtung und Qualitätsverlust.",
        "Abtragsraten und Erosionsrinnen|Anteil nackter Böden|Verdichtung durch Maschinen oder Tritt|Erdrutsche und Bodenverluste",
        "FAO: Global Soil Partnership (fao.org/global-soil-partnership)|European Soil Data Centre, ESDAC (esdac.jrc.ec.europa.eu)|ISRIC: SoilGrids (soilgrids.org)|Bodenberichte der Landesämter und eigene Beobachtungen",
        "Leicht zunehmender Bodenabtrag|Deutlicher Bodenverlust mit sichtbaren Schäden|Großflächig verlorener oder unbrauchbarer Boden",
        "Leicht geringerer Bodenabtrag|Deutlich weniger Erosion und Verdichtung|Umfassend und langfristig geschützter Boden"),
    O07: entry("Entwicklung der Abdeckung des Bodens mit Beton, Asphalt oder Gebäuden.",
        "Versiegelte Fläche|Neubau von Straßen, Parkplätzen und Gebäuden|Entsiegelte Flächen|Überschwemmungen nach Starkregen",
        "Copernicus Land Monitoring Service: Imperviousness (land.copernicus.eu)|Eurostat: LUCAS, Bodenbedeckung und Landnutzung|Umweltbundesamt: Flächenverbrauch (umweltbundesamt.de)|Satellitenbild-Zeitreihen (zum Beispiel Google Earth)",
        "Geringe zusätzliche Versiegelung|Deutliche Zunahme versiegelter Flächen|Sehr starke, dauerhafte Versiegelung großer Gebiete",
        "Kaum neue Versiegelung und erste Entsiegelung|Deutliche Entsiegelung von Flächen|Umfassender und langfristiger Rückbau versiegelter Flächen"),
    O08: entry("Entwicklung der Fähigkeit des Bodens, Pflanzen mit Nährstoffen und Wasser zu versorgen.",
        "Ernteerträge|Humusgehalt|Düngerbedarf|Fruchtfolgen",
        "FAO: Global Soil Partnership (fao.org/global-soil-partnership)|ISRIC: SoilGrids (soilgrids.org)|European Soil Data Centre, ESDAC: Humusgehalt (esdac.jrc.ec.europa.eu)|Bodenanalysen der Landwirtschaftsbehörde",
        "Leichte Abnahme der Fruchtbarkeit|Deutlicher Verlust mit sinkenden Erträgen|Weitgehend und dauerhaft unfruchtbare Böden",
        "Leichte Verbesserung der Fruchtbarkeit|Deutlicher Humusaufbau|Umfassend und langfristig fruchtbare Böden"),
    O09: entry("Entwicklung der Anreicherung von Salzen oder basisch wirkenden Stoffen im Boden.",
        "Salzgehalt und pH-Wert|Salzkrusten|Bewässerungsart und Entwässerung|Aufgegebene Flächen",
        "FAO: Global Map of Salt-affected Soils (fao.org/global-soil-partnership)|UNCCD: Global Land Outlook (unccd.int)|FAO: AQUASTAT zu bewässerten Flächen (fao.org/aquastat)|Bodenanalysen und Berichte der Agrarbehörden",
        "Leicht steigende Salzgehalte|Deutliche Versalzung mit Ertragseinbußen|Großflächig und dauerhaft unbrauchbare Böden",
        "Leicht sinkende Salzgehalte|Deutlich weniger versalzte Flächen|Umfassende und langfristige Sanierung der Böden"),
    O10: entry("Entwicklung des pH-Werts von Böden oder Gewässern durch Säureeinträge.",
        "pH-Werte|Säurebildende Emissionen|Schäden an Pflanzen und Gewässerleben|Kalkungen",
        "UNECE: Übereinkommen über weiträumige grenzüberschreitende Luftverunreinigung (unece.org)|Europäische Umweltagentur EEA: Versauerung und Luftschadstoffe (eea.europa.eu)|Umweltbundesamt: Messnetze zu Boden und Gewässern|Messdaten der Umweltbehörden",
        "Leicht zunehmende Versauerung|Deutliche Versauerung mit sichtbaren Schäden|Schwere und dauerhafte Versauerung",
        "Leicht zurückgehende Versauerung|Deutliche Erholung der pH-Werte|Umfassende und langfristige Erholung"),
    O11: entry("Entwicklung der Belastung von Böden und Gewässern mit Schadstoffen und überschüssigen Nährstoffen aus Düngern.",
        "Nitrat- und Phosphatwerte|Einsatz von Dünger und Pflanzenschutzmitteln|Schwermetalle und Chemikalien in Böden und Gewässern|Bekannte Altlasten",
        "EEA: Nährstoff- und Nitratindikatoren (eea.europa.eu)|FAOSTAT: Dünger- und Pestizideinsatz (fao.org/faostat)|Eurostat: Bruttonährstoffbilanz|Gewässergüteberichte der Umweltbehörde",
        "Leicht steigende Einträge|Deutliche Überdüngung oder Schadstoffbelastung|Großflächig vergiftete oder überdüngte Böden und Gewässer",
        "Leicht sinkende Einträge|Deutlich geringere Belastung|Umfassend und langfristig unbelastete Böden und Gewässer"),
    O22: entry("Entwicklung der Überversorgung von Gewässern mit Nährstoffen, die zu starkem Algenwachstum und Sauerstoffmangel führt.",
        "Phosphat- und Nitratgehalt|Algenblüten|Sauerstoffgehalt und Fischsterben|Nährstoffeinträge aus Landwirtschaft und Abwasser",
        "EEA: Wasserqualität und Nährstoffe (eea.europa.eu)|Copernicus Marine Service: Chlorophyll (marine.copernicus.eu)|HELCOM (Ostsee) und OSPAR (Nordostatlantik): Berichte zur Eutrophierung|Messdaten der Wasserbehörden",
        "Leicht stärkeres Algenwachstum|Deutliche Algenblüten und Sauerstoffmangel|Umkippende Gewässer mit dauerhaftem Fischsterben",
        "Leicht klareres Wasser|Deutlich weniger Algenblüten|Umfassend und langfristig nährstoffarme, gesunde Gewässer"),
    O12: entry("Entwicklung der Verfügbarkeit von nutzbarem Süßwasser für Menschen, Landwirtschaft und Natur.",
        "Wasserverbrauch|Versorgungsengpässe|Verluste im Leitungsnetz|Niederschlag und Abfluss",
        "FAO: AQUASTAT (fao.org/aquastat)|WRI: Aqueduct Water Risk Atlas (wri.org/aqueduct)|UN: SDG-Indikator 6.4.2, Wasserstress (unstats.un.org/sdgs)|Berichte der Wasserversorger",
        "Gelegentlich knapperes Wasser|Deutliche Engpässe und Nutzungskonflikte|Dauerhafter, schwerer Wassermangel",
        "Leicht entspannte Versorgung|Deutlich sicherere Versorgung durch Einsparung oder Schutz|Umfassend und langfristig gesicherte Versorgung"),
    O13: entry("Entwicklung der Höhe und Veränderung des Grundwasserspiegels.",
        "Pegelstände|Entnahmemengen|Trockenfallende Brunnen oder Quellen|Eindringen von Salzwasser",
        "IGRAC: Global Groundwater Monitoring Network (un-igrac.org)|NASA GRACE: Satellitenmessung von Wasserspeichern (grace.jpl.nasa.gov)|Grundwassermessstellen der Landesämter|Gespräche mit Brunnennutzenden",
        "Leichtes Absinken oder stärkere Schwankungen|Deutliches Absinken mit trockenen Brunnen|Massive und kaum umkehrbare Erschöpfung",
        "Leichte Stabilisierung|Deutliche Erholung der Pegel|Umfassend und langfristig ausgeglichener Grundwasserhaushalt"),
    O14: entry("Entwicklung der Belastung von Flüssen, Seen, Meer und Grundwasser mit Schadstoffen.",
        "Wasserqualität|Anschluss an Kläranlagen|Badeverbote|Müll und Ölspuren in Gewässern",
        "UNEP: GEMStat, Gewässergütedaten (gemstat.org)|WHO/UNICEF Joint Monitoring Programme (washdata.org)|EEA: Wasserqualität und Badegewässer (eea.europa.eu)|Eigene Messungen mit Teststreifen oder Gewässerprotokolle der Behörde",
        "Leicht zunehmende Verschmutzung|Deutliche Verschlechterung der Wasserqualität|Schwere und dauerhafte Verseuchung der Gewässer",
        "Leicht sauberere Gewässer|Deutlich bessere Wasserqualität|Umfassend und langfristig sehr gute Wasserqualität"),
    O15: entry("Entwicklung der Schadstoffbelastung in der Luft vor Ort, etwa durch Verkehr, Industrie oder Heizen.",
        "Feinstaub und Stickstoffdioxid|Smogtage|Verkehrsmenge|Art der Heizungen und Anlagen",
        "WHO: Ambient Air Quality Database (who.int)|IQAir: World Air Quality Report (iqair.com)|EEA: Air Quality in Europe (eea.europa.eu)|OpenAQ (openaq.org)",
        "Leicht schlechtere Luft|Deutlich höhere Schadstoffwerte|Dauerhaft gesundheitsgefährdende Luft",
        "Leicht sauberere Luft|Deutlich geringere Schadstoffwerte|Umfassend und langfristig saubere Luft"),
    O16: entry("Entwicklung der Belastung der unteren Atmosphäre über größere Räume, etwa durch bodennahes Ozon.",
        "Ozonwerte|Ausstoß von Vorläuferstoffen|Überschreitungen von Grenzwerten|Ferntransport von Schadstoffen",
        "Copernicus Atmosphere Monitoring Service (atmosphere.copernicus.eu)|EEA: Ozonbelastung (eea.europa.eu)|Messnetze der Umweltämter, in Deutschland Umweltbundesamt|NASA Worldview: Satellitenbilder zur Atmosphäre (worldview.earthdata.nasa.gov)",
        "Leicht steigende Belastung|Deutlich häufigere Grenzwertüberschreitungen|Dauerhaft sehr hohe Belastung großer Räume",
        "Leicht sinkende Belastung|Deutlich seltenere Überschreitungen|Umfassend und langfristig geringe Belastung"),
    O17: entry("Entwicklung des Ausstoßes von Treibhausgasen und der Folgen des Klimawandels im Gebiet.",
        "Treibhausgasemissionen|Temperatur und Niederschlag|Extremwetterereignisse|Klimaschutz und Anpassung",
        "Our World in Data: CO₂ and Greenhouse Gas Emissions (ourworldindata.org)|Global Carbon Project (globalcarbonproject.org)|Copernicus Climate Change Service (climate.copernicus.eu)|Nationaler Wetterdienst (in Deutschland Deutscher Wetterdienst): Klimaberichte",
        "Leicht steigende Emissionen oder Folgen|Deutlich stärkere Emissionen und spürbare Schäden|Massive, langfristige Folgen bei weiter stark steigenden Emissionen",
        "Leicht sinkende Emissionen oder bessere Anpassung|Deutliche Minderung der Emissionen und Schäden|Umfassende und langfristige Senkung nahe Klimaneutralität"),
    O18: entry("Entwicklung der Ablagerung und Anreicherung von Abfällen und Schadstoffen in der Umwelt.",
        "Abfallmenge je Einwohner|Wilde Deponien und Müll in der Landschaft|Recyclingquote|Sichere Entsorgung",
        "Weltbank: What a Waste Global Database (datacatalog.worldbank.org)|UNEP: Global Waste Management Outlook (unep.org)|Eurostat: Abfallstatistiken|Kommunale Abfallbilanzen und eigene Müllzählungen",
        "Leicht zunehmende Ablagerungen|Deutlich mehr Abfall in der Umwelt|Massive und dauerhafte Belastung durch Deponien und Schadstoffe",
        "Leicht weniger Ablagerungen|Deutlich weniger Abfall durch Vermeidung und Verwertung|Umfassend und langfristig geordnete Entsorgung mit kaum Ablagerungen"),
    O23: entry("Entwicklung des Transports von Abfällen in andere Regionen oder Länder, etwa durch Export, Verbringung oder Auslagerung von Deponien.",
        "Abfallexporte und -importe|Standorte von Deponien und Müllkippen|Illegale Verbringung|Betroffene Wohngebiete in der Nähe",
        "Eurostat: Abfalltransporte, Datensatz env_wasship (ec.europa.eu/eurostat)|Basler Übereinkommen: Nationale Berichte (basel.int)|UN Comtrade: Handelsdaten (comtradeplus.un.org)|Berichte von Umweltorganisationen wie dem Basel Action Network",
        "Leicht mehr Abfallverlagerung|Deutlich mehr Abfall wird in schwächere Regionen verlagert|Massive und dauerhafte Abfallexporte mit schweren Folgen am Zielort",
        "Leicht weniger Verlagerung|Deutlich mehr Abfallbehandlung vor Ort|Umfassend und langfristig verantwortliche Entsorgung ohne Verlagerung"),
    S01: entry("Entwicklung der Erkrankungen und Beschwerden, die durch Umweltbelastungen entstehen.",
        "Atemwegserkrankungen und Allergien|Erkrankungen durch verunreinigtes Wasser|Belastung durch Lärm und Hitze|Zugang zu medizinischer Versorgung",
        "WHO: Global Health Observatory (who.int/data/gho)|IHME: Global Burden of Disease (healthdata.org)|Our World in Data: Air Pollution (ourworldindata.org)|Gesundheitsämter und Statistiken der Krankenkassen",
        "Leichte Zunahme umweltbedingter Beschwerden|Deutliche Zunahme umweltbedingter Erkrankungen|Schwere und dauerhafte Gesundheitsschäden in weiten Teilen der Bevölkerung",
        "Leichter Rückgang umweltbedingter Beschwerden|Deutlich weniger umweltbedingte Erkrankungen|Umfassende und langfristige Beseitigung wesentlicher Gesundheitsrisiken"),
    S02: entry("Entwicklung der Zahl der Menschen in der Region.",
        "Einwohnerzahl und Bevölkerungsdichte|Geburten und Sterbefälle|Altersstruktur|Auslastung von Wohnraum und Infrastruktur",
        "UN DESA: World Population Prospects (population.un.org/wpp)|Weltbank: Bevölkerungsdaten (databank.worldbank.org)|Our World in Data: Population Growth (ourworldindata.org)|Zensus und Statistikamt der Region",
        "Die Bevölkerungsentwicklung bringt dem Gebiet leichte Nachteile|Deutliche Probleme durch Überlastung oder Überalterung und Leerstand|Die Bevölkerungsentwicklung gefährdet Versorgung oder Lebensqualität umfassend und langfristig",
        "Die Bevölkerungsentwicklung bringt dem Gebiet leichte Vorteile|Deutlich ausgewogenere Altersstruktur oder bessere Auslastung|Umfassend und langfristig tragfähige Bevölkerungsentwicklung"),
    S03: entry("Entwicklung der Zu- und Abwanderung, auch der Arbeitsmigration.",
        "Zuzüge und Fortzüge|Arbeitsmigration|Leerstand oder Überlastung von Wohnraum|Gründe für Zuzug oder Wegzug",
        "UN DESA: International Migrant Stock (un.org/development/desa/pd)|IOM: Migration Data Portal (migrationdataportal.org)|Eurostat: Migrationsstatistiken|Einwohnermeldestatistik der Kommune",
        "Die Wanderung bringt dem Gebiet leichte Nachteile|Deutliche Probleme durch Überlastung oder Entvölkerung|Die Wanderung gefährdet Versorgung oder Zusammenhalt umfassend und langfristig",
        "Die Wanderung bringt dem Gebiet leichte Vorteile|Deutlich ausgewogenere Zu- und Abwanderung|Umfassend und langfristig tragfähige Wanderungsentwicklung"),
    S11: entry("Entwicklung der Abwanderung, vor allem junger Menschen, aus ländlichen Räumen in die Städte.",
        "Abwanderung junger Menschen|Leerstand in ländlichen Orten|Arbeits- und Ausbildungsangebote auf dem Land|Gründe für den Wegzug (Armut, Hoffnung auf Arbeit)",
        "UN DESA: World Urbanization Prospects (population.un.org/wup)|Weltbank: Städtische und ländliche Bevölkerung (databank.worldbank.org)|Our World in Data: Urbanization (ourworldindata.org)|Gemeinde- und Schulstatistiken zur Abwanderung junger Menschen",
        "Leicht zunehmende Abwanderung|Deutliche Entvölkerung ländlicher Orte|Ganze Dörfer und Regionen verlieren dauerhaft ihre Bevölkerung",
        "Leicht geringere Abwanderung|Deutlich mehr Perspektiven auf dem Land|Umfassend und langfristig stabile ländliche Räume"),
    S04: entry("Entwicklung des Wachstums der Städte und der Ausdehnung der Bebauung in die Landschaft.",
        "Siedlungsfläche|Anteil der städtischen Bevölkerung|Bebauung am Ortsrand und entlang der Küsten oder Straßen|Versorgung der neuen Siedlungsgebiete",
        "UN-Habitat: Urban Data (data.unhabitat.org)|Global Human Settlement Layer (ghsl.jrc.ec.europa.eu)|Copernicus Land Monitoring Service: CORINE Land Cover (land.copernicus.eu)|Flächennutzungs- und Bebauungspläne der Stadtplanung",
        "Leichte Nachteile durch die Siedlungsentwicklung|Deutliche Zersiedelung oder Versorgungslücken|Weitgehend ungeordnete Siedlungsentwicklung mit dauerhaften Schäden",
        "Leichte Vorteile durch die Siedlungsentwicklung|Deutlich besser geordnete und versorgte Siedlungen|Umfassend und langfristig flächensparende, gut versorgte Siedlungsentwicklung"),
    S05: entry("Entwicklung von Umsiedlungen, bei denen Menschen ihren Wohnort gegen ihren Willen verlassen müssen.",
        "Zahl der betroffenen Personen|Ursachen der Umsiedlung|Entschädigung und Ersatzwohnraum|Beteiligung der Betroffenen",
        "IDMC: Internal Displacement Monitoring Centre (internal-displacement.org)|UNHCR: Refugee Data Finder (unhcr.org/refugee-statistics)|Land Matrix zu Landnahme und Umsiedlung (landmatrix.org)|Berichte von Amnesty International und Human Rights Watch",
        "Einzelne zusätzliche Zwangsumsiedlungen oder Verdrängungen|Deutlich mehr Menschen werden gegen ihren Willen umgesiedelt|Massenhafte und dauerhafte Vertreibung ganzer Gemeinschaften",
        "Leichter Rückgang von Zwangsumsiedlungen|Deutlich weniger Betroffene und besserer Schutz|Umfassendes und langfristiges Ende von Zwangsumsiedlungen"),
    S06: entry("Entwicklung von Ausschluss, Streit und Konflikten in der Gesellschaft.",
        "Teilhabe verschiedener Gruppen|Konflikte um Land, Wasser oder Arbeit|Diskriminierung|Vertrauen und Zusammenhalt",
        "Uppsala Conflict Data Program (ucdp.uu.se)|ACLED: Armed Conflict Location & Event Data (acleddata.com)|World Values Survey (worldvaluessurvey.org)|Berichte von Antidiskriminierungsstellen und Menschenrechtsorganisationen",
        "Leichte Zunahme von Spannungen oder Ausgrenzung|Deutliche Konflikte und Benachteiligung einzelner Gruppen|Tiefe und dauerhafte Spaltung der Gesellschaft",
        "Leichter Abbau von Spannungen oder Ausgrenzung|Deutlich bessere Teilhabe und Konfliktlösung|Umfassend und langfristig friedliches, gleichberechtigtes Zusammenleben"),
    S07: entry("Entwicklung der Sicherheit dessen, wovon Menschen leben, etwa Boden, Wasser oder Arbeit.",
        "Zugang zu Land und Wasser|Möglichkeiten für Einkommen und Selbstversorgung|Ernährungssicherheit|Abhängigkeit von Hilfen",
        "FAO: Bericht zur Ernährungssicherheit SOFI (fao.org/publications/sofi)|Weltbank: Poverty and Inequality Platform (pip.worldbank.org)|UNDP: Human Development Reports (hdr.undp.org)|Befragungen und Gespräche vor Ort",
        "Leichte Einschränkung von Lebensgrundlagen|Deutlicher Verlust von Lebensgrundlagen für viele Menschen|Weitgehender und dauerhafter Verlust der Lebensgrundlagen",
        "Leichte Sicherung oder Verbesserung der Lebensgrundlagen|Deutlich sicherere Lebensgrundlagen|Umfassend und langfristig gesicherte Lebensgrundlagen"),
    S08: entry("Entwicklung der Übernahme von Konsumgewohnheiten und Lebensweisen aus westlichen Industrieländern.",
        "Verbreitung importierter Waren und internationaler Ketten|Veränderung von Ernährung und Freizeit|Bedeutung örtlicher Bräuche und Sprache|Abfall- und Ressourcenverbrauch",
        "Global Footprint Network (footprintnetwork.org)|OECD: Household Consumption und Better Life Index (oecd.org)|Weltbank: Konsumausgaben der privaten Haushalte|Marktforschungsberichte (zum Beispiel Statista)",
        "Der Wandel der Lebensstile bringt leichte Nachteile|Deutlicher Verlust örtlicher Kultur oder höhere Belastungen|Umfassende und dauerhafte Verdrängung örtlicher Lebensweisen mit großen Schäden",
        "Der Wandel der Lebensstile bringt leichte Vorteile|Deutliche Vorteile bei gewahrter örtlicher Kultur|Umfassender und langfristiger Gewinn an Lebensqualität und kultureller Vielfalt"),
    S09: entry("Entwicklung der Bereitschaft und Möglichkeit, für Arbeit, Freizeit oder Ausbildung weite Wege zurückzulegen.",
        "Pendlerzahlen und Pendelwege|Ausbildung oder Studium außerhalb der Region|Freizeit- und Urlaubsreisen|Verfügbare Verkehrsmittel",
        "Eurostat: Pendeln und Verkehrsverhalten|Mobilität in Deutschland (mobilitaet-in-deutschland.de)|ITF Transport Outlook (itf-oecd.org)|Befragungen der Bevölkerung",
        "Die veränderte Mobilität bringt leichte Nachteile|Deutliche Belastungen oder eingeschränkte Chancen|Umfassende und dauerhafte Nachteile für Gemeinschaft, Umwelt oder Chancen",
        "Die veränderte Mobilität bringt leichte Vorteile|Deutlich bessere Chancen bei vertretbaren Belastungen|Umfassend und langfristig große Chancen bei geringen Belastungen"),
    S10: entry("Entwicklung von Wissen und Bewusstsein der Bevölkerung für globale Umwelt- und Entwicklungsprobleme.",
        "Bildungs- und Informationsangebote|Engagement in Initiativen und Vereinen|Umweltbewusstes Verhalten im Alltag|Berücksichtigung in politischen Entscheidungen",
        "Eurobarometer: Einstellungen zu Umwelt und Klimawandel|Lloyd's Register Foundation World Risk Poll (wrp.lrfoundation.org.uk)|Pew Research Center: Global Attitudes (pewresearch.org)|Umweltbewusstseinsstudie des Umweltbundesamts",
        "Leicht nachlassendes Interesse|Deutlich weniger Wissen, Angebote oder Engagement|Weitgehender und dauerhafter Verlust des Problembewusstseins",
        "Leicht wachsendes Interesse|Deutlich mehr Wissen und Engagement|Breit verankertes, dauerhaft handlungswirksames Bewusstsein"),
    S12: entry("Entwicklung der Erwartungen der Menschen an Einkommen, Konsum, Wohnen und Dienstleistungen.",
        "Konsumausgaben und Konsumgewohnheiten|Erwartungen an Wohnraum, Mobilität und Ausstattung|Zufriedenheit mit der Versorgung|Befragungen zu Wünschen und Lebensstandard",
        "OECD: Better Life Index (oecdbetterlifeindex.org)|Weltbank: Konsumausgaben der privaten Haushalte|Eurobarometer: Lebenszufriedenheit|Befragungen zu Wünschen und Lebensstandard",
        "Die Entwicklung der Ansprüche bringt dem Gebiet leichte Nachteile|Deutlich überhöhte Ansprüche, die Ressourcen oder Zufriedenheit belasten|Umfassende und langfristige Nachteile durch nicht erfüllbare Ansprüche",
        "Die Entwicklung der Ansprüche bringt dem Gebiet leichte Vorteile|Deutlich angemessenere Ansprüche oder bessere Erfüllbarkeit|Umfassend und langfristig ausgewogene Ansprüche und Möglichkeiten"),
    S13: entry("Entwicklung der Möglichkeiten von Frauen, an Arbeit, Bildung und öffentlichem Leben teilzuhaben.",
        "Erwerbsquote und Lohnunterschiede von Frauen|Zugang zu Bildung und Führungspositionen|Vereinbarkeit von Familie und Beruf|Rechtliche und gesellschaftliche Gleichstellung",
        "World Economic Forum: Global Gender Gap Report (weforum.org)|UN Women: Women Count Data Hub (data.unwomen.org)|Weltbank: Women, Business and the Law (wbl.worldbank.org)|UNDP: Gender Inequality Index (hdr.undp.org)",
        "Leichte Zunahme der Einschränkungen|Deutlich geringere Teilhabe von Frauen|Umfassender und dauerhafter Ausschluss von Frauen aus Arbeit, Bildung und öffentlichem Leben",
        "Leichter Abbau der Einschränkungen|Deutlich mehr Teilhabe von Frauen|Umfassende und langfristige Gleichstellung"),
    S14: entry("Entwicklung von Umfang und Qualität der Ausbildung und Qualifikation der Bevölkerung.",
        "Schul-, Ausbildungs- und Hochschulabschlüsse|Angebote zur Weiterbildung|Anteil Erwerbstätiger ohne Abschluss|Passung von Qualifikation und Arbeitsmarkt",
        "UNESCO Institute for Statistics: UIS Data (uis.unesco.org)|Weltbank: Bildungsdaten (databank.worldbank.org)|OECD: Education at a Glance (oecd.org)|Bildungsstatistiken der Region",
        "Leichter Rückgang des Bildungsniveaus|Deutlich weniger Ausbildungsangebote oder Abschlüsse|Umfassender und dauerhafter Verfall von Bildung und Qualifikation",
        "Leichter Ausbau der Angebote|Deutlich mehr Abschlüsse und bessere Qualifikation|Umfassend und langfristig hohes Bildungsniveau für alle")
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

    if (SYMPTOM_METHODOLOGY[criterionId]) {

        container.appendChild(
            createElement(
                "p",
                "Viele Portale liefern Daten auf Länderebene. Für eine Region oder einen Ort suche zusätzlich beim Statistikamt, bei der Gemeinde oder bei der zuständigen Fachbehörde. Notiere immer Quelle, Jahr und Einheit, damit du den Ausgangsstand und den Untersuchungszeitpunkt vergleichen kannst.",
                "method-small"
            )
        );
    }

    container.appendChild(
        createElement(
            "p",
            "Die Beispiele dienen der Orientierung. Berücksichtige die konkrete Destination, den Untersuchungszeitraum und die Qualität deiner Quellen.",
            "method-small"
        )
    );

    return container;
}
