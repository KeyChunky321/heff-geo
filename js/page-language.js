// Richtet die Seite in der gewählten Sprache ein und bietet die Sprachwahl an.
// Die Sprache selbst bestimmt js/t.js: Eine Klasseneinstellung hat Vorrang vor der eigenen Wahl,
// der Lehrkräfte-Bereich folgt immer der eigenen Wahl.
import { applyTranslations } from "./apply-i18n.js";
import { language, classLanguage } from "./t.js";

document.documentElement.lang = language();
applyTranslations();

// Selbst wählen, sofern die Klasse keine Sprache vorgibt
if (!classLanguage) {
    const select = document.createElement("select");
    select.className = "language-select";
    select.setAttribute("aria-label", "Sprache / Language / Idioma");
    [["de", "Deutsch"], ["en", "English"], ["es", "Español"]].forEach(([value, label]) =>
        select.add(new Option(label, value, false, value === language())));
    select.addEventListener("change", () => {
        try { localStorage.setItem("heff-lang", select.value); } catch { return; }
        location.reload();
    });
    (document.querySelector("body > header") ?? document.body).append(select);
}
