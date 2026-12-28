// Verbindung zum HEFF-Server (Klassen-Links, Lehrer-Oberfläche, gemeinsame Bearbeitung).
//
// Ohne Server (zum Beispiel reines Cloudflare Pages) funktioniert das Standardmodell unverändert.
// Die Server-Funktionen erscheinen dann gar nicht erst. Läuft die API unter einer anderen Adresse,
// trägt man sie hier ein (und erlaubt sie in _headers unter connect-src), zum Beispiel
// API_BASE = "<Protokoll>://api.beispiel.de".

export const API_BASE = "";

const TIMEOUT = 8000;

// JSON-Anfrage mit Zeitlimit. Wirft einen Fehler mit verständlicher Meldung (error.status = HTTP-Status).
export async function api(path, { method = "GET", body, headers = {}, timeout = TIMEOUT } = {}) {

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {

        const response = await fetch(API_BASE + path, {
            method,
            headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: controller.signal,
            cache: "no-store"
        });

        let data = null;

        try { data = await response.json(); } catch { /* keine JSON-Antwort */ }

        if (!response.ok) {
            throw Object.assign(new Error(data?.error || `Der Server meldet einen Fehler (${response.status}).`), { status: response.status });
        }

        return data;

    } catch (error) {

        if (error.status) throw error;

        throw Object.assign(new Error(error.name === "AbortError" ? "Der Server antwortet nicht." : "Der Server ist nicht erreichbar."), { status: 0 });

    } finally {

        clearTimeout(timer);
    }
}

let health = null;

// Gibt es einen HEFF-Server? (einmal prüfen, Ergebnis merken)
export function serverAvailable() {

    health ??= api("/api/health", { timeout: 3500 }).then(data => data?.ok === true).catch(() => false);

    return health;
}
