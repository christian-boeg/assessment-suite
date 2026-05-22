/* ============================================================
 * TIMING · Zeit-KPI-Berechnung
 * ------------------------------------------------------------
 * Industrielle Zeitwerte für die Kommissionierung:
 *   - Gehgeschwindigkeit: 7 km/h = 1,944 m/s
 *   - Stellplatz-Abstand: 0,85 m (80 cm Palettenbreite + 5 cm Spalt)
 *   - Anlauf-/Anhaltezeit: 0,4 s pro Bewegungs-Aktion
 *   - Pickzeit: 2,5 s pro Karton (Greifen + Ablegen)
 *
 * Diese Werte sind Industrie-orientierte Schätzwerte für die
 * Demo. Eine produktive Version würde MTM- oder REFA-Zeitwerte
 * verwenden.
 * ============================================================ */

const TIMING = {
    // Gehgeschwindigkeit in m/s (7 km/h)
    WALK_SPEED_MS: 7 * 1000 / 3600,            // = 1,9444 m/s

    // Abstand zwischen zwei Stellplatzmitten (80 cm Palette + 5 cm Spalt)
    SLOT_DISTANCE_M: 0.85,

    // Fester Aufwand pro Bewegungs-Aktion (Beschleunigen + Bremsen)
    MOVE_OVERHEAD_S: 0.4,

    // Zeit pro Karton: Greifen + Heben + Ablegen
    PICK_TIME_PER_CARTON_S: 2.5,

    // Zeit für einen Palettentausch (Hubwagen umsetzen)
    SWAP_TIME_S: 8.0,

    // Realismus-Faktor für die Soll-Zeit:
    // Eine reine MTM-Idealzeit (Lager-Profi mit Hubwagen) wäre für einen
    // GUI-Spieler unerreichbar. Faktor 3,0 entspricht "guter Klick-Spieler".
    GUI_REALISM_FACTOR: 3.0,

    // Schwellen für Kartons/h
    CARTONS_PER_HOUR_PRO: 350,        // ab hier: Profi
    CARTONS_PER_HOUR_SOLID: 250,      // ab hier: solide
    CARTONS_PER_HOUR_TRAIN: 150,      // ab hier: Einarbeitung
                                       // darunter: zu langsam

    // Gewichtung im Gesamtscore (Summe muss 1.0 sein)
    SCORE_WEIGHT_ACCURACY: 0.6,
    SCORE_WEIGHT_EFFICIENCY: 0.4
};

/* ============================================================
 * BERECHNUNGEN
 * ============================================================ */

/* Gehzeit für eine Bewegung von Position A nach Position B (in Sekunden).
 * Positionen sind 1..21 (Position 1 = Leerpaletten-Station).
 * Beinhaltet konstanten Bewegungs-Overhead, der nur einmal pro Aktion zählt. */
function calculateWalkTime(fromPosition, toPosition) {
    const slots = Math.abs(toPosition - fromPosition);
    if (slots === 0) return 0;
    const distance = slots * TIMING.SLOT_DISTANCE_M;
    return (distance / TIMING.WALK_SPEED_MS) + TIMING.MOVE_OVERHEAD_S;
}

/* Pickzeit für N Kartons in Sekunden. */
function calculatePickTime(quantity) {
    return quantity * TIMING.PICK_TIME_PER_CARTON_S;
}

/* Soll-Zeit für eine perfekte Bearbeitung des Auftrags.
 * Annahme: Spieler kennt die Positionen und läuft auf der kürzesten
 * monoton steigenden Route vom Anfang bis zum letzten benötigten Slot,
 * pickt unterwegs alle benötigten Kartons.
 *
 * Hinweis: Die MTM-Idealzeit wird mit einem Realismus-Faktor multipliziert,
 * der die Eigenheiten der Klick-Bedienung berücksichtigt (Modal öffnen,
 * Menge eingeben, Klick bestätigen). Ohne Aufschlag wäre die Soll-Zeit
 * für einen GUI-Spieler praktisch unerreichbar.
 *
 * Faktor 3.0 entspricht etwa: Spieler mit Routine schafft 80–90 % Effizienz. */
function calculateOptimalTime(order, palletLayout) {
    if (!order || !order.items.length) return 0;

    const slotsNeeded = [];
    let totalCartonsNeeded = 0;
    for (const item of order.items) {
        const pallet = palletLayout.find(p => p.articleNumber === item.articleNumber);
        if (pallet) {
            slotsNeeded.push(pallet.position);
            totalCartonsNeeded += item.requiredCartons;
        }
    }
    if (!slotsNeeded.length) return 0;

    // Spieler startet in Block 1 (Mitte = Position 2)
    const startPosition = 2;
    const minSlot = Math.min(...slotsNeeded, startPosition);
    const maxSlot = Math.max(...slotsNeeded, startPosition);
    const totalSlotsTraveled = maxSlot - minSlot;
    const totalDistance = totalSlotsTraveled * TIMING.SLOT_DISTANCE_M;

    const walkTime =
        (totalDistance / TIMING.WALK_SPEED_MS)
        + (slotsNeeded.length * TIMING.MOVE_OVERHEAD_S);

    const pickTime = calculatePickTime(totalCartonsNeeded);

    // Realismus-Faktor für GUI-Bedienung
    return (walkTime + pickTime) * TIMING.GUI_REALISM_FACTOR;
}

/* Kartons pro Stunde (hochgerechnet aus tatsächlicher Rundenzeit). */
function calculateCartonsPerHour(cartons, seconds) {
    if (seconds <= 0) return 0;
    return Math.round((cartons / seconds) * 3600);
}

/* Effizienz in % = (Soll-Zeit / Ist-Zeit) × 100, gedeckelt bei 100.
 * Schneller als Soll → 100 %. Langsamer → entsprechend weniger. */
function calculateEfficiency(optimalSeconds, actualSeconds) {
    if (actualSeconds <= 0 || optimalSeconds <= 0) return 0;
    const ratio = (optimalSeconds / actualSeconds) * 100;
    return Math.min(100, Math.max(0, Math.round(ratio)));
}

/* Gesamtscore aus Genauigkeit und Effizienz. */
function calculateOverallScore(accuracy, efficiency) {
    return Math.round(
        accuracy * TIMING.SCORE_WEIGHT_ACCURACY +
        efficiency * TIMING.SCORE_WEIGHT_EFFICIENCY
    );
}

/* Einstufungstext für Kartons/h. */
function getThroughputLabel(cartonsPerHour) {
    if (cartonsPerHour >= TIMING.CARTONS_PER_HOUR_PRO)   return 'Profi';
    if (cartonsPerHour >= TIMING.CARTONS_PER_HOUR_SOLID) return 'Solide';
    if (cartonsPerHour >= TIMING.CARTONS_PER_HOUR_TRAIN) return 'Einarbeitung';
    return 'Zu langsam';
}
