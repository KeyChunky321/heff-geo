// Ordnet Schaltflächen anhand der Übersetzungsschlüssel ihrer Beschriftung zu (Symbol, Kurzbeschreibung).
// Verglichen wird die ganze Beschriftung. Die deutsche Fassung zählt mit, weil das ausgeschaltete
// Individualmodell seine Schaltflächen noch fest auf Deutsch beschriftet.
import { t } from "./t.js";

export function labelMap(entries) {
    const map = new Map();
    for (const [value, keys] of entries) {
        for (const key of keys) {
            map.set(t(key, { lng: "de" }), value);
            map.set(t(key), value);
        }
    }
    return label => map.get(label.replace(/\s+/g, " ").trim());
}
