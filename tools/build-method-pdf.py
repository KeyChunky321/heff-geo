# Erzeugt downloads/HEFF-Methodik-Beispiel-Phuket.pdf (benötigt reportlab und die DejaVu-Schriften).
# Ohne Argument entstehen alle drei Sprachfassungen, sonst: de, en oder es.
import json, subprocess, sys
if len(sys.argv) < 2:
    for code in ("de", "en", "es"):
        subprocess.run([sys.executable, __file__, code], check=True)
    sys.exit()
LANG = sys.argv[1]
TEXTS = json.load(open("tools/method-pdf-texts.json", encoding="utf-8"))
def tr(text):
    return TEXTS[text][("en", "es").index(LANG)] if LANG != "de" and text in TEXTS else text
FILE = {"de": "HEFF-Methodik-Beispiel-Phuket", "en": "HEFF-Methodology-Example-Phuket", "es": "HEFF-Ejemplo-Phuket"}[LANG]
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

for n, f in (("R", "DejaVuSans"), ("B", "DejaVuSans-Bold")):
    pdfmetrics.registerFont(TTFont(n, f"/usr/share/fonts/truetype/dejavu/{f}.ttf"))
pdfmetrics.registerFontFamily("R", normal="R", bold="B", italic="R", boldItalic="B")
S = getSampleStyleSheet()
for k in ("Title", "Heading2", "BodyText", "Bullet"):
    S[k].fontName = "B" if k in ("Title", "Heading2") else "R"
small = S["BodyText"].clone("small", fontSize=8, leading=10.5)
story = []
P = lambda t, s="BodyText": story.append(Paragraph(tr(t), S[s]))
H = lambda t: P(t, "Heading2")
L = lambda items: [story.append(Paragraph(tr(t), S["Bullet"], bulletText="•")) for t in items]

def table(rows, widths):
    t = Table([[Paragraph(tr(str(c)), small) for c in r] for r in rows], colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([("GRID", (0,0), (-1,-1), .4, colors.HexColor("#CCCCCC")),
        ("BACKGROUND", (0,0), (-1,0), colors.HexColor("#DCE7F3")), ("VALIGN", (0,0), (-1,-1), "TOP")]))
    story.extend([Spacer(1, 6), t, Spacer(1, 6)])

P("HEFF-Modell: Methodik und Vorgehen am Beispiel Phuket", "Title")
P("Die Zahlen stammen aus öffentlich zugänglichen Quellen (Abruf 21.12.2026). Die Bewertungen sind ein <b>begründeter Vorschlag</b>, keine Musterlösung. Wer andere Belege findet, darf und soll anders bewerten.")
H("1. Die Methodik kurz")
L(["3 Dimensionen (Ökonomie, Ökologie, Soziales) mit je 5 Kriterien.",
   "Bewertet wird die <b>Veränderung</b> vom Ausgangsjahr zum Untersuchungsjahr von −5 (starke Verschlechterung) über 0 (keine Veränderung) bis +5 (starke Verbesserung).",
   "„Nicht bewertet“ ist etwas anderes als 0: Es fehlt ein Urteil.",
   "Der Wert einer Dimension ist der Mittelwert ihrer bewerteten Kriterien. Die ausführliche Skala steht auf der Seite „Methodik“."])
H("2. Vorgeschlagene Herangehensweise")
L(["<b>Frage festlegen:</b> Ort, Zeitraum und Blickwinkel (hier: Insel Phuket, 1990 bis 2025).",
   "<b>Ausgangszustand beschreiben,</b> bevor du den heutigen Zustand bewertest.",
   "<b>Belege je Kriterium sammeln:</b> möglichst amtliche Daten, dazu Forschung und Berichte. Quelle und Jahr notieren.",
   "<b>Ursache prüfen:</b> Liegt es am Tourismus oder auch an anderem (Bevölkerungswachstum, Klimawandel, Tsunami 2004, Pandemie)?",
   "<b>Wert vergeben und begründen:</b> „Ich vergebe …, weil … Dagegen spricht …“.",
   "<b>Datenlage ehrlich angeben,</b> Ergebnis deuten und Zielkonflikte benennen."])
H("3. Phuket: Ausgangslage und Entwicklung")
P("Phuket lebte lange vor allem vom Zinnabbau und vom Kautschuk. Der Tourismus wuchs zuerst an der Westküste (Patong, Kata, Karon).")
table([["Kennzahl", "Wert", "Quelle"],
  ["Gäste um 1990", "rund 500.000 (schwach belegt, bitte nachprüfen)", "Aster of Asia (Immobilienblog)"],
  ["Gäste 2000 → 2016", "3 Mio. → 12 Mio.", "Prince of Songkla University, kb.psu.ac.th"],
  ["Gäste 2024", "13,1 Mio.; 497 Mrd. Baht Einnahmen", "The Thaiger nach Bangkok Post"],
  ["Abfall", "rund 1.000 t pro Tag, etwa 10 % recycelt", "Chiang Rai Times (zitiert ein Video)"],
  ["Wasser", "Abschaltungen in Patong; ein Stausee bei 27 %", "Chiang Rai Times"]], [100, 210, 170])
P("Die Zählweisen der Quellen können abweichen. Vergleiche Zahlen deshalb nur vorsichtig.")
H("4. Bewertungsvorschlag 1990 → 2025")
data = {"Ökonomie": [("Beschäftigung",4,"Viele neue Arbeitsplätze; teils saisonal.","mittel"),
 ("Regionale Wertschöpfung und Kapitalabfluss",2,"Sehr hohe Einnahmen; ein Teil fließt an externe Unternehmen ab.","mittel"),
 ("Wirtschaftsstruktur und Diversifizierung",-3,"Starke Abhängigkeit vom Tourismus (Pandemie).","mittel"),
 ("Infrastruktur und Investitionen",2,"Flughafen und Angebot ausgebaut; Straßen, Wasser, Abfall überlastet.","mittel"),
 ("Preis- und Einkommensentwicklung",0,"Höhere Einkommen, aber auch höhere Mieten; Gesamtwirkung unklar.","schwach")],
 "Ökologie": [("Ökosysteme und Biodiversität",-3,"Druck auf Korallen und Mangroven; nicht nur durch Tourismus.","mittel"),
 ("Flächennutzung und Landschaft",-4,"Starke Bebauung, vor allem an Küsten.","mittel"),
 ("Ressourcenverbrauch",-4,"Wasserknappheit in der Trockenzeit.","mittel"),
 ("Umweltverschmutzung",-4,"Große Abfallmengen, wenig Recycling.","mittel"),
 ("Klima und Treibhausgasemissionen",-3,"Mehr Flüge und Verkehr; keine Emissionszeitreihe geprüft.","schwach")],
 "Soziales": [("Lebensqualität und Sicherheit",-1,"Mehr Angebote, aber Stau und Versorgungsprobleme.","mittel"),
 ("Kulturelle Identität und Kulturerbe",-1,"Kommerzialisierung; zugleich Interesse an der Altstadt.","schwach"),
 ("Interkultureller Austausch",2,"Viele Begegnungen, oft aber oberflächlich.","schwach"),
 ("Soziale Gerechtigkeit und Arbeitsbedingungen",-1,"Gewinne ungleich verteilt.","schwach"),
 ("Sozialer Zusammenhalt",-2,"Steigende Wohnkosten und Unmut.","schwach")]}
means = []
for dim, rows in data.items():
    m = sum(r[1] for r in rows)/len(rows); means.append((dim, m))
    table([[dim, "Wert", "Begründung", "Datenlage"]] + [list((a, f"{b:+d}" if b else "0", c, d)) for a,b,c,d in rows], [135, 35, 240, 70])
H("5. Ergebnis deuten")
P(tr("Mittelwerte: ") + ", ".join(f"{tr(d)} {m:+.1f}".replace(".", "." if LANG == "en" else ",") for d, m in means) + ".")
P("Der zentrale Zielkonflikt: Der wirtschaftliche Gewinn steht deutlichen ökologischen Belastungen gegenüber. Ein Mittelwert von null kann starke Gegensätze verdecken. Schau deshalb immer auf die Einzelkriterien.")
L(["Welche Bewertung mit „schwacher“ Datenlage würdest du zuerst nachrecherchieren?",
   "Wer profitiert, wer trägt die Kosten?",
   "Welche Maßnahme würde das schwächste Kriterium verbessern?"])
H("Quellen")
for u in ["https://asterofasia.com/blog/phuket-history-tourism-infrastructure-real-estate-evolution-tg1381.md",
 "https://kb.psu.ac.th/items/22f661e9-473a-4787-8c18-426b47cfff78",
 "https://thethaiger.com/news/phuket/tourist-surge-in-phuket-drives-revenue-into-the-billions",
 "https://www.chiangraitimes.com/phuket/phukets-overtourism-crisis/",
 "https://publications.opecfund.org/view/807498259/10/ (Abfluss, Ungleichheit, Korallen)",
 "https://www.thephuketnews.com/step-by-step-the-massification-of-phuket-93975.php",
 "https://www.fao.org/4/ag124e/AG124E11.htm (Mangroven in Thailand)",
 "https://thethaiger.com/thai-life/phuket-history-tin-tourism"]:
    story.append(Paragraph(tr(u), small))
SimpleDocTemplate(f"downloads/{FILE}.pdf", title=tr("HEFF: Methodik am Beispiel Phuket"),
                  leftMargin=55, rightMargin=55).build(story)
