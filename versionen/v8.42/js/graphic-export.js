
import { openCurrentPDF } from "./pdf-dialog.js";
import { t } from "./t.js";

const button = document.createElement("button");

button.type = "button";

button.id = "graphic-export-button";

button.textContent = t("graphicExport.exportAnalysis");

const resetButton = document.getElementById("reset-project");

if (resetButton) {

    resetButton.before(button);

    button.addEventListener("click", () => {

        if (resetButton.disabled) return;

        openCurrentPDF();
    });
}
