
export const SCALE = {
    min: -5,
    max: 5,
    step: 1,
    neutral: 0
};

export const DIMENSIONS = [
    {
        id: "economy",
        name: "Ökonomie",
        color: "#5383bb"
    },
    {
        id: "ecology",
        name: "Ökologie",
        color: "#41936b"
    },
    {
        id: "society",
        name: "Soziales",
        color: "#c18b32"
    }
];

export const CRITERIA = [
    {
        id: "E1",
        dimension: "economy",
        name: "Beschäftigung",
        description: "Entwicklung der Beschäftigungsmöglichkeiten.",
        aspects: [
            "Anzahl der Arbeitsplätze",
            "Arbeitslosigkeit",
            "Saisonale Beschäftigung",
            "Beschäftigung der lokalen Bevölkerung"
        ]
    },
    {
        id: "E2",
        dimension: "economy",
        name: "Regionale Wertschöpfung und Kapitalabfluss",
        description: "Verbleib wirtschaftlicher Erträge in der Region.",
        aspects: [
            "Lokale Unternehmen",
            "Regionale Wirtschaftskreisläufe",
            "Kapitalabfluss",
            "Verteilung wirtschaftlicher Erträge"
        ]
    },
    {
        id: "E3",
        dimension: "economy",
        name: "Wirtschaftsstruktur und Diversifizierung",
        description: "Vielfalt und Stabilität der regionalen Wirtschaft.",
        aspects: [
            "Vielfalt der Wirtschaftszweige",
            "Wirtschaftliche Abhängigkeit",
            "Strukturwandel",
            "Krisenanfälligkeit"
        ]
    },
    {
        id: "E4",
        dimension: "economy",
        name: "Infrastruktur und Investitionen",
        description: "Entwicklung der Infrastruktur und wirtschaftlicher Investitionen.",
        aspects: [
            "Verkehrsinfrastruktur",
            "Versorgungsinfrastruktur",
            "Öffentliche Investitionen",
            "Private Investitionen"
        ]
    },
    {
        id: "E5",
        dimension: "economy",
        name: "Preis- und Einkommensentwicklung",
        description: "Entwicklung der Einkommen und der Lebenshaltungskosten.",
        aspects: [
            "Einkommensentwicklung",
            "Lebenshaltungskosten",
            "Immobilienpreise",
            "Kaufkraft"
        ]
    },
    {
        id: "O1",
        dimension: "ecology",
        name: "Ökosysteme und Biodiversität",
        description: "Entwicklung natürlicher Lebensräume und der Artenvielfalt.",
        aspects: [
            "Artenvielfalt",
            "Lebensräume",
            "Ökosystemstabilität",
            "Naturschutz"
        ]
    },
    {
        id: "O2",
        dimension: "ecology",
        name: "Flächennutzung und Landschaft",
        description: "Veränderung der natürlichen und anthropogenen Landschaft.",
        aspects: [
            "Flächenversiegelung",
            "Bebauung",
            "Landschaftsbild",
            "Flächennutzungskonflikte"
        ]
    },
    {
        id: "O3",
        dimension: "ecology",
        name: "Ressourcenverbrauch",
        description: "Entwicklung der Nutzung natürlicher Ressourcen.",
        aspects: [
            "Wasserverbrauch",
            "Energieverbrauch",
            "Rohstoffverbrauch",
            "Ressourcenverfügbarkeit"
        ]
    },
    {
        id: "O4",
        dimension: "ecology",
        name: "Umweltverschmutzung",
        description: "Entwicklung der Belastung von Luft, Wasser und Boden.",
        aspects: [
            "Abfallaufkommen",
            "Wasserverschmutzung",
            "Luftverschmutzung",
            "Bodenverschmutzung",
            "Lärmbelastung"
        ]
    },
    {
        id: "O5",
        dimension: "ecology",
        name: "Klima und Treibhausgasemissionen",
        description: "Entwicklung der klimarelevanten Umweltbelastungen.",
        aspects: [
            "Treibhausgasemissionen",
            "Verkehrsbedingte Emissionen",
            "Energiebedingte Emissionen",
            "Klimaschutzmaßnahmen"
        ]
    },
    {
        id: "S1",
        dimension: "society",
        name: "Lebensqualität und Sicherheit",
        description: "Entwicklung der Lebensbedingungen der lokalen Bevölkerung.",
        aspects: [
            "Wohnsituation",
            "Gesundheitsversorgung",
            "Sicherheit",
            "Zugang zu öffentlichen Einrichtungen"
        ]
    },
    {
        id: "S2",
        dimension: "society",
        name: "Kulturelle Identität und Kulturerbe",
        description: "Entwicklung kultureller Traditionen und des Kulturerbes.",
        aspects: [
            "Traditionen",
            "Kulturelle Identität",
            "Historische Bauwerke",
            "Kommerzialisierung von Kultur"
        ]
    },
    {
        id: "S3",
        dimension: "society",
        name: "Interkultureller Austausch",
        description: "Entwicklung des Austauschs zwischen unterschiedlichen Kulturen.",
        aspects: [
            "Kulturelle Begegnungen",
            "Sprachlicher Austausch",
            "Gegenseitiges Verständnis",
            "Interkulturelle Konflikte"
        ]
    },
    {
        id: "S4",
        dimension: "society",
        name: "Soziale Gerechtigkeit und Arbeitsbedingungen",
        description: "Entwicklung gesellschaftlicher Teilhabe und fairer Arbeitsbedingungen.",
        aspects: [
            "Soziale Ungleichheit",
            "Chancengerechtigkeit",
            "Arbeitsbedingungen",
            "Arbeitnehmerrechte"
        ]
    },
    {
        id: "S5",
        dimension: "society",
        name: "Sozialer Zusammenhalt",
        description: "Entwicklung gesellschaftlicher Beziehungen und Gemeinschaftsstrukturen.",
        aspects: [
            "Gemeinschaftsgefühl",
            "Gesellschaftliche Konflikte",
            "Soziale Integration",
            "Verdrängung der lokalen Bevölkerung"
        ]
    }
];


 