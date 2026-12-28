#!/usr/bin/env node
// HEFF-Server: liefert die Website aus und stellt die Schnittstelle für Klassen-Links, Lehrer-Oberfläche
// und gemeinsame Bearbeitung bereit. Keine Fremdbibliotheken nötig (Node.js 20 oder neuer).
//
//   HEFF_ADMIN_PASSWORD="…" node server/server.mjs
//
// Einstellungen (Umgebungsvariablen):
//   HEFF_PORT              Port (Standard 8080)
//   HEFF_HOST              Adresse (Standard 0.0.0.0)
//   HEFF_DATA_DIR          Ordner für Klassen und Freigaben (Standard ./data)
//   HEFF_ADMIN_PASSWORD_HASH  Passwort der Lehrkräfte als scrypt-Hash (empfohlen; erzeugen mit: node tools/hash-password.mjs)
//   HEFF_ADMIN_PASSWORD    Passwort der Lehrkräfte im Klartext (einfacher, aber weniger sicher). Ohne eines von beiden
//                          ist die Admin-Oberfläche gesperrt.
//   HEFF_SECRET            Geheimnis für Anmelde-Token (sonst wird eines im Datenordner erzeugt)
//   HEFF_TRUST_PROXY       „1“, wenn der Server hinter einem Proxy (z. B. nginx, Caddy) läuft
//   HEFF_ROOM_TTL_DAYS     Freigaben ohne Aktivität nach so vielen Tagen löschen (Standard 90)

import de from "../js/lang-de.js";
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { createStore } from "./store.mjs";
import { createApi } from "./api.mjs";
import { isPasswordHash } from "./auth.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const MIME = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8", ".pdf": "application/pdf", ".svg": "image/svg+xml", ".png": "image/png",
    ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8"
};

// Nur diese Orte und Dateiarten werden ausgeliefert (nicht server/, tools/, data/, package.json, readme.md …).
const PUBLIC_DIRS = { js: [".js"], fonts: [".woff2", ".woff", ".txt"], downloads: [".pdf"], icons: [".svg", ".png", ".ico"], images: [".svg", ".png"] };
const ROOT_FILES = [".html", ".css", ".svg", ".png", ".ico", ".txt"];

// Sicherheits-Kopfzeilen aus _headers (dieselben wie bei Cloudflare Pages)
async function securityHeaders() {

    const headers = {};

    try {
        let active = false;
        for (const line of (await fs.readFile(path.join(ROOT, "_headers"), "utf8")).split(/\r?\n/)) {
            if (line.startsWith("/*")) { active = true; continue; }
            if (active && line.startsWith("  ") && line.includes(":")) {
                const index = line.indexOf(":");
                headers[line.slice(0, index).trim()] = line.slice(index + 1).trim();
            }
        }
    } catch { /* ohne _headers keine zusätzlichen Kopfzeilen */ }

    return headers;
}

export async function startServer(options = {}) {

    const env = process.env;

    const config = {
        port: Number(options.port ?? env.HEFF_PORT ?? 8080),
        host: options.host ?? env.HEFF_HOST ?? "0.0.0.0",
        dataDir: path.resolve(options.dataDir ?? env.HEFF_DATA_DIR ?? path.join(ROOT, "data")),
        adminPassword: options.adminPassword ?? env.HEFF_ADMIN_PASSWORD ?? "",
        adminPasswordHash: options.adminPasswordHash ?? env.HEFF_ADMIN_PASSWORD_HASH ?? "",
        trustProxy: (options.trustProxy ?? env.HEFF_TRUST_PROXY) === "1" || options.trustProxy === true,
        roomTtlDays: Number(options.roomTtlDays ?? env.HEFF_ROOM_TTL_DAYS ?? 90),
        secret: options.secret ?? env.HEFF_SECRET ?? ""
    };

    if (config.adminPasswordHash && !isPasswordHash(config.adminPasswordHash)) {
        throw new Error("HEFF_ADMIN_PASSWORD_HASH hat kein gültiges Format. Bitte mit  node tools/hash-password.mjs  neu erzeugen.");
    }

    await fs.mkdir(config.dataDir, { recursive: true });

    // Geheimnis für Token: aus Einstellung oder dauerhaft im Datenordner
    if (!config.secret) {
        const file = path.join(config.dataDir, "secret.key");
        try {
            config.secret = (await fs.readFile(file, "utf8")).trim();
        } catch {
            config.secret = crypto.randomBytes(32).toString("hex");
            await fs.writeFile(file, config.secret, { mode: 0o600 });
        }
    }

    const store = await createStore(config.dataDir);
    const api = createApi({ store, config });
    const headers = await securityHeaders();

    const cleanup = async () => { const n = await store.cleanup(config.roomTtlDays * 86400000); if (n) console.log(`${n} inaktive Freigabe(n) gelöscht.`); };

    await cleanup();

    const timer = setInterval(cleanup, 6 * 3600 * 1000);

    timer.unref();

    const clientIp = request => {
        if (config.trustProxy) {
            // Letzter Eintrag = Adresse, die der eigene Proxy gesehen hat (frühere Einträge kann der Besucher selbst setzen).
            // Gilt für genau einen Proxy vor dem Server.
            const forwarded = String(request.headers["x-forwarded-for"] ?? "").split(",").pop().trim();
            if (forwarded) return forwarded;
        }
        return request.socket.remoteAddress ?? "?";
    };

    function send(response, status, body, extra = {}) {
        response.writeHead(status, { ...headers, ...extra });
        response.end(body);
    }

    // Anfrage lesen. Zu große Anfragen werden bis zu einer Obergrenze verworfen (damit der Absender die
    // Antwort „zu groß“ noch erhält) und danach abgebrochen.
    async function readBody(request, limit) {

        const chunks = [];
        let size = 0;

        for await (const chunk of request) {

            size += chunk.length;

            if (size > 25 * 1024 * 1024) { request.destroy(); throw Object.assign(new Error("Anfrage zu groß."), { status: 413 }); }
            if (size <= limit) chunks.push(chunk);
        }

        if (size > limit) throw Object.assign(new Error("Anfrage zu groß."), { status: 413 });

        return Buffer.concat(chunks).toString("utf8");
    }

    async function serveStatic(response, pathname) {

        let relative;

        try {
            relative = decodeURIComponent(pathname);
        } catch {
            return send(response, 400, "Ungültige Adresse");     // z. B. /%E0
        }

        if (relative === "/") relative = "/index.html";
        if (relative === "/admin") relative = "/admin.html";

        const parts = relative.split("/").filter(Boolean);

        if (parts.some(part => part === ".." || part.startsWith("."))) return send(response, 404, "Nicht gefunden");

        const file = path.join(ROOT, ...parts);
        const extension = path.extname(file).toLowerCase();

        // Im Hauptordner: Seiten, Stile, Bilder und script.js. In Unterordnern nur die erlaubten Dateiarten.
        const allowed = parts.length === 1
            ? ROOT_FILES.includes(extension) || parts[0] === "script.js"
            : parts.length === 2 && PUBLIC_DIRS[parts[0]]?.includes(extension);

        if (!allowed || !MIME[extension] || !file.startsWith(ROOT + path.sep)) return send(response, 404, "Nicht gefunden");

        try {
            const data = await fs.readFile(file);
            send(response, 200, data, { "Content-Type": MIME[extension], "Cache-Control": "no-cache" });
        } catch {
            send(response, 404, "Nicht gefunden");
        }
    }

    const server = http.createServer(async (request, response) => {

        try {

            const url = new URL(request.url, "http://localhost");

            // Klassen-Link: /k/<klasse> → Startseite mit Klasse
            const classMatch = /^\/k\/([a-z0-9-]{2,40})\/?$/.exec(url.pathname);

            if (classMatch) {
                return send(response, 302, "", { Location: `/index.html?klasse=${classMatch[1]}`, "Cache-Control": "no-store" });
            }

            if (url.pathname.startsWith("/api/")) {

                let body = null;

                if (request.method === "POST" || request.method === "PUT") {
                    const text = await readBody(request, 2.5 * 1024 * 1024);
                    try { body = text ? JSON.parse(text) : null; } catch { return send(response, 400, JSON.stringify({ code: "invalidData", error: de.errors.invalidData }), { "Content-Type": "application/json" }); }
                }

                const result = await api.handle({
                    method: request.method, path: url.pathname, query: Object.fromEntries(url.searchParams), headers: request.headers, body, ip: clientIp(request)
                });

                return send(response, result.status, JSON.stringify(result.body), { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
            }

            if (request.method !== "GET" && request.method !== "HEAD") return send(response, 405, "Nicht erlaubt");

            return await serveStatic(response, url.pathname);

        } catch (error) {

            const status = error.status ?? 500;

            if (status === 500) console.error(error);

            send(response, status, JSON.stringify(((code) => ({ code, error: de.errors[code] }))(status === 413 ? "requestTooLarge" : "serverError")), { "Content-Type": "application/json" });
        }
    });

    await new Promise(resolve => server.listen(config.port, config.host, resolve));

    const port = server.address().port;

    return {
        port, url: `http://127.0.0.1:${port}`, store, config,
        async close() { clearInterval(timer); await new Promise(resolve => server.close(resolve)); await store.flush(); }
    };
}

// Direkt gestartet (node server/server.mjs)?
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {

    const running = await startServer();

    console.log(`HEFF-Server läuft auf http://localhost:${running.port}`);

    const { adminPassword, adminPasswordHash } = running.config;

    if (!adminPassword && !adminPasswordHash) console.log("Hinweis: Weder HEFF_ADMIN_PASSWORD_HASH noch HEFF_ADMIN_PASSWORD ist gesetzt, die Lehrer-Oberfläche (admin.html) ist deshalb gesperrt.");
    else if (!adminPasswordHash && adminPassword.length < 12) console.log("Warnung: Das Passwort in HEFF_ADMIN_PASSWORD ist kürzer als 12 Zeichen. Besser ein langes Passwort oder einen Hash (node tools/hash-password.mjs) verwenden.");
    else if (!adminPasswordHash) console.log("Hinweis: Das Passwort steht im Klartext in der Umgebung. Sicherer ist ein Hash (node tools/hash-password.mjs, Einstellung HEFF_ADMIN_PASSWORD_HASH).");

    if (!running.config.trustProxy) console.log("Hinweis: Läuft der Server hinter einem Proxy (nginx, Caddy …), HEFF_TRUST_PROXY=1 setzen, sonst gelten alle Besucher als eine Adresse und die Begrenzung trifft alle gemeinsam.");

    const stop = async () => { await running.close(); process.exit(0); };

    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
}
