
const paths = {
    folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v2"/><path d="M3 7h16a2 2 0 0 1 2 2l-2 10H5L3 7Z"/>',

    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',

    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',

    reset: '<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7"/>',

    pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',

    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',

    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',

    close: '<path d="m6 6 12 12M18 6 6 18"/>',

    plus: '<path d="M12 5v14M5 12h14"/>',

    trash: '<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',

    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',

    undo: '<path d="M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6"/>',

    redo: '<path d="m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6"/>',

    play: '<path d="m8 4 12 8-12 8Z"/>',

    pause: '<path d="M9 5v14M15 5v14"/>',

    fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',

    first: '<path d="M5 5v14M19 5 8 12l11 7Z"/>',

    last: '<path d="M19 5v14M5 5l11 7L5 19Z"/>',

    chart: '<path d="M3 3v18h18M6 15l5-5 4 3 6-8"/>',

    edit: '<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14Z"/>',

    presentation: '<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-5 0h10"/>'
};

export function createIcon(name) {
    const svg = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "17");
    svg.setAttribute("height", "17");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "heff-icon");

    svg.innerHTML = paths[name] || paths.info;

    return svg;
}
