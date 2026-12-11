
import { CRITERIA } from "./criteria.js";

export function animationSliderStep(firstYear, lastYear) {
    // Auch bei langen Zeiträumen braucht jedes Jahr eine eigene Reglerstufe.
    return 10 ** -Math.max(3, Math.ceil(Math.log10(lastYear - firstYear)));
}

export function findAnimationPoint(points, year, sliderStep = 0) {
    const span = points.at(-1).year - points[0].year;
    let distance = span * sliderStep / 2 + 1e-7;
    let nearest;

    for (const point of points) {
        const difference = Math.abs(point.year - year);
        if (difference < distance) {
            distance = difference;
            nearest = point;
        }
    }

    return nearest;
}

export function createAnimation(container, project, actions) {

    let frameId = null;
    let playing = false;
    let position = 0;
    let previousTime = null;
    let points = [];

    container.innerHTML = `
        <div style="margin-top:24px;
                    padding-top:20px;
                    border-top:1px solid var(--border)">

            <h3>Animierte Entwicklung</h3>

            <h2 id="animation-year"></h2>

            <p id="animation-status"
               style="color:var(--muted)"></p>

            <input id="animation-slider"
                   type="range"
                   min="0"
                   max="1"
                   step="0.001"
                   value="0"
                   aria-label="Zeitverlauf">

            <div style="display:flex;
                        flex-wrap:wrap;
                        gap:10px;
                        margin-top:15px">

                <button id="animation-start">
                    |◀
                </button>

                <button id="animation-play">
                    ▶ Abspielen
                </button>

                <button id="animation-end">
                    ▶|
                </button>

                <select id="animation-speed"
                        aria-label="Geschwindigkeit"
                        style="width:auto">

                    <option value="0.5">0,5×</option>
                    <option value="1" selected>1×</option>
                    <option value="2">2×</option>

                </select>

                <button id="animation-exit">
                    Zurück zur Bearbeitung
                </button>

            </div>
        </div>
    `;

    const slider =
        container.querySelector("#animation-slider");

    const playButton =
        container.querySelector("#animation-play");

    const yearDisplay =
        container.querySelector("#animation-year");

    const status =
        container.querySelector("#animation-status");

    const speed =
        container.querySelector("#animation-speed");

    const startButton =
        container.querySelector("#animation-start");

    const endButton =
        container.querySelector("#animation-end");

    const exitButton =
        container.querySelector("#animation-exit");

    function collectPoints() {

        const result = project.timepoints
            .filter(item => Number.isInteger(item.year))
            .sort((a, b) => a.year - b.year);

        if (
            Number.isInteger(project.baselineYear) &&
            result.length > 0 &&
            project.baselineYear < result[0].year
        ) {

            const assessments = {};

            CRITERIA.forEach(criterion => {

                assessments[criterion.id] = {
                    value: 0
                };
            });

            result.unshift({
                id: "baseline",
                year: project.baselineYear,
                assessments: assessments
            });
        }

        return result;
    }

    function pause() {

        playing = false;

        if (frameId !== null) {
            cancelAnimationFrame(frameId);
        }

        frameId = null;
        previousTime = null;

        playButton.textContent = "▶ Abspielen";
    }

    function interpolate(first, second, fraction) {

        const assessments = {};

        CRITERIA.forEach(criterion => {

            const a =
                first.assessments[criterion.id].value;

            const b =
                second.assessments[criterion.id].value;

            let value = null;

            if (fraction === 0) {

                value = a;

            } else if (fraction === 1) {

                value = b;

            } else if (
                Number.isFinite(a) &&
                Number.isFinite(b)
            ) {

                value = a + (b - a) * fraction;
            }

            assessments[criterion.id] = {
                value: value
            };
        });

        return {
            id: "animation-preview",
            year: first.year +
                (second.year - first.year) * fraction,
            assessments: assessments
        };
    }

    function display(sliderStep = 0) {

        if (points.length < 2) return;

        const firstYear = points[0].year;

        const lastYear =
            points[points.length - 1].year;

        const year = firstYear +
            (lastYear - firstYear) * position;

        const exact = findAnimationPoint(points, year, sliderStep);
        if (exact && sliderStep) {
            position = (exact.year - firstYear) / (lastYear - firstYear);
        }

        let preview;
        let isExact = false;

        if (exact) {

            preview = exact;
            isExact = true;

        } else {

            const index = points.findIndex(
                item => item.year > year
            );

            const first = points[index - 1];
            const second = points[index];

            const fraction =
                (year - first.year) /
                (second.year - first.year);

            preview = interpolate(
                first,
                second,
                fraction
            );
        }

        yearDisplay.textContent =
            "Jahr " + (exact?.year ?? Math.floor(year + 1e-7));

        if (exact?.id === "baseline") {

            status.textContent =
                "Ausgangssituation – Referenzzustand";

        } else if (isExact) {

            status.textContent =
                "Festgelegter Untersuchungszeitpunkt";

        } else {

            status.textContent =
                "Interpolierte Zwischenwerte – keine erhobenen Bewertungen";
        }

        slider.value = position;

        actions.preview(
            preview,
            isExact && exact?.id !== "baseline"
        );
    }

    function tick(timestamp) {

        if (!playing) return;

        if (previousTime === null) {
            previousTime = timestamp;
        }

        const elapsed = timestamp - previousTime;

        previousTime = timestamp;

        const duration = 12000;

        position = Math.min(
            1,
            position +
                elapsed / duration * Number(speed.value)
        );

        display();

        if (position >= 1) {

            pause();

        } else {

            frameId = requestAnimationFrame(tick);
        }
    }

    function play() {

        if (playing) {

            pause();
            return;
        }

        points = collectPoints();

        if (points.length < 2) return;

        if (position >= 1) {
            position = 0;
        }

        playing = true;
        previousTime = null;

        playButton.textContent = "Ⅱ Pause";

        display();

        frameId = requestAnimationFrame(tick);
    }

    function seek(value, sliderStep = 0) {

        pause();

        points = collectPoints();

        position = Math.max(
            0,
            Math.min(1, value)
        );

        display(sliderStep);
    }

    function refresh() {

        pause();

        points = collectPoints();

        const available = points.length >= 2;

        slider.disabled = !available;
        playButton.disabled = !available;
        startButton.disabled = !available;
        endButton.disabled = !available;
        speed.disabled = !available;

        const active = project.timepoints.find(
            item => item.id === project.activeTimepointId
        );

        if (available) {

            const first = points[0].year;

            const last =
                points[points.length - 1].year;

            slider.step = animationSliderStep(first, last);

            position = Number.isInteger(active?.year)
                ? (active.year - first) / (last - first)
                : 0;

            position = Math.max(
                0,
                Math.min(1, position)
            );

            slider.value = position;

            yearDisplay.textContent =
                active?.year ?? "Zeitverlauf";

            status.textContent =
                "Starte die Animation oder bewege den Zeitregler.";

        } else {

            position = 0;
            slider.value = 0;

            yearDisplay.textContent =
                "Noch keine Animation verfügbar";

            status.textContent =
                "Lege mindestens zwei datierte Zeitpunkte einschließlich eines möglichen Ausgangsjahres fest.";
        }
    }

    playButton.addEventListener("click", play);

    slider.addEventListener("input", () => {

        seek(Number(slider.value), Number(slider.step));
    });

    startButton.addEventListener("click", () => {

        seek(0);
    });

    endButton.addEventListener("click", () => {

        seek(1);
    });

    exitButton.addEventListener("click", () => {

        pause();
        actions.exit();
    });

    refresh();

    return {
        pause,
        refresh
    };
}

