// Programmierschnittstelle (API) des HEFF-Servers: Klassen, Lehrer-Anmeldung, gemeinsame Projekte.
// Reine Logik ohne HTTP-Details: handle({ method, path, query, headers, body, ip }) → { status, body }.

import crypto from "node:crypto";
import de from "../js/lang-de.js";
import { diffProject, validateOps, applyOps, repairView } from "../js/collab-core.js";
import { cleanFeatures, cleanCriteriaSetting, validSlug, slugify } from "../js/class-features.js";
import { createTokens, createLimiter, safeEqual, verifyPassword } from "./auth.mjs";

const ADMIN_TOKEN_TTL = 8 * 60 * 60 * 1000;
const PRESENCE_TTL = 15000;
const MAX_LOG = 400;
const MAX_ROOMS = 3000;
const LANGUAGES = ["", "de", "en", "es"];

// Die Oberfläche übersetzt den Code; der deutsche Text bleibt für ältere, noch geladene Seiten dabei.
const fail = (status, code) => ({ status, body: { code, error: de.errors[code] } });
const ok = body => ({ status: 200, body });

const newKey = bytes => crypto.randomBytes(bytes).toString("base64url");

function skeleton() {
    return {
        version: 1, id: newKey(9), mode: "relative", criteriaSet: "standard", symptomSelection: [], destination: "", description: "", baselineYear: null,
        baselineNotes: {}, timepoints: [], activeTimepointId: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    };
}

export function createApi({ store, config }) {

    const tokens = createTokens(config.secret);

    // Schulen haben meist eine gemeinsame IP-Adresse: Die Grenzen müssen für mehrere Klassen gleichzeitig reichen.
    const submitLimiter = createLimiter(200, 10 * 60 * 1000);     // 200 Abgaben je 10 Minuten und IP
    const MAX_SUBMISSIONS = 300;

    const loginLimiter = createLimiter(8, 10 * 60 * 1000);       // 8 Anmeldeversuche je 10 Minuten und IP
    const globalLoginLimiter = createLimiter(60, 10 * 60 * 1000); // insgesamt 60 je 10 Minuten (gegen verteiltes Raten)

    // Passwort der Lehrkräfte: bevorzugt als Hash (HEFF_ADMIN_PASSWORD_HASH), sonst im Klartext
    const passwordSetting = config.adminPasswordHash || config.adminPassword || "";
    const createLimiterRooms = createLimiter(120, 60 * 60 * 1000);
    const requestLimiter = createLimiter(6000, 60 * 1000);        // ein Gerät fragt beim gemeinsamen Arbeiten 30-mal je Minute nach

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

    const bearer = headers => (headers.authorization ?? "").replace(/^Bearer\s+/i, "");
    const isAdmin = headers => tokens.verify(bearer(headers), "admin");

    // Eine Klasse ist nutzbar, wenn sie nicht pausiert und nicht abgelaufen ist (Ablaufdatum gilt bis zum Ende des Tages).
    const expired = entry => !!entry.expires && Date.now() > Date.parse(`${entry.expires}T23:59:59`);
    const usable = entry => entry.active !== false && !expired(entry);

    // Ablaufdatum prüfen: leer = kein Ablauf, sonst ein echtes Datum JJJJ-MM-TT
    function cleanExpires(value) {

        if (value === null || value === "") return { value: null };
        if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`)) || new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) {
            return { error: "theExpiryDateIsInvalid" };
        }

        return { value };
    }

    // Übersicht für die Lehrkraft: ohne die (große) Vorlage selbst
    const adminClass = entry => {
        const { template, ...rest } = entry;
        return { ...rest, hasTemplate: !!template, templateName: template?.destination ?? "", submissionCount: store.submissionCount(entry.slug), active: entry.active !== false, expires: entry.expires ?? null, expired: expired(entry) };
    };

    function roomRole(room, headers) {

        const key = headers["x-room-key"];

        if (typeof key !== "string" || key.length > 100) return null;
        if (safeEqual(key, room.editKey)) return "edit";
        if (safeEqual(key, room.viewKey)) return "view";

        return null;
    }

    const publicClass = entry => ({
        slug: entry.slug, name: entry.name, features: entry.features, banner: entry.banner ?? "", material: entry.material ?? "", language: entry.language ?? "",
        tourAuto: entry.tourAuto !== false, hasTemplate: !!entry.template, ...cleanCriteriaSetting(entry)
    });

    // Ein Projekt (Vorlage oder neuer Raum) prüfen und als saubere Kopie aufbauen.
    function buildProject(input) {

        if (!input || typeof input !== "object" || Array.isArray(input) || !Array.isArray(input.timepoints) || !input.timepoints.length) {
            return { error: "theProjectIsInvalid" };
        }

        const base = skeleton();
        const ops = diffProject(base, { ...base, ...input, timepoints: input.timepoints, baselineNotes: input.baselineNotes ?? {} });
        const problem = validateOps(ops.length ? ops : [{ p: ["destination"], v: "" }]);

        if (problem) return { error: problem };

        const project = applyOps(base, ops);

        project.mode = "relative";
        project.activeTimepointId = project.timepoints.at(-1)?.id ?? null;

        return repairView(project) ? { project } : { error: "theProjectNeedsAtLeast" };
    }

    // ------------------------------------------------------------------

    async function handle({ method, path, query = {}, headers = {}, body = null, ip = "?" }) {

        if (!requestLimiter.take(ip)) return fail(429, "tooManyRequestsPleaseWait");

        const parts = path.split("/").filter(Boolean);     // ["api", "rooms", id, "ops"]

        if (parts[0] !== "api") return fail(404, "notFound");

        const [, area, a, b] = parts;

        // ---- Zustand
        if (area === "health" && method === "GET") {
            return ok({ ok: true, features: { classes: true, rooms: true }, admin: !!passwordSetting });
        }

        // ---- Klassen (öffentlich lesen)
        if (area === "class" && a && method === "GET") {

            const entry = store.getClass(a);

            if (!entry) return fail(404, "thisClassDoesNotExist");
            if (!usable(entry)) return fail(410, "thisClassLinkIsNo");

            if (b === "template") return entry.template ? ok(entry.template) : fail(404, "noTemplate");

            return ok(publicClass(entry));
        }

        // ---- Abgabe einer Schülerarbeit an die Klasse (öffentlich schreiben, nur mit gültigem Klassen-Link)
        if (area === "class" && a && b === "submit" && method === "POST") {

            const entry = store.getClass(a);

            if (!entry) return fail(404, "thisClassDoesNotExist");
            if (!usable(entry)) return fail(410, "thisClassLinkIsNo2");
            if (!submitLimiter.take(ip)) return fail(429, "tooManySubmissionsPleaseWait");

            const key = typeof body?.key === "string" ? body.key : "";

            if (key.length < 12 || key.length > 80) return fail(400, "invalidSubmission");

            const built = buildProject(body?.project);

            if (built.error) return fail(400, built.error);

            // Gleiche Kennung = gleiche Abgabe: Eine erneute Abgabe ersetzt die frühere (kein Namensbezug).
            const id = crypto.createHash("sha256").update(a + ":" + key).digest("base64url").slice(0, 16);

            if (!store.hasSubmission(a, id) && store.submissionCount(a) >= MAX_SUBMISSIONS) {
                return fail(503, "noFurtherSubmissionsArePossible");
            }

            const previous = store.getSubmission(a, id);

            await store.putSubmission(a, {
                id, team: String(body.team ?? "").trim().slice(0, 40), feedback: previous?.feedback ?? "", destination: String(built.project.destination ?? "").slice(0, 80),
                timepoints: built.project.timepoints.length, project: built.project, updated: Date.now()
            });

            return ok({ submitted: true });
        }

        // ---- Rückmeldung abrufen: nur mit der geheimen Kennung der eigenen Abgabe
        if (area === "class" && a && b === "feedback" && method === "POST") {
            const id = crypto.createHash("sha256").update(a + ":" + String(body?.key ?? "")).digest("base64url").slice(0, 16);
            return ok({ feedback: store.getSubmission(a, id)?.feedback ?? "" });
        }

        // ---- Lehrer-Anmeldung
        if (area === "admin" && a === "login" && method === "POST") {

            if (!passwordSetting) return fail(503, "theAdministratorPasswordIsNot");
            if (!loginLimiter.take(ip) || !globalLoginLimiter.take("alle")) return fail(429, "tooManySignInAttempts");

            if (!(await verifyPassword(body?.password, passwordSetting))) {
                await new Promise(resolve => setTimeout(resolve, 400));    // bremst Raten
                return fail(401, "thePasswordIsWrong");
            }

            return ok({ token: tokens.issue("admin", ADMIN_TOKEN_TTL), expiresIn: ADMIN_TOKEN_TTL });
        }

        if (area === "admin") {

            if (!isAdmin(headers)) return fail(401, "pleaseSignInFirst");

            // Abmelden: das Token wird sofort ungültig
            if (a === "logout" && method === "POST") {
                tokens.revoke(bearer(headers), "admin");
                return ok({ loggedOut: true });
            }

            // Zustand des Servers (nur Zahlen und Einstellungen, keine Inhalte)
            if (a === "status" && method === "GET") {
                return ok({
                    classes: store.listClasses().length, rooms: store.roomCount(), maxRooms: MAX_ROOMS, roomTtlDays: config.roomTtlDays,
                    passwordKind: config.adminPasswordHash ? "hash" : "plain", sessionHours: ADMIN_TOKEN_TTL / 3600000
                });
            }

            // Freigaben: Übersicht ohne Inhalte und ohne Schlüssel; Löschen auf Wunsch (z. B. bei Anfragen zur Löschung)
            if (a === "rooms" && !b && method === "GET") return ok({ rooms: store.listRooms() });

            if (a === "rooms" && b && method === "DELETE") {
                if (!store.getRoom(b)) return fail(404, "thisShareDoesNotExist");
                await store.deleteRoom(b);
                presence.delete(b);
                return ok({ deleted: true });
            }

            // Sicherung: alle Klassen samt Vorlagen als Datei (enthält keine Freigaben und keine Schlüssel)
            if (a === "export" && method === "GET") {
                return ok({ format: "heff-klassen", version: 1, exported: new Date().toISOString(), classes: store.listClasses() });
            }

            // Wiederherstellen: Klassen aus einer Sicherung anlegen. Vorhandene Adressen bleiben unverändert,
            // außer overwrite ist gesetzt. Jede Klasse wird wie beim Anlegen geprüft und bereinigt.
            if (a === "import" && method === "POST") {

                if (body?.format !== "heff-klassen" || !Array.isArray(body.classes)) return fail(400, "theFileIsNotA");
                if (body.classes.length > 200) return fail(400, "theBackupContainsTooMany");

                const result = { imported: 0, skipped: [], invalid: [] };

                for (const item of body.classes) {

                    const slug = typeof item?.slug === "string" ? item.slug : "";
                    const name = typeof item?.name === "string" ? item.name.trim().slice(0, 60) : "";
                    const date = cleanExpires(item?.expires ?? null);

                    if (!validSlug(slug) || !name || date.error) { result.invalid.push(slug || "?"); continue; }
                    if (store.getClass(slug) && body.overwrite !== true) { result.skipped.push(slug); continue; }

                    let template = null;

                    if (item.template) {
                        const built = buildProject(item.template);
                        if (built.error) { result.invalid.push(slug); continue; }
                        template = built.project;
                    }

                    await store.putClass({
                        slug, name, features: cleanFeatures(item.features), banner: typeof item.banner === "string" ? item.banner.trim().slice(0, 500) : "",
                        material: typeof item.material === "string" ? item.material.trim().slice(0, 3000) : "", language: LANGUAGES.includes(item.language) ? item.language : "",
                        tourAuto: item.tourAuto !== false, ...cleanCriteriaSetting(item), template, active: item.active !== false, expires: date.value,
                        createdAt: Number.isFinite(item.createdAt) ? item.createdAt : Date.now(), updatedAt: Date.now()
                    });

                    result.imported++;
                }

                return ok(result);
            }

            // Klassen verwalten
            if (a === "classes" && !b && method === "GET") return ok({ classes: store.listClasses().map(adminClass) });

            if (a === "classes" && !b && method === "POST") {

                const name = typeof body?.name === "string" ? body.name.trim().slice(0, 60) : "";
                const slug = body?.slug ? String(body.slug) : slugify(name);

                if (!name) return fail(400, "pleaseEnterAName");
                if (!validSlug(slug)) return fail(400, "theAddressMayOnlyContain");
                if (store.getClass(slug)) return fail(409, "thisAddressIsAlreadyTaken");

                // Duplizieren: Einstellungen, Mitteilung, Material, Sprache und Vorlage einer bestehenden Klasse übernehmen
                const source = body?.copyFrom ? store.getClass(String(body.copyFrom)) : null;

                if (body?.copyFrom && !source) return fail(404, "theClassToCopyDoes");

                const entry = {
                    slug, name, features: cleanFeatures(source ? source.features : body.features), banner: source?.banner ?? "",
                    material: source?.material ?? "", language: source?.language ?? "", tourAuto: source ? source.tourAuto !== false : true, ...cleanCriteriaSetting(source ?? body),
                    template: source?.template ? structuredClone(source.template) : null, active: true, expires: null, createdAt: Date.now(), updatedAt: Date.now()
                };

                await store.putClass(entry);

                return ok({ class: adminClass(entry) });
            }

            if (a === "classes" && b && !parts[4] && method === "PUT") {

                const entry = store.getClass(b);

                if (!entry) return fail(404, "thisClassDoesNotExist");

                const next = { ...entry, updatedAt: Date.now() };

                if (typeof body?.name === "string" && body.name.trim()) next.name = body.name.trim().slice(0, 60);
                if (body?.features) next.features = cleanFeatures(body.features);
                if (typeof body?.banner === "string") next.banner = body.banner.trim().slice(0, 500);
                if (LANGUAGES.includes(body?.language)) next.language = body.language;
                if (typeof body?.material === "string") next.material = body.material.trim().slice(0, 3000);
                if (typeof body?.tourAuto === "boolean") next.tourAuto = body.tourAuto;
                if (body && ("criteriaSet" in body || "symptomPreselection" in body)) {
                    Object.assign(next, cleanCriteriaSetting({ criteriaSet: body.criteriaSet ?? next.criteriaSet, symptomPreselection: body.symptomPreselection ?? next.symptomPreselection }));
                }
                if (typeof body?.active === "boolean") next.active = body.active;

                if (body && "expires" in body) {
                    const date = cleanExpires(body.expires);
                    if (date.error) return fail(400, date.error);
                    next.expires = date.value;
                }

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

                return ok({ class: adminClass(next) });
            }

            if (a === "classes" && b && parts[4] === "submissions") {

                if (!store.getClass(b)) return fail(404, "thisClassDoesNotExist");

                const id = parts[5];

                if (!id && method === "GET") return ok({ submissions: store.listSubmissions(b) });

                const found = id ? store.getSubmission(b, id) : null;

                if (!found) return fail(404, "thisSubmissionDoesNotExist");
                if (method === "PUT") {
                    await store.putSubmission(b, { ...found, feedback: String(body?.feedback ?? "").trim().slice(0, 1000) });
                    return ok({ saved: true });
                }
                if (method === "GET") return ok({ project: found.project, destination: found.destination, updated: found.updated });
                if (method === "DELETE") { await store.deleteSubmission(b, id); return ok({ deleted: true }); }
            }

            if (a === "classes" && b && method === "DELETE") {
                if (!store.getClass(b)) return fail(404, "thisClassDoesNotExist");
                await store.deleteClass(b);
                return ok({ deleted: true });
            }

            return fail(404, "notFound");
        }

        // ---- Gemeinsame Projekte
        if (area === "rooms") {

            if (!a && method === "POST") {

                if (!createLimiterRooms.take(ip)) return fail(429, "tooManyNewSharesPlease");
                if (store.roomCount() >= MAX_ROOMS) return fail(503, "theServerCurrentlyHasNo");

                if (typeof body?.classSlug === "string" && store.getClass(body.classSlug)?.features?.collab === false) {
                    return fail(403, "yourTeacherHasDisabledCreating");
                }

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

            if (!room) return fail(404, "thisShareDoesNotExist");

            const role = roomRole(room, headers);

            if (!role) return fail(403, "theShareLinkIsInvalid");

            // Zustand lesen
            if (!b && method === "GET") {
                touchPresence(room.id, query.clientId, query.name);
                return ok({ version: room.version, project: room.project, role, online: onlineList(room.id), ...(role === "edit" ? { viewKey: room.viewKey } : {}) });
            }

            // Freigabe beenden und löschen
            if (!b && method === "DELETE") {
                if (role !== "edit") return fail(403, "onlyPeopleWithTheEditing");
                await store.deleteRoom(room.id);
                presence.delete(room.id);
                return ok({ deleted: true });
            }

            // Änderungen seit Version X abholen
            if (b === "ops" && method === "GET") {

                touchPresence(room.id, query.clientId, query.name);

                const since = Number.parseInt(query.since, 10);

                if (!Number.isInteger(since) || since < 0) return fail(400, "invalidVersion");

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

                if (role !== "edit") return fail(403, "thisLinkOnlyAllowsViewing");

                const clientId = typeof body?.clientId === "string" && body.clientId.length <= 64 ? body.clientId : "";
                const baseVersion = Number.parseInt(body?.baseVersion, 10);

                if (!clientId || !Number.isInteger(baseVersion) || baseVersion < 0) return fail(400, "invalidRequest");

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

                if (!repairView(draft)) return fail(400, "aProjectNeedsAtLeast");

                // Was andere seit der Basisversion geändert haben (ohne Ergebnis vor dieser Änderung zu verlieren)
                const remote = room.log.filter(entry => entry.v > baseVersion && entry.cid !== clientId).flatMap(entry => entry.ops);

                room.project = draft;
                room.version += 1;
                room.updated = Date.now();
                room.log.push({ v: room.version, cid: clientId, ops: body.ops });

                if (room.log.length > MAX_LOG) room.log.splice(0, room.log.length - MAX_LOG);

                touchPresence(room.id, clientId, body.name);

                // Version und Antwort VOR dem Schreiben festhalten: Während das Schreiben läuft, können andere Änderungen
                // eintreffen. Würde die Antwort danach gebildet, hielte sich dieser Client für aktuell, obwohl ihm deren
                // Änderungen fehlen, und er würde sie nie erhalten (Stände weichen dauerhaft ab).
                const answer = { version: room.version, remote, online: onlineList(room.id) };

                await store.putRoom(room);

                return ok(answer);
            }
        }

        return fail(404, "notFound");
    }

    return { handle };
}
