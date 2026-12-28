
import { CRITERIA } from "./criteria.js";
import { SYMPTOMS, OPEN_HINT } from "./symptoms.js";
import { t } from "./t.js";

export const SCORE_LABELS = {

    "-5": t("methodology.scoreLabels.minus5"),
    "-4": t("methodology.scoreLabels.minus4"),
    "-3": t("methodology.scoreLabels.minus3"),
    "-2": t("methodology.scoreLabels.minus2"),
    "-1": t("methodology.scoreLabels.minus1"),

    "0": t("methodology.scoreLabels.0"),

    "1": t("methodology.scoreLabels.1"),
    "2": t("methodology.scoreLabels.2"),
    "3": t("methodology.scoreLabels.3"),
    "4": t("methodology.scoreLabels.4"),
    "5": t("methodology.scoreLabels.5")
};

export const METHODOLOGY = {

    E1: {

        definition:
            t("methodology.E1.definition"),

        indicators: [
            t("methodology.E1.indicators.1"),
            t("methodology.E1.indicators.2"),
            t("methodology.E1.indicators.3"),
            t("methodology.E1.indicators.4")
        ],

        sources: [
            t("methodology.E1.sources.1"),
            t("methodology.E1.sources.2"),
            t("methodology.E1.sources.3")
        ],

        negative: [
            t("methodology.E1.negative.1"),
            t("methodology.E1.negative.2"),
            t("methodology.E1.negative.3")
        ],

        positive: [
            t("methodology.E1.positive.1"),
            t("methodology.E1.positive.2"),
            t("methodology.E1.positive.3")
        ]
    },

    E2: {

        definition:
            t("methodology.E2.definition"),

        indicators: [
            t("methodology.E2.indicators.1"),
            t("methodology.E2.indicators.2"),
            t("methodology.E2.indicators.3"),
            t("methodology.E2.indicators.4")
        ],

        sources: [
            t("methodology.E2.sources.1"),
            t("methodology.E2.sources.2"),
            t("methodology.E2.sources.3")
        ],

        negative: [
            t("methodology.E2.negative.1"),
            t("methodology.E2.negative.2"),
            t("methodology.E2.negative.3")
        ],

        positive: [
            t("methodology.E2.positive.1"),
            t("methodology.E2.positive.2"),
            t("methodology.E2.positive.3")
        ]
    },

    E3: {

        definition:
            t("methodology.E3.definition"),

        indicators: [
            t("methodology.E3.indicators.1"),
            t("methodology.E3.indicators.2"),
            t("methodology.E3.indicators.3"),
            t("methodology.E3.indicators.4")
        ],

        sources: [
            t("methodology.E3.sources.1"),
            t("methodology.E3.sources.2"),
            t("methodology.E3.sources.3")
        ],

        negative: [
            t("methodology.E3.negative.1"),
            t("methodology.E3.negative.2"),
            t("methodology.E3.negative.3")
        ],

        positive: [
            t("methodology.E3.positive.1"),
            t("methodology.E3.positive.2"),
            t("methodology.E3.positive.3")
        ]
    },

    E4: {

        definition:
            t("methodology.E4.definition"),

        indicators: [
            t("methodology.E4.indicators.1"),
            t("methodology.E4.indicators.2"),
            t("methodology.E4.indicators.3"),
            t("methodology.E4.indicators.4")
        ],

        sources: [
            t("methodology.E4.sources.1"),
            t("methodology.E4.sources.2"),
            t("methodology.E4.sources.3")
        ],

        negative: [
            t("methodology.E4.negative.1"),
            t("methodology.E4.negative.2"),
            t("methodology.E4.negative.3")
        ],

        positive: [
            t("methodology.E4.positive.1"),
            t("methodology.E4.positive.2"),
            t("methodology.E4.positive.3")
        ]
    },

    E5: {

        definition:
            t("methodology.E5.definition"),

        indicators: [
            t("methodology.E5.indicators.1"),
            t("methodology.E5.indicators.2"),
            t("methodology.E5.indicators.3"),
            t("methodology.E5.indicators.4")
        ],

        sources: [
            t("methodology.E5.sources.1"),
            t("methodology.E5.sources.2"),
            t("methodology.E5.sources.3")
        ],

        negative: [
            t("methodology.E5.negative.1"),
            t("methodology.E5.negative.2"),
            t("methodology.E5.negative.3")
        ],

        positive: [
            t("methodology.E5.positive.1"),
            t("methodology.E5.positive.2"),
            t("methodology.E5.positive.3")
        ]
    },

    O1: {

        definition:
            t("methodology.O1.definition"),

        indicators: [
            t("methodology.O1.indicators.1"),
            t("methodology.O1.indicators.2"),
            t("methodology.O1.indicators.3"),
            t("methodology.O1.indicators.4")
        ],

        sources: [
            t("methodology.O1.sources.1"),
            t("methodology.O1.sources.2"),
            t("methodology.O1.sources.3")
        ],

        negative: [
            t("methodology.O1.negative.1"),
            t("methodology.O1.negative.2"),
            t("methodology.O1.negative.3")
        ],

        positive: [
            t("methodology.O1.positive.1"),
            t("methodology.O1.positive.2"),
            t("methodology.O1.positive.3")
        ]
    },

    O2: {

        definition:
            t("methodology.O2.definition"),

        indicators: [
            t("methodology.O2.indicators.1"),
            t("methodology.O2.indicators.2"),
            t("methodology.O2.indicators.3"),
            t("methodology.O2.indicators.4")
        ],

        sources: [
            t("methodology.O2.sources.1"),
            t("methodology.O2.sources.2"),
            t("methodology.O2.sources.3")
        ],

        negative: [
            t("methodology.O2.negative.1"),
            t("methodology.O2.negative.2"),
            t("methodology.O2.negative.3")
        ],

        positive: [
            t("methodology.O2.positive.1"),
            t("methodology.O2.positive.2"),
            t("methodology.O2.positive.3")
        ]
    },

    O3: {

        definition:
            t("methodology.O3.definition"),

        indicators: [
            t("methodology.O3.indicators.1"),
            t("methodology.O3.indicators.2"),
            t("methodology.O3.indicators.3"),
            t("methodology.O3.indicators.4")
        ],

        sources: [
            t("methodology.O3.sources.1"),
            t("methodology.O3.sources.2"),
            t("methodology.O3.sources.3")
        ],

        negative: [
            t("methodology.O3.negative.1"),
            t("methodology.O3.negative.2"),
            t("methodology.O3.negative.3")
        ],

        positive: [
            t("methodology.O3.positive.1"),
            t("methodology.O3.positive.2"),
            t("methodology.O3.positive.3")
        ]
    },

    O4: {

        definition:
            t("methodology.O4.definition"),

        indicators: [
            t("methodology.O4.indicators.1"),
            t("methodology.O4.indicators.2"),
            t("methodology.O4.indicators.3"),
            t("methodology.O4.indicators.4"),
            t("methodology.O4.indicators.5")
        ],

        sources: [
            t("methodology.O4.sources.1"),
            t("methodology.O4.sources.2"),
            t("methodology.O4.sources.3")
        ],

        negative: [
            t("methodology.O4.negative.1"),
            t("methodology.O4.negative.2"),
            t("methodology.O4.negative.3")
        ],

        positive: [
            t("methodology.O4.positive.1"),
            t("methodology.O4.positive.2"),
            t("methodology.O4.positive.3")
        ]
    },

    O5: {

        definition:
            t("methodology.O5.definition"),

        indicators: [
            t("methodology.O5.indicators.1"),
            t("methodology.O5.indicators.2"),
            t("methodology.O5.indicators.3"),
            t("methodology.O5.indicators.4")
        ],

        sources: [
            t("methodology.O5.sources.1"),
            t("methodology.O5.sources.2"),
            t("methodology.O5.sources.3")
        ],

        negative: [
            t("methodology.O5.negative.1"),
            t("methodology.O5.negative.2"),
            t("methodology.O5.negative.3")
        ],

        positive: [
            t("methodology.O5.positive.1"),
            t("methodology.O5.positive.2"),
            t("methodology.O5.positive.3")
        ]
    },

    S1: {

        definition:
            t("methodology.S1.definition"),

        indicators: [
            t("methodology.S1.indicators.1"),
            t("methodology.S1.indicators.2"),
            t("methodology.S1.indicators.3"),
            t("methodology.S1.indicators.4"),
            t("methodology.S1.indicators.5")
        ],

        sources: [
            t("methodology.S1.sources.1"),
            t("methodology.S1.sources.2"),
            t("methodology.S1.sources.3")
        ],

        negative: [
            t("methodology.S1.negative.1"),
            t("methodology.S1.negative.2"),
            t("methodology.S1.negative.3")
        ],

        positive: [
            t("methodology.S1.positive.1"),
            t("methodology.S1.positive.2"),
            t("methodology.S1.positive.3")
        ]
    },

    S2: {

        definition:
            t("methodology.S2.definition"),

        indicators: [
            t("methodology.S2.indicators.1"),
            t("methodology.S2.indicators.2"),
            t("methodology.S2.indicators.3"),
            t("methodology.S2.indicators.4")
        ],

        sources: [
            t("methodology.S2.sources.1"),
            t("methodology.S2.sources.2"),
            t("methodology.S2.sources.3")
        ],

        negative: [
            t("methodology.S2.negative.1"),
            t("methodology.S2.negative.2"),
            t("methodology.S2.negative.3")
        ],

        positive: [
            t("methodology.S2.positive.1"),
            t("methodology.S2.positive.2"),
            t("methodology.S2.positive.3")
        ]
    },

    S3: {

        definition:
            t("methodology.S3.definition"),

        indicators: [
            t("methodology.S3.indicators.1"),
            t("methodology.S3.indicators.2"),
            t("methodology.S3.indicators.3"),
            t("methodology.S3.indicators.4")
        ],

        sources: [
            t("methodology.S3.sources.1"),
            t("methodology.S3.sources.2"),
            t("methodology.S3.sources.3")
        ],

        negative: [
            t("methodology.S3.negative.1"),
            t("methodology.S3.negative.2"),
            t("methodology.S3.negative.3")
        ],

        positive: [
            t("methodology.S3.positive.1"),
            t("methodology.S3.positive.2"),
            t("methodology.S3.positive.3")
        ]
    },

    S4: {

        definition:
            t("methodology.S4.definition"),

        indicators: [
            t("methodology.S4.indicators.1"),
            t("methodology.S4.indicators.2"),
            t("methodology.S4.indicators.3"),
            t("methodology.S4.indicators.4"),
            t("methodology.S4.indicators.5")
        ],

        sources: [
            t("methodology.S4.sources.1"),
            t("methodology.S4.sources.2"),
            t("methodology.S4.sources.3")
        ],

        negative: [
            t("methodology.S4.negative.1"),
            t("methodology.S4.negative.2"),
            t("methodology.S4.negative.3")
        ],

        positive: [
            t("methodology.S4.positive.1"),
            t("methodology.S4.positive.2"),
            t("methodology.S4.positive.3")
        ]
    },

    S5: {

        definition:
            t("methodology.S5.definition"),

        indicators: [
            t("methodology.S5.indicators.1"),
            t("methodology.S5.indicators.2"),
            t("methodology.S5.indicators.3"),
            t("methodology.S5.indicators.4"),
            t("methodology.S5.indicators.5")
        ],

        sources: [
            t("methodology.S5.sources.1"),
            t("methodology.S5.sources.2"),
            t("methodology.S5.sources.3")
        ],

        negative: [
            t("methodology.S5.negative.1"),
            t("methodology.S5.negative.2"),
            t("methodology.S5.negative.3")
        ],

        positive: [
            t("methodology.S5.positive.1"),
            t("methodology.S5.positive.2"),
            t("methodology.S5.positive.3")
        ]
    }
};

// Bewertungsanker eines Kriteriums

// Bewertungshilfen des Symptom-Sets, gleicher Aufbau wie METHODOLOGY.
// negative/positive: jeweils Stufe 1, 3, 5.
const entry = (definition, indicators, sources, negative, positive) => ({
    definition, indicators, sources,
    negative, positive
});

export const SYMPTOM_METHODOLOGY = {
    E01: entry(t("methodology.E01.definition"),
        [t("methodology.E01.indicators.1"), t("methodology.E01.indicators.2"), t("methodology.E01.indicators.3"), t("methodology.E01.indicators.4")],
        [t("methodology.E01.sources.1"), t("methodology.E01.sources.2"), t("methodology.E01.sources.3"), t("methodology.E01.sources.4")],
        [t("methodology.E01.negative.1"), t("methodology.E01.negative.2"), t("methodology.E01.negative.3")],
        [t("methodology.E01.positive.1"), t("methodology.E01.positive.2"), t("methodology.E01.positive.3")]),
    E02: entry(t("methodology.E02.definition"),
        [t("methodology.E02.indicators.1"), t("methodology.E02.indicators.2"), t("methodology.E02.indicators.3"), t("methodology.E02.indicators.4")],
        [t("methodology.E02.sources.1"), t("methodology.E02.sources.2"), t("methodology.E02.sources.3"), t("methodology.E02.sources.4")],
        [t("methodology.E02.negative.1"), t("methodology.E02.negative.2"), t("methodology.E02.negative.3")],
        [t("methodology.E02.positive.1"), t("methodology.E02.positive.2"), t("methodology.E02.positive.3")]),
    E03: entry(t("methodology.E03.definition"),
        [t("methodology.E03.indicators.1"), t("methodology.E03.indicators.2"), t("methodology.E03.indicators.3"), t("methodology.E03.indicators.4")],
        [t("methodology.E03.sources.1"), t("methodology.E03.sources.2"), t("methodology.E03.sources.3"), t("methodology.E03.sources.4")],
        [t("methodology.E03.negative.1"), t("methodology.E03.negative.2"), t("methodology.E03.negative.3")],
        [t("methodology.E03.positive.1"), t("methodology.E03.positive.2"), t("methodology.E03.positive.3")]),
    E04: entry(t("methodology.E04.definition"),
        [t("methodology.E04.indicators.1"), t("methodology.E04.indicators.2"), t("methodology.E04.indicators.3"), t("methodology.E04.indicators.4")],
        [t("methodology.E04.sources.1"), t("methodology.E04.sources.2"), t("methodology.E04.sources.3"), t("methodology.E04.sources.4")],
        [t("methodology.E04.negative.1"), t("methodology.E04.negative.2"), t("methodology.E04.negative.3")],
        [t("methodology.E04.positive.1"), t("methodology.E04.positive.2"), t("methodology.E04.positive.3")]),
    E05: entry(t("methodology.E05.definition"),
        [t("methodology.E05.indicators.1"), t("methodology.E05.indicators.2"), t("methodology.E05.indicators.3"), t("methodology.E05.indicators.4")],
        [t("methodology.E05.sources.1"), t("methodology.E05.sources.2"), t("methodology.E05.sources.3"), t("methodology.E05.sources.4")],
        [t("methodology.E05.negative.1"), t("methodology.E05.negative.2"), t("methodology.E05.negative.3")],
        [t("methodology.E05.positive.1"), t("methodology.E05.positive.2"), t("methodology.E05.positive.3")]),
    E06: entry(t("methodology.E06.definition"),
        [t("methodology.E06.indicators.1"), t("methodology.E06.indicators.2"), t("methodology.E06.indicators.3"), t("methodology.E06.indicators.4")],
        [t("methodology.E06.sources.1"), t("methodology.E06.sources.2"), t("methodology.E06.sources.3"), t("methodology.E06.sources.4")],
        [t("methodology.E06.negative.1"), t("methodology.E06.negative.2"), t("methodology.E06.negative.3")],
        [t("methodology.E06.positive.1"), t("methodology.E06.positive.2"), t("methodology.E06.positive.3")]),
    E07: entry(t("methodology.E07.definition"),
        [t("methodology.E07.indicators.1"), t("methodology.E07.indicators.2"), t("methodology.E07.indicators.3"), t("methodology.E07.indicators.4")],
        [t("methodology.E07.sources.1"), t("methodology.E07.sources.2"), t("methodology.E07.sources.3"), t("methodology.E07.sources.4")],
        [t("methodology.E07.negative.1"), t("methodology.E07.negative.2"), t("methodology.E07.negative.3")],
        [t("methodology.E07.positive.1"), t("methodology.E07.positive.2"), t("methodology.E07.positive.3")]),
    E08: entry(t("methodology.E08.definition"),
        [t("methodology.E08.indicators.1"), t("methodology.E08.indicators.2"), t("methodology.E08.indicators.3"), t("methodology.E08.indicators.4")],
        [t("methodology.E08.sources.1"), t("methodology.E08.sources.2"), t("methodology.E08.sources.3"), t("methodology.E08.sources.4")],
        [t("methodology.E08.negative.1"), t("methodology.E08.negative.2"), t("methodology.E08.negative.3")],
        [t("methodology.E08.positive.1"), t("methodology.E08.positive.2"), t("methodology.E08.positive.3")]),
    E09: entry(t("methodology.E09.definition"),
        [t("methodology.E09.indicators.1"), t("methodology.E09.indicators.2"), t("methodology.E09.indicators.3"), t("methodology.E09.indicators.4")],
        [t("methodology.E09.sources.1"), t("methodology.E09.sources.2"), t("methodology.E09.sources.3"), t("methodology.E09.sources.4")],
        [t("methodology.E09.negative.1"), t("methodology.E09.negative.2"), t("methodology.E09.negative.3")],
        [t("methodology.E09.positive.1"), t("methodology.E09.positive.2"), t("methodology.E09.positive.3")]),
    E10: entry(t("methodology.E10.definition"),
        [t("methodology.E10.indicators.1"), t("methodology.E10.indicators.2"), t("methodology.E10.indicators.3"), t("methodology.E10.indicators.4")],
        [t("methodology.E10.sources.1"), t("methodology.E10.sources.2"), t("methodology.E10.sources.3"), t("methodology.E10.sources.4")],
        [t("methodology.E10.negative.1"), t("methodology.E10.negative.2"), t("methodology.E10.negative.3")],
        [t("methodology.E10.positive.1"), t("methodology.E10.positive.2"), t("methodology.E10.positive.3")]),
    E11: entry(t("methodology.E11.definition"),
        [t("methodology.E11.indicators.1"), t("methodology.E11.indicators.2"), t("methodology.E11.indicators.3"), t("methodology.E11.indicators.4")],
        [t("methodology.E11.sources.1"), t("methodology.E11.sources.2"), t("methodology.E11.sources.3"), t("methodology.E11.sources.4")],
        [t("methodology.E11.negative.1"), t("methodology.E11.negative.2"), t("methodology.E11.negative.3")],
        [t("methodology.E11.positive.1"), t("methodology.E11.positive.2"), t("methodology.E11.positive.3")]),
    E12: entry(t("methodology.E12.definition"),
        [t("methodology.E12.indicators.1"), t("methodology.E12.indicators.2"), t("methodology.E12.indicators.3"), t("methodology.E12.indicators.4")],
        [t("methodology.E12.sources.1"), t("methodology.E12.sources.2"), t("methodology.E12.sources.3"), t("methodology.E12.sources.4")],
        [t("methodology.E12.negative.1"), t("methodology.E12.negative.2"), t("methodology.E12.negative.3")],
        [t("methodology.E12.positive.1"), t("methodology.E12.positive.2"), t("methodology.E12.positive.3")]),
    E13: entry(t("methodology.E13.definition"),
        [t("methodology.E13.indicators.1"), t("methodology.E13.indicators.2"), t("methodology.E13.indicators.3"), t("methodology.E13.indicators.4")],
        [t("methodology.E13.sources.1"), t("methodology.E13.sources.2"), t("methodology.E13.sources.3"), t("methodology.E13.sources.4")],
        [t("methodology.E13.negative.1"), t("methodology.E13.negative.2"), t("methodology.E13.negative.3")],
        [t("methodology.E13.positive.1"), t("methodology.E13.positive.2"), t("methodology.E13.positive.3")]),
    E14: entry(t("methodology.E14.definition"),
        [t("methodology.E14.indicators.1"), t("methodology.E14.indicators.2"), t("methodology.E14.indicators.3"), t("methodology.E14.indicators.4")],
        [t("methodology.E14.sources.1"), t("methodology.E14.sources.2"), t("methodology.E14.sources.3"), t("methodology.E14.sources.4")],
        [t("methodology.E14.negative.1"), t("methodology.E14.negative.2"), t("methodology.E14.negative.3")],
        [t("methodology.E14.positive.1"), t("methodology.E14.positive.2"), t("methodology.E14.positive.3")]),
    O01: entry(t("methodology.O01.definition"),
        [t("methodology.O01.indicators.1"), t("methodology.O01.indicators.2"), t("methodology.O01.indicators.3"), t("methodology.O01.indicators.4")],
        [t("methodology.O01.sources.1"), t("methodology.O01.sources.2"), t("methodology.O01.sources.3"), t("methodology.O01.sources.4")],
        [t("methodology.O01.negative.1"), t("methodology.O01.negative.2"), t("methodology.O01.negative.3")],
        [t("methodology.O01.positive.1"), t("methodology.O01.positive.2"), t("methodology.O01.positive.3")]),
    O02: entry(t("methodology.O02.definition"),
        [t("methodology.O02.indicators.1"), t("methodology.O02.indicators.2"), t("methodology.O02.indicators.3"), t("methodology.O02.indicators.4")],
        [t("methodology.O02.sources.1"), t("methodology.O02.sources.2"), t("methodology.O02.sources.3"), t("methodology.O02.sources.4")],
        [t("methodology.O02.negative.1"), t("methodology.O02.negative.2"), t("methodology.O02.negative.3")],
        [t("methodology.O02.positive.1"), t("methodology.O02.positive.2"), t("methodology.O02.positive.3")]),
    O19: entry(t("methodology.O19.definition"),
        [t("methodology.O19.indicators.1"), t("methodology.O19.indicators.2"), t("methodology.O19.indicators.3"), t("methodology.O19.indicators.4")],
        [t("methodology.O19.sources.1"), t("methodology.O19.sources.2"), t("methodology.O19.sources.3"), t("methodology.O19.sources.4")],
        [t("methodology.O19.negative.1"), t("methodology.O19.negative.2"), t("methodology.O19.negative.3")],
        [t("methodology.O19.positive.1"), t("methodology.O19.positive.2"), t("methodology.O19.positive.3")]),
    O03: entry(t("methodology.O03.definition"),
        [t("methodology.O03.indicators.1"), t("methodology.O03.indicators.2"), t("methodology.O03.indicators.3"), t("methodology.O03.indicators.4")],
        [t("methodology.O03.sources.1"), t("methodology.O03.sources.2"), t("methodology.O03.sources.3"), t("methodology.O03.sources.4")],
        [t("methodology.O03.negative.1"), t("methodology.O03.negative.2"), t("methodology.O03.negative.3")],
        [t("methodology.O03.positive.1"), t("methodology.O03.positive.2"), t("methodology.O03.positive.3")]),
    O20: entry(t("methodology.O20.definition"),
        [t("methodology.O20.indicators.1"), t("methodology.O20.indicators.2"), t("methodology.O20.indicators.3"), t("methodology.O20.indicators.4")],
        [t("methodology.O20.sources.1"), t("methodology.O20.sources.2"), t("methodology.O20.sources.3"), t("methodology.O20.sources.4")],
        [t("methodology.O20.negative.1"), t("methodology.O20.negative.2"), t("methodology.O20.negative.3")],
        [t("methodology.O20.positive.1"), t("methodology.O20.positive.2"), t("methodology.O20.positive.3")]),
    O04: entry(t("methodology.O04.definition"),
        [t("methodology.O04.indicators.1"), t("methodology.O04.indicators.2"), t("methodology.O04.indicators.3"), t("methodology.O04.indicators.4")],
        [t("methodology.O04.sources.1"), t("methodology.O04.sources.2"), t("methodology.O04.sources.3"), t("methodology.O04.sources.4")],
        [t("methodology.O04.negative.1"), t("methodology.O04.negative.2"), t("methodology.O04.negative.3")],
        [t("methodology.O04.positive.1"), t("methodology.O04.positive.2"), t("methodology.O04.positive.3")]),
    O21: entry(t("methodology.O21.definition"),
        [t("methodology.O21.indicators.1"), t("methodology.O21.indicators.2"), t("methodology.O21.indicators.3"), t("methodology.O21.indicators.4")],
        [t("methodology.O21.sources.1"), t("methodology.O21.sources.2"), t("methodology.O21.sources.3"), t("methodology.O21.sources.4")],
        [t("methodology.O21.negative.1"), t("methodology.O21.negative.2"), t("methodology.O21.negative.3")],
        [t("methodology.O21.positive.1"), t("methodology.O21.positive.2"), t("methodology.O21.positive.3")]),
    O05: entry(t("methodology.O05.definition"),
        [t("methodology.O05.indicators.1"), t("methodology.O05.indicators.2"), t("methodology.O05.indicators.3"), t("methodology.O05.indicators.4")],
        [t("methodology.O05.sources.1"), t("methodology.O05.sources.2"), t("methodology.O05.sources.3"), t("methodology.O05.sources.4")],
        [t("methodology.O05.negative.1"), t("methodology.O05.negative.2"), t("methodology.O05.negative.3")],
        [t("methodology.O05.positive.1"), t("methodology.O05.positive.2"), t("methodology.O05.positive.3")]),
    O07: entry(t("methodology.O07.definition"),
        [t("methodology.O07.indicators.1"), t("methodology.O07.indicators.2"), t("methodology.O07.indicators.3"), t("methodology.O07.indicators.4")],
        [t("methodology.O07.sources.1"), t("methodology.O07.sources.2"), t("methodology.O07.sources.3"), t("methodology.O07.sources.4")],
        [t("methodology.O07.negative.1"), t("methodology.O07.negative.2"), t("methodology.O07.negative.3")],
        [t("methodology.O07.positive.1"), t("methodology.O07.positive.2"), t("methodology.O07.positive.3")]),
    O08: entry(t("methodology.O08.definition"),
        [t("methodology.O08.indicators.1"), t("methodology.O08.indicators.2"), t("methodology.O08.indicators.3"), t("methodology.O08.indicators.4")],
        [t("methodology.O08.sources.1"), t("methodology.O08.sources.2"), t("methodology.O08.sources.3"), t("methodology.O08.sources.4")],
        [t("methodology.O08.negative.1"), t("methodology.O08.negative.2"), t("methodology.O08.negative.3")],
        [t("methodology.O08.positive.1"), t("methodology.O08.positive.2"), t("methodology.O08.positive.3")]),
    O09: entry(t("methodology.O09.definition"),
        [t("methodology.O09.indicators.1"), t("methodology.O09.indicators.2"), t("methodology.O09.indicators.3"), t("methodology.O09.indicators.4")],
        [t("methodology.O09.sources.1"), t("methodology.O09.sources.2"), t("methodology.O09.sources.3"), t("methodology.O09.sources.4")],
        [t("methodology.O09.negative.1"), t("methodology.O09.negative.2"), t("methodology.O09.negative.3")],
        [t("methodology.O09.positive.1"), t("methodology.O09.positive.2"), t("methodology.O09.positive.3")]),
    O10: entry(t("methodology.O10.definition"),
        [t("methodology.O10.indicators.1"), t("methodology.O10.indicators.2"), t("methodology.O10.indicators.3"), t("methodology.O10.indicators.4")],
        [t("methodology.O10.sources.1"), t("methodology.O10.sources.2"), t("methodology.O10.sources.3"), t("methodology.O10.sources.4")],
        [t("methodology.O10.negative.1"), t("methodology.O10.negative.2"), t("methodology.O10.negative.3")],
        [t("methodology.O10.positive.1"), t("methodology.O10.positive.2"), t("methodology.O10.positive.3")]),
    O11: entry(t("methodology.O11.definition"),
        [t("methodology.O11.indicators.1"), t("methodology.O11.indicators.2"), t("methodology.O11.indicators.3"), t("methodology.O11.indicators.4")],
        [t("methodology.O11.sources.1"), t("methodology.O11.sources.2"), t("methodology.O11.sources.3"), t("methodology.O11.sources.4")],
        [t("methodology.O11.negative.1"), t("methodology.O11.negative.2"), t("methodology.O11.negative.3")],
        [t("methodology.O11.positive.1"), t("methodology.O11.positive.2"), t("methodology.O11.positive.3")]),
    O22: entry(t("methodology.O22.definition"),
        [t("methodology.O22.indicators.1"), t("methodology.O22.indicators.2"), t("methodology.O22.indicators.3"), t("methodology.O22.indicators.4")],
        [t("methodology.O22.sources.1"), t("methodology.O22.sources.2"), t("methodology.O22.sources.3"), t("methodology.O22.sources.4")],
        [t("methodology.O22.negative.1"), t("methodology.O22.negative.2"), t("methodology.O22.negative.3")],
        [t("methodology.O22.positive.1"), t("methodology.O22.positive.2"), t("methodology.O22.positive.3")]),
    O12: entry(t("methodology.O12.definition"),
        [t("methodology.O12.indicators.1"), t("methodology.O12.indicators.2"), t("methodology.O12.indicators.3"), t("methodology.O12.indicators.4")],
        [t("methodology.O12.sources.1"), t("methodology.O12.sources.2"), t("methodology.O12.sources.3"), t("methodology.O12.sources.4")],
        [t("methodology.O12.negative.1"), t("methodology.O12.negative.2"), t("methodology.O12.negative.3")],
        [t("methodology.O12.positive.1"), t("methodology.O12.positive.2"), t("methodology.O12.positive.3")]),
    O13: entry(t("methodology.O13.definition"),
        [t("methodology.O13.indicators.1"), t("methodology.O13.indicators.2"), t("methodology.O13.indicators.3"), t("methodology.O13.indicators.4")],
        [t("methodology.O13.sources.1"), t("methodology.O13.sources.2"), t("methodology.O13.sources.3"), t("methodology.O13.sources.4")],
        [t("methodology.O13.negative.1"), t("methodology.O13.negative.2"), t("methodology.O13.negative.3")],
        [t("methodology.O13.positive.1"), t("methodology.O13.positive.2"), t("methodology.O13.positive.3")]),
    O14: entry(t("methodology.O14.definition"),
        [t("methodology.O14.indicators.1"), t("methodology.O14.indicators.2"), t("methodology.O14.indicators.3"), t("methodology.O14.indicators.4")],
        [t("methodology.O14.sources.1"), t("methodology.O14.sources.2"), t("methodology.O14.sources.3"), t("methodology.O14.sources.4")],
        [t("methodology.O14.negative.1"), t("methodology.O14.negative.2"), t("methodology.O14.negative.3")],
        [t("methodology.O14.positive.1"), t("methodology.O14.positive.2"), t("methodology.O14.positive.3")]),
    O15: entry(t("methodology.O15.definition"),
        [t("methodology.O15.indicators.1"), t("methodology.O15.indicators.2"), t("methodology.O15.indicators.3"), t("methodology.O15.indicators.4")],
        [t("methodology.O15.sources.1"), t("methodology.O15.sources.2"), t("methodology.O15.sources.3"), t("methodology.O15.sources.4")],
        [t("methodology.O15.negative.1"), t("methodology.O15.negative.2"), t("methodology.O15.negative.3")],
        [t("methodology.O15.positive.1"), t("methodology.O15.positive.2"), t("methodology.O15.positive.3")]),
    O16: entry(t("methodology.O16.definition"),
        [t("methodology.O16.indicators.1"), t("methodology.O16.indicators.2"), t("methodology.O16.indicators.3"), t("methodology.O16.indicators.4")],
        [t("methodology.O16.sources.1"), t("methodology.O16.sources.2"), t("methodology.O16.sources.3"), t("methodology.O16.sources.4")],
        [t("methodology.O16.negative.1"), t("methodology.O16.negative.2"), t("methodology.O16.negative.3")],
        [t("methodology.O16.positive.1"), t("methodology.O16.positive.2"), t("methodology.O16.positive.3")]),
    O17: entry(t("methodology.O17.definition"),
        [t("methodology.O17.indicators.1"), t("methodology.O17.indicators.2"), t("methodology.O17.indicators.3"), t("methodology.O17.indicators.4")],
        [t("methodology.O17.sources.1"), t("methodology.O17.sources.2"), t("methodology.O17.sources.3"), t("methodology.O17.sources.4")],
        [t("methodology.O17.negative.1"), t("methodology.O17.negative.2"), t("methodology.O17.negative.3")],
        [t("methodology.O17.positive.1"), t("methodology.O17.positive.2"), t("methodology.O17.positive.3")]),
    O18: entry(t("methodology.O18.definition"),
        [t("methodology.O18.indicators.1"), t("methodology.O18.indicators.2"), t("methodology.O18.indicators.3"), t("methodology.O18.indicators.4")],
        [t("methodology.O18.sources.1"), t("methodology.O18.sources.2"), t("methodology.O18.sources.3"), t("methodology.O18.sources.4")],
        [t("methodology.O18.negative.1"), t("methodology.O18.negative.2"), t("methodology.O18.negative.3")],
        [t("methodology.O18.positive.1"), t("methodology.O18.positive.2"), t("methodology.O18.positive.3")]),
    O23: entry(t("methodology.O23.definition"),
        [t("methodology.O23.indicators.1"), t("methodology.O23.indicators.2"), t("methodology.O23.indicators.3"), t("methodology.O23.indicators.4")],
        [t("methodology.O23.sources.1"), t("methodology.O23.sources.2"), t("methodology.O23.sources.3"), t("methodology.O23.sources.4")],
        [t("methodology.O23.negative.1"), t("methodology.O23.negative.2"), t("methodology.O23.negative.3")],
        [t("methodology.O23.positive.1"), t("methodology.O23.positive.2"), t("methodology.O23.positive.3")]),
    S01: entry(t("methodology.S01.definition"),
        [t("methodology.S01.indicators.1"), t("methodology.S01.indicators.2"), t("methodology.S01.indicators.3"), t("methodology.S01.indicators.4")],
        [t("methodology.S01.sources.1"), t("methodology.S01.sources.2"), t("methodology.S01.sources.3"), t("methodology.S01.sources.4")],
        [t("methodology.S01.negative.1"), t("methodology.S01.negative.2"), t("methodology.S01.negative.3")],
        [t("methodology.S01.positive.1"), t("methodology.S01.positive.2"), t("methodology.S01.positive.3")]),
    S02: entry(t("methodology.S02.definition"),
        [t("methodology.S02.indicators.1"), t("methodology.S02.indicators.2"), t("methodology.S02.indicators.3"), t("methodology.S02.indicators.4")],
        [t("methodology.S02.sources.1"), t("methodology.S02.sources.2"), t("methodology.S02.sources.3"), t("methodology.S02.sources.4")],
        [t("methodology.S02.negative.1"), t("methodology.S02.negative.2"), t("methodology.S02.negative.3")],
        [t("methodology.S02.positive.1"), t("methodology.S02.positive.2"), t("methodology.S02.positive.3")]),
    S03: entry(t("methodology.S03.definition"),
        [t("methodology.S03.indicators.1"), t("methodology.S03.indicators.2"), t("methodology.S03.indicators.3"), t("methodology.S03.indicators.4")],
        [t("methodology.S03.sources.1"), t("methodology.S03.sources.2"), t("methodology.S03.sources.3"), t("methodology.S03.sources.4")],
        [t("methodology.S03.negative.1"), t("methodology.S03.negative.2"), t("methodology.S03.negative.3")],
        [t("methodology.S03.positive.1"), t("methodology.S03.positive.2"), t("methodology.S03.positive.3")]),
    S11: entry(t("methodology.S11.definition"),
        [t("methodology.S11.indicators.1"), t("methodology.S11.indicators.2"), t("methodology.S11.indicators.3"), t("methodology.S11.indicators.4")],
        [t("methodology.S11.sources.1"), t("methodology.S11.sources.2"), t("methodology.S11.sources.3"), t("methodology.S11.sources.4")],
        [t("methodology.S11.negative.1"), t("methodology.S11.negative.2"), t("methodology.S11.negative.3")],
        [t("methodology.S11.positive.1"), t("methodology.S11.positive.2"), t("methodology.S11.positive.3")]),
    S04: entry(t("methodology.S04.definition"),
        [t("methodology.S04.indicators.1"), t("methodology.S04.indicators.2"), t("methodology.S04.indicators.3"), t("methodology.S04.indicators.4")],
        [t("methodology.S04.sources.1"), t("methodology.S04.sources.2"), t("methodology.S04.sources.3"), t("methodology.S04.sources.4")],
        [t("methodology.S04.negative.1"), t("methodology.S04.negative.2"), t("methodology.S04.negative.3")],
        [t("methodology.S04.positive.1"), t("methodology.S04.positive.2"), t("methodology.S04.positive.3")]),
    S05: entry(t("methodology.S05.definition"),
        [t("methodology.S05.indicators.1"), t("methodology.S05.indicators.2"), t("methodology.S05.indicators.3"), t("methodology.S05.indicators.4")],
        [t("methodology.S05.sources.1"), t("methodology.S05.sources.2"), t("methodology.S05.sources.3"), t("methodology.S05.sources.4")],
        [t("methodology.S05.negative.1"), t("methodology.S05.negative.2"), t("methodology.S05.negative.3")],
        [t("methodology.S05.positive.1"), t("methodology.S05.positive.2"), t("methodology.S05.positive.3")]),
    S06: entry(t("methodology.S06.definition"),
        [t("methodology.S06.indicators.1"), t("methodology.S06.indicators.2"), t("methodology.S06.indicators.3"), t("methodology.S06.indicators.4")],
        [t("methodology.S06.sources.1"), t("methodology.S06.sources.2"), t("methodology.S06.sources.3"), t("methodology.S06.sources.4")],
        [t("methodology.S06.negative.1"), t("methodology.S06.negative.2"), t("methodology.S06.negative.3")],
        [t("methodology.S06.positive.1"), t("methodology.S06.positive.2"), t("methodology.S06.positive.3")]),
    S07: entry(t("methodology.S07.definition"),
        [t("methodology.S07.indicators.1"), t("methodology.S07.indicators.2"), t("methodology.S07.indicators.3"), t("methodology.S07.indicators.4")],
        [t("methodology.S07.sources.1"), t("methodology.S07.sources.2"), t("methodology.S07.sources.3"), t("methodology.S07.sources.4")],
        [t("methodology.S07.negative.1"), t("methodology.S07.negative.2"), t("methodology.S07.negative.3")],
        [t("methodology.S07.positive.1"), t("methodology.S07.positive.2"), t("methodology.S07.positive.3")]),
    S08: entry(t("methodology.S08.definition"),
        [t("methodology.S08.indicators.1"), t("methodology.S08.indicators.2"), t("methodology.S08.indicators.3"), t("methodology.S08.indicators.4")],
        [t("methodology.S08.sources.1"), t("methodology.S08.sources.2"), t("methodology.S08.sources.3"), t("methodology.S08.sources.4")],
        [t("methodology.S08.negative.1"), t("methodology.S08.negative.2"), t("methodology.S08.negative.3")],
        [t("methodology.S08.positive.1"), t("methodology.S08.positive.2"), t("methodology.S08.positive.3")]),
    S09: entry(t("methodology.S09.definition"),
        [t("methodology.S09.indicators.1"), t("methodology.S09.indicators.2"), t("methodology.S09.indicators.3"), t("methodology.S09.indicators.4")],
        [t("methodology.S09.sources.1"), t("methodology.S09.sources.2"), t("methodology.S09.sources.3"), t("methodology.S09.sources.4")],
        [t("methodology.S09.negative.1"), t("methodology.S09.negative.2"), t("methodology.S09.negative.3")],
        [t("methodology.S09.positive.1"), t("methodology.S09.positive.2"), t("methodology.S09.positive.3")]),
    S10: entry(t("methodology.S10.definition"),
        [t("methodology.S10.indicators.1"), t("methodology.S10.indicators.2"), t("methodology.S10.indicators.3"), t("methodology.S10.indicators.4")],
        [t("methodology.S10.sources.1"), t("methodology.S10.sources.2"), t("methodology.S10.sources.3"), t("methodology.S10.sources.4")],
        [t("methodology.S10.negative.1"), t("methodology.S10.negative.2"), t("methodology.S10.negative.3")],
        [t("methodology.S10.positive.1"), t("methodology.S10.positive.2"), t("methodology.S10.positive.3")]),
    S12: entry(t("methodology.S12.definition"),
        [t("methodology.S12.indicators.1"), t("methodology.S12.indicators.2"), t("methodology.S12.indicators.3"), t("methodology.S12.indicators.4")],
        [t("methodology.S12.sources.1"), t("methodology.S12.sources.2"), t("methodology.S12.sources.3"), t("methodology.S12.sources.4")],
        [t("methodology.S12.negative.1"), t("methodology.S12.negative.2"), t("methodology.S12.negative.3")],
        [t("methodology.S12.positive.1"), t("methodology.S12.positive.2"), t("methodology.S12.positive.3")]),
    S13: entry(t("methodology.S13.definition"),
        [t("methodology.S13.indicators.1"), t("methodology.S13.indicators.2"), t("methodology.S13.indicators.3"), t("methodology.S13.indicators.4")],
        [t("methodology.S13.sources.1"), t("methodology.S13.sources.2"), t("methodology.S13.sources.3"), t("methodology.S13.sources.4")],
        [t("methodology.S13.negative.1"), t("methodology.S13.negative.2"), t("methodology.S13.negative.3")],
        [t("methodology.S13.positive.1"), t("methodology.S13.positive.2"), t("methodology.S13.positive.3")]),
    S14: entry(t("methodology.S14.definition"),
        [t("methodology.S14.indicators.1"), t("methodology.S14.indicators.2"), t("methodology.S14.indicators.3"), t("methodology.S14.indicators.4")],
        [t("methodology.S14.sources.1"), t("methodology.S14.sources.2"), t("methodology.S14.sources.3"), t("methodology.S14.sources.4")],
        [t("methodology.S14.negative.1"), t("methodology.S14.negative.2"), t("methodology.S14.negative.3")],
        [t("methodology.S14.positive.1"), t("methodology.S14.positive.2"), t("methodology.S14.positive.3")])
};

export function getAnchors(criterionId) {

    const data = METHODOLOGY[criterionId] || SYMPTOM_METHODOLOGY[criterionId];

    if (!data) return [];

    return [

        { value: 5, text: data.positive[2] },
        { value: 3, text: data.positive[1] },
        { value: 1, text: data.positive[0] },

        {
            value: 0,
            text: t("methodology.anchors.noChange")
        },

        { value: -1, text: data.negative[0] },
        { value: -3, text: data.negative[1] },
        { value: -5, text: data.negative[2] }
    ];
}

// Vorzeichen eines Bewertungswertes

export function formatScore(value) {

    return value > 0 ? "+" + value : String(value);
}

// HTML-Element mit Text erzeugen

export function createElement(tag, text, className) {

    const element = document.createElement(tag);

    if (text !== undefined) {
        element.textContent = text;
    }

    if (className) {
        element.className = className;
    }

    return element;
}

// Liste erzeugen

function createList(items) {

    const list = document.createElement("ul");

    items.forEach(item => {
        list.appendChild(createElement("li", item));
    });

    return list;
}

// Bewertungshilfe für ein Kriterium erzeugen

// headingLevel: Ebene der Zwischenüberschriften (auf der Kriterienseite h3 unter der Dimension,
// im Seitenfenster der Bewertungshilfe h4).

// Bewertungsanker eines Symptoms (zweites Kriterien-Set). Die Skala bleibt gleich: +5 ist immer eine starke
// Verbesserung, −5 eine starke Verschlechterung. Bei „ab“ ist eine Abnahme des Symptoms positiv, bei „zu“ eine
// Zunahme; bei „offen“ entscheiden die Schüler selbst und begründen es.
export function symptomAnchors(symptom) {

    if (symptom.direction === "offen") {
        return [
            { value: 5, text: t("methodology.anchors.plus5") },
            { value: 3, text: t("methodology.anchors.plus3") },
            { value: 1, text: t("methodology.anchors.plus1") },
            { value: 0, text: t("methodology.anchors.noChange") },
            { value: -1, text: t("methodology.anchors.minus1") },
            { value: -3, text: t("methodology.anchors.minus3") },
            { value: -5, text: t("methodology.anchors.minus5") }
        ];
    }

    return [
        { value: 5, text: symptom.direction === "zu" ? t("methodology.anchors.increase5") : t("methodology.anchors.decrease5") },
        { value: 3, text: symptom.direction === "zu" ? t("methodology.anchors.increase3") : t("methodology.anchors.decrease3") },
        { value: 1, text: symptom.direction === "zu" ? t("methodology.anchors.increase1") : t("methodology.anchors.decrease1") },
        { value: 0, text: t("methodology.anchors.noChange") },
        { value: -1, text: symptom.direction === "zu" ? t("methodology.anchors.decrease1") : t("methodology.anchors.increase1") },
        { value: -3, text: symptom.direction === "zu" ? t("methodology.anchors.decrease3") : t("methodology.anchors.increase3") },
        { value: -5, text: symptom.direction === "zu" ? t("methodology.anchors.decrease5") : t("methodology.anchors.increase5") }
    ];
}

// Bewertungshilfe für ein Symptom (zweites Set): Beschreibung, was als Verbesserung zählt, Anker, Hinweis zu Quellen.
export function createSymptomGuide(symptom, headingLevel = 4) {

    const heading = "h" + headingLevel;
    const container = createElement("div", undefined, "method-guide-content");

    container.appendChild(createElement("p", symptom.description));

    container.appendChild(createElement(heading, t("methodology.whatCountsAsAnImprovement")));
    container.appendChild(createElement("p", symptom.direction === "offen" ? OPEN_HINT : symptom.better));

    container.appendChild(createElement(heading, t("methodology.ratingExamples")));

    const table = document.createElement("table");

    table.className = "method-anchor-table";

    symptomAnchors(symptom).forEach(anchor => {

        const row = document.createElement("tr");
        const score = createElement("td", formatScore(anchor.value));

        score.className = anchor.value > 0 ? "positive" : anchor.value < 0 ? "negative" : "neutral";
        row.append(score, createElement("td", anchor.text));
        table.appendChild(row);
    });

    container.appendChild(table);

    container.appendChild(createElement("p", t("methodology.theIntermediateValuesAllowA"), "method-small"));

    return container;
}

export function createCriterionGuide(criterionId, headingLevel = 4) {

    const heading = "h" + headingLevel;

    const data = METHODOLOGY[criterionId] || SYMPTOM_METHODOLOGY[criterionId];

    if (!data) {

        const symptom = SYMPTOMS.find(item => item.id === criterionId);

        if (symptom) return createSymptomGuide(symptom, headingLevel);
    }

    const container = createElement(
        "div",
        undefined,
        "method-guide-content"
    );

    if (!data) return container;

    container.appendChild(
        createElement("p", data.definition)
    );

    // Symptome: Hinweis, was als Verbesserung zählt (zweideutige Symptome verlangen eine Begründung)
    const hinted = SYMPTOMS.find(item => item.id === criterionId);

    if (hinted) {
        container.appendChild(createElement("p", hinted.ambiguous ? OPEN_HINT : hinted.hint, "method-small"));
    }

    container.appendChild(
        createElement(heading, t("methodology.possibleIndicators"))
    );

    container.appendChild(
        createList(data.indicators)
    );

    container.appendChild(
        createElement(heading, t("methodology.ratingExamples2"))
    );

    const table = document.createElement("table");

    table.className = "method-anchor-table";

    getAnchors(criterionId).forEach(anchor => {

        const row = document.createElement("tr");

        const score = createElement(
            "td",
            formatScore(anchor.value)
        );

        score.className = anchor.value > 0
            ? "positive"
            : anchor.value < 0
                ? "negative"
                : "neutral";

        row.append(
            score,
            createElement("td", anchor.text)
        );

        table.appendChild(row);
    });

    container.appendChild(table);

    container.appendChild(
        createElement(
            "p",
            t("methodology.theIntermediateValuesAllowA2"),
            "method-small"
        )
    );

    container.appendChild(
        createElement(heading, t("methodology.possibleDataSources"))
    );

    container.appendChild(
        createList(data.sources)
    );

    if (SYMPTOM_METHODOLOGY[criterionId]) {

        container.appendChild(
            createElement(
                "p",
                t("methodology.manyPortalsProvideNationalData"),
                "method-small"
            )
        );
    }

    container.appendChild(
        createElement(
            "p",
            t("methodology.theExamplesAreForOrientation"),
            "method-small"
        )
    );

    return container;
}
 