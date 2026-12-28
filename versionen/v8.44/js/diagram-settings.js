import { t } from "./t.js";
// Zentrale Darstellungseinstellungen für Netzdiagramm und Dreieck.
// Werte werden im Browser gespeichert (Local Storage) und live angewendet.

const KEY = "heff-diagram-style-v2";

export const DEFAULTS = {
    positive: "#35D05B",
    neutral: "#999999",
    negative: "#FF5252",
    linePatterns: true,           // nicht nur Farbe: wichtig bei Farbenschwäche und im Schwarzweißdruck
    lineWidth: 3,
    pointColor: "#111111",
    emptyPointFill: "#FFFFFF",
    pointSize: 8,
    selectColor: "#3869A5",
    gridColor: "#DDDDDD",
    gridWidth: 0.8,
    zeroColor: "#999999",
    zeroWidth: 3,
    axisColor: "#BFC5CC",
    axisWidth: 1,
    dim_economy: "#2563A6",
    dim_ecology: "#25834E",
    dim_society: "#D58A26",
    triangleColor: "#3869A5",
    triangleWidth: 2.5
};

const listeners = new Set();

function sanitize(raw) {
    const result = { ...DEFAULTS };
    if (!raw || typeof raw !== "object") return result;
    for (const [key, fallback] of Object.entries(DEFAULTS)) {
        const value = raw[key];
        if (typeof fallback === "boolean") {
            if (typeof value === "boolean") result[key] = value;
        } else if (typeof fallback === "string") {
            if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) result[key] = value;
        } else if (Number.isFinite(value)) {
            result[key] = Math.min(20, Math.max(0.1, value));
        }
    }
    return result;
}

let current;
try {
    current = sanitize(JSON.parse(localStorage.getItem(KEY)));
} catch {
    current = { ...DEFAULTS };
}

function persist() {
    try {
        localStorage.setItem(KEY, JSON.stringify(current));
    } catch (error) {
        console.error(t("graphics.displaySaveFailed"), error);
    }
}

export const getStyle = () => current;

export function setStyle(patch) {
    current = sanitize({ ...current, ...patch });
    persist();
    listeners.forEach(listener => listener());
}

export function resetStyle() {
    current = { ...DEFAULTS };
    persist();
    listeners.forEach(listener => listener());
}

export function onStyleChange(listener) {
    listeners.add(listener);
}
