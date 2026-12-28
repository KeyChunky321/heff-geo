import { t as current } from "./t.js";

// Inhalt der Bedienungsanleitung – EINZIGE QUELLE.
//
// Aus dieser Datei entstehen
//   1. die Seite anleitung.html (über js/info-pages.js) und
//   2. das PDF downloads/HEFF-Bedienungsanleitung.pdf (über tools/build-guide-pdf.mjs).
//
// Texte nur hier ändern, danach das PDF neu erzeugen:  npm run build:guide
// Ob das PDF noch zum Text passt, prüft:               npm run check:guide
//
// Die Datei enthält bewusst nur Daten und keinen Browser-Code,
// damit sie auch außerhalb des Browsers (Node) gelesen werden kann.
//
// Auszeichnung in Texten: **fett** für Namen von Schaltflächen und Reitern.
// Platzhalter in geschweiften Klammern, z. B. {criteriaCount}, werden beim Ausgeben ersetzt.

export const buildGuide = t => ({

    title: t("guide.title"),

    subtitle: t("guide.subtitle"),

    sections: [

        {
            id: "analyse-erstellen",
            heading: t("guide.analyseErstellen.heading"),
            blocks: [
                {
                    type: "ol",
                    items: [
                        t("guide.analyseErstellen.blocks.1.items.1"),
                        t("guide.analyseErstellen.blocks.1.items.2"),
                        t("guide.analyseErstellen.blocks.1.items.3"),
                        t("guide.analyseErstellen.blocks.1.items.4"),
                        t("guide.analyseErstellen.blocks.1.items.5"),
                        t("guide.analyseErstellen.blocks.1.items.6"),
                        t("guide.analyseErstellen.blocks.1.items.7"),
                        t("guide.analyseErstellen.blocks.1.items.8")
                    ]
                },
                {
                    type: "p",
                    text: t("guide.analyseErstellen.blocks.2.text")
                },
                {
                    type: "ul",
                    items: [
                        t("guide.analyseErstellen.blocks.3.items.1"),
                        t("guide.analyseErstellen.blocks.3.items.2"),
                        t("guide.analyseErstellen.blocks.3.items.3"),
                        t("guide.analyseErstellen.blocks.3.items.4"),
                        t("guide.analyseErstellen.blocks.3.items.5"),
                        t("guide.analyseErstellen.blocks.3.items.6"),
                        t("guide.analyseErstellen.blocks.3.items.7"),
                        t("guide.analyseErstellen.blocks.3.items.8")
                    ]
                }
            ]
        },

        {
            id: "zeitliche-entwicklung",
            heading: t("guide.zeitlicheEntwicklung.heading"),
            blocks: [
                {
                    type: "p",
                    text: t("guide.zeitlicheEntwicklung.blocks.1.text")
                }
            ]
        },

        {
            id: "praesentationsmodus",
            heading: t("guide.praesentationsmodus.heading"),
            blocks: [
                {
                    type: "p",
                    text: t("guide.praesentationsmodus.blocks.1.text")
                }
            ]
        },

        {
            id: "projekte-speichern",
            heading: t("guide.projekteSpeichern.heading"),
            blocks: [
                {
                    type: "p",
                    text: t("guide.projekteSpeichern.blocks.1.text")
                }
            ]
        },

        {
            id: "darstellungen-exportieren",
            heading: t("guide.darstellungenExportieren.heading"),
            blocks: [
                {
                    type: "p",
                    text: t("guide.darstellungenExportieren.blocks.1.text")
                }
            ]
        },

        {
            id: "eigene-netzdiagramme",
            heading: t("guide.eigeneNetzdiagramme.heading"),
            blocks: [
                {
                    type: "p",
                    text: t("guide.eigeneNetzdiagramme.blocks.1.text")
                },
                {
                    type: "ul",
                    items: [
                        t("guide.eigeneNetzdiagramme.blocks.2.items.1"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.2"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.3"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.4"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.5"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.6"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.7"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.8"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.9"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.10"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.11"),
                        t("guide.eigeneNetzdiagramme.blocks.2.items.12")
                    ]
                }
            ]
        },

        {
            id: "bewertungshilfe",
            heading: t("guide.bewertungshilfe.heading"),
            blocks: [
                {
                    type: "p",
                    text: t("guide.bewertungshilfe.blocks.1.text")
                }
            ]
        },

        {
            id: "kriterien-set",
            heading: t("guide.kriterienSet.heading"),
            blocks: [
                { type: "p", text: t("guide.kriterienSet.blocks.1.text") },
                { type: "ul", items: [
                    t("guide.kriterienSet.blocks.2.items.1"),
                    t("guide.kriterienSet.blocks.2.items.2"),
                    t("guide.kriterienSet.blocks.2.items.3"),
                    t("guide.kriterienSet.blocks.2.items.4"),
                    t("guide.kriterienSet.blocks.2.items.5"),
                    t("guide.kriterienSet.blocks.2.items.6")
                ] }
            ]
        },

        {
            id: "gemeinsam-arbeiten",
            heading: t("guide.gemeinsamArbeiten.heading"),
            blocks: [
                { type: "p", text: t("guide.gemeinsamArbeiten.blocks.1.text") },
                { type: "ul", items: [
                    t("guide.gemeinsamArbeiten.blocks.2.items.1"),
                    t("guide.gemeinsamArbeiten.blocks.2.items.2"),
                    t("guide.gemeinsamArbeiten.blocks.2.items.3")
                ] }
            ]
        },

        {
            id: "lehrkraefte",
            heading: t("guide.lehrkraefte.heading"),
            blocks: [
                { type: "p", text: t("guide.lehrkraefte.blocks.1.text") },
                { type: "ul", items: [
                    t("guide.lehrkraefte.blocks.2.items.1"),
                    t("guide.lehrkraefte.blocks.2.items.2"),
                    t("guide.lehrkraefte.blocks.2.items.3"),
                    t("guide.lehrkraefte.blocks.2.items.4"),
                    t("guide.lehrkraefte.blocks.2.items.5"),
                    t("guide.lehrkraefte.blocks.2.items.6"),
                    t("guide.lehrkraefte.blocks.2.items.7"),
                    t("guide.lehrkraefte.blocks.2.items.8"),
                    t("guide.lehrkraefte.blocks.2.items.9")
                ] }
            ]
        },

        {
            id: "funktionsuebersicht",
            heading: t("guide.funktionsuebersicht.heading"),
            blocks: [
                {
                    type: "h3",
                    text: t("guide.funktionsuebersicht.blocks.1.text")
                },
                {
                    type: "ul",
                    items: [
                        t("guide.funktionsuebersicht.blocks.2.items.1"),
                        t("guide.funktionsuebersicht.blocks.2.items.2"),
                        t("guide.funktionsuebersicht.blocks.2.items.3"),
                        t("guide.funktionsuebersicht.blocks.2.items.4")
                    ]
                },
                {
                    type: "h3",
                    text: t("guide.funktionsuebersicht.blocks.3.text")
                },
                {
                    type: "ul",
                    items: [
                        t("guide.funktionsuebersicht.blocks.4.items.1"),
                        t("guide.funktionsuebersicht.blocks.4.items.2"),
                        t("guide.funktionsuebersicht.blocks.4.items.3"),
                        t("guide.funktionsuebersicht.blocks.4.items.4")
                    ]
                },
                {
                    type: "h3",
                    text: t("guide.funktionsuebersicht.blocks.5.text")
                },
                {
                    type: "ul",
                    items: [
                        t("guide.funktionsuebersicht.blocks.6.items.1"),
                        t("guide.funktionsuebersicht.blocks.6.items.2"),
                        t("guide.funktionsuebersicht.blocks.6.items.3"),
                        t("guide.funktionsuebersicht.blocks.6.items.4")
                    ]
                },
                {
                    type: "h3",
                    text: t("guide.funktionsuebersicht.blocks.7.text")
                },
                {
                    type: "ul",
                    items: [
                        t("guide.funktionsuebersicht.blocks.8.items.1"),
                        t("guide.funktionsuebersicht.blocks.8.items.2"),
                        t("guide.funktionsuebersicht.blocks.8.items.3"),
                        t("guide.funktionsuebersicht.blocks.8.items.4")
                    ]
                }
            ]
        }
    ]
});

// In der gewählten Sprache der Seite
export const GUIDE = buildGuide(current);
