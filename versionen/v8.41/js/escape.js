// Sonderzeichen für HTML und SVG maskieren, bevor Text per innerHTML oder als SVG-Markup eingesetzt wird.
// Eingaben (Namen, Kategorien, Projektdateien) dürfen nie als HTML wirken. Läuft auch in Node.
export const escapeHtml = text => String(text ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
