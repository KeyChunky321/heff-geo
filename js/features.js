// Schalter für Funktionen, die im Code vorhanden, aber (noch) nicht öffentlich sichtbar sind.
//
// Individualmodell (individual.html und Ordner js/individual/):
//   false = nicht in der Navigation, Seite nicht aufrufbar (leitet auf das Standardmodell um).
//   true  = wieder aktiv. Zum Wiedereinschalten genügt es, diesen Wert auf true zu setzen.
//           Der gesamte Quellcode des Individualmodells ist unverändert erhalten.
//
// Weitere Schritte beim Wiedereinschalten: siehe readme.md, Abschnitt „Individualmodell (ausgeschaltet, aber vollständig erhalten)“.

export const FEATURES = {
    individualModel: false
};
