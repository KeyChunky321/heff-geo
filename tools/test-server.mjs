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

await test("Dateien: Regel aus public-files.mjs (Unterordner, interne Dateien, kaputte Adresse)", async () => {

    for (const open of ["/diagramm.html", "/js/net-chart.js", "/js/individual/individual-guard.js", "/js/i18next-LICENSE.txt", "/downloads/HEFF-Bedienungsanleitung.pdf"]) {
        assert.equal((await call("GET", open, { raw: true })).status, 200, open);
    }

    for (const blocked of ["/readme.md", "/AENDERUNGEN.md", "/_headers", "/auto_update.sh", "/js/individual/../../server/api.mjs", "/js/sub/x.js", "/downloads/guide.hash"]) {
        assert.equal((await call("GET", blocked, { raw: true })).status, 404, blocked);
    }

    assert.equal((await call("GET", "/%E0", { raw: true })).status, 400);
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

await test("Abgaben: Anzahl je Klasse, erneute Abgabe ersetzt die alte, mit der Klasse gelöscht", async () => {

    await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Abgaben" } });

    const submit = (key, team) => call("POST", "/api/class/abgaben/submit", { body: { key, team, project: project() } });
    const count = async () => (await call("GET", "/api/admin/classes", { headers: auth() })).data.classes.find(item => item.slug === "abgaben").submissionCount;

    assert.equal(await count(), 0);
    assert.equal((await submit("kennung-eins-123", "A")).status, 200);
    assert.equal((await submit("kennung-zwei-123", "B")).status, 200);
    assert.equal((await submit("kennung-eins-123", "A2")).status, 200);
    assert.equal((await submit("kurz", "C")).status, 400);
    assert.equal(await count(), 2);
    assert.equal("submissionCount" in (await call("GET", "/api/class/abgaben")).data, false, "Anzahl nur für Lehrkräfte");
    assert.equal((await call("DELETE", "/api/admin/classes/abgaben", { headers: auth() })).status, 200);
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

// ---------- Lehrkräfte-Bereich: Erweiterungen ----------

await test("Klassen: pausieren und Ablaufdatum – Schüler erhalten dann „nicht mehr aktiv“ (410)", async () => {

    await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Befristet" } });

    assert.equal((await call("GET", "/api/class/befristet")).status, 200);
    assert.equal((await call("PUT", "/api/admin/classes/befristet", { headers: auth(), body: { active: false } })).data.class.active, false);
    assert.equal((await call("GET", "/api/class/befristet")).status, 410);
    assert.equal((await call("GET", "/api/class/befristet/template")).status, 410);

    await call("PUT", "/api/admin/classes/befristet", { headers: auth(), body: { active: true, expires: "2000-01-01" } });
    assert.equal((await call("GET", "/api/class/befristet")).status, 410);

    const listed = (await call("GET", "/api/admin/classes", { headers: auth() })).data.classes.find(c => c.slug === "befristet");
    assert.equal(listed.expired, true);

    assert.equal((await call("PUT", "/api/admin/classes/befristet", { headers: auth(), body: { expires: "31.12.2030" } })).status, 400);
    assert.equal((await call("PUT", "/api/admin/classes/befristet", { headers: auth(), body: { expires: "2027-02-30" } })).status, 400);

    await call("PUT", "/api/admin/classes/befristet", { headers: auth(), body: { expires: "2999-12-31" } });
    assert.equal((await call("GET", "/api/class/befristet")).status, 200);

    await call("PUT", "/api/admin/classes/befristet", { headers: auth(), body: { expires: "" } });
    assert.equal((await call("GET", "/api/admin/classes", { headers: auth() })).data.classes.find(c => c.slug === "befristet").expires, null);
});

await test("Klassen: Liste für Lehrkräfte ohne Vorlage selbst, Duplizieren übernimmt Einstellungen und Vorlage", async () => {

    const list = (await call("GET", "/api/admin/classes", { headers: auth() })).data.classes;
    const source = list.find(c => c.slug === "klasse-8b-oekologie");

    assert.equal("template" in source, false);
    assert.equal(source.hasTemplate, true);
    assert.equal(source.templateName, "Vorlage");

    const copy = await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Klasse 8c", copyFrom: "klasse-8b-oekologie" } });

    assert.equal(copy.status, 200);
    assert.equal(copy.data.class.features.triangle, false);
    assert.equal(copy.data.class.banner, "Bitte nur das Standardmodell nutzen.");
    assert.equal((await call("GET", "/api/class/klasse-8c/template")).data.destination, "Vorlage");
    assert.equal((await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "X1", copyFrom: "gibt-es-nicht" } })).status, 404);
});

await test("Klassen-Set: Standard ist „Schüler wählen“, Set und Vorauswahl speichern, bereinigen, duplizieren, sichern", async () => {

    const put = (slug, body, headers = auth()) => call("PUT", `/api/admin/classes/${slug}`, { headers, body });
    const view = async slug => (await call("GET", `/api/class/${slug}`)).data;

    // neue Klasse: Schüler wählen, keine Vorauswahl
    const created = await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Set-Klasse" } });

    assert.equal(created.status, 200);
    assert.equal(created.data.class.criteriaSet, "choice");
    assert.deepEqual(created.data.class.symptomPreselection, []);

    // Set und Vorauswahl speichern: unbekannte Kennungen und Doppelte fallen weg, Reihenfolge wie im Katalog, öffentlich lesbar
    const saved = await put("set-klasse", { criteriaSet: "symptoms", symptomPreselection: ["S02", "E03", "XYZ", "E03", "O05", 7, null] });

    assert.equal(saved.status, 200);
    assert.equal(saved.data.class.criteriaSet, "symptoms");
    assert.deepEqual(saved.data.class.symptomPreselection, ["E03", "O05", "S02"]);
    assert.equal((await view("set-klasse")).criteriaSet, "symptoms");
    assert.deepEqual((await view("set-klasse")).symptomPreselection, ["E03", "O05", "S02"]);

    // eine andere Änderung lässt das Set unberührt
    await put("set-klasse", { banner: "Nur eine Mitteilung" });
    assert.equal((await view("set-klasse")).criteriaSet, "symptoms");
    assert.deepEqual((await view("set-klasse")).symptomPreselection, ["E03", "O05", "S02"]);

    // ein Wechsel nur des Sets lässt die Vorauswahl bestehen
    await put("set-klasse", { criteriaSet: "standard" });
    assert.equal((await view("set-klasse")).criteriaSet, "standard");
    assert.deepEqual((await view("set-klasse")).symptomPreselection, ["E03", "O05", "S02"]);

    // ungültiges Set wird zu „choice“
    await put("set-klasse", { criteriaSet: "etwas-anderes" });
    assert.equal((await view("set-klasse")).criteriaSet, "choice");

    // eine Vorauswahl, die kein Array ist, wird zu leer
    await put("set-klasse", { criteriaSet: "symptoms", symptomPreselection: "E01" });
    assert.deepEqual((await view("set-klasse")).symptomPreselection, []);
    await put("set-klasse", { symptomPreselection: { E01: true } });
    assert.deepEqual((await view("set-klasse")).symptomPreselection, []);

    // Duplizieren übernimmt beides
    await put("set-klasse", { criteriaSet: "symptoms", symptomPreselection: ["O18", "E01", "S10"] });

    const copy = await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Set-Klasse Kopie", copyFrom: "set-klasse" } });

    assert.equal(copy.status, 200);
    assert.equal(copy.data.class.criteriaSet, "symptoms");
    assert.deepEqual(copy.data.class.symptomPreselection, ["E01", "O18", "S10"]);
    assert.deepEqual((await view("set-klasse-kopie")).symptomPreselection, ["E01", "O18", "S10"]);

    // Sicherung und Wiederherstellung behalten beides
    const exported = await call("GET", "/api/admin/export", { headers: auth() });
    const mine = exported.data.classes.find(c => c.slug === "set-klasse");

    assert.equal(mine.criteriaSet, "symptoms");
    assert.deepEqual(mine.symptomPreselection, ["E01", "O18", "S10"]);

    await call("DELETE", "/api/admin/classes/set-klasse", { headers: auth() });
    assert.equal((await call("GET", "/api/class/set-klasse")).status, 404);

    const restored = await call("POST", "/api/admin/import", { headers: auth(), body: exported.data });

    assert.equal(restored.status, 200);
    assert.equal((await view("set-klasse")).criteriaSet, "symptoms");
    assert.deepEqual((await view("set-klasse")).symptomPreselection, ["E01", "O18", "S10"]);

    // eine alte Sicherung ohne Set-Felder ergibt „choice“
    const old = await call("POST", "/api/admin/import", { headers: auth(), body: { format: "heff-klassen", classes: [{ slug: "alte-sicherung", name: "Alte Sicherung" }] } });

    assert.equal(old.data.imported, 1);
    assert.equal((await view("alte-sicherung")).criteriaSet, "choice");
    assert.deepEqual((await view("alte-sicherung")).symptomPreselection, []);

    // ohne Anmeldung (und mit gefälschtem Token) ist das Speichern gesperrt
    assert.equal((await put("set-klasse", { criteriaSet: "standard" }, {})).status, 401);
    assert.equal((await put("set-klasse", { criteriaSet: "standard" }, { Authorization: "Bearer abc.def" })).status, 401);
    assert.equal((await view("set-klasse")).criteriaSet, "symptoms");
});

await test("Seiten lassen sich einzeln ausblenden; sind alle Hintergrundseiten weg, verschwindet das Menü", async () => {

    const { cleanFeatures, hiddenKeys, FEATURE_KEYS, PAGE_FEATURES } = await import("../js/class-features.js");

    for (const key of Object.values(PAGE_FEATURES)) assert.ok(FEATURE_KEYS.includes(key), key);
    assert.equal(Object.keys(PAGE_FEATURES).some(file => /impressum|datenschutz|support/.test(file)), false, "rechtliche Seiten dürfen nicht ausblendbar sein");

    const features = cleanFeatures({ "page-method": false });

    assert.deepEqual(hiddenKeys(features), ["page-method"]);

    const all = cleanFeatures({ "page-about": false, "page-method": false, "page-criteria": false, "page-limits": false });

    assert.ok(hiddenKeys(all).includes("background"));
});

await test("Freigaben: Übersicht und Löschen nur für angemeldete Lehrkräfte, ohne Schlüssel und Inhalte", async () => {

    const created = await call("POST", "/api/rooms", { body: { project: project("Für Übersicht") } });

    assert.equal((await call("GET", "/api/admin/rooms")).status, 401);

    const list = (await call("GET", "/api/admin/rooms", { headers: auth() })).data.rooms;
    const entry = list.find(r => r.id === created.data.id);

    assert.ok(entry);
    assert.equal(entry.destination, "Für Übersicht");
    assert.equal(JSON.stringify(list).includes(created.data.editKey), false);
    assert.equal(JSON.stringify(list).includes(created.data.viewKey), false);
    assert.equal("project" in entry, false);

    assert.equal((await call("DELETE", `/api/admin/rooms/${created.data.id}`)).status, 401);
    assert.equal((await call("DELETE", `/api/admin/rooms/${created.data.id}`, { headers: auth() })).status, 200);
    assert.equal((await call("GET", `/api/rooms/${created.data.id}`, { headers: { "X-Room-Key": created.data.editKey } })).status, 404);
    assert.equal((await call("DELETE", `/api/admin/rooms/${created.data.id}`, { headers: auth() })).status, 404);
});

await test("Status: nur Zahlen und Einstellungen", async () => {

    assert.equal((await call("GET", "/api/admin/status")).status, 401);

    const status = (await call("GET", "/api/admin/status", { headers: auth() })).data;

    assert.equal(status.passwordKind, "plain");
    assert.equal(status.roomTtlDays, 90);
    assert.ok(status.classes >= 3 && status.rooms >= 1);
});

await test("Abmelden macht das Token auf dem Server ungültig", async () => {

    const own = (await call("POST", "/api/admin/login", { body: { password: PASSWORD } })).data.token;
    const header = { Authorization: "Bearer " + own };

    assert.equal((await call("GET", "/api/admin/classes", { headers: header })).status, 200);
    assert.equal((await call("POST", "/api/admin/logout", { headers: header })).status, 200);
    assert.equal((await call("GET", "/api/admin/classes", { headers: header })).status, 401);
    assert.equal((await call("GET", "/api/admin/classes", { headers: auth() })).status, 200, "andere Anmeldungen bleiben gültig");
});

await test("Passwort als scrypt-Hash: richtiges Passwort geht, falsches und der Hash selbst nicht", async () => {

    const { hashPassword, isPasswordHash } = await import("../server/auth.mjs");
    const hash = await hashPassword("Ein-sehr-langer-Satz-2027");

    assert.ok(isPasswordHash(hash));
    assert.equal(isPasswordHash("scrypt$kaputt"), false);

    const other = await startServer({ port: 0, host: "127.0.0.1", dataDir: await fs.mkdtemp(path.join(os.tmpdir(), "heff-test3-")), adminPasswordHash: hash });

    const login = body => fetch(other.url + "/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

    assert.equal((await login({ password: "Ein-sehr-langer-Satz-2027" })).status, 200);
    assert.equal((await login({ password: "falsch" })).status, 401);
    assert.equal((await login({ password: hash })).status, 401);
    assert.equal((await login({ password: ["Ein-sehr-langer-Satz-2027"] })).status, 401);

    await other.close();

    await assert.rejects(() => startServer({ port: 0, host: "127.0.0.1", dataDir: dir, adminPasswordHash: "scrypt$kaputt" }), /gültiges Format/);
});

await test("Hinter einem Proxy zählt der letzte Eintrag von X-Forwarded-For (nicht ein vom Besucher gesetzter)", async () => {

    const proxied = await startServer({ port: 0, host: "127.0.0.1", dataDir: await fs.mkdtemp(path.join(os.tmpdir(), "heff-test4-")), adminPassword: PASSWORD, trustProxy: true });

    const login = forwarded => fetch(proxied.url + "/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": forwarded }, body: JSON.stringify({ password: "x" }) }).then(r => r.status);

    let last = 0;

    // Der Besucher wechselt vorne ständig die Adresse, der Proxy hängt immer dieselbe an → Begrenzung greift trotzdem
    for (let i = 0; i < 12; i++) last = await login(`10.0.0.${i}, 203.0.113.9`);

    assert.equal(last, 429);

    await proxied.close();
});

// ---------- Sicherung und Wiederherstellung der Klassen ----------

await test("Sicherung: Export nur für Lehrkräfte; Import legt an, lässt Vorhandenes unverändert und prüft jede Klasse", async () => {

    assert.equal((await call("GET", "/api/admin/export")).status, 401);
    assert.equal((await call("POST", "/api/admin/import", { body: { format: "heff-klassen", classes: [] } })).status, 401);

    await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Sicherungs-Klasse" } });
    await call("PUT", "/api/admin/classes/sicherungs-klasse", { headers: auth(), body: { banner: "Hallo", material: "Atlas S. 12", language: "en", features: { triangle: false }, template: project("Aus Sicherung") } });

    const exported = await call("GET", "/api/admin/export", { headers: auth() });

    assert.equal(exported.status, 200);
    assert.equal(exported.data.format, "heff-klassen");

    const mine = exported.data.classes.find(c => c.slug === "sicherungs-klasse");

    assert.equal(mine.template.destination, "Aus Sicherung", "Vorlage ist in der Sicherung enthalten");
    assert.equal(JSON.stringify(exported.data).includes("editKey"), false, "keine Freigabe-Schlüssel in der Sicherung");

    // Klasse löschen und wiederherstellen
    await call("DELETE", "/api/admin/classes/sicherungs-klasse", { headers: auth() });
    assert.equal((await call("GET", "/api/class/sicherungs-klasse")).status, 404);

    const restored = await call("POST", "/api/admin/import", { headers: auth(), body: exported.data });

    assert.equal(restored.status, 200);
    assert.ok(restored.data.imported >= 1);
    assert.ok(restored.data.skipped.length >= 1, "bereits vorhandene Klassen bleiben unverändert");

    const back = (await call("GET", "/api/class/sicherungs-klasse")).data;

    assert.equal(back.banner, "Hallo");
    assert.equal(back.material, "Atlas S. 12");
    assert.equal(back.language, "en");
    assert.equal(back.features.triangle, false);
    assert.equal((await call("GET", "/api/class/sicherungs-klasse/template")).data.destination, "Aus Sicherung");

    // Vorhandene Klasse bleibt ohne overwrite unverändert, mit overwrite wird sie ersetzt
    const changed = { format: "heff-klassen", classes: [{ ...mine, banner: "Neu" }] };

    await call("POST", "/api/admin/import", { headers: auth(), body: changed });
    assert.equal((await call("GET", "/api/class/sicherungs-klasse")).data.banner, "Hallo");
    await call("POST", "/api/admin/import", { headers: auth(), body: { ...changed, overwrite: true } });
    assert.equal((await call("GET", "/api/class/sicherungs-klasse")).data.banner, "Neu");

    // Ungültiges wird einzeln übersprungen, nicht übernommen
    const bad = await call("POST", "/api/admin/import", {
        headers: auth(), body: {
            format: "heff-klassen", classes: [
                { slug: "../hack", name: "x" }, { slug: "ok-klasse", name: "" }, { slug: "datum-kaputt", name: "D", expires: "morgen" },
                { slug: "vorlage-kaputt", name: "V", template: { timepoints: [] } }, { slug: "gut-klasse", name: "Gut", features: { triangle: "ja", unbekannt: false } }
            ]
        }
    });

    assert.equal(bad.data.imported, 1);
    assert.equal(bad.data.invalid.length, 4);
    assert.equal((await call("GET", "/api/class/gut-klasse")).data.features.triangle, true, "nur Wahrheitswerte werden übernommen");
    assert.equal((await call("GET", "/api/class/vorlage-kaputt")).status, 404);

    assert.equal((await call("POST", "/api/admin/import", { headers: auth(), body: { classes: [] } })).status, 400);
    assert.equal((await call("POST", "/api/admin/import", { headers: auth(), body: { format: "heff-klassen", classes: Array.from({ length: 201 }, (_, i) => ({ slug: `k-${i}`, name: "k" })) } })).status, 400);
});

await test("Klassen: Duplizieren übernimmt Material und Sprache", async () => {

    const copy = await call("POST", "/api/admin/classes", { headers: auth(), body: { name: "Kopie Material", copyFrom: "sicherungs-klasse" } });

    assert.equal(copy.data.class.material, "Atlas S. 12");
    assert.equal(copy.data.class.language, "en");
});

await test("Klassen: Namen eingebauter Eigenschaften sind keine Klassen, Abgaben dorthin werden abgelehnt", async () => {

    for (const slug of ["__proto__", "constructor", "toString"]) {
        assert.equal((await call("GET", `/api/class/${slug}`)).status, 404, slug);
        assert.equal((await call("POST", `/api/class/${slug}/submit`, { body: { key: "abcdefghijklmnop", project: project("X") } })).status, 404, slug);
    }

    const inherited = [];
    for (const key in {}) inherited.push(key);
    assert.deepEqual(inherited, []);
});

await test("Abgaben: eine ganze Schule hinter einer IP-Adresse wird nicht ausgebremst", async () => {

    const school = await startServer({ port: 0, host: "127.0.0.1", dataDir: await fs.mkdtemp(path.join(os.tmpdir(), "heff-test5-")), adminPassword: PASSWORD });

    await school.store.putClass({ slug: "klasse-9b", name: "Klasse 9b", features: {}, active: true, expires: null });

    const submit = i => fetch(school.url + "/api/class/klasse-9b/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: `gruppe-${i}-abcdefghijk`, project: project("X") }) }).then(r => r.status);
    const results = await Promise.all(Array.from({ length: 60 }, (_, i) => submit(i)));

    assert.deepEqual([...new Set(results)], [200]);
    await school.close();
});

await test("Beschädigte Datendatei: Der Server startet nicht und überschreibt nichts", async () => {

    const broken = await fs.mkdtemp(path.join(os.tmpdir(), "heff-test6-"));
    await fs.writeFile(path.join(broken, "classes.json"), '{"klasse-9b":{"slug"');

    await assert.rejects(() => startServer({ port: 0, host: "127.0.0.1", dataDir: broken, adminPassword: PASSWORD }), /beschädigt/);
    assert.equal(await fs.readFile(path.join(broken, "classes.json"), "utf8"), '{"klasse-9b":{"slug"');
});

// ---------- Mehrere Personen gleichzeitig ----------

await test("Mehrere Personen gleichzeitig: vier Bearbeiter und ein Betrachter arbeiten parallel, am Ende sind alle Stände gleich", async () => {

    const created = await call("POST", "/api/rooms", { body: { project: project("Gruppenarbeit") } });
    const headers = { "X-Room-Key": created.data.editKey };
    const viewHeaders = { "X-Room-Key": created.data.viewKey };
    const open = (await call("GET", `/api/rooms/${created.data.id}`, { headers })).data;

    const fields = ["destination", "description", "baselineYear", "baselineNotes", "timepoints"];
    const snapshot = p => structuredClone(Object.fromEntries(fields.map(key => [key, p[key]])));
    const adopt = (target, source) => { for (const key of fields) target[key] = structuredClone(source[key]); };
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const path = suffix => `/api/rooms/${created.data.id}${suffix}`;

    const person = id => ({ id, version: open.version, local: structuredClone(open.project), base: snapshot(open.project) });
    const people = ["A", "B", "C", "D"].map(person);
    const viewer = person("V");

    // Eine Person verhält sich wie js/collab.js: eigene Änderungen senden, Antwort einarbeiten, danach abfragen.
    async function sync(who) {

        const ops = diffProject(who.base, snapshot(who.local));

        if (ops.length) {

            const sent = await call("POST", path("/ops"), { headers, body: { clientId: who.id, baseVersion: who.version, ops } });

            assert.equal(sent.status, 200, JSON.stringify(sent.data));

            applyOps(who.local, sent.data.remote);
            applyOps(who.local, ops);
            applyOps(who.base, sent.data.remote);
            applyOps(who.base, ops);
            repairView(who.local);
            who.version = sent.data.version;

            return;
        }

        const polled = await call("GET", path(`/ops?since=${who.version}&clientId=${who.id}`), { headers: who === viewer ? viewHeaders : headers });

        assert.equal(polled.status, 200);

        if (polled.data.ops?.length) { applyOps(who.local, polled.data.ops); applyOps(who.base, polled.data.ops); repairView(who.local); }

        who.version = polled.data.version;
    }

    const rounds = 12;

    await Promise.all([...people, viewer].map(async (who, number) => {

        for (let round = 0; round < rounds; round++) {

            if (who !== viewer) {
                const tp = who.local.timepoints[0];
                // eigenes Feld (nur diese Person schreibt hier) und ein gemeinsames Feld (alle schreiben)
                tp.assessments.E1.justification = `${who.id} Runde ${round}`;
                tp.assessments.E2.situation = who.id + round;
                tp.assessments.E3.value = ((number + round) % 11) - 5;
                who.local.baselineNotes[`K${who.id}`] = `Notiz ${who.id} ${round}`;
            }

            await sync(who);
            await sleep(Math.random() * 25);
        }
    }));

    // Alle holen den Rest ab (zwei Durchgänge genügen, es gibt keine neuen Änderungen mehr)
    for (let pass = 0; pass < 2; pass++) for (const who of [...people, viewer]) await sync(who);

    const server = (await call("GET", `/api/rooms/${created.data.id}`, { headers: viewHeaders })).data;

    for (const who of [...people, viewer]) {
        assert.deepEqual(snapshot(who.local), snapshot(server.project), `Stand von ${who.id} weicht vom Server ab`);
        assert.equal(who.version, server.version);
    }

    // Nichts ging verloren: die Felder, die nur eine Person schreibt, haben ihren letzten Wert
    const tp = server.project.timepoints[0];

    for (const who of people) assert.equal(server.project.baselineNotes[`K${who.id}`], `Notiz ${who.id} ${rounds - 1}`);

    const writers = people.map(who => who.id);

    assert.ok(writers.some(id => tp.assessments.E1.justification === `${id} Runde ${rounds - 1}`), "gemeinsames Feld enthält den letzten Wert einer Person");
    assert.equal(server.version > rounds * people.length - 1, true);
});

await server.close();
await fs.rm(dir, { recursive: true, force: true });

if (failures.length) console.error(`\n${failures.length} Prüfung(en) fehlgeschlagen, ${passed} bestanden.`);
else console.log(`OK: ${passed} Server-Prüfungen bestanden.`);
