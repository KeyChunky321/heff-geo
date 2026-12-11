
import { openCurrentPDF } from "./pdf-dialog.js";

const button = document.createElement("button");

button.type = "button";

button.id = "graphic-export-button";
button.className = "button-primary";

button.textContent = "Analyse exportieren";

const resetButton = document.getElementById("reset-project");

if (resetButton) {

    resetButton.before(button);

    button.addEventListener("click", () => {

        if (resetButton.disabled) return;

        openCurrentPDF();
    });
}
