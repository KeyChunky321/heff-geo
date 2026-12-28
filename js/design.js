
import { createIcon } from "./icons.js";
import { t } from "./t.js";
import { labelMap } from "./label-lookup.js";

const individual =
    document.body.dataset.modelVariant === "B";


const colors = [
    "#FF5252", "#FF7777", "#FF9999",
    "#FFBBBB", "#FFDDDD", "#DDDDDD",
    "#D5F5DC", "#ADEDBD", "#85E39C",
    "#5DDA7C", "#35D05B"
];

const iconFor = labelMap([
    ["close", ["fullscreen.exitFullScreen", "pdf.concludingSummaryOptional", "pdf.finalSummary", "teacher.close"]],
    ["fullscreen", ["fullscreen.fullScreen"]],
    ["folder", ["example.loadExampleProject", "classes.featureProjectFiles", "destinations.open", "projectFiles.openSavedFile", "projectFiles.openProject"]],
    ["reset", ["home.resetProject"]],
    ["info", ["classes.ratingHelp", "design.openRatingHelp"]],
    ["pin", ["classes.myDestinations", "destinations.compareSelectedDestinations"]],
    ["save", ["graphics.saveAndReload", "graphics.saveVideo", "groupCompare.saveAsPdf", "home.saveProject", "netChart.saveCharts", "presentation.saveAsDeck", "projectFiles.saveAnalysis", "teacher.save", "teacher.saveFeedback", "teacher.saveMaterial", "teacher.saveQrSvg"]],
    ["download", ["classes.featurePdfExport", "classes.featureGraphicExport", "graphicExport.exportAnalysis", "graphics.downloadZipFile", "graphics.exportAnimation", "graphics.exportGraphic", "infoPages.downloadGuide", "netChart.exportThisChart", "pdf.exportComparison"]],
    ["plus", ["graphics.addCategory", "graphics.addGroup", "timeline.add"]],
    ["trash", ["graphics.remove", "graphics.removeGroup", "netChart.deleteSelected", "sharing.deleteOnServer", "teacher.delete", "teacher.deleteClass", "teacher.deleteShare", "teacher.removeTemplate", "timeline.delete"]],
    ["copy", ["teacher.copyLink", "timeline.copyRatings"]],
    ["undo", ["common.undo"]],
    ["redo", ["common.redo"]],
    ["edit", ["animation.backToEditing", "home.editMode"]],
    ["presentation", ["classes.presentation", "graphics.presentationRadarChart", "graphics.presentationTriangle", "presentation.setUpPresentation"]],
    ["chart", ["animation.timeline", "classes.trendAnalysis", "graphics.trendChart"]],
    ["play", ["animation.play", "graphics.animation", "graphics.animationVideo", "home.animationMode"]],
    ["pause", ["animation.pause"]]
]);

// Löschende Aktionen werden hervorgehoben
const isDanger = labelMap([[true, ["home.resetProject", "netChart.deleteSelected", "sharing.deleteOnServer",
    "teacher.delete", "teacher.deleteClass", "teacher.deleteShare", "timeline.delete"]]]);

function decorateButtons() {
    document.querySelectorAll("button").forEach(button => {

        if (
            button.closest(".heff-score-scale") ||
            button.closest(".heff-timeline-track") ||
            button.closest(".radar-key")
        ) return;

        const label = button.textContent;

        const iconName = iconFor(label);

        button.classList.toggle(
            "heff-danger",
            !!isDanger(label)
        );

        if (!iconName) return;

        if (
            button.dataset.heffIcon === iconName &&
            button.querySelector(".heff-icon")
        ) return;

        button.querySelector(".heff-icon")?.remove();

        button.prepend(createIcon(iconName));

        button.classList.add("heff-icon-button");

        button.dataset.heffIcon = iconName;
    });
}

function updateBrand() {
    const brand = document.querySelector(".brand");

    if (!brand) return;

    if (brand.textContent.trim() !== t("common.appName")) {
        brand.textContent = t("common.appName");
    }
}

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
    title.textContent = t("classes.ratingHelp");
    title.id = "heff-guide-dialog-title";
    dialog.setAttribute("aria-labelledby", title.id);

    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", t("teacher.close"));
    close.appendChild(createIcon("close"));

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
            item.id === "assessment-method-guide"
        );

    if (!details) return;

    if (
        details.previousElementSibling?.classList.contains(
            "heff-guide-button"
        )
    ) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className =
        "heff-guide-button heff-icon-button";
    button.dataset.feature = "guide";

    button.append(
        createIcon("info"),
        document.createTextNode(t("design.openRatingHelp"))
    );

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
        caption.textContent = t("design.currentRating");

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

            button.style.backgroundColor =
                colors[score + 5];

            button.setAttribute(
                "aria-label",
                t("design.ratingValue", { value: button.textContent })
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
            ? t("design.unfavourableState")
            : t("design.negativeDevelopment");

        const positive = document.createElement("span");
        positive.textContent = individual
            ? t("design.favourableState")
            : t("design.positiveDevelopment");

        labels.append(negative, positive);

        const clear = document.createElement("button");

        clear.type = "button";
        clear.className = "heff-score-clear";
        clear.textContent = t("design.notRated");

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
        ? t("design.notRated")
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
    updateBrand();
    decorateButtons();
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
