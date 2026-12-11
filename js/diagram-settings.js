import { sky, mint, pine, teal, lavender, grid, border } from "./palette.js";
// Zentrale Darstellungseinstellungen für Netzdiagramm und Dreieck.
// Werte werden im Browser gespeichert (Local Storage) und live angewendet.

const KEY = "heff-diagram-style-v2";

export const DEFAULTS = {
    positive: "#29864f",
    neutral: pine,
    negative: "#c74444",
    lineWidth: 3,
    pointColor: teal,
    emptyPointFill: lavender,
    pointSize: 8,
    selectColor: teal,
    gridColor: grid,
    gridWidth: 0.8,
    zeroColor: pine,
    zeroWidth: 3,
    axisColor: border,
    axisWidth: 1,
    dim_economy: sky,
    dim_ecology: mint,
    dim_society: pine,
    triangleColor: teal,
    triangleWidth: 2.5
};

const listeners = new Set();

function sanitize(raw) {
    const result = { ...DEFAULTS };
    if (!raw || typeof raw !== "object") return result;
    for (const [key, fallback] of Object.entries(DEFAULTS)) {
        const value = raw[key];
        if (typeof fallback === "string") {
            if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) result[key] = value;
        } else if (Number.isFinite(value)) {
            result[key] = Math.min(20, Math.max(0.1, value));
        }
    }
    return result;
}

let current;
try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (String(saved?.positive).toLowerCase() === mint && String(saved?.negative).toLowerCase() === teal) {
        saved.positive = DEFAULTS.positive;
        saved.negative = DEFAULTS.negative;
    }
    current = sanitize(saved);
} catch {
    current = { ...DEFAULTS };
}

function persist() {
    try {
        localStorage.setItem(KEY, JSON.stringify(current));
    } catch (error) {
        console.error("Darstellung konnte nicht gespeichert werden:", error);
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
