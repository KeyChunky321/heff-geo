// Zweites Kriterien-Set „Symptome des globalen Wandels“ (nur die Symptome, keine Syndrome).
//
// Reine Daten ohne Browserbezug: wird von js/criteria.js, vom Server und von den Tests benutzt.
//
// Die Kennungen (E01 … E14, O01 … O23 ohne O06, S01 … S14) sind absichtlich zweistellig und bleiben stabil, auch wenn Symptome wegfallen oder neu hinzukommen (O06 ist entfallen). So kollidieren sie nie mit
// den Kennungen des Standard-Sets (E1 … S5), und beide Sets können im selben Projekt Bewertungen tragen.
//
// Zur Herkunft der Texte: Der Katalog entstand aus der Gruppenliste „Katalog HEFF-Modell“ (Syndrome mit ihren
// Symptomen). Aufgenommen sind alle Symptome, die dort mindestens einmal ohne Klammern stehen; Symptome, die nur
// in Klammern (als Doppelung) vorkommen, stehen nicht gesondert im Katalog. Die Beschreibungen gelten als endgültig. Es sind keine
// Quellen angegeben und keine erfunden (siehe SYMPTOMS_NOTE).
//
// Bewertungslogik (unverändert zum Standard-Set): +5 = starke Verbesserung, −5 = starke Verschlechterung.
// Nimmt ein Problem ab, ist das positiv.
//   direction "ab"    – Abnahme des Symptoms ist eine Verbesserung
//   direction "zu"    – Zunahme ist eine Verbesserung (z. B. technischer Umweltschutz)
//   direction "offen" – zweideutig: Schüler entscheiden selbst und begründen es

export const SET_STANDARD = "standard";
export const SET_SYMPTOMS = "symptoms";

export const SYMPTOMS_NAME = "Symptome des globalen Wandels";
export const STANDARD_NAME = "Standard-Set";

export const SYMPTOMS_NOTE = "Die Beschreibungen sind allgemein formuliert; ziehe für Fachbegriffe zusätzlich Fachliteratur heran.";

export const OPEN_HINT = "Zweideutig: Je nach Untersuchungsgebiet kann eine Zunahme als Verbesserung oder als Verschlechterung gelten. Entscheide selbst, was hier als Verbesserung zählt, und begründe deine Entscheidung.";

// [Kennung, Dimension, Name, Kurzname fürs Diagramm (höchstens 24 Zeichen), Beschreibung, Richtung, Verbesserung]
const ROWS = [
    ["E01", "economy", "Wirtschaftliche Abhängigkeit", "Wirtsch. Abhängigkeit",
        "Wie stark die regionale Wirtschaft von einzelnen Branchen, Unternehmen oder äußeren Geldgebern abhängt.", "ab",
        "Die Abhängigkeit von einzelnen Branchen oder Geldgebern nimmt ab."],
    ["E02", "economy", "Strukturelle Arbeitslosigkeit", "Strukt. Arbeitslosigkeit",
        "Dauerhafte Arbeitslosigkeit, die nicht durch die Konjunktur, sondern durch den Umbau der Wirtschaft entsteht, auch bei bestimmten Gruppen wie Frauen.", "ab",
        "Die dauerhafte Arbeitslosigkeit sinkt."],
    ["E03", "economy", "Soziale und ökonomische Disparitäten", "Disparitäten",
        "Unterschiede bei Einkommen, Besitz und Chancen zwischen Bevölkerungsgruppen, Teilräumen oder Staaten.", "ab",
        "Die Unterschiede werden kleiner."],
    ["E04", "economy", "Rückgang der traditionellen Landwirtschaft", "Trad. Landwirtschaft",
        "Verlust überlieferter bäuerlicher Anbau- und Nutzungsformen, etwa durch Aufgabe von Betrieben oder Flächen.", "offen",
        ""],
    ["E05", "economy", "Tourismus", "Tourismus",
        "Bedeutung und Umfang des Tourismus in der Region.", "offen",
        ""],
    ["E06", "economy", "Ausbau und Aufkommen des Verkehrs", "Verkehr",
        "Neue Verkehrswege (auch für den Tourismus) und zunehmendes Verkehrsaufkommen.", "offen",
        ""],
    ["E07", "economy", "Mechanisierung und Motorisierung", "Mechanisierung",
        "Zunehmender Einsatz von Maschinen und Motorfahrzeugen in Produktion und Alltag.", "offen",
        ""],
    ["E08", "economy", "Verbrauch von Energie, Flächen und Rohstoffen", "Energie/Fläche/Rohstoffe",
        "Menge an Energie, Flächen und Rohstoffen, die für Produktion und Konsum verbraucht wird.", "ab",
        "Der Verbrauch sinkt oder wird effizienter."],
    ["E09", "economy", "Technischer Umweltschutz", "Techn. Umweltschutz",
        "Technische Maßnahmen gegen Umweltbelastungen, zum Beispiel Kläranlagen, Filter oder Abfallbehandlung.", "zu",
        "Technischer Umweltschutz wird ausgebaut (Zunahme ist hier eine Verbesserung)."],
    ["E10", "economy", "Tertiärisierung", "Tertiärisierung",
        "Verschiebung der Wirtschaft von Landwirtschaft und Industrie hin zu Dienstleistungen (tertiärer Sektor).", "offen",
        ""],
    ["E11", "economy", "Steigerung der Produktivität", "Produktivität",
        "Mehr Leistung je Beschäftigtem oder je eingesetzter Ressource in Produktion und Dienstleistung.", "offen",
        ""],
    ["E12", "economy", "Globalisierung der Märkte", "Globalisierung Märkte",
        "Einbindung der regionalen Wirtschaft in weltweite Märkte für Güter, Dienstleistungen und Kapital.", "offen",
        ""],
    ["E13", "economy", "Fortschritt der Informationstechnologie", "Informationstechnologie",
        "Verbreitung und Nutzung von Informationstechnologie in Wirtschaft, Bildung und Alltag.", "offen",
        ""],
    ["E14", "economy", "Wachsendes Technologierisiko", "Technologierisiko",
        "Gefahren durch den Einsatz komplexer Technik, zum Beispiel Störfälle, Ausfälle oder Datenmissbrauch.", "ab",
        "Das Technologierisiko nimmt ab."],

    ["O01", "ecology", "Degradation natürlicher Ökosysteme", "Ökosystem-Degradation",
        "Schleichende Schädigung von Ökosystemen, ohne dass sie ganz zerstört werden.", "ab",
        "Die Schädigung nimmt ab, Ökosysteme erholen sich."],
    ["O02", "ecology", "Konversion natürlicher Ökosysteme", "Konversion Ökosysteme",
        "Natürliche Flächen werden in andere Nutzungen umgewandelt, zum Beispiel für Siedlung, Landwirtschaft, Bergbau oder Tourismus.", "ab",
        "Es geht weniger natürliche Fläche verloren."],
    ["O19", "ecology", "Abholzung", "Abholzung",
        "Rodung und Einschlag von Wäldern und Gehölzen.", "ab",
        "Es wird weniger Wald gerodet."],
    ["O03", "ecology", "Verlust von Artenvielfalt", "Artenverlust",
        "Rückgang der Zahl der Arten in der Region.", "ab",
        "Der Verlust nimmt ab, die Artenvielfalt bleibt erhalten oder wächst."],
    ["O20", "ecology", "Verlust von genetischer Vielfalt", "Genetische Vielfalt",
        "Rückgang der Vielfalt innerhalb von Arten, etwa bei Wildpopulationen, Nutzpflanzen und Nutztieren.", "ab",
        "Der Verlust nimmt ab, die genetische Vielfalt bleibt erhalten oder wächst."],
    ["O04", "ecology", "Übernutzung biologischer Ressourcen", "Übernutzung Ressourcen",
        "Es wird mehr genutzt (Holz, Fisch, Wild …), als nachwachsen kann.", "ab",
        "Die Nutzung nähert sich dem Nachwachsen an."],
    ["O21", "ecology", "Überweidung", "Überweidung",
        "Weideland wird stärker beweidet, als die Pflanzendecke verträgt.", "ab",
        "Die Beweidung wird an die Tragfähigkeit der Flächen angepasst."],
    ["O05", "ecology", "Bodenerosion und Bodenverlust", "Bodenerosion/-verlust",
        "Abtrag und Verlust von Boden durch Wasser, Wind oder Nutzung, einschließlich Verdichtung und Qualitätsverlust.", "ab",
        "Der Bodenabtrag und Bodenverlust gehen zurück."],
    ["O07", "ecology", "Bodenversiegelung", "Bodenversiegelung",
        "Abdeckung des Bodens mit Beton, Asphalt oder Gebäuden.", "ab",
        "Es ist weniger Fläche versiegelt."],
    ["O08", "ecology", "Fertilitätsverlust (Humus, Nährstoffe)", "Bodenfruchtbarkeit",
        "Abnahme der Fähigkeit des Bodens, Pflanzen mit Humus, Nährstoffen und Wasser zu versorgen.", "ab",
        "Die Fruchtbarkeit bleibt erhalten oder steigt."],
    ["O09", "ecology", "Versalzung und Alkalisierung", "Versalzung",
        "Anreicherung von Salzen oder basisch wirkenden Stoffen im Boden (Alkalisierung), zum Beispiel durch Bewässerung in trockenen Gebieten.", "ab",
        "Der Gehalt an Salzen und basischen Stoffen im Boden sinkt."],
    ["O10", "ecology", "Versauerung", "Versauerung",
        "Sinkender pH-Wert von Böden oder Gewässern durch Säureeinträge.", "ab",
        "Die Versauerung geht zurück."],
    ["O11", "ecology", "Kontamination und Überdüngung", "Kontamination",
        "Zu viele Schadstoffe oder Nährstoffe aus Düngern in Böden und Gewässern.", "ab",
        "Die Einträge nehmen ab."],
    ["O22", "ecology", "Eutrophierung", "Eutrophierung",
        "Überversorgung von Gewässern mit Nährstoffen, die zu starkem Algenwachstum und Sauerstoffmangel führt.", "ab",
        "Die Nährstoffeinträge und das Algenwachstum nehmen ab."],
    ["O12", "ecology", "Süßwasserverknappung", "Süßwasserknappheit",
        "Zu wenig nutzbares Süßwasser für Menschen, Landwirtschaft und Natur.", "ab",
        "Die Knappheit nimmt ab."],
    ["O13", "ecology", "Veränderung des Grundwasserspiegels", "Grundwasserspiegel",
        "Der Grundwasserspiegel sinkt oder verändert sich deutlich, zum Beispiel durch starke Entnahme.", "ab",
        "Der Grundwasserspiegel stabilisiert sich."],
    ["O14", "ecology", "Wasserverschmutzung", "Wasserverschmutzung",
        "Belastung von Flüssen, Seen, Meer und Grundwasser mit Schadstoffen.", "ab",
        "Die Belastung sinkt."],
    ["O15", "ecology", "Zunehmende lokale Luftverschmutzung", "Luftverschmutzung",
        "Schadstoffe in der Luft vor Ort, zum Beispiel durch Verkehr, Industrie oder Heizen.", "ab",
        "Die Luft wird sauberer."],
    ["O16", "ecology", "Verschmutzung der Troposphäre", "Troposphärenbelastung",
        "Belastung der unteren Atmosphäre über größere Räume, zum Beispiel durch bodennahes Ozon.", "ab",
        "Die Belastung nimmt ab."],
    ["O17", "ecology", "Globaler und regionaler Klimawandel (Treibhauseffekt)", "Klimawandel",
        "Zunahme von Treibhausgasen, verstärkter Treibhauseffekt und deren Folgen für das Klima.", "ab",
        "Der Ausstoß von Treibhausgasen sinkt, Folgen werden schwächer."],
    ["O18", "ecology", "Deposition und Akkumulation von Abfällen", "Abfälle",
        "Ablagerung und Anreicherung von Abfällen und Schadstoffen in der Umwelt.", "ab",
        "Es wird weniger Abfall abgelagert."],
    ["O23", "ecology", "Verlagerung von Abfällen", "Verlagerung Abfälle",
        "Abfälle werden in andere Regionen oder Länder transportiert oder ausgelagert.", "ab",
        "Es werden weniger Abfälle verlagert."],

    ["S01", "society", "Gesundheitsschäden durch Umweltbelastung", "Gesundheitsschäden",
        "Erkrankungen und Beschwerden, die durch Umweltbelastungen entstehen.", "ab",
        "Es gibt weniger umweltbedingte Gesundheitsschäden."],
    ["S02", "society", "Bevölkerungswachstum", "Bevölkerungswachstum",
        "Zunahme oder Abnahme der Zahl der Menschen in der Region.", "offen",
        ""],
    ["S03", "society", "Migration", "Migration",
        "Wanderung von Menschen in die Region oder aus ihr heraus, auch Arbeitsmigration.", "offen",
        ""],
    ["S11", "society", "Landflucht", "Landflucht",
        "Abwanderung vor allem junger Menschen aus ländlichen Räumen in Städte.", "ab",
        "Die Abwanderung aus ländlichen Räumen nimmt ab."],
    ["S04", "society", "Urbanisierung und Zersiedelung", "Urbanisierung",
        "Wachstum der Städte und Ausdehnung der Bebauung in die Landschaft.", "offen",
        ""],
    ["S05", "society", "Zwangsumsiedlungen", "Zwangsumsiedlungen",
        "Menschen müssen ihren Wohnort gegen ihren Willen verlassen.", "ab",
        "Es gibt weniger Zwangsumsiedlungen."],
    ["S06", "society", "Soziale Ausgrenzung und Konflikte", "Ausgrenzung, Konflikte",
        "Gruppen werden ausgeschlossen, oder es entstehen ethnische und soziale Konflikte in der Gesellschaft.", "ab",
        "Ausgrenzung und Konflikte nehmen ab."],
    ["S07", "society", "Verlust von Lebensgrundlagen (Selbstversorgung)", "Lebensgrundlagen",
        "Menschen verlieren Boden, Wasser, Arbeit oder andere Möglichkeiten, sich selbst zu versorgen.", "ab",
        "Die Lebensgrundlagen bleiben gesichert oder werden besser."],
    ["S08", "society", "Ausbreitung westlicher Konsum- und Lebensstile", "Westliche Lebensstile",
        "Übernahme von Konsumgewohnheiten und Lebensweisen aus westlichen Industrieländern.", "offen",
        ""],
    ["S09", "society", "Mobilitätsbereitschaft", "Mobilitätsbereitschaft",
        "Bereitschaft und Möglichkeit der Menschen, für Arbeit, Freizeit oder Ausbildung weite Wege zurückzulegen.", "offen",
        ""],
    ["S10", "society", "Sensibilisierung für globale Probleme", "Sensibilisierung",
        "Wissen und Bewusstsein der Bevölkerung für globale Umwelt- und Entwicklungsprobleme.", "zu",
        "Das Bewusstsein nimmt zu (Zunahme ist hier eine Verbesserung)."],
    ["S12", "society", "Anspruchssteigerung", "Anspruchssteigerung",
        "Wachsende Erwartungen der Menschen an Einkommen, Konsum, Wohnen und Dienstleistungen.", "offen",
        ""],
    ["S13", "society", "Einschränkung der Möglichkeiten von Frauen", "Einschränkung Frauen",
        "Frauen haben weniger Möglichkeiten, an Arbeit, Bildung und öffentlichem Leben teilzuhaben.", "ab",
        "Die Einschränkungen nehmen ab."],
    ["S14", "society", "Intensivierung von Ausbildung und Qualifikation", "Ausbildung",
        "Ausbau und Qualität von Schule, Berufsausbildung, Studium und Weiterbildung.", "zu",
        "Ausbildung und Qualifikation nehmen zu (Zunahme ist hier eine Verbesserung)."]
];

export const SYMPTOMS = ROWS.map(([id, dimension, name, short, description, direction, better]) => ({
    id,
    dimension,
    name,
    short,
    description,
    aspects: [],
    direction,
    ambiguous: direction === "offen",
    hint: direction === "offen" ? OPEN_HINT : "Zählt als Verbesserung: " + better,
    set: SET_SYMPTOMS
}));

export const SYMPTOM_IDS = SYMPTOMS.map(item => item.id);

// Zwei Sets stehen zur Wahl. Alles andere wird zum Standard-Set.
export const normalizeSet = value => value === SET_SYMPTOMS ? SET_SYMPTOMS : SET_STANDARD;

export const setName = value => normalizeSet(value) === SET_SYMPTOMS ? SYMPTOMS_NAME : STANDARD_NAME;

// Auswahl bereinigen: nur bekannte Kennungen, ohne Doppelte, in der Reihenfolge des Katalogs.
export function normalizeSelection(selection) {

    const wanted = new Set(Array.isArray(selection) ? selection.filter(item => typeof item === "string") : []);

    return SYMPTOM_IDS.filter(id => wanted.has(id));
}

// Die Kriterien des Symptom-Sets für eine Auswahl, geordnet nach Dimension (wie im Standard-Set).
export function symptomCriteria(selection, dimensionOrder = ["economy", "ecology", "society"]) {

    const chosen = new Set(normalizeSelection(selection));

    return SYMPTOMS
        .filter(item => chosen.has(item.id))
        .sort((a, b) => dimensionOrder.indexOf(a.dimension) - dimensionOrder.indexOf(b.dimension));
}
