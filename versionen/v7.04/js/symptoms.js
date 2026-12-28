// Zweites Kriterien-Set „Symptome des globalen Wandels“ (nur die Symptome, keine Syndrome).
//
// Reine Daten ohne Browserbezug: wird von js/criteria.js, vom Server und von den Tests benutzt.
//
// Die Kennungen (E01 … E09, O01 … O18, S01 … S10) sind absichtlich zweistellig. So kollidieren sie nie mit
// den Kennungen des Standard-Sets (E1 … S5), und beide Sets können im selben Projekt Bewertungen tragen.
//
// Zur Herkunft der Texte: Es gibt keinen Symptomkatalog als Vorlage. Die Symptome und ihre Beschreibungen
// wurden bewusst mit KI-Unterstützung erarbeitet und gelten als endgültig, nicht als Entwurf. Es sind keine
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

export const SYMPTOMS_NOTE = "Die Beschreibungen sind allgemein formuliert und wurden mit KI-Unterstützung erarbeitet. Quellen sind nicht angegeben; ziehe für Fachbegriffe zusätzlich Fachliteratur heran.";

export const OPEN_HINT = "Zweideutig: Je nach Untersuchungsgebiet kann eine Zunahme als Verbesserung oder als Verschlechterung gelten. Entscheide selbst, was hier als Verbesserung zählt, und begründe deine Entscheidung.";

// [Kennung, Dimension, Name, Kurzname fürs Diagramm (höchstens 24 Zeichen), Beschreibung, Richtung, Verbesserung]
const ROWS = [
    ["E01", "economy", "Wirtschaftliche Abhängigkeit", "Wirtsch. Abhängigkeit",
        "Wie stark die regionale Wirtschaft von einzelnen Branchen, Unternehmen oder äußeren Geldgebern abhängt.", "ab",
        "Die Abhängigkeit von einzelnen Branchen oder Geldgebern nimmt ab."],
    ["E02", "economy", "Strukturelle Arbeitslosigkeit", "Strukt. Arbeitslosigkeit",
        "Dauerhafte Arbeitslosigkeit, die nicht durch die Konjunktur, sondern durch den Umbau der Wirtschaft entsteht.", "ab",
        "Die dauerhafte Arbeitslosigkeit sinkt."],
    ["E03", "economy", "Soziale und ökonomische Disparitäten", "Disparitäten",
        "Unterschiede bei Einkommen, Besitz und Chancen zwischen Bevölkerungsgruppen oder Teilräumen.", "ab",
        "Die Unterschiede werden kleiner."],
    ["E04", "economy", "Rückgang der traditionellen Landwirtschaft", "Trad. Landwirtschaft",
        "Verlust überlieferter bäuerlicher Anbau- und Nutzungsformen, etwa durch Aufgabe von Betrieben oder Flächen.", "offen", ""],
    ["E05", "economy", "Tourismus", "Tourismus",
        "Bedeutung und Umfang des Tourismus in der Region.", "offen", ""],
    ["E06", "economy", "Ausbau und Aufkommen des Verkehrs", "Verkehr",
        "Neue Verkehrswege und zunehmendes Verkehrsaufkommen.", "offen", ""],
    ["E07", "economy", "Mechanisierung und Motorisierung", "Mechanisierung",
        "Zunehmender Einsatz von Maschinen und Motorfahrzeugen in Produktion und Alltag.", "offen", ""],
    ["E08", "economy", "Verbrauch von Energie und Rohstoffen", "Energie & Rohstoffe",
        "Menge an Energie und Rohstoffen, die für Produktion und Konsum verbraucht wird.", "ab",
        "Der Verbrauch sinkt oder wird effizienter."],
    ["E09", "economy", "Technischer Umweltschutz", "Techn. Umweltschutz",
        "Technische Maßnahmen gegen Umweltbelastungen, zum Beispiel Kläranlagen, Filter oder Abfallbehandlung.", "zu",
        "Technischer Umweltschutz wird ausgebaut (Zunahme ist hier eine Verbesserung)."],

    ["O01", "ecology", "Degradation natürlicher Ökosysteme", "Ökosystem-Degradation",
        "Schleichende Schädigung von Ökosystemen, ohne dass sie ganz zerstört werden.", "ab",
        "Die Schädigung nimmt ab, Ökosysteme erholen sich."],
    ["O02", "ecology", "Umwandlung natürlicher Ökosysteme (inkl. Abholzung)", "Ökosystem-Umwandlung",
        "Natürliche Flächen werden in andere Nutzungen umgewandelt, zum Beispiel durch Abholzung oder Erschließung.", "ab",
        "Es geht weniger natürliche Fläche verloren."],
    ["O03", "ecology", "Verlust von Arten- und genetischer Vielfalt", "Biodiversitätsverlust",
        "Rückgang der Zahl der Arten und der Vielfalt innerhalb der Arten.", "ab",
        "Der Verlust nimmt ab, die Vielfalt bleibt erhalten oder wächst."],
    ["O04", "ecology", "Übernutzung biologischer Ressourcen (inkl. Überweidung)", "Übernutzung Ressourcen",
        "Es wird mehr genutzt (Holz, Fisch, Weideland …), als nachwachsen kann.", "ab",
        "Die Nutzung nähert sich dem Nachwachsen an."],
    ["O05", "ecology", "Bodenerosion und -degradation", "Bodenerosion",
        "Abtrag und Qualitätsverlust des Bodens durch Wasser, Wind oder Nutzung.", "ab",
        "Der Bodenabtrag geht zurück."],
    ["O06", "ecology", "Bodenverdichtung", "Bodenverdichtung",
        "Zusammendrücken des Bodens, etwa durch schwere Maschinen oder starken Tritt, sodass Wasser und Luft schlechter eindringen.", "ab",
        "Die Verdichtung nimmt ab."],
    ["O07", "ecology", "Bodenversiegelung", "Bodenversiegelung",
        "Abdeckung des Bodens mit Beton, Asphalt oder Gebäuden.", "ab",
        "Es ist weniger Fläche versiegelt."],
    ["O08", "ecology", "Verlust der Bodenfruchtbarkeit", "Bodenfruchtbarkeit",
        "Abnahme der Fähigkeit des Bodens, Pflanzen mit Nährstoffen und Wasser zu versorgen.", "ab",
        "Die Fruchtbarkeit bleibt erhalten oder steigt."],
    ["O09", "ecology", "Versalzung und Alkalisierung", "Versalzung",
        "Anreicherung von Salzen oder basisch wirkenden Stoffen im Boden (Alkalisierung), zum Beispiel durch Bewässerung in trockenen Gebieten.", "ab",
        "Der Gehalt an Salzen und basischen Stoffen im Boden sinkt."],
    ["O10", "ecology", "Versauerung", "Versauerung",
        "Sinkender pH-Wert von Böden oder Gewässern durch Säureeinträge.", "ab",
        "Die Versauerung geht zurück."],
    ["O11", "ecology", "Überdüngung und Kontamination (inkl. Eutrophierung)", "Überdüngung",
        "Zu viele Nährstoffe oder Schadstoffe in Böden und Gewässern; Eutrophierung ist die Überversorgung mit Nährstoffen.", "ab",
        "Die Einträge nehmen ab."],
    ["O12", "ecology", "Süßwasserverknappung", "Süßwasserknappheit",
        "Zu wenig nutzbares Süßwasser für Menschen, Landwirtschaft und Natur.", "ab",
        "Die Knappheit nimmt ab."],
    ["O13", "ecology", "Absinken/Veränderung des Grundwasserspiegels", "Grundwasserspiegel",
        "Der Grundwasserspiegel sinkt oder verändert sich deutlich, zum Beispiel durch starke Entnahme.", "ab",
        "Der Grundwasserspiegel stabilisiert sich."],
    ["O14", "ecology", "Wasserverschmutzung", "Wasserverschmutzung",
        "Belastung von Flüssen, Seen, Meer und Grundwasser mit Schadstoffen.", "ab",
        "Die Belastung sinkt."],
    ["O15", "ecology", "Lokale Luftverschmutzung", "Luftverschmutzung",
        "Schadstoffe in der Luft vor Ort, zum Beispiel durch Verkehr, Industrie oder Heizen.", "ab",
        "Die Luft wird sauberer."],
    ["O16", "ecology", "Verschmutzung der Troposphäre", "Troposphärenbelastung",
        "Belastung der unteren Atmosphäre über größere Räume, zum Beispiel durch bodennahes Ozon.", "ab",
        "Die Belastung nimmt ab."],
    ["O17", "ecology", "Klimawandel und Treibhauseffekt", "Klimawandel",
        "Zunahme von Treibhausgasen und deren Folgen für das Klima.", "ab",
        "Der Ausstoß von Treibhausgasen sinkt, Folgen werden schwächer."],
    ["O18", "ecology", "Deposition und Akkumulation von Abfällen", "Abfälle",
        "Ablagerung und Anreicherung von Abfällen und Schadstoffen in der Umwelt.", "ab",
        "Es wird weniger Abfall abgelagert."],

    ["S01", "society", "Gesundheitsschäden durch Umweltbelastung", "Gesundheitsschäden",
        "Erkrankungen und Beschwerden, die durch Umweltbelastungen entstehen.", "ab",
        "Es gibt weniger umweltbedingte Gesundheitsschäden."],
    ["S02", "society", "Bevölkerungswachstum", "Bevölkerungswachstum",
        "Zunahme der Zahl der Menschen in der Region.", "offen", ""],
    ["S03", "society", "Migration und Landflucht", "Migration/Landflucht",
        "Wanderung von Menschen in die Region oder aus ihr heraus, vor allem vom Land in die Stadt.", "offen", ""],
    ["S04", "society", "Urbanisierung und Zersiedelung", "Urbanisierung",
        "Wachstum der Städte und Ausdehnung der Bebauung in die Landschaft.", "offen", ""],
    ["S05", "society", "Zwangsumsiedlungen", "Zwangsumsiedlungen",
        "Menschen müssen ihren Wohnort gegen ihren Willen verlassen.", "ab",
        "Es gibt weniger Zwangsumsiedlungen."],
    ["S06", "society", "Soziale Ausgrenzung und Konflikte", "Ausgrenzung, Konflikte",
        "Gruppen werden ausgeschlossen, oder es entstehen Streit und Konflikte in der Gesellschaft.", "ab",
        "Ausgrenzung und Konflikte nehmen ab."],
    ["S07", "society", "Verlust von Lebensgrundlagen", "Lebensgrundlagen",
        "Menschen verlieren Boden, Wasser, Arbeit oder anderes, wovon sie leben.", "ab",
        "Die Lebensgrundlagen bleiben gesichert oder werden besser."],
    ["S08", "society", "Ausbreitung westlicher Konsum- und Lebensstile", "Westliche Lebensstile",
        "Übernahme von Konsumgewohnheiten und Lebensweisen aus westlichen Industrieländern.", "offen", ""],
    ["S09", "society", "Mobilitätsbereitschaft", "Mobilitätsbereitschaft",
        "Bereitschaft und Möglichkeit der Menschen, für Arbeit, Freizeit oder Ausbildung weite Wege zurückzulegen.", "offen", ""],
    ["S10", "society", "Sensibilisierung für globale Probleme", "Sensibilisierung",
        "Wissen und Bewusstsein der Bevölkerung für globale Umwelt- und Entwicklungsprobleme.", "zu",
        "Das Bewusstsein nimmt zu (Zunahme ist hier eine Verbesserung)."]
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
