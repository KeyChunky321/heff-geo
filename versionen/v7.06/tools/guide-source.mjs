// Gemeinsame Hilfen für build-guide-pdf.mjs und check-guide-pdf.mjs:
// liest den Anleitungsinhalt aus js/guide-content.js (einzige Quelle) und
// bildet den Fingerabdruck, mit dem erkannt wird, ob das PDF noch aktuell ist.

import { fileURLToPath } from "node:url";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PDF_PATH = path.join(ROOT, "downloads", "HEFF-Bedienungsanleitung.pdf");
export const HASH_PATH = path.join(ROOT, "downloads", "guide.hash");

// criteria.js liest beim Laden den Browser-Speicher. In Node gibt es ihn nicht,
// deshalb ein leerer Ersatz: so gilt die Standardanzahl der Kriterien.
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };

const { GUIDE } = await import("../js/guide-content.js");
const { CRITERIA } = await import("../js/criteria.js");
const render = await import("../js/guide-render.js");

export const VARS = { criteriaCount: CRITERIA.length };

export { GUIDE };

export const sectionsHtml = () => render.guideSectionsToHtml(GUIDE, VARS);

export const fingerprint = () => render.guideFingerprint(GUIDE, VARS);
