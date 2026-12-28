
const replacements = [
    [
        /Nachhaltigkeitsentwicklungsdreieck/g,
        "Nachhaltigkeitsdreieck"
    ],
    [
        /Soziokulturelles/g,
        "Soziales"
    ],
    [
        /soziokulturellen Auswirkungen/g,
        "sozialen Auswirkungen"
    ]
];

function updateText(root) {

    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT
    );

    let text;

    while (text = walker.nextNode()) {

        const parent = text.parentElement;

        if (!parent) continue;

        if (parent.closest(
            "script, style, textarea, input, [contenteditable]"
        )) continue;

        let value = text.nodeValue;

        replacements.forEach(([pattern, replacement]) => {

            value = value.replace(pattern, replacement);
        });

        if (value !== text.nodeValue) {

            text.nodeValue = value;
        }
    }
}

function updateTerminology() {

    updateText(document.body);

    if (document.body.dataset.modelVariant === "B") {

        const triangle = document.getElementById("b-triangle");

        const hint = triangle?.parentElement.querySelector(".hint");

        if (hint) {

            const text =
                "Zustandsbewertung: −5 bis +5. " +
                "Entwicklung: −10 bis +10. " +
                "Für die Entwicklung werden ausschließlich " +
                "vollständig bewertete Kriterienpaare berücksichtigt.";

            if (hint.textContent !== text) {

                hint.textContent = text;
            }
        }
    }
}

let scheduled = false;

const observer = new MutationObserver(() => {

    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {

        scheduled = false;

        updateTerminology();
    });
});

observer.observe(document.body, {

    childList: true,

    subtree: true,

    characterData: true
});

updateTerminology();
