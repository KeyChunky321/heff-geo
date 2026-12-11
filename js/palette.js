// Farben für Canvas, eigenständige SVG-Dateien und PDFs ohne Seiten-CSS.
export const sky = "#48beff";
export const lavender = "#efe9f4";
export const mint = "#43c59e";
export const pine = "#3d7068";
export const teal = "#14453d";

export function mixColor(from, to, amount) {
    const channels = [1, 3, 5].map(index => {
        const a = parseInt(from.slice(index, index + 2), 16);
        const b = parseInt(to.slice(index, index + 2), 16);
        return Math.round(a + (b - a) * amount).toString(16).padStart(2, "0");
    });
    return "#" + channels.join("");
}

export const border = mixColor(lavender, pine, 0.34);
export const grid = mixColor(lavender, pine, 0.2);

export const seriesColors = [
    sky, mint, pine, teal,
    ...[0.2, 0.4, 0.6, 0.8].flatMap(amount => [
        mixColor(sky, teal, amount),
        mixColor(mint, teal, amount),
        mixColor(pine, lavender, amount)
    ])
];

function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map(index => {
        const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function readableOn(color, background) {
    const base = luminance(background);
    const contrast = hex => {
        const value = luminance(hex);
        return (Math.max(value, base) + 0.05) / (Math.min(value, base) + 0.05);
    };
    if (contrast(color) >= 4.5) return color;

    const target = contrast(teal) >= contrast(lavender) ? teal : lavender;
    for (let percent = 5; percent < 100; percent += 5) {
        const candidate = mixColor(color, target, percent / 100);
        if (contrast(candidate) >= 4.5) return candidate;
    }
    return target;
}
