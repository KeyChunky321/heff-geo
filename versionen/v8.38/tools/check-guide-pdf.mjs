// Prüft, ob das PDF noch zum Text in js/guide-content.js passt.
// Beendet sich mit Fehlercode 1, wenn der Text nach dem PDF geändert wurde.

import fs from "node:fs/promises";
import { PDF_PATH, HASH_PATH, fingerprint } from "./guide-source.mjs";

const current = fingerprint();

let stored = null;

try {
    await fs.access(PDF_PATH);
    stored = (await fs.readFile(HASH_PATH, "utf8")).trim();
} catch {
    stored = null;
}

if (stored === current) {
    console.log("OK: Das PDF passt zum aktuellen Anleitungstext.");
} else {
    console.error(
        "Das PDF ist nicht aktuell (oder fehlt). Bitte „npm run build:guide“ ausführen."
    );
    process.exit(1);
}
