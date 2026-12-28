// Programmierschnittstelle (API) des HEFF-Servers: Klassen, Lehrer-Anmeldung, gemeinsame Projekte.
// Reine Logik ohne HTTP-Details: handle({ method, path, query, headers, body, ip }) → { status, body }.

import crypto from "node:crypto";
import { diffProject, validateOps, applyOps, repairView } from "../js/collab-core.js";
import { cleanFeatures, validSlug, slugify } from "../js/class-features.js";
import { createTokens, createLimiter, safeEqual } from "./auth.mjs";

const ADMIN_TOKEN_TTL = 8 * 60 * 60 * 1000;
const PRESENCE_TTL = 15000;
const MAX_LOG = 400;
const MAX_ROOMS = 3000;

const fail = (status, error) => ({ status, body: { error } });
const ok = body => ({ status: 200, body });

const newKey = bytes => crypto.randomBytes(bytes).toString("base64url");

function skeleton() {
    return {
        version: 1, id: newKey(9), mode: "relative", destination: "", description: "", baselineYear: null,
        baselineNotes: {}, timepoints: [], activeTimepointId: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    };
}

export function createApi({ store, config }) {

    const tokens = createTokens(config.secret);

    const loginLimiter = createLimiter(8, 10 * 60 * 1000);       // 8 Anmeldeversuche je 10 Minuten und IP
    const createLimiterRooms = createLimiter(30, 60 * 60 * 1000);
    const requestLimiter = createLimiter(900, 60 * 1000);

    const presence = new Map();                                  // Raum → Map(Client → { name, time })

    function touchPresence(roomId, clientId, name) {

        if (!clientId || typeof clientId !== "string" || clientId.length > 64) return;

        const map = presence.get(roomId) ?? new Map();

        presence.set(roomId, map);

        map.set(clientId, { name: typeof name === "string" ? name.slice(0, 40) : "", time: Date.now() });
    }

    function onlineList(roomId) {

        const map = presence.get(roomId);

        if (!map) return [];

        for (const [id, entry] of map) if (Date.now() - entry.time > PRESENCE_TTL) map.delete(id);

        return [...map.values()].map(entry => entry.name || "Anonym");
    }

    const isAdmin = headers => tokens.verify((headers.authorization ?? "").replace(/^Bearer\s+/i, ""), "admin");

    function roomRole(room, headers) {

        const key = headers["x-room-key"];

        if (typeof key !== "string" || key.length > 100) return null;
        if (safeEqual(key, room.editKey)) return "edit";
        if (safeEqual(key, room.viewKey)) return "view";

        return null;
    }

    const publicClass = entry => ({
        slug: entry.slug, name: entry.name, features: entry.features, banner: entry.banner ?? "",
        tourAuto: entry.tourAuto !== false, hasTemplate: !!entry.template
    });

    // Ein Projekt (Vorlage oder neuer Raum) prüfen und als saubere Kopie aufbauen.
    function buildProject(input) {

        if (!input || typeof input !== "object" || Array.isArray(input) || !Array.isArray(input.timepoints) || !input.timepoints.length) {
            return { error: "Das Projekt ist ungültig." };
        }

        const base = skeleton();
        const ops = diffProject(base, { ...base, ...input, timepoints: input.timepoints, baselineNotes: input.baselineNotes ?? {} });
        const problem = validateOps(ops.length ? ops : [{ p: ["destination"], v: "" }]);

        if (problem) return { error: problem };

        const project = applyOps(base, ops);

        project.mode = "relative";
        project.activeTimepointId = project.timepoints.at(-1)?.id ?? null;

        return repairView(project) ? { project } : { error: "Das Projekt braucht mindestens einen Zeitpunkt." };
    }

    // ------------------------------------------------------------------

    async function handle({ method, path, query = {}, headers = {}, body = null, ip = "?" }) {

        if (!requestLimiter.take(ip)) return fail(429, "Zu viele Anfragen. Bitte kurz warten.");

        const parts = path.split("/").filter(Boolean);     // ["api", "rooms", id, "ops"]

        if (parts[0] !== "api") return fail(404, "Nicht gefunden.");

        const [, area, a, b] = parts;

        // ---- Zustand
        if (area === "health" && method === "GET") {
            return ok({ ok: true, features: { classes: true, rooms: true }, admin: !!config.adminPassword });
        }

        // ---- Klassen (öffentlich lesen)
        if (area === "class" && a && method === "GET") {

            const entry = store.getClass(a);

            if (!entry) return fail(404, "Diese Klasse gibt es nicht.");

            if (b === "template") return entry.template ? ok(entry.template) : fail(404, "Keine Vorlage.");

            return ok(publicClass(entry));
        }

        // ---- Lehrer-Anmeldung
        if (area === "admin" && a === "login" && method === "POST") {

            if (!config.adminPassword) return fail(503, "Das Administrator-Passwort ist auf dem Server nicht eingerichtet (HEFF_ADMIN_PASSWORD).");
            if (!loginLimiter.take(ip)) return fail(429, "Zu viele Anmeldeversuche. Bitte in einigen Minuten erneut versuchen.");

            if (typeof body?.password !== "string" || !safeEqual(body.password, config.adminPassword)) {
                await new Promise(resolve => setTimeout(resolve, 400));    // bremst Raten
                return fail(401, "Das Passwort ist falsch.");
            }

            return ok({ token: tokens.issue("admin", ADMIN_TOKEN_TTL), expiresIn: ADMIN_TOKEN_TTL });
        }

        if (area === "admin") {

            if (!isAdmin(headers)) return fail(401, "Bitte zuerst anmelden.");

            // Klassen verwalten
            if (a === "classes" && !b && method === "GET") return ok({ classes: store.listClasses() });

            if (a === "classes" && !b && method === "POST") {

                const name = typeof body?.name === "string" ? body.name.trim().slice(0, 60) : "";
                const slug = body?.slug ? String(body.slug) : slugify(name);

                if (!name) return fail(400, "Bitte einen Namen eingeben.");
                if (!validSlug(slug)) return fail(400, "Die Adresse darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten (2–40 Zeichen).");
                if (store.getClass(slug)) return fail(409, "Diese Adresse ist schon vergeben.");

                const entry = { slug, name, features: cleanFeatures(body.features), banner: "", tourAuto: true, template: null, createdAt: Date.now(), updatedAt: Date.now() };

                await store.putClass(entry);

                return ok({ class: entry });
            }

            if (a === "classes" && b && method === "PUT") {

                const entry = store.getClass(b);

                if (!entry) return fail(404, "Diese Klasse gibt es nicht.");

                const next = { ...entry, updatedAt: Date.now() };

                if (typeof body?.name === "string" && body.name.trim()) next.name = body.name.trim().slice(0, 60);
                if (body?.features) next.features = cleanFeatures(body.features);
                if (typeof body?.banner === "string") next.banner = body.banner.trim().slice(0, 500);
                if (typeof body?.tourAuto === "boolean") next.tourAuto = body.tourAuto;

                if ("template" in (body ?? {})) {

                    if (body.template === null) {
                        next.template = null;
                    } else {
                        const built = buildProject(body.template);
                        if (built.error) return fail(400, built.error);
                        next.template = built.project;
                    }
                }

                await store.putClass(next);

                return ok({ class: next });
            }

            if (a === "classes" && b && method === "DELETE") {
                if (!store.getClass(b)) return fail(404, "Diese Klasse gibt es nicht.");
                await store.deleteClass(b);
                return ok({ deleted: true });
            }

            return fail(404, "Nicht gefunden.");
        }

        // ---- Gemeinsame Projekte
        if (area === "rooms") {

            if (!a && method === "POST") {

                if (!createLimiterRooms.take(ip)) return fail(429, "Zu viele neue Freigaben. Bitte später erneut versuchen.");
                if (store.roomCount() >= MAX_ROOMS) return fail(503, "Der Server hat derzeit keinen Platz für weitere Freigaben.");

                const built = buildProject(body?.project);

                if (built.error) return fail(400, built.error);

                const room = {
                    id: newKey(12), editKey: newKey(16), viewKey: newKey(16), version: 1, log: [],
                    project: built.project, created: Date.now(), updated: Date.now()
                };

                await store.putRoom(room);

                return ok({ id: room.id, editKey: room.editKey, viewKey: room.viewKey, version: room.version });
            }

            const room = a ? store.getRoom(a) : null;

            if (!room) return fail(404, "Diese Freigabe gibt es nicht (mehr).");

            const role = roomRole(room, headers);

            if (!role) return fail(403, "Der Freigabelink ist ungültig.");

            // Zustand lesen
            if (!b && method === "GET") {
                touchPresence(room.id, query.clientId, query.name);
                return ok({ version: room.version, project: room.project, role, online: onlineList(room.id), ...(role === "edit" ? { viewKey: room.viewKey } : {}) });
            }

            // Freigabe beenden und löschen
            if (!b && method === "DELETE") {
                if (role !== "edit") return fail(403, "Nur Personen mit Bearbeitungslink können die Freigabe löschen.");
                await store.deleteRoom(room.id);
                presence.delete(room.id);
                return ok({ deleted: true });
            }

            // Änderungen seit Version X abholen
            if (b === "ops" && method === "GET") {

                touchPresence(room.id, query.clientId, query.name);

                const since = Number.parseInt(query.since, 10);

                if (!Number.isInteger(since) || since < 0) return fail(400, "Ungültige Version.");

                const oldest = room.log.length ? room.log[0].v : room.version + 1;

                // Zu lange offline: kompletten Stand schicken
                if (since < oldest - 1 && since < room.version) {
                    return ok({ reset: true, version: room.version, project: room.project, online: onlineList(room.id) });
                }

                const ops = room.log.filter(entry => entry.v > since && entry.cid !== query.clientId).flatMap(entry => entry.ops);

                return ok({ version: room.version, ops, online: onlineList(room.id) });
            }

            // Änderungen senden
            if (b === "ops" && method === "POST") {

                if (role !== "edit") return fail(403, "Dieser Link erlaubt nur das Ansehen.");

                const clientId = typeof body?.clientId === "string" && body.clientId.length <= 64 ? body.clientId : "";
                const baseVersion = Number.parseInt(body?.baseVersion, 10);

                if (!clientId || !Number.isInteger(baseVersion) || baseVersion < 0) return fail(400, "Ungültige Anfrage.");

                const problem = validateOps(body.ops);

                if (problem) return fail(400, problem);

                // Basisversion zu alt (Protokoll gekürzt): erst den aktuellen Stand holen, dann erneut senden
                const oldest = room.log.length ? room.log[0].v : room.version + 1;

                if (baseVersion < oldest - 1 && baseVersion < room.version) {
                    return ok({ reset: true, version: room.version, project: room.project, online: onlineList(room.id) });
                }

                // Auf einer Kopie anwenden: bleibt der Raum danach gültig, wird übernommen.
                const draft = structuredClone(room.project);

                applyOps(draft, body.ops);

                if (!repairView(draft)) return fail(400, "Ein Projekt braucht mindestens einen Zeitpunkt.");

                // Was andere seit der Basisversion geändert haben (ohne Ergebnis vor dieser Änderung zu verlieren)
                const remote = room.log.filter(entry => entry.v > baseVersion && entry.cid !== clientId).flatMap(entry => entry.ops);

                room.project = draft;
                room.version += 1;
                room.updated = Date.now();
                room.log.push({ v: room.version, cid: clientId, ops: body.ops });

                if (room.log.length > MAX_LOG) room.log.splice(0, room.log.length - MAX_LOG);

                touchPresence(room.id, clientId, body.name);

                await store.putRoom(room);

                return ok({ version: room.version, remote, online: onlineList(room.id) });
            }
        }

        return fail(404, "Nicht gefunden.");
    }

    return { handle };
}
