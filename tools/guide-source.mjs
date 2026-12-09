// Gemeinsame Hilfen für build-guide-pdf.mjs und check-guide-pdf.mjs:
// liest den Anleitungsinhalt aus js/guide-content.js (einzige Quelle) und
// bildet den Fingerabdruck, mit dem erkannt wird, ob das PDF noch aktuell ist.

import { fileURLToPath } from "node:url";
import path from "node:path";
import { GUIDE } from "../js/guide-content.js";
import { CRITERIA } from "../js/criteria.js";
import { guideSectionsToHtml, guideFingerprint } from "../js/guide-render.js";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PDF_PATH = path.join(ROOT, "downloads", "HEFF-Bedienungsanleitung.pdf");
export const HASH_PATH = path.join(ROOT, "downloads", "guide.hash");

const VARS = { criteriaCount: CRITERIA.length };

export { GUIDE };

export const sectionsHtml = () => guideSectionsToHtml(GUIDE, VARS);

export const fingerprint = () => guideFingerprint(GUIDE, VARS);
