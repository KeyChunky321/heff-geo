// Anmeldung der Lehrkräfte und Schutz vor Missbrauch: Token mit Signatur, Zeitvergleich und Anfrage-Begrenzung.

import crypto from "node:crypto";

const digest = value => crypto.createHash("sha256").update(String(value)).digest();

// Vergleich in konstanter Zeit (unabhängig davon, wo sich zwei Texte unterscheiden)
export function safeEqual(a, b) {
    return crypto.timingSafeEqual(digest(a), digest(b));
}

export function createTokens(secret) {

    const sign = body => crypto.createHmac("sha256", secret).update(body).digest("base64url");

    // Abgemeldete Token (Kennung → Ablaufzeit). Nach einem Neustart des Servers ist die Liste leer;
    // ein Token gilt dann bis zu seinem Ablauf weiter (höchstens wenige Stunden).
    const revoked = new Map();

    function decode(token, purpose) {

        if (typeof token !== "string" || token.length > 400) return null;

        const [body, signature] = token.split(".");

        if (!body || !signature || !safeEqual(signature, sign(body))) return null;

        try {
            const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
            return data.purpose === purpose && Number.isFinite(data.exp) && data.exp > Date.now() ? data : null;
        } catch {
            return null;
        }
    }

    return {

        // Token: „<Daten>.<Signatur>“; die Daten enthalten nur Zweck, Kennung und Ablaufzeit.
        issue(purpose, ttlMs) {
            const body = Buffer.from(JSON.stringify({ purpose, jti: crypto.randomBytes(9).toString("base64url"), exp: Date.now() + ttlMs })).toString("base64url");
            return `${body}.${sign(body)}`;
        },

        verify(token, purpose) {
            const data = decode(token, purpose);
            return !!data && !revoked.has(data.jti);
        },

        // Abmelden: das Token wird auf dem Server ungültig, auch wenn es noch nicht abgelaufen ist.
        revoke(token, purpose) {

            const data = decode(token, purpose);

            if (!data) return false;

            revoked.set(data.jti, data.exp);

            for (const [id, exp] of revoked) if (exp < Date.now()) revoked.delete(id);

            return true;
        }
    };
}

// ---------- Passwort ----------
// Das Passwort kann im Klartext (HEFF_ADMIN_PASSWORD) oder besser als scrypt-Hash (HEFF_ADMIN_PASSWORD_HASH)
// eingerichtet werden. Den Hash erzeugt  node tools/hash-password.mjs . Dann steht das Passwort selbst nirgends
// auf dem Server, auch nicht in Startskripten oder Dienstdateien.

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };

const scrypt = (password, salt, options) => new Promise((resolve, reject) =>
    crypto.scrypt(password.normalize("NFKC"), salt, options.keylen, { N: options.N, r: options.r, p: options.p, maxmem: 64 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key)));

export async function hashPassword(password) {

    const salt = crypto.randomBytes(16);
    const key = await scrypt(password, salt, SCRYPT);

    return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export const isPasswordHash = value => /^scrypt\$\d+\$\d+\$\d+\$[\w-]+\$[\w-]+$/.test(String(value ?? ""));

// Prüft ein eingegebenes Passwort gegen die Einstellung des Servers (Hash oder Klartext).
export async function verifyPassword(input, configured) {

    if (typeof input !== "string" || input.length > 200 || !configured) return false;

    if (!isPasswordHash(configured)) return safeEqual(input, configured);

    const [, N, r, p, salt, hash] = configured.split("$");
    const expected = Buffer.from(hash, "base64url");

    try {
        const key = await scrypt(input, Buffer.from(salt, "base64url"), { N: Number(N), r: Number(r), p: Number(p), keylen: expected.length });
        return key.length === expected.length && crypto.timingSafeEqual(key, expected);
    } catch {
        return false;
    }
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
