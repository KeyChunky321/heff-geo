// Anmeldung der Lehrkräfte und Schutz vor Missbrauch: Token mit Signatur, Zeitvergleich und Anfrage-Begrenzung.

import crypto from "node:crypto";

const digest = value => crypto.createHash("sha256").update(String(value)).digest();

// Vergleich in konstanter Zeit (unabhängig davon, wo sich zwei Texte unterscheiden)
export function safeEqual(a, b) {
    return crypto.timingSafeEqual(digest(a), digest(b));
}

export function createTokens(secret) {

    const sign = body => crypto.createHmac("sha256", secret).update(body).digest("base64url");

    return {

        // Token: „<Daten>.<Signatur>“; die Daten enthalten nur Zweck und Ablaufzeit.
        issue(purpose, ttlMs) {
            const body = Buffer.from(JSON.stringify({ purpose, exp: Date.now() + ttlMs })).toString("base64url");
            return `${body}.${sign(body)}`;
        },

        verify(token, purpose) {

            if (typeof token !== "string" || token.length > 400) return false;

            const [body, signature] = token.split(".");

            if (!body || !signature || !safeEqual(signature, sign(body))) return false;

            try {
                const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
                return data.purpose === purpose && Number.isFinite(data.exp) && data.exp > Date.now();
            } catch {
                return false;
            }
        }
    };
}

// Einfache Begrenzung: höchstens `max` Anfragen je Schlüssel (z. B. IP-Adresse) im Zeitfenster.
export function createLimiter(max, windowMs) {

    const hits = new Map();

    return {
        take(key) {

            const now = Date.now();
            const recent = (hits.get(key) ?? []).filter(time => now - time < windowMs);

            if (recent.length >= max) {
                hits.set(key, recent);
                return false;
            }

            recent.push(now);
            hits.set(key, recent);

            // Speicher sauber halten
            if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(time => now - time < windowMs)) hits.delete(k);

            return true;
        }
    };
}
