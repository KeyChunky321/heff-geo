
const individualMode =
    document.body.dataset.modelVariant === "B";

const menu = document.getElementById("main-menu");

if (menu) {

    const modelButton = menu.querySelector(
        '[data-page="model"]'
    );

    if (modelButton) {

        const variants = document.createElement("div");

        variants.className = "model-variants";

        variants.innerHTML = `
            <button type="button"
                    class="variant-option"
                    data-variant="A">

                <span class="variant-title">
                    HEFF-Standardmodell
                </span>

                <span class="variant-description">
                    Relative Entwicklungsbewertung
                </span>

                ${!individualMode
                    ? '<span class="variant-active">Aktiv</span>'
                    : ''}
            </button>

            <button type="button"
                    class="variant-option"
                    data-variant="B">

                <span class="variant-title">
                    HEFF-Individualmodell
                </span>

                <span class="variant-description">
                    Individuelle Ausgangssituation
                </span>

                ${individualMode
                    ? '<span class="variant-active">Aktiv</span>'
                    : ''}
            </button>

            <button type="button"
                    class="variant-option"
                    data-variant="C">

                <span class="variant-title">
                    Eigene Netzdiagramme
                </span>

                <span class="variant-description">
                    Frei gestaltbares Netzdiagramm mit eigenen Kategorien
                </span>
            </button>
        `;

        modelButton.replaceWith(variants);

        const caption = menu.querySelector(".menu-caption");

        if (caption) {
            caption.textContent = "MODELLE UND WERKZEUGE";
        }

        variants.querySelectorAll("button")
            .forEach(button => {

                const active = button.dataset.variant ===
                    (individualMode ? "B" : "A");

                button.classList.toggle("active", active);

                if (active) {
                    button.setAttribute("aria-current", "page");
                }

                button.addEventListener("click", () => {

                    if (active) {

                        menu.close();

                        return;
                    }

                    const status = document.getElementById(
                        "save-status"
                    );

                    if (status?.classList.contains("save-error")) {

                        alert(
                            "Das aktuelle Projekt konnte nicht gespeichert werden."
                        );

                        return;
                    }

                    window.location.href = {
                        A: "./index.html",
                        B: "./individual.html",
                        C: "./diagramm.html"
                    }[button.dataset.variant];
                });
            });
    }
}

const styles = document.createElement("style");

styles.textContent = `
    .model-variants {
        display: grid;
        gap: 8px;
        margin-bottom: 16px;
    }

    #main-menu .variant-option {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 5px;
        width: 100%;
        padding: 13px;
        text-align: left;
        background: #f7f8fa;
        color: #20252b;
        border: 1px solid #dfe3e8;
        border-radius: 9px;
    }

    #main-menu .variant-option:hover {
        background: #eef2f7;
    }

    #main-menu .variant-option.active {
        background: #edf3fa;
        border-color: #5383bb;
    }

    .variant-title {
        font-size: 14px;
        font-weight: 600;
    }

    .variant-description {
        font-size: 11px;
        line-height: 1.5;
        color: #737b85;
    }

    .variant-active {
        font-size: 10px;
        font-weight: 600;
        color: #29864f;
        margin-top: 3px;
    }
`;

document.head.appendChild(styles);
