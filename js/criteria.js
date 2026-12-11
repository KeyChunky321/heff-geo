import { sky, mint, pine, lavender, readableOn } from "./palette.js";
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
        color: sky
    },
    {
        id: "ecology",
        name: "Ökologie",
        color: mint
    },
    {
        id: "society",
        name: "Soziales",
        color: pine
    }
];

export const CRITERIA = [
    {
        id: "E1",
        dimension: "economy",
        name: "Beschäftigung"
    },
    {
        id: "E2",
        dimension: "economy",
        name: "Regionale Wertschöpfung und Kapitalabfluss"
    },
    {
        id: "E3",
        dimension: "economy",
        name: "Wirtschaftsstruktur und Diversifizierung"
    },
    {
        id: "E4",
        dimension: "economy",
        name: "Infrastruktur und Investitionen"
    },
    {
        id: "E5",
        dimension: "economy",
        name: "Preis- und Einkommensentwicklung"
    },
    {
        id: "O1",
        dimension: "ecology",
        name: "Ökosysteme und Biodiversität"
    },
    {
        id: "O2",
        dimension: "ecology",
        name: "Flächennutzung und Landschaft"
    },
    {
        id: "O3",
        dimension: "ecology",
        name: "Ressourcenverbrauch"
    },
    {
        id: "O4",
        dimension: "ecology",
        name: "Umweltverschmutzung"
    },
    {
        id: "O5",
        dimension: "ecology",
        name: "Klima und Treibhausgasemissionen"
    },
    {
        id: "S1",
        dimension: "society",
        name: "Lebensqualität und Sicherheit"
    },
    {
        id: "S2",
        dimension: "society",
        name: "Kulturelle Identität und Kulturerbe"
    },
    {
        id: "S3",
        dimension: "society",
        name: "Interkultureller Austausch"
    },
    {
        id: "S4",
        dimension: "society",
        name: "Soziale Gerechtigkeit und Arbeitsbedingungen"
    },
    {
        id: "S5",
        dimension: "society",
        name: "Sozialer Zusammenhalt"
    }
];

// Eigene Kategorien (nur Standardmodell): ersetzt die Einträge der Arrays,
// bevor andere Module sie verwenden. Gruppen: 3 bis 6, Kategorien: 3 bis 24.

export let CATEGORY_MODE = "tourism";

try {

    const saved = JSON.parse(globalThis.window?.localStorage.getItem("heff-categories-v1") ?? "null");

    if (
        saved?.mode === "custom" &&
        Array.isArray(saved.criteria)
    ) {

        const groups = Array.isArray(saved.dimensions)
            ? saved.dimensions.filter(item =>
                /^(economy|ecology|society|G[4-6])$/.test(item?.id) &&
                typeof item.name === "string" &&
                item.name.trim() &&
                /^#[0-9a-f]{6}$/i.test(item.color)
            ).slice(0, 6)
            : [];

        const customGroups = groups.length >= 3;

        const ids = (customGroups ? groups : DIMENSIONS).map(item => item.id);
        const used = new Set();

        const list = saved.criteria
            .filter(item =>
                ids.includes(item.dimension) &&
                typeof item.name === "string" &&
                item.name.trim() &&
                /^C\d{1,3}$/.test(item.id) &&
                !used.has(item.id) &&
                used.add(item.id)
            )
            .slice(0, 24)
            .sort((a, b) =>
                ids.indexOf(a.dimension) - ids.indexOf(b.dimension)
            );

        if (list.length >= 3) {

            if (customGroups) {

                DIMENSIONS.splice(0, DIMENSIONS.length, ...groups.map(item => ({
                    id: item.id,
                    name: item.name.trim().slice(0, 40),
                    color: item.color
                })));
            }

            CRITERIA.splice(0, CRITERIA.length, ...list.map(item => ({
                id: item.id,
                dimension: item.dimension,
                name: item.name.trim().slice(0, 80),
                short: String(item.short || "").trim().slice(0, 24)
            })));

            CATEGORY_MODE = "custom";
        }
    }

} catch {
    // Ungültige Einstellungen: Standardkategorien verwenden.
}

// Die Beschriftung übernimmt die Dimensionsfarbe mit lesbarem Kontrast.
export function readableColor(hex) {
    return /^#[0-9a-f]{6}$/i.test(hex) ? readableOn(hex, lavender) : hex;
}
