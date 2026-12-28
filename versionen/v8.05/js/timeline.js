import { createTimepoint } from "./model.js";

export function getSortedTimepoints(project) {
    return [...project.timepoints].sort((a, b) => {
        return (a.year ?? Infinity) - (b.year ?? Infinity);
    });
}

export function addTimepoint(project, year, copyPrevious = false) {

    if (!Number.isInteger(year)) {
        throw new Error("Bitte ein gültiges Jahr eingeben.");
    }

    if (
        project.baselineYear !== null &&
        year <= project.baselineYear
    ) {
        throw new Error(
            "Das Untersuchungsjahr muss nach dem Ausgangsjahr liegen."
        );
    }

    if (project.timepoints.some(item => item.year === year)) {
        throw new Error("Dieses Untersuchungsjahr existiert bereits.");
    }

    const timepoint = createTimepoint(year);

    if (copyPrevious) {

        const previous = getSortedTimepoints(project)
            .filter(item => item.year !== null && item.year < year)
            .at(-1);

        if (previous) {
            timepoint.assessments = JSON.parse(
                JSON.stringify(previous.assessments)
            );
        }
    }

    project.timepoints.push(timepoint);
    project.activeTimepointId = timepoint.id;

    return timepoint;
}

export function selectTimepoint(project, id) {

    const exists = project.timepoints.some(
        item => item.id === id
    );

    if (!exists) return false;

    project.activeTimepointId = id;

    return true;
}

export function deleteTimepoint(project, id) {

    if (project.timepoints.length <= 1) {
        return false;
    }

    if (!project.timepoints.some(item => item.id === id)) {
        return false;
    }

    project.timepoints = project.timepoints.filter(
        item => item.id !== id
    );

    if (project.activeTimepointId === id) {
        project.activeTimepointId =
            getSortedTimepoints(project)[0].id;
    }

    return true;
}

export function renderTimeline(container, project, actions) {

    container.replaceChildren();

    const sorted = getSortedTimepoints(project);

    const toolbar = document.createElement("div");

    toolbar.style.display = "flex";
    toolbar.style.flexWrap = "wrap";
    toolbar.style.gap = "10px";
    toolbar.style.marginBottom = "20px";

    const yearInput = document.createElement("input");

    yearInput.type = "number";
    yearInput.step = "1";
    yearInput.placeholder = "Neues Untersuchungsjahr";
    yearInput.style.maxWidth = "240px";

    const addButton = document.createElement("button");

    addButton.textContent = "Zeitpunkt hinzufügen";

    const copyLabel = document.createElement("label");

    copyLabel.style.display = "flex";
    copyLabel.style.alignItems = "center";
    copyLabel.style.gap = "8px";

    const copyCheckbox = document.createElement("input");

    copyCheckbox.type = "checkbox";

    copyLabel.append(
        copyCheckbox,
        "Vorherige Bewertungen übernehmen"
    );

    const error = document.createElement("p");

    error.style.color = "#c74444";
    error.setAttribute("role", "alert");

    addButton.addEventListener("click", () => {

        error.textContent = "";

        if (yearInput.value.trim() === "") {
            error.textContent = "Bitte ein Jahr eingeben.";
            return;
        }

        try {

            actions.add(
                Number(yearInput.value),
                copyCheckbox.checked
            );

        } catch (exception) {
            error.textContent = exception.message;
        }
    });

    toolbar.append(yearInput, addButton, copyLabel);

    container.append(toolbar, error);

    const track = document.createElement("div");

    track.style.display = "flex";
    track.style.flexWrap = "wrap";
    track.style.gap = "10px";
    track.style.alignItems = "center";

    const baseline = document.createElement("span");

    baseline.textContent =
        (project.baselineYear ?? "Ausgangsjahr") + " · Referenz";

    baseline.style.padding = "12px";
    baseline.style.color = "#6B6B6B";

    track.appendChild(baseline);

    sorted.forEach(timepoint => {

        const button = document.createElement("button");

        button.textContent =
            timepoint.year ?? "Ohne Jahreszahl";

        if (timepoint.year == null) {
            button.title = "Für diesen Zeitpunkt fehlt noch das Untersuchungsjahr. Trage es oben im Feld „Untersuchungsjahr“ ein.";
        }

        const active =
            timepoint.id === project.activeTimepointId;

        button.setAttribute("aria-pressed", String(active));

        if (active) {
            button.style.background = "#20252b";
            button.style.color = "#ffffff";
        }

        button.addEventListener("click", () => {
            actions.select(timepoint.id);
        });

        track.appendChild(button);
    });

    container.appendChild(track);

    const navigation = document.createElement("div");

    navigation.style.display = "flex";
    navigation.style.flexWrap = "wrap";
    navigation.style.gap = "10px";
    navigation.style.marginTop = "20px";

    const index = sorted.findIndex(
        item => item.id === project.activeTimepointId
    );

    const previous = document.createElement("button");

    previous.textContent = "← Vorheriger Zeitpunkt";
    previous.disabled = index <= 0;

    previous.addEventListener("click", () => {
        actions.select(sorted[index - 1].id);
    });

    const next = document.createElement("button");

    next.textContent = "Nächster Zeitpunkt →";
    next.disabled = index >= sorted.length - 1;

    next.addEventListener("click", () => {
        actions.select(sorted[index + 1].id);
    });

    const remove = document.createElement("button");

    remove.textContent = "Zeitpunkt löschen";
    remove.disabled = sorted.length <= 1;

    remove.addEventListener("click", () => {

        if (window.confirm(
            "Diesen Zeitpunkt einschließlich seiner Bewertungen und Notizen löschen?"
        )) {
            actions.remove(project.activeTimepointId);
        }
    });

    navigation.append(previous, next, remove);

    container.appendChild(navigation);
}