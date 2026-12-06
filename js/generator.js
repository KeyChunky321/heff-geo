// Generator für frei gestaltbare Netzdiagramme (Stil der HEFF-Website, alles anpassbar).

const $ = selector => document.querySelector(selector);
const N = 24;
const KEY = "heff-netzdiagramm-v2";
const E = text => String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

const DEFAULTS = {
    title: "Mein Netzdiagramm", n: 6, max: 10, snap: true, vals: false,
    lw: 3, lc: "#3869A5", fill: "#3869A5", fop: .15, smooth: true,
    two: false, bv: 50, co: "#35D05B", ci: "#FF5252", cn: "#999999", bl: true,
    ps: 9, pc: "#111111", R: 230, ring: 5, round: true, gw: 1.2, aw: 1,
    over: false, ext: 1.3, axes: true, gc: "#DDDDDD",
    fs: 17, ld: 32, tc: "#243247", bg: "#FFFFFF",
    names: Array.from({ length: N }, (_, i) => "Kategorie " + (i + 1)),
    subs: Array(N).fill(""), sfs: 13, sc: "#64748B", v: Array(N).fill(.5)
};

const D = structuredClone(DEFAULTS);

try { Object.assign(D, JSON.parse(localStorage.getItem(KEY))); } catch { /* Standardwerte */ }

const mx = () => D.over ? D.ext : 1;

D.v = D.v.map(x => Math.min(x, mx()));

const GROUPS = [
    ["Allgemein", [["title", "Titel", "text"], ["n", "Anzahl der Kategorien", "range", 3, 24, 1], ["max", "Skala bis", "range", 2, 20, 1], ["snap", "Auf ganze Werte einrasten", "check"], ["vals", "Werte am Punkt anzeigen", "check"]]],
    ["Linie und Fläche", [["lw", "Liniendicke", "range", 0, 14, .5], ["lc", "Linienfarbe", "color"], ["fill", "Füllfarbe", "color"], ["fop", "Deckkraft der Füllung", "range", 0, 1, .05], ["smooth", "Linien abrunden", "check"], ["two", "Farbe je nach Lage zur Ausgangslage ändern", "check"], ["bv", "Ausgangslage (% des Kreisradius)", "range", 0, 100, 1], ["co", "Farbe außerhalb der Ausgangslage", "color"], ["ci", "Farbe innerhalb der Ausgangslage", "color"], ["cn", "Farbe auf der Ausgangslage", "color"], ["bl", "Ausgangslage gestrichelt anzeigen", "check"]]],
    ["Punkte", [["ps", "Punktgröße", "range", 3, 26, 1], ["pc", "Punktfarbe", "color"]]],
    ["Kreis und Raster", [["R", "Größe des Kreises", "range", 80, 270, 1], ["ring", "Anzahl der Ringe", "range", 1, 10, 1], ["gw", "Dicke des Kreises / der Ringe", "range", 0, 12, .5], ["aw", "Dicke der Achsenlinien", "range", 0, 12, .5], ["round", "Runde Ringe statt Vieleck", "check"], ["over", "Punkte dürfen über den Kreis hinaus", "check"], ["ext", "Maximaler Überstand (Faktor)", "range", 1.1, 2, .05], ["axes", "Achsenlinien", "check"], ["gc", "Rasterfarbe", "color"]]],
    ["Text und Hintergrund", [["fs", "Schriftgröße", "range", 10, 32, 1], ["sfs", "Schriftgröße der Unterüberschrift", "range", 8, 28, 1], ["sc", "Farbe der Unterüberschrift", "color"], ["ld", "Abstand der Beschriftung", "range", 10, 80, 1], ["tc", "Textfarbe", "color"], ["bg", "Hintergrundfarbe", "color"]]]
];

let html = "";

GROUPS.forEach(([title, rows], index) => {

    html += `<details class="panel"${index < 1 ? " open" : ""}><summary>${title}</summary>` + rows.map(([key, label, type, min, max, step]) =>
        type === "range"
            ? `<label class="r"><span>${label}</span><output id="o_${key}"></output><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}"></label>`
            : type === "check"
                ? `<label class="c"><input type="checkbox" data-k="${key}">${label}</label>`
                : `<label class="r"><span>${label}</span><input type="${type}" data-k="${key}"></label>`
    ).join("") + "</details>";

    if (index === 0) {
        html += '<details class="panel" open><summary>Kategorien und Werte</summary><div id="cats"></div><button id="rs" type="button">Alle Werte auf die Mitte</button></details>';
    }
});

$("#side").innerHTML = html;

const visibility = () => {
    const show = (key, visible) => {
        const field = document.querySelector(`[data-k="${key}"]`);
        if (field) field.closest("label").hidden = !visible;
    };
    show("ext", D.over);
    ["bv", "co", "ci", "cn", "bl"].forEach(key => show(key, D.two));
};

const output = element => {
    const node = document.getElementById("o_" + element.dataset.k);
    if (node) node.textContent = element.value;
};

document.querySelectorAll("[data-k]").forEach(element => {
    const value = D[element.dataset.k];
    if (element.type === "checkbox") element.checked = !!value; else element.value = value;
    output(element);
});

function categories() {
    $("#cats").innerHTML = Array.from({ length: D.n }, (_, i) =>
        `<div class="cr"><input type="text" data-nm="${i}" value="${E(D.names[i])}" aria-label="Name ${i + 1}"><input type="number" data-vi="${i}" min="0" max="${+(D.max * mx()).toFixed(2)}" step="0.1" value="${+(D.v[i] * D.max).toFixed(1)}" aria-label="Wert ${i + 1}"><input type="text" class="sb" data-sb="${i}" value="${E(D.subs[i] || "")}" placeholder="Unterüberschrift (optional)" aria-label="Unterüberschrift ${i + 1}"></div>`
    ).join("");
}

function sync() {
    document.querySelectorAll("[data-vi]").forEach(element => {
        if (document.activeElement !== element) element.value = +(D.v[element.dataset.vi] * D.max).toFixed(1);
    });
}

$("#side").oninput = event => {

    const element = event.target, key = element.dataset.k;

    if (key) {
        D[key] = element.type === "checkbox" ? element.checked : element.type === "range" ? +element.value : element.value;
        output(element);
        if (key === "over" || key === "ext") D.v = D.v.map(x => Math.min(x, mx()));
        if (["over", "ext", "two"].includes(key)) visibility();
        if (["n", "max", "over", "ext"].includes(key)) categories();
    } else if (element.dataset.nm != null) {
        D.names[+element.dataset.nm] = element.value;
    } else if (element.dataset.sb != null) {
        D.subs[+element.dataset.sb] = element.value;
    } else if (element.dataset.vi != null && element.value !== "") {
        D.v[+element.dataset.vi] = Math.min(mx(), Math.max(0, +element.value / D.max));
    }

    render();
};

$("#rs").onclick = () => { D.v.fill(.5); categories(); render(); };

$("#reset").onclick = () => {
    if (!confirm("Alle Einstellungen auf die Standardwerte zurücksetzen?")) return;
    try { localStorage.removeItem(KEY); } catch { /* ignorieren */ }
    location.reload();
};

const svg = $("#ch");
const position = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / D.n; return [400 + r * Math.cos(a), 420 + r * Math.sin(a), a]; };
const J = p => p[0].toFixed(1) + "," + p[1].toFixed(1);

let timer, dragging = -1;

function render() {

    const n = D.n, R = D.R, P = Array.from({ length: n }, (_, i) => position(i, R * D.v[i]));

    let s = `<rect width="800" height="800" fill="${D.bg}"/>`;

    if (D.title) s += `<text data-e="t" x="400" y="52" text-anchor="middle" font-size="${D.fs * 1.6}" font-weight="700" fill="${D.tc}">${E(D.title)}</text>`;

    for (let k = 1; k <= D.ring; k++) {
        const r = R * k / D.ring;
        s += D.round
            ? `<circle cx="400" cy="420" r="${r}" fill="none" stroke="${D.gc}" stroke-width="${D.gw}"/>`
            : `<polygon points="${Array.from({ length: n }, (_, i) => J(position(i, r))).join(" ")}" fill="none" stroke="${D.gc}" stroke-width="${D.gw}" stroke-linejoin="round"/>`;
    }

    if (D.axes) for (let i = 0; i < n; i++) { const q = position(i, R); s += `<line x1="400" y1="420" x2="${q[0]}" y2="${q[1]}" stroke="${D.gc}" stroke-width="${D.aw}"/>`; }

    // Jedes Segment zwischen zwei Punkten ist ein Bézier-Stück (bei geraden Linien mit Kontrollpunkten auf der Geraden).

    const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

    const segments = Array.from({ length: n }, (_, i) => {

        const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n];

        return D.smooth
            ? [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]
            : [b, mix(b, c, 1 / 3), mix(b, c, 2 / 3), c];
    });

    const split = ([p0, p1, p2, p3], t) => {
        const a = mix(p0, p1, t), b = mix(p1, p2, t), c = mix(p2, p3, t), d = mix(a, b, t), f = mix(b, c, t), g = mix(d, f, t);
        return [[p0, a, d, g], [g, f, c, p3]];
    };

    const part = (segment, t0, t1) => {
        let result = segment;
        if (t1 < 1) result = split(result, t1)[0];
        if (t0 > 0) result = split(result, t0 / t1)[1];
        return result;
    };

    const curve = ([p0, p1, p2, p3]) => `M${J(p0)}C${J(p1)} ${J(p2)} ${J(p3)}`;

    const outline = segments.map((segment, i) => (i ? "" : "M" + J(segment[0])) + `C${J(segment[1])} ${J(segment[2])} ${J(segment[3])}`).join("") + "Z";

    if (D.two && D.bl) {
        s += `<circle cx="400" cy="420" r="${R * D.bv / 100}" fill="none" stroke="${D.cn}" stroke-width="1.5" stroke-dasharray="6 6"/>`;
    }

    if (!D.two) {

        s += `<path d="${outline}" fill="${D.fill}" fill-opacity="${D.fop}" stroke="${D.lc}" stroke-width="${D.lw}" stroke-linejoin="round"/>`;

    } else {

        // Farbwechsel genau dort, wo der Wert zwischen zwei Punkten die Ausgangslage überschreitet.

        const base = D.bv / 100;
        const colour = value => Math.abs(value - base) < 1e-9 ? D.cn : value > base ? D.co : D.ci;

        s += `<path d="${outline}" fill="${D.fill}" fill-opacity="${D.fop}" stroke="none"/>`;

        segments.forEach((segment, i) => {

            const v0 = D.v[i], v1 = D.v[(i + 1) % n];
            const cuts = [0];

            if ((v0 - base) * (v1 - base) < 0) cuts.push((base - v0) / (v1 - v0));

            cuts.push(1);

            for (let k = 0; k < cuts.length - 1; k++) {

                if (cuts[k + 1] - cuts[k] < 1e-6) continue;

                const middle = v0 + (v1 - v0) * (cuts[k] + cuts[k + 1]) / 2;

                s += `<path d="${curve(part(segment, cuts[k], cuts[k + 1]))}" fill="none" stroke="${colour(middle)}" stroke-width="${D.lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
            }
        });
    }

    if (dragging >= 0 && P[dragging]) s += `<circle data-halo="1" cx="${P[dragging][0]}" cy="${P[dragging][1]}" r="${D.ps + 10}" fill="${D.lc}" fill-opacity=".25"/>`;

    P.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="${D.ps}" fill="${D.pc}" stroke="${D.bg}" stroke-width="2.5"/>`; });

    for (let i = 0; i < n; i++) {

        const [x, y0, a] = position(i, D.over ? Math.max(R + D.ld, R * D.v[i] + D.ps + D.ld * .6 + (D.vals ? D.fs * .9 : 0)) : R + D.ld);
        const c = Math.cos(a), anchor = c > .3 ? "start" : c < -.3 ? "end" : "middle";
        const sub = (D.subs[i] || "").trim(), shift = sub ? D.fs * .55 + D.sfs * .65 : 0, sn = Math.sin(a);
        const y = y0 - (sn < -.3 ? shift : sn > .3 ? 0 : shift / 2);

        s += `<text data-e="n${i}" x="${x}" y="${y}" text-anchor="${anchor}" dy=".35em" font-size="${D.fs}" fill="${D.tc}">${E(D.names[i])}</text>`
            + (sub ? `<text data-e="s${i}" x="${x}" y="${y + shift}" text-anchor="${anchor}" dy=".35em" font-size="${D.sfs}" fill="${D.sc}">${E(sub)}</text>` : "");

        if (D.vals) {
            const q = position(i, R * D.v[i] + D.ps + 14);
            s += `<text x="${q[0]}" y="${q[1]}" text-anchor="middle" dy=".35em" font-size="${D.fs * .8}" fill="${D.tc}">${String(+(D.v[i] * D.max).toFixed(1)).replace(".", ",")}</text>`;
        }
    }

    P.forEach((p, i) => { s += `<circle data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="${Math.max(D.ps + 16, 26)}" fill="transparent" style="cursor:grab"/>`; });

    svg.innerHTML = s;

    clearTimeout(timer);
    timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* ignorieren */ } }, 400);
}

// Direktes Bearbeiten von Texten per Doppelklick

let lastTarget = null, lastTime = 0;

function edit(node) {

    const key = node.dataset.e, i = +key.slice(1);

    const access = key === "t"
        ? [() => D.title, v => { D.title = v; }, () => document.querySelector('[data-k="title"]')]
        : key[0] === "n"
            ? [() => D.names[i], v => { D.names[i] = v; }, () => document.querySelector('[data-nm="' + i + '"]')]
            : [() => D.subs[i], v => { D.subs[i] = v; }, () => document.querySelector('[data-sb="' + i + '"]')];

    const old = access[0](), box = node.getBoundingClientRect();
    const scale = svg.getBoundingClientRect().width / 800;
    const size = parseFloat(node.getAttribute("font-size")) * scale;
    const width = Math.max(box.width + 50, 140);
    const input = document.createElement("input");

    input.type = "text";
    input.className = "ed";
    input.value = old;
    input.setAttribute("aria-label", "Text bearbeiten");
    input.style.cssText = `left:${Math.max(4, box.left + box.width / 2 - width / 2)}px;top:${box.top + box.height / 2 - size * .85}px;width:${width}px;font-size:${Math.max(14, size)}px`;

    let done = false;

    const finish = ok => {
        if (done) return;
        done = true;
        if (!ok) { access[1](old); const field = access[2](); if (field) field.value = old; render(); }
        input.remove();
    };

    input.oninput = () => { access[1](input.value); const field = access[2](); if (field) field.value = input.value; render(); };
    input.onkeydown = event => { if (event.key === "Enter") finish(true); else if (event.key === "Escape") finish(false); };
    input.onblur = () => finish(true);

    document.body.appendChild(input);
    input.focus();
    input.select();
}

svg.onpointerdown = event => {

    const data = event.target.dataset;

    if (data.e) {
        const now = Date.now();
        if (lastTarget === data.e && now - lastTime < 450) {
            lastTarget = null;
            const node = event.target;
            event.preventDefault();
            setTimeout(() => edit(node), 0);
        } else {
            lastTarget = data.e;
            lastTime = now;
        }
        return;
    }

    if (data.i == null) return;

    dragging = +data.i;
    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
    render();
};

svg.onpointermove = event => {

    if (dragging < 0) return;

    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const a = -Math.PI / 2 + dragging * 2 * Math.PI / D.n;

    let f = ((p.x - 400) * Math.cos(a) + (p.y - 420) * Math.sin(a)) / D.R;

    f = Math.min(mx(), Math.max(0, f));

    if (D.snap) f = Math.min(Math.round(f * D.max) / D.max, Math.floor(mx() * D.max + 1e-9) / D.max);

    D.v[dragging] = f;
    render();
    sync();
};

svg.onpointerup = svg.onpointercancel = () => { dragging = -1; render(); };

// Export

$("#side").ondblclick = event => { if (event.target.matches("input[type=text],input[type=number]")) event.target.select(); };

function markup() {
    const clone = svg.cloneNode(true);
    clone.removeAttribute("style");
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.querySelectorAll("[data-i],[data-halo]").forEach(node => node.remove());
    clone.querySelectorAll("[data-e]").forEach(node => node.removeAttribute("data-e"));
    clone.setAttribute("width", 1600);
    clone.setAttribute("height", 1600);
    return new XMLSerializer().serializeToString(clone);
}

function save(name, blob) {
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
}

$("#svgb").onclick = () => save("netzdiagramm.svg", new Blob([markup()], { type: "image/svg+xml" }));

$("#png").onclick = () => {
    const image = new Image();
    image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 3200;
        canvas.getContext("2d").drawImage(image, 0, 0, 3200, 3200);
        canvas.toBlob(blob => blob && save("netzdiagramm.png", blob), "image/png");
    };
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup());
};

visibility();
categories();
render();
