// Zahlen, Datum und Dateinamen passend zur gewählten Sprache
import { language } from "./t.js";

export const locale = () => ({ en: "en-GB", es: "es-ES" })[language()] ?? "de-DE";

// Dezimalzeichen: Komma (Deutsch, Spanisch) oder Punkt (Englisch)
export const decimal = text => locale() === "en-GB" ? String(text) : String(text).replace(".", ",");

// Bereits übersetztes Wort für einen Dateinamen, ohne Leerzeichen
export const fileWord = text => String(text).replace(/\s+/g, "-");
