// Trägt alle JavaScript-Dateien in die Startdiagnose (js/startup-check.js) ein.
//   node tools/update-startup-list.mjs
// „npm run check“ meldet, wenn die Liste nicht zu den vorhandenen Dateien passt.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const files = [
    "script.js",
    ...fs.readdirSync(path.join(ROOT, "js")).filter(name => name.endsWith(".js") && name !== "startup-check.js").map(name => "js/" + name),
    ...fs.readdirSync(path.join(ROOT, "js", "individual")).filter(name => name.endsWith(".js")).map(name => "js/individual/" + name),
    "style.css"
].sort((a, b) => (a.startsWith("js/") ? 0 : 1) - (b.startsWith("js/") ? 0 : 1) || a.localeCompare(b));

const file = path.join(ROOT, "js", "startup-check.js");
const source = fs.readFileSync(file, "utf8");

const list = "const REQUIRED_FILES = [" + files.map(name => JSON.stringify(name)).join(", ") + "];";

fs.writeFileSync(file, source.replace(/const REQUIRED_FILES = \[[^\]]*\];/, list));

console.log(files.length + " Dateien eingetragen.");
