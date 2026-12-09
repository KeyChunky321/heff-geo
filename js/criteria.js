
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

// Dimensionsfarben sind für Diagramme gewählt. Als Schriftfarbe auf weißem Grund
// sind manche zu hell (Kontrast unter 4,5 : 1). Diese Funktion dunkelt eine Farbe
// gerade so weit ab, dass Text gut lesbar ist; die Diagramme bleiben unverändert.
export function readableColor(hex) {

    const channels = String(hex).replace("#", "").match(/../g)?.map(
        part => parseInt(part, 16)
    );

    if (!channels || channels.length !== 3 || channels.some(Number.isNaN)) {
        return hex;
    }

    const luminance = values => {

        const [r, g, b] = values.map(value => {
            const c = value / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });

        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    // Weiß hat die Leuchtdichte 1: Kontrast = 1,05 / (L + 0,05)
    for (let factor = 1; factor > 0; factor -= 0.01) {

        const dark = channels.map(value => Math.floor(value * factor));

        if (1.05 / (luminance(dark) + 0.05) >= 4.5) {

            return "#" + dark
                .map(value => value.toString(16).padStart(2, "0"))
                .join("");
        }
    }

    return "#000000";
}
