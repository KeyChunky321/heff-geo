import { locale } from "./locale.js";
import { t } from "./t.js";
// Schreibhilfen im Bewertungsformular des Standardmodells:
//   - Satzanfänge für die Begründung (Knöpfe mit data-phrase)
//   - Quellenhilfe: Felder für Autor, Titel, Jahr und Link, daraus entsteht eine Zeile in der Quellenliste
//
// Das Formular wird bei jedem Kriterienwechsel neu aufgebaut (script.js). Deshalb hört dieses Skript am
// umgebenden Container (#assessment) und nicht an den einzelnen Knöpfen. Die Texte laufen über dieselben
// input-Ereignisse wie das Tippen, so speichert script.js sie wie gewohnt.

const container = document.getElementById("assessment");

// Text an der Cursorstelle einfügen. Zwischen zwei Sätzen steht ein Leerzeichen.
function insertPhrase(textarea, phrase) {

    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? start;
    const before = textarea.value.slice(0, start);
    const after = textarea.value.slice(end);

    const space = before && !/\s$/.test(before) ? " " : "";
    const text = space + phrase;

    textarea.value = before + text + after;

    const position = before.length + text.length;

    textarea.focus();
    textarea.setSelectionRange(position, position);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

function today() {

    return new Date().toLocaleDateString(locale(), { day: "2-digit", month: "2-digit", year: "numeric" });
}

// Eine Quellenzeile aus den Feldern bauen. Gibt { line } oder { error } zurück.
export function buildSourceLine({ author, title, year, url, withDate }) {

    author = author.trim();
    title = title.trim();
    year = year.trim();
    url = url.trim();

    if (!title && !url) return { error: t("writingAids.titleOrLinkRequired") };

    if (year && !/^\d{4}$/.test(year)) return { error: t("writingAids.yearFourDigits") };

    if (url && !/^https?:\/\/\S+$/i.test(url)) return { error: t("writingAids.linkProtocol") };

    const parts = [author, title, year, url].filter(Boolean);

    let line = parts.join(", ");

    if (url && withDate) line = t("writingAids.sourceAccessed", { source: line, date: today() });

    return { line };
}

if (container) {

    container.addEventListener("click", event => {

        const phraseButton = event.target.closest("[data-phrase]");

        if (phraseButton) {

            const field = container.querySelector("#justification");

            if (field && !field.disabled && !field.readOnly) insertPhrase(field, phraseButton.dataset.phrase);

            return;
        }

        if (!event.target.closest("#source-add")) return;

        const value = id => container.querySelector("#" + id)?.value ?? "";
        const message = container.querySelector("#source-message");
        const sources = container.querySelector("#sources");

        const result = buildSourceLine({
            author: value("source-author"),
            title: value("source-title"),
            year: value("source-year"),
            url: value("source-url"),
            withDate: container.querySelector("#source-date")?.checked
        });

        message.hidden = false;
        message.classList.toggle("error", !!result.error);

        if (result.error) {

            message.textContent = result.error;

            return;
        }

        if (!sources || sources.disabled || sources.readOnly) return;

        const current = sources.value.replace(/\s+$/, "");

        sources.value = current ? current + "\n" + result.line : result.line;
        sources.dispatchEvent(new Event("input", { bubbles: true }));

        ["source-author", "source-title", "source-year", "source-url"].forEach(id => { container.querySelector("#" + id).value = ""; });

        message.textContent = t("writingAids.sourceAdded");
    });
}
