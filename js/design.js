
import { createIcon } from "./icons.js";

const individual =
    document.body.dataset.modelVariant === "B";

document.querySelector(individual ? "#b-undo" : "#undo-button")?.append(createIcon("undo"));
document.querySelector(individual ? "#b-redo" : "#redo-button")?.append(createIcon("redo"));


const projectMenu = document.querySelector(".project-menu-toggle");

projectMenu?.addEventListener("click", () => {
    const open = projectMenu.getAttribute("aria-expanded") === "true";
    projectMenu.setAttribute("aria-expanded", String(!open));
});

projectMenu?.closest(".header").addEventListener("keydown", event => {
    if (event.key !== "Escape" || projectMenu.getAttribute("aria-expanded") !== "true") return;
    if (!projectMenu.getClientRects().length) return;
    projectMenu.setAttribute("aria-expanded", "false");
    projectMenu.focus();
});

function updateInformationWindows() {
    document.querySelectorAll("dialog").forEach(dialog => {

        const id = dialog.id.toLowerCase();

        if (
            id.includes("info") ||
            id.includes("guide") ||
            id.includes("method")
        ) {
            dialog.classList.add("heff-side-window");
        }
    });
}

function getGuideDialog() {
    let dialog = document.getElementById(
        "heff-guide-dialog"
    );

    if (dialog) return dialog;

    dialog = document.createElement("dialog");
    dialog.id = "heff-guide-dialog";
    dialog.className = "heff-side-window";

    const header = document.createElement("div");
    header.className = "heff-guide-header";

    const title = document.createElement("h2");
    title.textContent = "Bewertungshilfe";

    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Schließen");
    close.textContent = "Schließen";

    close.addEventListener("click", () => {
        dialog.close();
    });

    const content = document.createElement("div");
    content.id = "heff-guide-dialog-content";

    header.append(title, close);
    dialog.append(header, content);

    document.body.appendChild(dialog);

    return dialog;
}

function updateGuide() {
    const assessment = document.querySelector(
        individual ? "#b-edit-view" : "#assessment"
    );

    if (!assessment) return;

    const details = [...assessment.querySelectorAll("details")]
        .find(item =>
            item.id === "b-guide" ||
            /bewertungshilfe/i.test(
                item.querySelector("summary")?.textContent || ""
            )
        );

    if (!details) return;

    if (
        details.previousElementSibling?.classList.contains(
            "heff-guide-button"
        )
    ) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "heff-guide-button";
    button.textContent = "Bewertungshilfe öffnen";

    button.addEventListener("click", () => {
        const dialog = getGuideDialog();

        const content = dialog.querySelector(
            "#heff-guide-dialog-content"
        );

        content.replaceChildren();

        [...details.children].forEach(child => {
            if (child.tagName !== "SUMMARY") {
                content.appendChild(
                    child.cloneNode(true)
                );
            }
        });

        content.querySelectorAll("[id]").forEach(
            item => item.removeAttribute("id")
        );

        dialog.showModal();
    });

    details.before(button);
    details.hidden = true;
}

function updateScoreScale() {

    const select = document.getElementById(
        individual ? "b-score" : "score"
    );

    if (!select) return;

    let scale = select.nextElementSibling;

    if (!scale?.classList.contains("heff-score-scale")) {

        scale = document.createElement("div");
        scale.className = "heff-score-scale";

        const current = document.createElement("div");
        current.className = "heff-score-current";

        const caption = document.createElement("span");
        caption.textContent = "Aktuelle Bewertung";

        const value = document.createElement("strong");
        value.className = "heff-score-value";

        current.append(caption, value);

        const grid = document.createElement("div");
        grid.className = "heff-score-grid";

        for (let score = -5; score <= 5; score++) {

            const button = document.createElement("button");

            button.type = "button";
            button.dataset.score = String(score);

            button.textContent =
                score > 0 ? `+${score}` : String(score);

            button.setAttribute(
                "aria-label",
                `Bewertung ${button.textContent}`
            );

            button.addEventListener("click", () => {
                select.value = String(score);

                select.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                refresh();
            });

            grid.appendChild(button);
        }

        const labels = document.createElement("div");
        labels.className = "heff-score-labels";

        const negative = document.createElement("span");
        negative.textContent = individual
            ? "Ungünstiger Zustand"
            : "Negative Entwicklung";

        const positive = document.createElement("span");
        positive.textContent = individual
            ? "Günstiger Zustand"
            : "Positive Entwicklung";

        labels.append(negative, positive);

        const clear = document.createElement("button");

        clear.type = "button";
        clear.className = "heff-score-clear";
        clear.textContent = "Nicht bewertet";

        clear.addEventListener("click", () => {
            select.value = "";

            select.dispatchEvent(
                new Event("change", { bubbles: true })
            );

            refresh();
        });

        scale.append(current, grid, labels, clear);

        select.after(scale);

        select.hidden = true;
        select.style.display = "none";

        select.addEventListener("change", scheduleRefresh);
    }

    const raw = select.value;

    const display = raw === ""
        ? "Nicht bewertet"
        : Number(raw) > 0
            ? `+${raw}`
            : raw;

    const value = scale.querySelector(".heff-score-value");

    if (value.textContent !== display) {
        value.textContent = display;
    }

    scale.querySelectorAll("[data-score]").forEach(button => {

        const active =
            raw !== "" &&
            button.dataset.score === raw;

        const pressed = String(active);

        if (button.getAttribute("aria-pressed") !== pressed) {
            button.setAttribute("aria-pressed", pressed);
        }
    });
}

function refresh() {
    updateInformationWindows();
    updateGuide();
    updateScoreScale();
}

let scheduled = false;

function scheduleRefresh() {
    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {
        scheduled = false;
        refresh();
    });
}

const observer = new MutationObserver(records => {

    const onlySvg = records.every(record => {

        const target = record.target.nodeType === 1
            ? record.target
            : record.target.parentElement;

        return target?.closest("svg");
    });

    if (!onlySvg) scheduleRefresh();
});

observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
});

document.addEventListener("click", scheduleRefresh);
document.addEventListener("change", scheduleRefresh);
document.addEventListener("pointerup", scheduleRefresh);

refresh();
