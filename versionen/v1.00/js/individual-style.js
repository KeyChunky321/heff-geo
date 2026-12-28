
const style = document.createElement("style");

style.textContent = `

    [hidden] {
        display: none !important;
    }

    .b-navigation,
    .b-controls,
    .b-layers,
    #b-years {

        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        margin: 12px 0;
    }

    .b-navigation button {

        flex: 1;
    }

    .b-active {

        background: #edf3fa !important;
        border-color: #5383bb !important;
        color: #315f92 !important;
    }

    .b-project-settings {

        display: grid;
        grid-template-columns: 2fr 1fr 1fr;
        gap: 18px;
    }

    #b-radar,
    #b-animation-radar,
    #b-presentation-radar,
    #b-chart {

        display: block;
        width: 100%;
        height: auto;
    }

    #b-radar {

        touch-action: none;
        user-select: none;
    }

    #b-triangle,
    #b-animation-triangle,
    #b-presentation-triangle {

        display: block;
        width: 100%;
        max-width: 440px;
        margin: 0 auto;
    }

    .b-score-summary {

        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;

        margin: 18px 0;
    }

    .b-score-summary > div {

        background: #f7f8fa;

        border: 1px solid #e3e6ea;
        border-radius: 8px;

        padding: 10px;

        overflow-wrap: anywhere;
    }

    .b-score-summary small {

        display: block;

        font-size: 10px;
        color: #737b85;

        margin-bottom: 8px;
    }

    .b-score-summary strong {

        display: block;

        font-size: 17px;
    }

    #b-guide {

        background: #f7f8fa;

        border: 1px solid #dfe3e8;
        border-radius: 8px;

        margin: 16px 0;
        padding: 12px;
    }

    #b-guide summary {

        cursor: pointer;

        color: #5383bb;

        font-size: 13px;
        font-weight: 600;
    }

    #b-guide-content {

        font-size: 13px;
        line-height: 1.6;
    }

    #b-guide-content p {

        margin: 5px 0;
    }

    #b-guide-content h4 {

        margin-bottom: 8px;
    }

    .b-checkbox {

        display: flex;
        align-items: center;
        gap: 8px;

        font-size: 13px;

        padding: 7px 0;
    }

    .b-checkbox input {

        width: 18px;
        height: 18px;

        accent-color: #5383bb;
    }

    .b-controls select,
    .b-controls input {

        width: auto;

        max-width: 100%;
    }

    .b-animation-diagrams {

        display: grid;

        grid-template-columns: 1.5fr 1fr;

        gap: 16px;
    }

    #b-animation-slider {

        width: 100%;
    }

    #b-presentation-selection {

        display: grid;

        grid-template-columns: repeat(3, 1fr);

        gap: 5px 15px;

        padding-top: 15px;
    }

    #b-presentation-notes {

        display: grid;

        grid-template-columns:
            repeat(auto-fit, minmax(240px, 1fr));

        gap: 12px;

        margin: 20px 0;
    }

    .b-note {

        background: #f7f8fa;

        border-left: 4px solid #888888;
        border-radius: 8px;

        padding: 16px;

        overflow-wrap: anywhere;
    }

    .b-note p {

        white-space: pre-wrap;

        font-size: 13px;
        line-height: 1.6;
    }

    .b-note strong {

        font-size: 12px;

        color: #737b85;
    }

    body[data-model-variant="B"] dialog {

        width: min(440px, calc(100% - 35px));

        max-height: 90dvh;

        overflow: auto;

        padding: 24px;

        background: white;

        color: #20252b;

        border: 1px solid #dfe3e8;
        border-radius: 12px;
    }

    body[data-model-variant="B"] dialog::backdrop {

        background: rgba(20, 25, 35, 0.4);
    }

    #b-menu {

        position: fixed;

        inset: 0 auto 0 0;

        margin: 0;

        width: min(320px, 80vw);

        height: 100dvh;

        max-height: none;

        border-radius: 0;
    }

    #b-menu > button {

        display: block;

        width: 100%;

        text-align: left;

        margin: 5px 0;

        padding: 12px;

        background: #f7f8fa;
    }

    #b-individual {

        border-color: #5383bb;

        color: #315f92;
    }

    #individual-print-report {

        display: none;
    }

    @media(max-width: 900px) {

        .b-project-settings {

            grid-template-columns: 1fr;
        }

        #b-presentation-selection {

            grid-template-columns: repeat(2, 1fr);
        }
    }

    @media(max-width: 600px) {

        .b-animation-diagrams {

            grid-template-columns: 1fr;
        }

        .b-navigation {

            display: grid;

            grid-template-columns: 1fr 1fr;
        }

        #b-presentation-selection {

            grid-template-columns: 1fr;
        }

        .b-score-summary strong {

            font-size: 13px;
        }
    }

    @media print {

        @page {

            size: A4;

            margin: 15mm;
        }

        body > :not(#individual-print-report) {

            display: none !important;
        }

        #individual-print-report {

            display: block !important;

            font-family: Arial, sans-serif;

            font-size: 11pt;

            color: #222222;
        }

        #individual-print-report svg {

            width: 100%;

            height: auto;

            max-height: 230mm;

            break-inside: avoid;
        }

        #individual-print-report section {

            break-inside: avoid;

            border-bottom: 1px solid #dddddd;

            padding: 10px 0;

            overflow-wrap: anywhere;
        }

        #individual-print-report p {

            white-space: pre-wrap;
        }
    }
`;

document.head.appendChild(style);
