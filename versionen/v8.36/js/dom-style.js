// Stile aus JavaScript einbinden, ohne <style>-Elemente.
//
// Die Sicherheitsrichtlinie (Content-Security-Policy in _headers) erlaubt keine eingebetteten
// <style>-Blöcke. Stylesheet-Objekte aus dem Skript sind erlaubt. Der Rückgabewert hat eine
// beschreibbare Eigenschaft textContent, sodass sich bestehender Code kaum ändert:
//
//   const style = createStyleSheet();
//   style.textContent = ".beispiel { color: red; }";      // setzt (oder ersetzt) die Regeln

export function createStyleSheet() {

    if (typeof CSSStyleSheet !== "undefined" && "adoptedStyleSheets" in document && "replaceSync" in CSSStyleSheet.prototype) {

        const sheet = new CSSStyleSheet();

        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

        let text = "";

        return {
            get textContent() { return text; },
            set textContent(css) {
                text = String(css);
                sheet.replaceSync(text);
            }
        };
    }

    // Ältere Browser: normales <style>-Element (funktioniert nur, wenn die Richtlinie es erlaubt)

    const style = document.createElement("style");

    document.head.appendChild(style);

    return style;
}
