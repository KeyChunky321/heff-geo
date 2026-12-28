
import { CRITERIA } from "./criteria.js";
import { createIcon } from "./icons.js";
import { t } from "./t.js";

export function createAnimation(container, project, actions) {

    let frameId = null;
    let playing = false;
    let position = 0;
    let previousTime = null;
    let points = [];

    container.innerHTML = `
        <div class="animation-panel">

            <h3>${t("animation.animatedDevelopment")}</h3>

            <h2 id="animation-year"></h2>

            <p id="animation-status"
               class="animation-status"></p>

            <input id="animation-slider"
                   type="range"
                   min="0"
                   max="1"
                   step="0.001"
                   value="0"
                   aria-label="${t("animation.timeline")}">

            <div class="animation-controls">

                <button id="animation-start"
                        type="button"
                        aria-label="${t("animation.firstYear")}"
                        title="${t("animation.firstYear")}"></button>

                <button id="animation-play"
                        type="button"></button>

                <button id="animation-end"
                        type="button"
                        aria-label="${t("animation.lastYear")}"
                        title="${t("animation.lastYear")}"></button>

                <select id="animation-speed"
                        aria-label="${t("animation.speed")}">

                    <option value="0.5">0,5×</option>
                    <option value="1" selected>1×</option>
                    <option value="2">2×</option>

                </select>

                <button id="animation-exit">
                    ${t("animation.backToEditing")}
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

    // Symbol und Beschriftung der Knöpfe entstehen nur hier. Kein Zeichen im Text:
    // Das Symbol kommt allein als Icon (js/icons.js), sonst erscheint es doppelt.
    function setButton(button, iconName, label) {

        button.replaceChildren(createIcon(iconName));

        if (label) button.append(label);

        button.dataset.heffIcon = iconName;
        button.classList.add("heff-icon-button");
    }

    function showPlayState(isPlaying) {

        if (isPlaying) setButton(playButton, "pause", t("animation.pause"));
        else setButton(playButton, "play", t("animation.play"));
    }

    setButton(startButton, "first", "");
    setButton(endButton, "last", "");
    showPlayState(false);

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

        showPlayState(false);
    }

    function interpolate(first, second, fraction) {

        const assessments = {};

        CRITERIA.forEach(criterion => {

            const a =
                first.assessments?.[criterion.id]?.value ?? null;

            const b =
                second.assessments?.[criterion.id]?.value ?? null;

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

    function display() {

        if (points.length < 2) return;

        const firstYear = points[0].year;

        const lastYear =
            points[points.length - 1].year;

        const year = firstYear +
            (lastYear - firstYear) * position;

        const exact = points.find(
            item => Math.abs(item.year - year) < 0.00001
        );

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
            t("animation.year", { year: Math.floor(year + 0.00001) });

        if (exact?.id === "baseline") {

            status.textContent =
                t("animation.referenceState");

        } else if (isExact) {

            status.textContent =
                t("animation.fixedTimepoint");

        } else {

            status.textContent =
                t("animation.interpolatedValues");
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

        showPlayState(true);

        display();

        frameId = requestAnimationFrame(tick);
    }

    function seek(value) {

        pause();

        points = collectPoints();

        position = Math.max(
            0,
            Math.min(1, value)
        );

        display();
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

            position = Number.isInteger(active?.year)
                ? (active.year - first) / (last - first)
                : 0;

            position = Math.max(
                0,
                Math.min(1, position)
            );

            slider.value = position;

            yearDisplay.textContent =
                active?.year ?? t("animation.timeline");

            status.textContent =
                t("animation.startHint");

        } else {

            position = 0;
            slider.value = 0;

            yearDisplay.textContent =
                t("animation.notAvailable");

            status.textContent =
                t("animation.needTwoTimepoints");
        }
    }

    playButton.addEventListener("click", play);

    slider.addEventListener("input", () => {

        seek(Number(slider.value));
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

