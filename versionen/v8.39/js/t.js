// Übersetzung über feste Schlüssel (i18next). Sprachdateien: js/lang-*.js
import i18next from "./i18next.js";
import de from "./lang-de.js";
import en from "./lang-en.js";
import es from "./lang-es.js";
import { currentClass } from "./language.js";

const own = () => { try { return localStorage.getItem("heff-lang"); } catch { return null; } };

// Der Lehrkräfte-Bereich folgt nicht der Sprache einer zuvor angesehenen Klasse
export const classLanguage = globalThis.document?.body?.classList.contains("admin-page")
    ? "" : (globalThis.document && currentClass()?.language) || "";

i18next.init({
    lng: classLanguage || own() || "de",
    fallbackLng: "de",
    supportedLngs: ["de", "en", "es"],
    initAsync: false,
    showSupportNotice: false,
    interpolation: { escapeValue: false, skipOnVariables: true },
    resources: { de: { translation: de }, en: { translation: en }, es: { translation: es } }
});

export const t = (key, options) => i18next.t(key, options);

export const language = () => i18next.resolvedLanguage ?? "de";

// Übersetzer für eine bestimmte Sprache (PDF der Anleitung)
export const translatorFor = lng => i18next.getFixedT(lng);
