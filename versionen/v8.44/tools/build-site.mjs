// Stellt die Website zum Veröffentlichen zusammen: kopiert nur die öffentlichen Dateien in den Ordner dist/.
//   npm run build:site
// Cloudflare Pages: Build-Befehl „npm run build:site“, Ausgabeordner „dist“. So landen readme.md, tools/,
// server/, package.json und auto_update.sh nicht mehr auf der Website. Welche Dateien öffentlich sind,
// steht in server/public-files.mjs (dieselbe Regel nutzt der Server).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isPublicFile, PUBLIC_DIRS } from "../server/public-files.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist");

fs.rmSync(OUT, { recursive: true, force: true });

const folders = ["", ...Object.keys(PUBLIC_DIRS)];
const copied = [];

for (const folder of folders) {

    const source = path.join(ROOT, ...folder.split("/").filter(Boolean));

    if (!fs.existsSync(source)) continue;

    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {

        const parts = [...folder.split("/").filter(Boolean), entry.name];

        if (!entry.isFile() || !isPublicFile(parts)) continue;

        const target = path.join(OUT, ...parts);

        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(path.join(source, entry.name), target);
        copied.push(parts.join("/"));
    }
}

console.log(`${copied.length} Dateien nach dist/ kopiert.`);
