// Automatische Prüfung von Server und gemeinsamer Bearbeitung (ohne Browser):
//   npm run test:server
//
// Startet den Server auf einem freien Port mit einem leeren Datenordner und prüft Anmeldung, Klassen,
// gemeinsame Projekte (auch gleichzeitige Änderungen), Sicherheitsgrenzen und die Auslieferung der Dateien.

import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { startServer } from "../server/server.mjs";
import { diffProject, applyOps, validateOps, repairView } from "../js/collab-core.js";

let passed = 0;
const failures = [];

async function test(name, fn) {
    try { await fn(); passed++; } catch (error) { failures.push(name); console.error(`FEHLER  ${name}\n        ${error.message}`); process.exitCode = 1; }
}

const dir = await fs.mkdtemp(path.join(os.tmpdir(), "heff-test-"));
const PASSWORD = "Lehrer-Passwort-2027!";

let server = await startServer({ port: 0, host: "127.0.0.1", dataDir: dir, adminPassword: PASSWORD });

const call = async (method, url, { body, headers = {}, raw = false } = {}) => {
    const response = await fetch(server.url + url, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined, redirect: "manual" });
    if (raw) return response;
    let data = null;
    try { data = await response.json(); } catch { /* keine JSON-Antwort */ }
    return { status: response.status, data };
};

const project = (destination = "Testdestination", values = { E1: 2, E2: -1 }) => ({
    version: 1, id: "p1", mode: "relative", destination, description: "", baselineYear: 1980, baselineNotes: { E1: "Ausgang" },
    timepoints: [{
        id: "t1", year: 2020, title: "",
        assessments: Object.fromEntries(["E1", "E2", "E3"].map(id => [id, { value: values[id] ?? null, situation: "", justification: "", sources: [] }]))
    }],
    activeTimepointId: "t1"
});

// ---------- Kern der gemeinsamen Bearbeitung ----------

await test("Änderungen: Vergleichen und Anwenden ergibt denselben Stand (Zufallstest)", () => {

    let seed = 42;
    const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const pick = list => list[Math.floor(random() * list.length)];

    for (let run = 0; run < 300; run++) {

        const before = project("A", { E1: 1 });
        const after = structuredClone(before);

        after.destination = pick(["A", "B", "Ä&<>"]);
        after.baselineYear = pick([1980, null, 1990]);
        after.baselineNotes.E2 = pick(["", "Notiz"]);

        const tp = after.timepoints[0];

        tp.assessments.E1.value = pick([null, -5, 0, 5]);
        tp.assessments.E2.situation = pick(["", "x".repeat(50)]);
        tp.assessments.E3.sources = pick([[], ["Quelle 1", "Quelle 2"]]);

        if (random() < .4) after.timepoints.push({ id: "t2", year: 2030, title: "neu", assessments: structuredClone(tp.assessments) });
        if (random() < .2) after.timepoints[0].year = 2025;

        const ops = diffProject(before, after);

        if (ops.length) assert.equal(validateOps(ops), null);

        const rebuilt = applyOps(structuredClone(before), ops);

        for (const key of ["destination", "baselineYear", "baselineNotes", "timepoints"]) assert.deepEqual(rebuilt[key], after[key], `Lauf ${run}: ${key}`);
    }
});

await test("Änderungen: gefährliche Pfade und ungültige Werte werden abgelehnt", () => {

    const bad = [
        { p: ["__proto__", "polluted"], v: 1 },
        { p: ["timepoints", "t1", "constructor"], v: "x" },
        { p: ["timepoints", "t1", "assessments", "E1", "value"], v: 99 },
        { p: ["timepoints", "t1", "assessments", "E1", "value"], v: "3" },
        { p: ["destination"], v: 5 },
        { p: ["destination"], v: "x".repeat(300) },
        { p: ["unbekannt"], v: 1 },
        { p: ["timepoints", "t1", "year"], v: 1.5 },
        { p: ["timepoints", "t1", "assessments", "E1", "sources"], v: [1] },
        { p: [], v: 1 },
        { d: true, p: ["destination"] },
        "text"
    ];

    for (const op of bad) assert.notEqual(validateOps([op]), null, JSON.stringify(op));
    assert.equal(({}).polluted, undefined);
});

// ---------- Auslieferung und Sicherheit ----------

await test("Dateien: Startseite mit Sicherheits-Kopfzeilen, interne Ordner gesperrt", async () => {

    const index = await call("GET", "/", { raw: true });
    const csp = index.headers.get("content-security-policy") ?? "";

    assert.equal(index.status, 200);
    assert.match(csp, /script-src 'self'/);
    assert.doesNotMatch(csp, /unsafe-inline/);

    for (const blocked of ["/server/api.mjs", "/data/classes.json", "/data/secret.key", "/tools/check-site.mjs", "/.git/config", "/package.json", "/../package.json", "/js/../server/api.mjs", "/%2e%2e/server/api.mjs", "/js/%2e%2e/server/store.mjs"]) {
        const response = await call("GET", blocked, { raw: true });
        assert.equal(response.status, 404, blocked);
    }
});

await test("Klassen-Link /k/<name> leitet zur Startseite mit Klasse weiter", async () => {
    const response = await call("GET", "/k/klasse-8b", { raw: true });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/index.html?klasse=klasse-8b");
});

await test("Schnittstelle: Zustand und unbekannte Pfade", async () => {
    const health = await call("GET", "/api/health");
    assert.deepEqual([health.status, health.data.ok, health.data.admin], [200, true, true]);
    assert.equal((await call("GET", "/api/gibt-es-nicht")).status, 404);
    assert.equal((await call("POST", "/api/rooms/x/ops", { body: { ops: [] } })).status, 404);
});

// ---------- Lehrer-Anmeldung und Klassen ----------

let token = "";

await test("Anmeldung: falsches Passwort wird abgelehnt, richtiges liefert ein Token", async () => {
    assert.equal((await call("POST", "/api/admin/login", { body: { password: "falsch" } })).status, 401);
    assert.equal((await call("POST", "/api/admin/login", { body: {} })).status, 401);
    const login = await call("POST", "/api/admin/login", { body: { password: PASSWORD } });
    assert.equal(login.status, 200);
    token = login.data.token;
    assert.ok(token.length > 20);
});

await test("Admin-Bereich: ohne oder mit gefälschtem Token gesperrt", async () => {
    assert.equal((await call("GET", "/api/admin/classes")).status, 401);
    assert.equal((await call("GET", "/api/admin/classes", { headers: { Authorization: "Bearer abc.def" } })).status, 401);
    const forged = token.split(".")[0] + ".AAAA";
    assert.equal((await call("GET", "/api/admin/classes", { headers: { Authorization: "Bearer " + forged } })).status, 401);
    assert.equal((await call("POST", "/api/admin/classes", { body: { name: "X" } })).status, 401);
});

const auth = () => ({ Authorization: "Bearer " + token });

await test("Klassen: anlegen, Adresse aus dem Namen, Doppelte und ungültige Adressen", async () => {

    const created = await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Klasse 8b (Ökologie)", features: { "tab-animation": false, unbekannt: false } } });

    assert.equal(created.status, 200);
    assert.equal(created.data.class.slug, "klasse-8b-oekologie");
    assert.equal(created.data.class.features["tab-animation"], false);
    assert.equal(created.data.class.features["tab-chart"], true);
    assert.equal("unbekannt" in created.data.class.features, false);

    assert.equal((await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Klasse 8b (Ökologie)" } })).status, 409);
    assert.equal((await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Zwei", slug: "UNGÜLTIG!" } })).status, 400);
    assert.equal((await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "" } })).status, 400);
});

await test("Klassen: öffentlich lesbar (ohne Anmeldung), Änderungen und Vorlage", async () => {

    const publicView = await call("GET", "/api/class/klasse-8b-oekologie");

    assert.equal(publicView.status, 200);
    assert.equal(publicView.data.features["tab-animation"], false);
    assert.equal("template" in publicView.data, false);

    const updated = await call("PUT", "/api/admin/classes/klasse-8b-oekologie", { headers: auth(), body: { banner: "Bitte nur das Standardmodell nutzen.", tourAuto: false, features: { "tab-animation": false, triangle: false } } });

    assert.equal(updated.data.class.banner, "Bitte nur das Standardmodell nutzen.");
    assert.equal((await call("GET", "/api/class/klasse-8b-oekologie")).data.features.triangle, false);

    assert.equal((await call("PUT", "/api/admin/classes/klasse-8b-oekologie", { headers: auth(), body: { template: { timepoints: [] } } })).status, 400);
    assert.equal((await call("PUT", "/api/admin/classes/klasse-8b-oekologie", { headers: auth(), body: { template: project("Vorlage") } })).status, 200);
    assert.equal((await call("GET", "/api/class/klasse-8b-oekologie")).data.hasTemplate, true);
    assert.equal((await call("GET", "/api/class/klasse-8b-oekologie/template")).data.destination, "Vorlage");

    assert.equal((await call("GET", "/api/class/gibt-es-nicht")).status, 404);
});

await test("Klassen: löschen", async () => {
    await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Zum Löschen" } });
    assert.equal((await call("DELETE", "/api/admin/classes/zum-loeschen", { headers: auth() })).status, 200);
    assert.equal((await call("GET", "/api/class/zum-loeschen")).status, 404);
});

// ---------- Gemeinsame Projekte ----------

let room;

await test("Freigabe: Projekt wird geprüft und eine Freigabe angelegt", async () => {

    assert.equal((await call("POST", "/api/rooms", { body: { project: { timepoints: [] } } })).status, 400);
    assert.equal((await call("POST", "/api/rooms", { body: {} })).status, 400);
    assert.equal((await call("POST", "/api/rooms", { body: { project: { ...project(), timepoints: [{ id: "t1", year: "zwei", assessments: {} }] } } })).status, 400);

    const created = await call("POST", "/api/rooms", { body: { project: project() } });

    assert.equal(created.status, 200);
    assert.ok(created.data.id && created.data.editKey && created.data.viewKey);
    assert.notEqual(created.data.editKey, created.data.viewKey);

    room = created.data;
});

const key = which => ({ "X-Room-Key": room[which] });

await test("Freigabe: Zugriff nur mit gültigem Schlüssel; Ansehen-Link darf nicht ändern", async () => {

    assert.equal((await call("GET", `/api/rooms/${room.id}`)).status, 403);
    assert.equal((await call("GET", `/api/rooms/${room.id}`, { headers: { "X-Room-Key": "falsch" } })).status, 403);

    const asViewer = await call("GET", `/api/rooms/${room.id}`, { headers: key("viewKey") });

    assert.deepEqual([asViewer.status, asViewer.data.role, asViewer.data.project.destination], [200, "view", "Testdestination"]);

    const write = { clientId: "v", baseVersion: 1, ops: [{ p: ["destination"], v: "Hack" }] };

    assert.equal((await call("POST", `/api/rooms/${room.id}/ops`, { headers: key("viewKey"), body: write })).status, 403);
    assert.equal((await call("DELETE", `/api/rooms/${room.id}`, { headers: key("viewKey") })).status, 403);
    assert.equal((await call("GET", `/api/rooms/${room.id}`, { headers: key("editKey") })).data.role, "edit");
});

await test("Gleichzeitiges Bearbeiten: verschiedene Felder gehen beide ein, dasselbe Feld gewinnt die spätere Änderung", async () => {

    const send = (clientId, baseVersion, ops) => call("POST", `/api/rooms/${room.id}/ops`, { headers: key("editKey"), body: { clientId, baseVersion, ops } });

    // Beide starten bei Version 1
    const a = await send("A", 1, [{ p: ["timepoints", "t1", "assessments", "E1", "value"], v: 3 }, { p: ["timepoints", "t1", "assessments", "E2", "situation"], v: "von A" }]);
    const b = await send("B", 1, [{ p: ["timepoints", "t1", "assessments", "E1", "value"], v: -4 }, { p: ["timepoints", "t1", "assessments", "E3", "justification"], v: "von B" }]);

    assert.equal(a.status, 200);
    assert.equal(b.status, 200);
    assert.equal(a.data.remote.length, 0);
    assert.equal(b.data.remote.length, 2, "B erfährt, was A zwischenzeitlich getan hat");

    const state = (await call("GET", `/api/rooms/${room.id}`, { headers: key("viewKey") })).data;
    const assessments = state.project.timepoints[0].assessments;

    assert.equal(assessments.E1.value, -4, "spätere Änderung (B) gewinnt beim selben Feld");
    assert.equal(assessments.E2.situation, "von A");
    assert.equal(assessments.E3.justification, "von B");

    // A fragt ab, was B getan hat (eigene Änderungen werden nicht zurückgeschickt)
    const poll = await call("GET", `/api/rooms/${room.id}/ops?since=${a.data.version}&clientId=A`, { headers: key("viewKey") });

    assert.equal(poll.data.ops.length, 2);
    assert.equal(poll.data.version, b.data.version);
});

await test("Gemeinsame Projekte: ungültige Änderungen, Zeitpunkte und Schutz vor leerem Projekt", async () => {

    const send = ops => call("POST", `/api/rooms/${room.id}/ops`, { headers: key("editKey"), body: { clientId: "C", baseVersion: 3, ops } });

    assert.equal((await send([{ p: ["__proto__", "x"], v: 1 }])).status, 400);
    assert.equal((await send([{ p: ["timepoints", "t1", "assessments", "E1", "value"], v: 50 }])).status, 400);
    assert.equal((await send([])).status, 400);
    assert.equal((await send(Array.from({ length: 501 }, () => ({ p: ["destination"], v: "x" })))).status, 400);

    // Zeitpunkt hinzufügen, dann den letzten verbliebenen nicht entfernen dürfen
    const added = await send([{ p: ["timepoints", "t2"], v: { id: "t2", year: 2030, title: "", assessments: { E1: { value: 1, situation: "", justification: "", sources: [], extra: "wird entfernt" } } } }]);

    assert.equal(added.status, 200);

    let state = (await call("GET", `/api/rooms/${room.id}`, { headers: key("viewKey") })).data.project;

    assert.equal(state.timepoints.length, 2);
    assert.equal("extra" in state.timepoints[1].assessments.E1, false);

    assert.equal((await send([{ p: ["timepoints", "t1"], d: true }, { p: ["timepoints", "t2"], d: true }])).status, 400);

    assert.equal((await send([{ p: ["timepoints", "t1"], d: true }])).status, 200);

    state = (await call("GET", `/api/rooms/${room.id}`, { headers: key("viewKey") })).data.project;

    assert.deepEqual(state.timepoints.map(tp => tp.id), ["t2"]);
    assert.equal(state.activeTimepointId, "t2");

    // Änderung an einem entfernten Zeitpunkt wird ignoriert, nicht abgelehnt
    assert.equal((await send([{ p: ["timepoints", "t1", "year"], v: 2000 }])).status, 200);
});

await test("Freigabe: lange Offline-Zeit liefert den vollständigen Stand, Anwesenheit wird gezählt", async () => {

    let version = (await call("GET", `/api/rooms/${room.id}`, { headers: key("viewKey") })).data.version;

    for (let i = 0; i < 450; i++) {
        const sent = await call("POST", `/api/rooms/${room.id}/ops`, { headers: key("editKey"), body: { clientId: "Z", baseVersion: version, ops: [{ p: ["description"], v: `Stand ${i}` }] } });
        version = sent.data.version;
    }

    // Wer mit einer viel zu alten Basisversion senden will, soll zuerst den aktuellen Stand holen
    const tooOld = await call("POST", `/api/rooms/${room.id}/ops`, { headers: key("editKey"), body: { clientId: "Y", baseVersion: 1, ops: [{ p: ["description"], v: "alt" }] } });

    assert.equal(tooOld.data.reset, true);
    assert.equal((await call("GET", `/api/rooms/${room.id}`, { headers: key("viewKey") })).data.project.description, "Stand 449", "veraltete Änderung wurde nicht angewendet");

    const stale = await call("GET", `/api/rooms/${room.id}/ops?since=1&clientId=Q&name=Anna`, { headers: key("viewKey") });

    assert.equal(stale.data.reset, true);
    assert.equal(stale.data.project.description, "Stand 449");
    assert.ok(stale.data.online.includes("Anna"));
});

await test("Freigabe: Größe begrenzt, Löschen nur mit Bearbeitungslink", async () => {

    const response = await call("POST", "/api/rooms", { body: { project: { ...project(), description: "x".repeat(3 * 1024 * 1024) } } });

    assert.equal(response.status, 413);

    assert.equal((await call("DELETE", `/api/rooms/${room.id}`, { headers: key("editKey") })).status, 200);
    assert.equal((await call("GET", `/api/rooms/${room.id}`, { headers: key("editKey") })).status, 404);
});

await test("Anmeldeversuche sind begrenzt", async () => {
    let last = 0;
    for (let i = 0; i < 12; i++) last = (await call("POST", "/api/admin/login", { body: { password: "x" + i } })).status;
    assert.equal(last, 429);
});

await test("Daten bleiben nach einem Neustart erhalten", async () => {

    const created = await call("POST", "/api/rooms", { body: { project: project("Bleibt") } });

    await server.close();

    server = await startServer({ port: 0, host: "127.0.0.1", dataDir: dir, adminPassword: PASSWORD });

    assert.equal((await call("GET", "/api/class/klasse-8b-oekologie")).status, 200);

    const again = await call("GET", `/api/rooms/${created.data.id}`, { headers: { "X-Room-Key": created.data.viewKey } });

    assert.equal(again.data.project.destination, "Bleibt");
});

await test("Ohne Passwort ist die Admin-Oberfläche gesperrt", async () => {

    const other = await startServer({ port: 0, host: "127.0.0.1", dataDir: await fs.mkdtemp(path.join(os.tmpdir(), "heff-test2-")), adminPassword: "" });

    const response = await fetch(other.url + "/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: "" }) });

    assert.equal(response.status, 503);

    await other.close();
});

await server.close();
await fs.rm(dir, { recursive: true, force: true });

if (failures.length) console.error(`\n${failures.length} Prüfung(en) fehlgeschlagen, ${passed} bestanden.`);
else console.log(`OK: ${passed} Server-Prüfungen bestanden.`);
