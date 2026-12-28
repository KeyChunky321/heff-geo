import { createStyleSheet } from "./dom-style.js";
import { t } from "./t.js";

const individual =
    document.body.dataset.modelVariant === "B";

// ========================================
// Diagrammdesign ohne laufende DOM-Updates
// ========================================

const palette = {
    "#5383bb": "#2563A6",
    "#41936b": "#25834E",
    "#c18b32": "#D58A26",
    "#29864f": "#35D05B",
    "#c74444": "#FF5252",
    "#888888": "#999999",
    "#222222": "#111111"
};

// Gleiche Akzentfarbe auf allen Seiten (siehe --accent in style.css)
const accent = "#3869A5";

const style = createStyleSheet();

style.id = "heff-optimized-diagram-style";

const diagrams =
    ':is(svg[id*="radar"], svg[id*="triangle"], svg[id*="chart"])';

const radar = 'svg[id*="radar"]';

const triangle = 'svg[id*="triangle"]';

let css = `
    ${diagrams} text {
        font-family: var(--font);
    }
`;

Object.entries(palette).forEach(([oldColor, newColor]) => {

    css += `
        ${diagrams} [stroke="${oldColor}" i] {
            stroke: ${newColor};
        }

        ${diagrams} [fill="${oldColor}" i] {
            fill: ${newColor};
        }
    `;
});

css += `
    ${radar} line[stroke="#29864f" i],
    ${radar} line[stroke="#c74444" i],
    ${radar} line[stroke="#888888" i] {
        stroke-width: 2px;
    }

    ${radar} circle[stroke-width="4"] {
        stroke-width: 2px;
        stroke: #111111;
        r: 10px;
    }

    ${radar} circle[stroke-width="4"][fill="#999999" i] {
        stroke: #999999;
    }

    ${radar} circle[fill="#222222" i] {
        fill: #111111;
    }

    ${radar} circle[fill="#ffffff" i] {
        fill: #ffffff;
    }

    ${triangle} polygon[fill="#5383bb" i] {
        fill: ${accent};
    }

    ${triangle} polygon[stroke="#5383bb" i] {
        stroke: ${accent};
        stroke-width: 2px;
    }

    ${diagrams} text[fill="#29864f" i] {
        fill: #21783B;
    }

    ${diagrams} text[fill="#c74444" i] {
        fill: #B82E2E;
    }

    ${diagrams} text[fill="#777777" i],
    ${diagrams} text[fill="#737b85" i] {
        fill: #64748B;
    }

    .heff-timeline-original {
        display: none !important;
    }

    .heff-timeline-track {
        height: 85px;
    }

    .heff-timeline-point {
        min-width: 0;
        min-height: 0;
        box-sizing: border-box;
    }
`;

style.textContent = css;



// ========================================
// Proportionale Zeitachse
// ========================================

const root = document.getElementById(
    individual ? "b-years" : "timeline"
);

const baselineInput = document.getElementById(
    individual
        ? "b-baseline-year"
        : "baseline-year"
);

// Wegweiser und Tafel zeichnen die Zeitleiste als geschwungenen Weg (designs.css), Klassisch als gerade Linie.
// Höhe des Wegs an der Stelle percent (0 bis 100), zwischen -1 (oben) und 1 (unten)
const wave = percent => Math.cos(percent / 100 * Math.PI * 3) * (0.9 - percent / 300);

const setWave = (node, percent) => node.style.setProperty("--wave", wave(percent).toFixed(3));

function createTrail() {

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    svg.setAttribute("class", "heff-timeline-trail");
    svg.setAttribute("viewBox", "0 -1 100 2");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");

    path.setAttribute("d", "M" + Array.from({ length: 101 }, (_, x) => `${x} ${wave(x).toFixed(3)}`).join("L"));
    path.setAttribute("vector-effect", "non-scaling-stroke");

    svg.append(path);

    return svg;
}

let lastSignature = "";
let lastContainer = null;
let currentWrapper = null;
let currentButtons = [];

function getTimeline() {

    if (!root) return null;

    if (individual) {

        return {
            container: root,
            buttons: [...root.children].filter(
                node => node.tagName === "BUTTON"
            )
        };
    }

    const buttons = [
        ...root.querySelectorAll(
            'button[aria-pressed]'
        )
    ].filter(
        button => !button.closest(
            ".heff-timeline-scroll"
        )
    );

    if (!buttons.length) return null;

    return {
        container: buttons[0].parentElement,
        buttons
    };
}

function updateTimeline() {

    const timeline = getTimeline();

    if (!timeline) return;

    const { container, buttons } = timeline;

    const baselineRaw =
        baselineInput?.value ?? "";

    const baseline = baselineRaw.trim() === ""
        ? null
        : Number(baselineRaw);

    const validBaseline =
        Number.isFinite(baseline);

    const points = buttons.map(button => {

        const label = button.textContent.trim();

        const year = /^-?\d+$/.test(label)
            ? Number(label)
            : null;

        return {
            button,
            year,
            label,
            active:
                button.getAttribute("aria-pressed") === "true" ||
                button.classList.contains("b-active")
        };
    });

    const signature = JSON.stringify({
        baseline,
        points: points.map(point => ({
            year: point.year,
            label: point.label,
            active: point.active
        }))
    });

    const sameButtons =
        buttons.length === currentButtons.length &&
        buttons.every(
            (button, index) =>
                button === currentButtons[index]
        );

    if (
        signature === lastSignature &&
        container === lastContainer &&
        sameButtons &&
        currentWrapper?.isConnected
    ) {
        return;
    }

    lastSignature = signature;
    lastContainer = container;
    currentButtons = buttons;

    currentWrapper?.remove();
    currentWrapper = null;

    const dated = points.filter(
        point => point.year !== null
    );

    const undated = points.filter(
        point => point.year === null
    );

    if (!dated.length) {

        container.classList.remove(
            "heff-timeline-original"
        );

        return;
    }

    const years = dated.map(point => point.year);

    if (validBaseline) {
        years.push(baseline);
    }

    const min = Math.min(...years);
    const max = Math.max(...years);
    const span = max - min;

    const wrapper = document.createElement("div");

    wrapper.className = "heff-timeline-scroll";

    const track = document.createElement("div");

    track.className = "heff-timeline-track";

    const sortedYears = [...new Set(years)]
        .sort((a, b) => a - b);

    let smallestGap = Infinity;

    for (let i = 1; i < sortedYears.length; i++) {

        smallestGap = Math.min(
            smallestGap,
            sortedYears[i] - sortedYears[i - 1]
        );
    }

    const minWidth =
        Number.isFinite(smallestGap)
            ? Math.min(
                12000,
                Math.max(
                    420,
                    span / smallestGap * 72
                )
            )
            : 420;

    track.style.minWidth = `${minWidth}px`;

    const line = document.createElement("div");

    line.className = "heff-timeline-line";

    line.append(createTrail());

    track.appendChild(line);

    function position(year) {

        return span === 0
            ? 50
            : (year - min) / span * 100;
    }

    if (validBaseline) {

        const reference =
            document.createElement("div");

        reference.className =
            "heff-timeline-point is-reference";

        reference.style.left =
            `${position(baseline)}%`;

        setWave(reference, position(baseline));

        const label =
            document.createElement("span");

        label.className =
            "heff-timeline-year";

        label.textContent =
            String(baseline);

        const note =
            document.createElement("small");

        note.textContent = t("graphics.reference");

        note.style.display = "block";
        note.style.color = "var(--muted)";

        label.appendChild(note);

        reference.appendChild(label);

        track.appendChild(reference);
    }

    dated.forEach(point => {

        const marker =
            document.createElement("button");

        marker.type = "button";

        marker.className =
            "heff-timeline-point";

        marker.style.left =
            `${position(point.year)}%`;

        setWave(marker, position(point.year));

        marker.setAttribute(
            "aria-pressed",
            String(point.active)
        );

        marker.setAttribute(
            "aria-label",
            t("graphics.selectStudyYear", { year: point.year })
        );

        const label =
            document.createElement("span");

        label.className =
            "heff-timeline-year";

        label.textContent =
            String(point.year);

        marker.appendChild(label);

        marker.addEventListener("click", () => {

            point.button.click();

            scheduleTimeline();
        });

        track.appendChild(marker);
    });

    wrapper.appendChild(track);

    if (undated.length) {

        const extra =
            document.createElement("div");

        extra.style.display = "flex";
        extra.style.margin = "0 -4px";
        extra.style.gap = "8px";
        extra.style.flexWrap = "wrap";

        undated.forEach(point => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.textContent = point.label;

            button.setAttribute(
                "aria-pressed",
                String(point.active)
            );

            button.addEventListener("click", () => {

                point.button.click();

                scheduleTimeline();
            });

            extra.appendChild(button);
        });

        wrapper.appendChild(extra);
    }

    container.classList.add(
        "heff-timeline-original"
    );

    container.after(wrapper);

    currentWrapper = wrapper;

    // Passt die Zeitachse nicht ganz auf den Bildschirm, steht das gewählte Jahr in der Mitte.
    const chosen = track.querySelector('[aria-pressed="true"]');

    if (chosen) {
        wrapper.scrollLeft = chosen.offsetLeft + track.offsetLeft - wrapper.clientWidth / 2;
    }
}


// ========================================
// Gezielte Aktualisierung der Zeitachse
// ========================================

let scheduled = false;

function scheduleTimeline() {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {

        scheduled = false;

        updateTimeline();
    });
}

if (root) {

    const observer = new MutationObserver(
        scheduleTimeline
    );

    observer.observe(root, {
        childList: true
    });
}

baselineInput?.addEventListener(
    "change",
    scheduleTimeline
);

baselineInput?.addEventListener(
    "input",
    scheduleTimeline
);

updateTimeline();
