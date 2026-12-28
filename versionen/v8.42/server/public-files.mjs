// Welche Dateien zur Website gehören. Gilt für den Server (nur diese Dateien werden ausgeliefert) und für
// „npm run build:site“ (nur diese Dateien kommen in den Ordner dist/ zum Veröffentlichen, z. B. bei Cloudflare Pages).
// Nicht dazu gehören: server/, tools/, data/, node_modules/, package.json, readme.md, *.md, auto_update.sh.

// Im Hauptordner: Seiten, Stile, Bilder, script.js und die Sicherheits-Kopfzeilen für Cloudflare (_headers)
export const ROOT_EXTENSIONS = [".html", ".css", ".svg", ".png", ".ico", ".txt"];
export const ROOT_NAMES = ["script.js", "_headers"];

// Unterordner mit erlaubten Dateiarten; js/individual enthält das ausgeschaltete Individualmodell
export const PUBLIC_DIRS = {
    "js": [".js", ".txt"],                // .txt: Lizenz von i18next
    "js/individual": [".js"],
    "fonts": [".woff2", ".woff", ".txt"],
    "downloads": [".pdf"],
    "icons": [".svg", ".png", ".ico"],
    "images": [".svg", ".png"]
};

// parts: Pfad als Liste, z. B. ["js", "net-chart.js"]
export function isPublicFile(parts) {

    if (!parts.length || parts.some(part => part === ".." || part.startsWith("."))) return false;

    const name = parts[parts.length - 1];
    const extension = name.includes(".") ? name.slice(name.lastIndexOf(".")).toLowerCase() : "";

    if (parts.length === 1) return ROOT_EXTENSIONS.includes(extension) || ROOT_NAMES.includes(name);

    return PUBLIC_DIRS[parts.slice(0, -1).join("/")]?.includes(extension) ?? false;
}
