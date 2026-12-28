// Gemerkte Klasse lesen. Ohne Importe, damit js/t.js sie ohne Importkreis nutzen kann.
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };

export function currentClass() {
    try {
        const cached = JSON.parse(read("heff-class-config"));
        return cached && cached.slug === read("heff-class") ? cached : null;
    } catch {
        return null;
    }
}
