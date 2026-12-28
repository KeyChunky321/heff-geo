// Einfacher Datenspeicher in Dateien (keine Datenbank, keine Fremdbibliothek).
//
//   <Datenordner>/classes.json     Klassen mit Einstellungen
//   <Datenordner>/rooms/<id>.json  gemeinsam bearbeitete Projekte
//
// Geschrieben wird atomar (erst in eine temporäre Datei, dann umbenennen), damit nach einem
// Absturz keine halbe Datei übrig bleibt. Für Klassenzimmer-Größen (einige Dutzend gleichzeitig) genügt das.

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

async function writeAtomic(file, data) {

    const temp = `${file}.${crypto.randomBytes(4).toString("hex")}.tmp`;

    await fs.writeFile(temp, JSON.stringify(data), "utf8");
    await fs.rename(temp, file);
}

export async function createStore(dir) {

    await fs.mkdir(path.join(dir, "rooms"), { recursive: true });

    const classesFile = path.join(dir, "classes.json");
    const rooms = new Map();
    const chains = new Map();       // je Datei eine Warteschlange, damit Schreibvorgänge nicht kollidieren

    // Abgaben der Schülerinnen und Schüler je Klasse: { [slug]: { [id]: { id, destination, project, updated } } }
    const submissionsFile = path.join(dir, "submissions.json");
    let submissions = {};

    try {
        submissions = JSON.parse(await fs.readFile(submissionsFile, "utf8"));
    } catch { /* noch keine Abgaben */ }

    let classes = {};

    try {
        classes = JSON.parse(await fs.readFile(classesFile, "utf8"));
    } catch { /* noch keine Klassen */ }

    const enqueue = (file, task) => {
        const next = (chains.get(file) ?? Promise.resolve()).then(task, task);
        chains.set(file, next.catch(() => {}));
        return next;
    };

    const roomFile = id => path.join(dir, "rooms", `${id}.json`);

    // Räume aus Dateien laden (beim Start)

    for (const name of await fs.readdir(path.join(dir, "rooms"))) {

        if (!name.endsWith(".json")) continue;

        try {
            const room = JSON.parse(await fs.readFile(path.join(dir, "rooms", name), "utf8"));
            if (room?.id) rooms.set(room.id, room);
        } catch { /* beschädigte Datei überspringen */ }
    }

    return {

        // ---- Klassen
        getClass: slug => classes[slug] ?? null,
        listClasses: () => Object.values(classes).sort((a, b) => a.name.localeCompare(b.name, "de")),
        putClass(entry) {
            classes[entry.slug] = entry;
            return enqueue(classesFile, () => writeAtomic(classesFile, classes));
        },
        deleteClass(slug) {
            delete classes[slug];
            if (submissions[slug]) { delete submissions[slug]; enqueue(submissionsFile, () => writeAtomic(submissionsFile, submissions)); }
            return enqueue(classesFile, () => writeAtomic(classesFile, classes));
        },

        // ---- Abgaben (Lehrkraft sieht sie nur nach Anmeldung)
        submissionCount: slug => Object.keys(submissions[slug] ?? {}).length,
        hasSubmission: (slug, id) => !!submissions[slug]?.[id],
        listSubmissions: slug => Object.values(submissions[slug] ?? {})
            .map(({ id, team, feedback, destination, updated, timepoints }) => ({ id, team, feedback, destination, updated, timepoints }))
            .sort((a, b) => b.updated - a.updated),
        getSubmission: (slug, id) => submissions[slug]?.[id] ?? null,
        putSubmission(slug, entry) {
            (submissions[slug] ??= {})[entry.id] = entry;
            return enqueue(submissionsFile, () => writeAtomic(submissionsFile, submissions));
        },
        deleteSubmission(slug, id) {
            if (submissions[slug]) delete submissions[slug][id];
            return enqueue(submissionsFile, () => writeAtomic(submissionsFile, submissions));
        },
        deleteClassSubmissions(slug) {
            delete submissions[slug];
            return enqueue(submissionsFile, () => writeAtomic(submissionsFile, submissions));
        },

        // ---- Räume
        getRoom: id => rooms.get(id) ?? null,
        roomCount: () => rooms.size,
        // Übersicht ohne Inhalte und ohne Schlüssel (für die Lehrkraft)
        listRooms: () => [...rooms.values()]
            .map(room => ({ id: room.id, destination: String(room.project?.destination ?? "").slice(0, 60), timepoints: room.project?.timepoints?.length ?? 0, created: room.created, updated: room.updated, version: room.version }))
            .sort((a, b) => b.updated - a.updated),
        putRoom(room) {
            rooms.set(room.id, room);
            return enqueue(roomFile(room.id), () => writeAtomic(roomFile(room.id), room));
        },
        async deleteRoom(id) {
            rooms.delete(id);
            await enqueue(roomFile(id), () => fs.rm(roomFile(id), { force: true }));
        },

        // Räume ohne Aktivität nach maxAgeMs löschen (Datensparsamkeit). Gibt die Zahl der gelöschten Räume zurück.
        async cleanup(maxAgeMs) {

            let removed = 0;

            for (const room of [...rooms.values()]) {
                if (Date.now() - room.updated > maxAgeMs) {
                    await this.deleteRoom(room.id);
                    removed++;
                }
            }

            return removed;
        },

        // Alle ausstehenden Schreibvorgänge abwarten (beim Beenden und in Tests)
        async flush() {
            await Promise.all([...chains.values()]);
        }
    };
}
