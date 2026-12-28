
import "../script.js";

import { createChart } from "./chart.js";

import { loadProject } from "./storage.js";

// Elemente der Ansichtssteuerung

const editButton =
    document.getElementById("edit-mode-button");

const animationButton =
    document.getElementById("animation-mode-button");

const animationView =
    document.getElementById("animation-view");

const animationDiagrams =
    document.getElementById("animation-diagrams");

const animationControlsSlot =
    document.getElementById("animation-controls-slot");

const animationDestination =
    document.getElementById("animation-destination");

const intro =
    document.querySelector(".intro");

const projectSettings =
    document.querySelector(".project-settings");

const workspace =
    document.querySelector(".workspace");

const diagramPanel =
    document.querySelector(".diagram-panel");

const trianglePanel =
    document.getElementById("triangle-panel");

const timelinePanel =
    document.getElementById("timeline-panel");

const animationContainer =
    document.getElementById("animation");

const speedSelect =
    document.getElementById("animation-speed");

const exitButton =
    document.getElementById("animation-exit");

const startButton =
    document.getElementById("animation-start");

const resetButton =
    document.getElementById("reset-project");

const destinationInput =
    document.getElementById("destination");

const footer =
    document.querySelector("footer");

const navigation =
    document.querySelector(".mode-navigation");

let currentMode = "edit";

// Dritten Reiter erstellen

const chartButton =
    document.createElement("button");

chartButton.type = "button";

chartButton.id = "chart-mode-button";

chartButton.textContent = "Verlaufsanalyse";

chartButton.setAttribute(
    "aria-pressed",
    "false"
);

navigation.appendChild(chartButton);

// Verlaufsansicht erstellen

const chartView =
    document.createElement("section");

chartView.id = "chart-view";

chartView.hidden = true;

animationView.after(chartView);

const chart = createChart(chartView);

// Fünffache Geschwindigkeit

const fastOption =
    document.createElement("option");

fastOption.value = "5";

fastOption.textContent = "5×";

speedSelect.appendChild(fastOption);

// Design der Ansichten

const styles =
    document.createElement("style");

styles.textContent = `

    [hidden] {
        display: none !important;
    }

    .mode-navigation {
        display: flex;
        gap: 6px;
        padding: 5px;
        background: #e7eaf0;
        border-radius: 12px;
        margin-bottom: 24px;
    }

    .mode-navigation button {
        flex: 1;
        min-width: 0;
        border: none;
        border-radius: 8px;
        background: transparent;
        padding: 13px 16px;
        font-size: 15px;
        font-weight: 600;
        color: #737b85;
        transition: background 0.15s;
    }

    .mode-navigation button[aria-pressed="true"] {
        background: white;
        color: #20252b;
        box-shadow: 0 1px 5px rgba(0,0,0,0.08);
    }

    body.animation-mode main {
        padding-top: 12px;
        padding-bottom: 12px;
    }

    body.animation-mode .header {
        padding-top: 10px;
        padding-bottom: 10px;
    }

    body.animation-mode .mode-navigation {
        margin-bottom: 12px;
    }

    #animation-control-panel {
        padding: 12px 20px;
        margin-bottom: 12px;
    }

    #animation-destination {
        font-size: 18px;
        font-weight: 700;
        margin-bottom: 6px;
    }

    #animation-controls-slot #animation > div {
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
    }

    #animation-controls-slot h3 {
        display: none;
    }

    #animation-year {
        font-size: 26px;
        margin: 0 0 4px;
    }

    #animation-status {
        font-size: 13px;
        margin: 4px 0 8px;
    }

    #animation-slider {
        width: 100%;
        padding: 0;
        margin: 5px 0;
        accent-color: #5383bb;
        cursor: pointer;
    }

    #animation-controls-slot button {
        min-height: 40px;
    }

    #animation-play {
        background: #20252b;
        color: white;
        min-width: 125px;
    }

    #animation-play:disabled {
        opacity: 0.4;
    }

    #animation-exit {
        display: none;
    }

    #animation-diagrams {
        display: grid;
        grid-template-columns:
            minmax(0, 1fr) minmax(0, 1fr);
        gap: 12px;
        align-items: stretch;
    }

    #animation-diagrams .panel {
        padding: 12px;
        margin-bottom: 0;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    #animation-diagrams h2 {
        font-size: 16px;
        text-align: center;
        overflow-wrap: anywhere;
        margin: 0 0 6px;
    }

    #animation-diagrams #radar,
    #animation-diagrams #triangle {
        display: block;
        width: 100%;
        height: clamp(
            160px,
            calc(100dvh - 350px),
            700px
        );
        max-width: none;
        margin: auto;
        flex-shrink: 0;
    }

    #animation-diagrams .hint,
    #animation-diagrams .history-controls {
        display: none;
    }

    #animation-diagrams .legend {
        font-size: 11px;
        gap: 6px 12px;
        margin-top: 6px;
    }

    /* Verlaufsanalyse */

    #chart-destination {
        font-size: 20px;
        font-weight: 600;
        margin: 8px 0;
    }

    #chart-mode {
        max-width: 400px;
        display: block;
        margin-top: 8px;
    }

    #chart-selection {
        display: grid;
        grid-template-columns:
            repeat(auto-fit, minmax(220px, 1fr));
        gap: 15px;
        margin-top: 18px;
    }

    .chart-option-group {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .chart-option-group h4 {
        margin: 5px 0 10px;
    }

    .chart-option {
        display: flex;
        align-items: center;
        gap: 9px;
        min-height: 40px;
        padding: 5px;
        font-weight: 400;
        cursor: pointer;
    }

    .chart-option input {
        width: 19px;
        height: 19px;
        flex-shrink: 0;
        accent-color: #5383bb;
    }

    .chart-color {
        display: inline-block;
        width: 11px;
        height: 11px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    #development-chart {
        display: block;
        width: 100%;
        max-width: 1100px;
        margin: 0 auto;
    }

    #chart-years {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin: 10px 0 20px;
    }

    #chart-years button {
        min-height: 44px;
    }

    #chart-years button[aria-pressed="true"] {
        background: #20252b;
        color: white;
    }

    .chart-detail-row {
        display: grid;
        grid-template-columns: 12px 1fr auto;
        align-items: center;
        gap: 10px;
        padding: 14px 0;
        border-bottom: 1px solid #dfe3e8;
    }

    .chart-detail-row strong {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    .chart-detail-row small {
        grid-column: 2 / -1;
        color: #737b85;
    }

    #chart-empty {
        color: #737b85;
    }

    @media (max-width: 900px) {

        body.animation-mode main {
            padding: 10px;
        }

        body.animation-mode .header {
            gap: 8px;
        }

        body.animation-mode .header p {
            display: none;
        }

        body.animation-mode #save-status {
            width: auto;
            margin-left: auto;
        }

        #animation-control-panel {
            padding: 12px;
        }

        #animation-diagrams {
            gap: 8px;
        }

        #animation-diagrams .panel {
            padding: 8px;
        }

        #animation-diagrams h2 {
            font-size: 14px;
        }
    }

    @media (max-width: 600px) {

        .mode-navigation button {
            font-size: 12px;
            padding: 10px 4px;
            overflow-wrap: anywhere;
        }

        #chart-selection {
            grid-template-columns: 1fr;
        }

        .chart-detail-row {
            font-size: 13px;
        }
    }

    @media (max-width: 600px)
           and (orientation: portrait) {

        #animation-diagrams {
            grid-template-columns: 1fr;
        }

        #animation-diagrams #radar,
        #animation-diagrams #triangle {
            height: auto;
            max-height: 380px;
        }
    }
`;

document.head.appendChild(styles);

// Aktiven Reiter kennzeichnen

function updateNavigation() {

    editButton.setAttribute(
        "aria-pressed",
        String(currentMode === "edit")
    );

    animationButton.setAttribute(
        "aria-pressed",
        String(currentMode === "animation")
    );

    chartButton.setAttribute(
        "aria-pressed",
        String(currentMode === "chart")
    );
}

// Nach oben scrollen

function scrollToTop() {

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

// Animation beenden

function leaveAnimation() {

    if (currentMode === "animation") {

        exitButton.click();
    }

    document.body.classList.remove(
        "animation-mode"
    );

    workspace.prepend(diagramPanel);

    workspace.after(trianglePanel);

    timelinePanel.appendChild(
        animationContainer
    );

    animationContainer.hidden = true;

    animationView.hidden = true;
}

// Bearbeitungsmodus

function showEditMode() {

    if (animationContainer.inert) return;

    leaveAnimation();

    currentMode = "edit";

    chartView.hidden = true;

    intro.hidden = false;

    projectSettings.hidden = false;

    workspace.hidden = false;

    timelinePanel.hidden = false;

    trianglePanel.hidden = false;

    footer.hidden = false;

    updateNavigation();

    scrollToTop();
}

// Animationsmodus

function showAnimationMode() {

    if (
        currentMode === "animation" ||
        animationContainer.inert
    ) return;

    currentMode = "animation";

    document.body.classList.add(
        "animation-mode"
    );

    chartView.hidden = true;

    animationDestination.textContent =
        destinationInput.value.trim() ||
        "Unbenannte Destination";

    intro.hidden = true;

    projectSettings.hidden = true;

    workspace.hidden = true;

    timelinePanel.hidden = true;

    footer.hidden = true;

    animationDiagrams.append(
        diagramPanel,
        trianglePanel
    );

    trianglePanel.hidden = false;

    animationControlsSlot.appendChild(
        animationContainer
    );

    animationContainer.hidden = false;

    animationView.hidden = false;

    updateNavigation();

    if (!startButton.disabled) {

        startButton.click();

    } else {

        document.getElementById("radar")
            .style.pointerEvents = "none";
    }

    scrollToTop();
}

// Verlaufsanalyse

function showChartMode() {

    if (animationContainer.inert) return;

    if (
        document.getElementById("save-status")
            .classList.contains("save-error")
    ) {

        window.alert(

            "Der aktuelle Projektstand konnte " +
            "nicht gespeichert werden. " +
            "Die Verlaufsanalyse wird deshalb " +
            "noch nicht geöffnet."
        );

        return;
    }

    leaveAnimation();

    currentMode = "chart";

    intro.hidden = true;

    projectSettings.hidden = true;

    workspace.hidden = true;

    timelinePanel.hidden = true;

    trianglePanel.hidden = true;

    animationView.hidden = true;

    chartView.hidden = false;

    footer.hidden = false;

    // Gespeicherte Daten übernehmen

    chart.update(loadProject());

    updateNavigation();

    scrollToTop();
}

// Reiter verbinden

editButton.addEventListener(
    "click",
    showEditMode
);

animationButton.addEventListener(
    "click",
    showAnimationMode
);

chartButton.addEventListener(
    "click",
    showChartMode
);

// Zurücksetzen

resetButton.addEventListener("click", () => {

    if (currentMode !== "edit") {

        showEditMode();
    }
});

// Moduswechsel während Ziehbewegungen verhindern

const observer = new MutationObserver(() => {

    animationButton.disabled =
        animationContainer.inert;

    chartButton.disabled =
        animationContainer.inert;
});

observer.observe(animationContainer, {

    attributes: true,

    attributeFilter: ["inert"]
});

// Website initialisieren

showEditMode();
