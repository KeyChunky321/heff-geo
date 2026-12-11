
const individual =
    document.body.dataset.modelVariant === "B";

const style = document.createElement("style");

style.id = "heff-optimized-diagram-style";

style.textContent = `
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

document.head.appendChild(style);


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
            "heff-timeline-point";

        reference.style.left =
            `${position(baseline)}%`;

        reference.style.borderColor =
            "var(--neutral)";

        reference.style.backgroundColor =
            "var(--neutral)";

        const label =
            document.createElement("span");

        label.className =
            "heff-timeline-year";

        label.textContent =
            String(baseline);

        const note =
            document.createElement("small");

        note.textContent = "Referenz";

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

        marker.setAttribute(
            "aria-pressed",
            String(point.active)
        );

        marker.setAttribute(
            "aria-label",
            `Untersuchungsjahr ${point.year} auswählen`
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
