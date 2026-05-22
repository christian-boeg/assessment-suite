/* ============================================================
 * FEHLERDIAGNOSE · Demo-Daten (v0.2 — Assessment-tauglich)
 * ------------------------------------------------------------
 * Kontext: Heizungsanlage SHK (Gas-Brennwertkessel).
 *
 * Datenstruktur pro Defekt:
 *   id, title, customerReport, visibleSymptoms,
 *   rootCause (intern), correctSolution (StepId),
 *   stepResults: { stepId: { result, isUseful, leadsToSolution, coachNote } }
 *
 *   result      - Was der Spieler sieht (neutral, reine Daten)
 *   isUseful    - intern: war der Schritt diagnostisch wertvoll?
 *   leadsToSolution - intern: liefert dieser Schritt die Lösung?
 *   coachNote   - Didaktische Wertung (nur im Übungsmodus + Bewerter-Ansicht)
 *
 * Alle Daten frei erfunden.
 * ============================================================ */

/* ============================================================
 * DIAGNOSE-SCHRITTE (Werkzeugkasten)
 * Klicken kostet jetzt grundsätzlich Zeit und teils auch Geld.
 * ============================================================ */
const DIAGNOSTIC_STEPS = [
    // --- Sichtprüfung (kosten Zeit, kein Material) ---
    { id: 'sicht_kessel',     category: 'sicht',   label: 'Kessel sichtprüfen',                cost: 0,   time: 120  },
    { id: 'sicht_heizkreis',  category: 'sicht',   label: 'Heizkreis & Pumpe sichtprüfen',     cost: 0,   time: 180  },
    { id: 'sicht_ablauf',     category: 'sicht',   label: 'Kondensatablauf sichtprüfen',       cost: 0,   time: 90   },
    { id: 'sicht_abgas',      category: 'sicht',   label: 'Abgasweg sichtprüfen',              cost: 0,   time: 120  },

    // --- Werte ablesen / lesen (kosten Zeit) ---
    { id: 'fehlercode',       category: 'lesen',   label: 'Fehlercode am Display ablesen',     cost: 0,   time: 60   },
    { id: 'wasserdruck',      category: 'lesen',   label: 'Anlagendruck am Manometer ablesen', cost: 0,   time: 60   },
    { id: 'vorlauftemp',      category: 'lesen',   label: 'Vorlauftemperatur ablesen',         cost: 0,   time: 60   },
    { id: 'kunde_befragen',   category: 'lesen',   label: 'Kunden befragen (genauer)',         cost: 0,   time: 240  },

    // --- Messungen (Zeit + ggf. Verbrauchsmaterial) ---
    { id: 'mess_strom',       category: 'mess',    label: 'Stromversorgung Pumpe messen',      cost: 0,   time: 300  },
    { id: 'mess_gas',         category: 'mess',    label: 'Gasdurchsatz messen',               cost: 5,   time: 420  },
    { id: 'mess_abgas',       category: 'mess',    label: 'Abgasanalyse (CO2/O2)',             cost: 15,  time: 600  },
    { id: 'mess_durchfluss',  category: 'mess',    label: 'Durchfluss Heizkreis messen',       cost: 0,   time: 360  },

    // --- Eingriffe / Tauschen (Material + Zeit, immer teurer als Diagnose) ---
    { id: 'wasser_nachfuell', category: 'eingriff', label: 'Wasser nachfüllen',                cost: 8,   time: 480  },
    { id: 'entlueften',       category: 'eingriff', label: 'Heizkreis entlüften',              cost: 5,   time: 900  },
    { id: 'filter_reinigen',  category: 'eingriff', label: 'Schmutzfilter reinigen',           cost: 12,  time: 900  },
    { id: 'tausch_pumpe',     category: 'eingriff', label: 'Umwälzpumpe tauschen',             cost: 380, time: 2400 },
    { id: 'tausch_zuendung',  category: 'eingriff', label: 'Zündelektrode tauschen',           cost: 85,  time: 1200 },
    { id: 'tausch_sensor',    category: 'eingriff', label: 'Temperatursensor tauschen',        cost: 65,  time: 900  },
    { id: 'tausch_platine',   category: 'eingriff', label: 'Hauptplatine tauschen',            cost: 620, time: 1800 },
    { id: 'tausch_brenner',   category: 'eingriff', label: 'Brennerkammer reinigen/tauschen',  cost: 220, time: 3000 }
];

/* ============================================================
 * DEFEKT-SZENARIEN (5 Stück)
 * stepResults.result: rein deskriptiv, ohne Wertung
 * stepResults.coachNote: didaktische Einordnung (nur Übung/Bewerter)
 * ============================================================ */
const DEFECTS = [
    {
        id: 'D-01',
        title: 'Heizung startet nicht, Fehlercode F.22',
        customerReport: "Heute morgen ging die Heizung nicht mehr an. " +
                        "Am Display steht ein Fehlercode. Es ist seit einer " +
                        "Woche kalt in den Räumen.",
        visibleSymptoms: "Display zeigt Fehlercode F.22. " +
                         "Brenner startet nicht. Kessel ist kalt.",
        rootCause: "Wassermangel im Heizsystem (Druck unter 0,8 bar).",
        correctSolution: 'wasser_nachfuell',
        stepResults: {
            sicht_kessel:    { result: 'Kessel äußerlich unauffällig. Keine Leckage sichtbar.',                isUseful: true,  leadsToSolution: false, coachNote: 'Sichtprüfung sinnvoll, schließt Leckage aus.' },
            sicht_heizkreis: { result: 'Heizkreis und Pumpe äußerlich okay.',                                   isUseful: true,  leadsToSolution: false, coachNote: 'Sichtprüfung Heizkreis sinnvoll.' },
            sicht_ablauf:    { result: 'Kondensatablauf frei.',                                                 isUseful: false, leadsToSolution: false, coachNote: 'Bei F.22 nicht primär relevant.' },
            sicht_abgas:     { result: 'Abgasweg ohne Auffälligkeit.',                                          isUseful: false, leadsToSolution: false, coachNote: 'Bei F.22 nicht primär relevant.' },
            fehlercode:      { result: 'F.22.',                                                                  isUseful: true,  leadsToSolution: false, coachNote: 'F.22 in der Herstellerdoku: Wassermangel.' },
            wasserdruck:     { result: 'Manometer: 0,4 bar.',                                                    isUseful: true,  leadsToSolution: true,  coachNote: 'KERN-DIAGNOSE: 0,4 bar liegt unter Mindestdruck (Soll 1,2-1,8 bar).' },
            vorlauftemp:     { result: 'Vorlauf 22°C.',                                                          isUseful: false, leadsToSolution: false, coachNote: 'Trivial — Anlage steht ja.' },
            kunde_befragen:  { result: 'Kunde: "War im Sommer schon mal so, da wurde Wasser nachgefüllt."',     isUseful: true,  leadsToSolution: false, coachNote: 'Wichtiger Hinweis auf wiederkehrenden Druckverlust.' },
            mess_strom:      { result: 'Pumpe steht (Brenner aus). Stromversorgung 230V.',                       isUseful: false, leadsToSolution: false, coachNote: 'Pumpe steht, weil Brenner aus — nicht andersherum.' },
            mess_gas:        { result: 'Gasdruck okay.',                                                         isUseful: false, leadsToSolution: false, coachNote: 'Aufwendig, hier ohne Erkenntnisgewinn.' },
            mess_abgas:      { result: 'Brenner startet nicht, Messung nicht möglich.',                          isUseful: false, leadsToSolution: false, coachNote: 'Hier sinnlos und teuer.' },
            mess_durchfluss: { result: 'Kein Durchfluss messbar.',                                               isUseful: false, leadsToSolution: false, coachNote: 'Konsequenz, nicht Ursache.' },
            wasser_nachfuell:{ result: 'Wasser auf 1,5 bar nachgefüllt, Anlage entlüftet. Brenner startet.',     isUseful: true,  leadsToSolution: true,  coachNote: 'KORREKTE LÖSUNG.' },
            entlueften:      { result: 'Entlüftet. Druck weiterhin niedrig.',                                    isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme bei Wassermangel.' },
            filter_reinigen: { result: 'Filter sauber.',                                                         isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            tausch_pumpe:    { result: 'Neue Pumpe eingebaut. Brenner startet trotzdem nicht.',                  isUseful: false, leadsToSolution: false, coachNote: '380 € verbrannt für unnötigen Tausch.' },
            tausch_zuendung: { result: 'Neue Zündelektrode eingebaut. Brenner startet trotzdem nicht.',          isUseful: false, leadsToSolution: false, coachNote: '85 € verbrannt für unnötigen Tausch.' },
            tausch_sensor:   { result: 'Sensor getauscht. Brenner startet trotzdem nicht.',                      isUseful: false, leadsToSolution: false, coachNote: '65 € verbrannt für unnötigen Tausch.' },
            tausch_platine:  { result: 'Platine getauscht. Brenner startet trotzdem nicht.',                     isUseful: false, leadsToSolution: false, coachNote: '620 € verbrannt — schwerwiegende Fehleinschätzung.' },
            tausch_brenner:  { result: 'Brennerkammer gereinigt. Brenner startet trotzdem nicht.',               isUseful: false, leadsToSolution: false, coachNote: '220 € verbrannt für unnötigen Eingriff.' }
        }
    },
    {
        id: 'D-02',
        title: 'Heizung läuft, Wohnung wird trotzdem nicht warm',
        customerReport: "Die Heizung läuft, aber meine Wohnung wird einfach " +
                        "nicht richtig warm. Im Bad warm, im Wohnzimmer kalt. " +
                        "Geht seit ein paar Wochen so.",
        visibleSymptoms: "Kessel läuft normal, Vorlauf 65°C. Heizkörper Wohnzimmer ungleichmäßig warm.",
        rootCause: "Heizkörper/Heizkreis verluftet.",
        correctSolution: 'entlueften',
        stepResults: {
            sicht_kessel:    { result: 'Kessel läuft, Brennflamme stabil.',                                       isUseful: false, leadsToSolution: false, coachNote: 'Kessel ist nicht das Problem.' },
            sicht_heizkreis: { result: 'Heizkörper im Wohnzimmer oben warm, unten kalt.',                          isUseful: true,  leadsToSolution: true,  coachNote: 'KERN-BEFUND: Klassisches Luft-Symptom.' },
            sicht_ablauf:    { result: 'Kondensatablauf frei.',                                                    isUseful: false, leadsToSolution: false, coachNote: 'Hier nicht relevant.' },
            sicht_abgas:     { result: 'Abgasweg ohne Auffälligkeit.',                                             isUseful: false, leadsToSolution: false, coachNote: 'Hier nicht relevant.' },
            fehlercode:      { result: 'Kein Fehlercode aktiv.',                                                   isUseful: true,  leadsToSolution: false, coachNote: 'Wichtige Info: kein elektronisches Problem.' },
            wasserdruck:     { result: 'Anlagendruck 1,3 bar.',                                                    isUseful: true,  leadsToSolution: false, coachNote: 'Druck im Soll, also keine Wassermangelsache.' },
            vorlauftemp:     { result: 'Vorlauf 65°C, Rücklauf 62°C.',                                             isUseful: true,  leadsToSolution: false, coachNote: 'Spreizung von nur 3K — viel zu klein. Indiz für Durchflussstörung.' },
            kunde_befragen:  { result: 'Kunde: "Habe die Heizkörper noch nie entlüftet. Glucker-Geräusche manchmal."', isUseful: true, leadsToSolution: true, coachNote: 'Klarer Hinweis auf Luft im System.' },
            mess_strom:      { result: 'Pumpe läuft mit 230V.',                                                    isUseful: false, leadsToSolution: false, coachNote: 'Pumpe läuft ja, Strommessung erspart sich.' },
            mess_gas:        { result: 'Gasdurchsatz okay.',                                                       isUseful: false, leadsToSolution: false, coachNote: '5 € + 7 min für nichts.' },
            mess_abgas:      { result: 'Abgaswerte im Normbereich.',                                               isUseful: false, leadsToSolution: false, coachNote: '15 € + 10 min für irrelevante Information.' },
            mess_durchfluss: { result: 'Durchfluss reduziert (ca. 40% Soll).',                                     isUseful: true,  leadsToSolution: false, coachNote: 'Bestätigt Durchflussproblem.' },
            wasser_nachfuell:{ result: 'Nachgefüllt. Symptom bleibt.',                                             isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme — Druck war ja okay.' },
            entlueften:      { result: 'Heizkreis entlüftet, viel Luft entwichen. Spreizung normalisiert.',       isUseful: true,  leadsToSolution: true,  coachNote: 'KORREKTE LÖSUNG.' },
            filter_reinigen: { result: 'Filter leicht verschmutzt, gereinigt. Symptom bleibt.',                    isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme — gut gemeint, aber nicht das Problem.' },
            tausch_pumpe:    { result: 'Neue Pumpe eingebaut. Symptom bleibt.',                                    isUseful: false, leadsToSolution: false, coachNote: '380 € verbrannt — die Pumpe war nicht defekt.' },
            tausch_zuendung: { result: 'Elektrode getauscht. Symptom bleibt.',                                     isUseful: false, leadsToSolution: false, coachNote: '85 € verbrannt — Brenner war nicht das Problem.' },
            tausch_sensor:   { result: 'Sensor getauscht. Symptom bleibt.',                                        isUseful: false, leadsToSolution: false, coachNote: '65 € verbrannt — nicht das Problem.' },
            tausch_platine:  { result: 'Platine getauscht. Symptom bleibt.',                                       isUseful: false, leadsToSolution: false, coachNote: '620 € verbrannt — schwerwiegende Fehleinschätzung.' },
            tausch_brenner:  { result: 'Brenner gereinigt. Symptom bleibt.',                                       isUseful: false, leadsToSolution: false, coachNote: '220 € verbrannt für unnötigen Eingriff.' }
        }
    },
    {
        id: 'D-03',
        title: 'Brennerstörung, keine Zündung',
        customerReport: "Heute morgen ist die Heizung ausgegangen. Display blinkt rot. " +
                        "Wir hören kein Brenner-Klacken mehr beim Einschalten.",
        visibleSymptoms: "Display zeigt F.28. Wasserdruck okay. " +
                         "Brenner versucht zu zünden, gibt aber nach 3 Versuchen auf.",
        rootCause: "Verschlissene Zündelektrode.",
        correctSolution: 'tausch_zuendung',
        stepResults: {
            sicht_kessel:    { result: 'Brennkammer einsehbar. Zündelektrode verrußt, sichtbar abgenutzt.',       isUseful: true,  leadsToSolution: true,  coachNote: 'KERN-BEFUND: visueller Verschleiß der Elektrode.' },
            sicht_heizkreis: { result: 'Heizkreis okay.',                                                          isUseful: false, leadsToSolution: false, coachNote: 'Heizkreis ist nicht das Problem.' },
            sicht_ablauf:    { result: 'Kondensatablauf frei.',                                                    isUseful: false, leadsToSolution: false, coachNote: 'Nicht relevant.' },
            sicht_abgas:     { result: 'Abgasweg okay, kein Rußbelag.',                                            isUseful: false, leadsToSolution: false, coachNote: 'Abgasseite ist nicht das Problem.' },
            fehlercode:      { result: 'F.28.',                                                                    isUseful: true,  leadsToSolution: true,  coachNote: 'F.28 in der Doku = Zündung scheitert nach 3 Versuchen.' },
            wasserdruck:     { result: '1,4 bar.',                                                                 isUseful: false, leadsToSolution: false, coachNote: 'Druck okay — nicht das Problem.' },
            vorlauftemp:     { result: 'Anlage kalt, Brenner aus.',                                                isUseful: false, leadsToSolution: false, coachNote: 'Brenner aus, also kalt — trivial.' },
            kunde_befragen:  { result: 'Kunde: "Letzte Wartung 5 Jahre her."',                                     isUseful: true,  leadsToSolution: false, coachNote: 'Hinweis auf Verschleiß durch fehlende Wartung.' },
            mess_strom:      { result: 'Stromversorgung Brenner okay.',                                            isUseful: false, leadsToSolution: false, coachNote: 'Brenner bekommt Strom, Problem liegt anderswo.' },
            mess_gas:        { result: 'Gasdruck am Brenner okay.',                                                isUseful: true,  leadsToSolution: false, coachNote: 'Schließt Gas-Versorgungsproblem aus.' },
            mess_abgas:      { result: 'Messung nicht möglich, Brenner zündet nicht durchgehend.',                 isUseful: false, leadsToSolution: false, coachNote: '15 € verbrannt, war eh nicht messbar.' },
            mess_durchfluss: { result: 'Wasserseitig in Ordnung.',                                                 isUseful: false, leadsToSolution: false, coachNote: 'Wasser ist nicht das Problem.' },
            wasser_nachfuell:{ result: 'Druck war im Soll, Aktion ohne Effekt.',                                   isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            entlueften:      { result: 'Entlüftet. Brenner zündet trotzdem nicht.',                                isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            filter_reinigen: { result: 'Filter sauber. Symptom bleibt.',                                           isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            tausch_pumpe:    { result: 'Pumpe getauscht. Brenner zündet trotzdem nicht.',                          isUseful: false, leadsToSolution: false, coachNote: '380 € verbrannt — Pumpe war nicht defekt.' },
            tausch_zuendung: { result: 'Neue Zündelektrode eingebaut. Brenner zündet zuverlässig.',                isUseful: true,  leadsToSolution: true,  coachNote: 'KORREKTE LÖSUNG.' },
            tausch_sensor:   { result: 'Sensor getauscht. Symptom bleibt.',                                        isUseful: false, leadsToSolution: false, coachNote: '65 € verbrannt — nicht das Problem.' },
            tausch_platine:  { result: 'Platine getauscht. Symptom bleibt.',                                       isUseful: false, leadsToSolution: false, coachNote: '620 € verbrannt — schwerwiegende Fehleinschätzung.' },
            tausch_brenner:  { result: 'Brennerkammer gereinigt. Symptom kurzzeitig besser, kehrt zurück.',        isUseful: false, leadsToSolution: false, coachNote: '220 € verbrannt — falsche Diagnose.' }
        }
    },
    {
        id: 'D-04',
        title: 'Heizung läuft, aber Pumpe macht Geräusche',
        customerReport: "Die Heizung wärmt zwar, aber sie macht seit ein paar Tagen " +
                        "ein lautes Brummen und Klopfen. Hört man bis in den Wohnraum.",
        visibleSymptoms: "Kessel läuft, Umwälzpumpe brummt deutlich hörbar.",
        rootCause: "Schmutz/Magnetit-Schlamm im Heizkreis blockiert die Pumpe teilweise.",
        correctSolution: 'filter_reinigen',
        stepResults: {
            sicht_kessel:    { result: 'Kessel läuft normal.',                                                     isUseful: false, leadsToSolution: false, coachNote: 'Kessel selbst ist nicht das Problem.' },
            sicht_heizkreis: { result: 'Pumpe brummt deutlich, Schmutzfilter sichtbar vor Pumpe.',                 isUseful: true,  leadsToSolution: true,  coachNote: 'KERN-BEFUND: Filter im Strömungsweg, naheliegend ihn zu prüfen.' },
            sicht_ablauf:    { result: 'Kondensatablauf frei.',                                                    isUseful: false, leadsToSolution: false, coachNote: 'Nicht relevant.' },
            sicht_abgas:     { result: 'Abgasweg ohne Auffälligkeit.',                                             isUseful: false, leadsToSolution: false, coachNote: 'Nicht relevant.' },
            fehlercode:      { result: 'Kein Fehlercode aktiv.',                                                   isUseful: false, leadsToSolution: false, coachNote: 'Kein Fehlercode — mechanisches Problem.' },
            wasserdruck:     { result: '1,4 bar.',                                                                 isUseful: false, leadsToSolution: false, coachNote: 'Druck okay.' },
            vorlauftemp:     { result: 'Vorlauf 60°C.',                                                            isUseful: false, leadsToSolution: false, coachNote: 'Temperatur okay.' },
            kunde_befragen:  { result: 'Kunde: "Anlage ist 12 Jahre alt, noch nie gespült worden."',               isUseful: true,  leadsToSolution: true,  coachNote: 'Klarer Hinweis auf Verschmutzung im Heizkreis.' },
            mess_strom:      { result: 'Pumpe bekommt 230V, läuft mit voller Leistung.',                           isUseful: true,  leadsToSolution: false, coachNote: 'Pumpe ist elektrisch okay, mechanisches Problem.' },
            mess_gas:        { result: 'Gasdurchsatz okay.',                                                       isUseful: false, leadsToSolution: false, coachNote: '5 € + 7 min für irrelevante Information.' },
            mess_abgas:      { result: 'Abgaswerte normal.',                                                       isUseful: false, leadsToSolution: false, coachNote: '15 € verbrannt.' },
            mess_durchfluss: { result: 'Durchfluss reduziert (ca. 60% Soll).',                                     isUseful: true,  leadsToSolution: false, coachNote: 'Bestätigt: Durchflussstörung trotz laufender Pumpe.' },
            wasser_nachfuell:{ result: 'Druck schon okay, Aktion ohne Effekt.',                                    isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            entlueften:      { result: 'Wenig Luft entwichen, Brummen bleibt.',                                    isUseful: false, leadsToSolution: false, coachNote: 'Luft war nicht das Problem.' },
            filter_reinigen: { result: 'Filter stark verschlammt (Magnetit). Gereinigt, Pumpe läuft ruhig.',       isUseful: true,  leadsToSolution: true,  coachNote: 'KORREKTE LÖSUNG.' },
            tausch_pumpe:    { result: 'Neue Pumpe brummt nach kurzer Zeit auch.',                                 isUseful: false, leadsToSolution: false, coachNote: '380 € verbrannt — die alte Pumpe war okay, der Schmutz blieb.' },
            tausch_zuendung: { result: 'Brenner war nicht das Problem.',                                           isUseful: false, leadsToSolution: false, coachNote: '85 € verbrannt — falsche Diagnose.' },
            tausch_sensor:   { result: 'Sensor war nicht das Problem.',                                            isUseful: false, leadsToSolution: false, coachNote: '65 € verbrannt — falsche Diagnose.' },
            tausch_platine:  { result: 'Platine getauscht. Symptom bleibt.',                                       isUseful: false, leadsToSolution: false, coachNote: '620 € verbrannt — schwerwiegende Fehleinschätzung.' },
            tausch_brenner:  { result: 'Brenner war nicht das Problem.',                                           isUseful: false, leadsToSolution: false, coachNote: '220 € verbrannt — falsche Diagnose.' }
        }
    },
    {
        id: 'D-05',
        title: 'Heizung taktet ständig (Brenner an/aus)',
        customerReport: "Unsere Heizung schaltet sich alle paar Minuten ein und " +
                        "wieder aus, den ganzen Tag. Letzte Gasrechnung war doppelt so hoch.",
        visibleSymptoms: "Brenner zündet, läuft 90 Sekunden, schaltet ab. Wartet 3 Minuten, zündet wieder.",
        rootCause: "Defekter Vorlauf-Temperatursensor meldet falsche Werte.",
        correctSolution: 'tausch_sensor',
        stepResults: {
            sicht_kessel:    { result: 'Kessel sieht okay aus, Brenner zündet.',                                   isUseful: false, leadsToSolution: false, coachNote: 'Kessel mechanisch okay.' },
            sicht_heizkreis: { result: 'Heizkreis und Pumpe äußerlich okay.',                                      isUseful: false, leadsToSolution: false, coachNote: 'Heizkreis nicht das Problem.' },
            sicht_ablauf:    { result: 'Kondensatablauf frei.',                                                    isUseful: false, leadsToSolution: false, coachNote: 'Nicht relevant.' },
            sicht_abgas:     { result: 'Abgasweg ohne Auffälligkeit.',                                             isUseful: false, leadsToSolution: false, coachNote: 'Nicht relevant.' },
            fehlercode:      { result: 'Warnung im Log: "Sensorwert sprunghaft" — aber kein harter Fehlercode.',   isUseful: true,  leadsToSolution: true,  coachNote: 'KERN-BEFUND: Sensor-Warnung im Logbuch, oft übersehen.' },
            wasserdruck:     { result: '1,5 bar.',                                                                 isUseful: false, leadsToSolution: false, coachNote: 'Druck okay.' },
            vorlauftemp:     { result: 'Display zeigt 95°C. Rohr nach Vorlauf nur lauwarm.',                       isUseful: true,  leadsToSolution: true,  coachNote: 'KERN-BEFUND: Diskrepanz zwischen Anzeige und Realität — Sensor sendet Mist.' },
            kunde_befragen:  { result: 'Kunde: "Im Sommer war alles okay, seit Heizperiode taktet sie."',          isUseful: true,  leadsToSolution: false, coachNote: 'Symptom temperaturabhängig — Sensor-Verdacht.' },
            mess_strom:      { result: 'Pumpe bekommt Strom.',                                                     isUseful: false, leadsToSolution: false, coachNote: 'Elektrik okay.' },
            mess_gas:        { result: 'Gasdurchsatz okay während Brennphase.',                                    isUseful: false, leadsToSolution: false, coachNote: '5 € + 7 min für nichts.' },
            mess_abgas:      { result: 'Abgaswerte normal während kurzer Brennphase.',                             isUseful: false, leadsToSolution: false, coachNote: '15 € verbrannt.' },
            mess_durchfluss: { result: 'Durchfluss schwankt stark.',                                               isUseful: true,  leadsToSolution: false, coachNote: 'Konsequenz des Taktens, nicht Ursache.' },
            wasser_nachfuell:{ result: 'Druck schon okay, Aktion ohne Effekt.',                                    isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            entlueften:      { result: 'Wenig Luft drin, Takten bleibt.',                                          isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            filter_reinigen: { result: 'Filter okay. Takten bleibt.',                                              isUseful: false, leadsToSolution: false, coachNote: 'Falsche Maßnahme.' },
            tausch_pumpe:    { result: 'Neue Pumpe. Takten bleibt.',                                               isUseful: false, leadsToSolution: false, coachNote: '380 € verbrannt — Pumpe war nicht das Problem.' },
            tausch_zuendung: { result: 'Zündung war nicht das Problem.',                                           isUseful: false, leadsToSolution: false, coachNote: '85 € verbrannt — falsche Diagnose.' },
            tausch_sensor:   { result: 'Neuer Temperatursensor eingebaut. Vorlaufanzeige plausibel, Takten beendet.', isUseful: true, leadsToSolution: true, coachNote: 'KORREKTE LÖSUNG.' },
            tausch_platine:  { result: 'Platine getauscht. Takten bleibt.',                                        isUseful: false, leadsToSolution: false, coachNote: '620 € verbrannt — schwerwiegende Fehleinschätzung.' },
            tausch_brenner:  { result: 'Brenner gereinigt. Takten bleibt.',                                        isUseful: false, leadsToSolution: false, coachNote: '220 € verbrannt — falsche Diagnose.' }
        }
    }
];

/* ============================================================
 * KONFIGURATION
 * ============================================================ */
const FD_CONFIG = {
    ROUNDS_PER_ASSESSMENT: 3,
    PRACTICE_DEFECT_ID: 'D-01',
    TIME_BUDGET_PER_DEFECT: 1200
};
