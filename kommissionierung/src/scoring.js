/* ============================================================
 * SCORING · Bewertung von Runden und Gesamtleistung
 * ------------------------------------------------------------
 * Berechnet:
 *   - Genauigkeit (richtige Artikel und Mengen)
 *   - Pickzeit, Wegzeit, Totzeit
 *   - Kartons pro Stunde
 *   - Effizienz (Soll-Zeit vs. Ist-Zeit)
 *   - Gesamtscore (gewichteter Mix aus Genauigkeit und Effizienz)
 *   - Verdict-Text
 * ============================================================ */

/* Bewerte die aktuelle Runde.
 * Gibt ein Stats-Objekt zurück, das in roundResults gespeichert wird. */
function evaluateRound() {
    const order = GameState.currentOrder;
    const totalSeconds = getElapsedSeconds();

    /* --- Genauigkeit --- */
    let correctArticles = 0;
    let quantityErrors = 0;
    let overloaded = false;

    for (const item of order.items) {
        const onTarget = getOnTargetCount(item.articleNumber);
        if (onTarget === item.requiredCartons) {
            correctArticles++;
        } else {
            quantityErrors++;
        }
    }

    const unexpected = getUnexpectedArticles();
    const wrongArticles = unexpected.length;

    const totalCartons = getTargetTotalCartons();
    if (totalCartons > order.targetCartons) overloaded = true;

    let accuracy = 100;
    accuracy -= wrongArticles * 25;
    accuracy -= quantityErrors * 15;
    if (overloaded) accuracy -= 10;
    accuracy = Math.max(0, accuracy);

    const totalErrors = wrongArticles + quantityErrors + (overloaded ? 1 : 0);

    /* --- Zeit-KPIs --- */
    // Tracked Werte aus GameState
    const walkTime = Math.round(GameState.walkTimeSeconds * 10) / 10;
    const pickTime = Math.round(GameState.pickTimeSeconds * 10) / 10;
    // Totzeit = was übrig bleibt: Suchen, Zögern, Modal offen, Lesen
    const deadTime = Math.max(0, Math.round((totalSeconds - walkTime - pickTime) * 10) / 10);
    const deadTimePercent = totalSeconds > 0
        ? Math.round((deadTime / totalSeconds) * 100)
        : 0;

    /* --- Kartons/h --- */
    const cartonsPerHour = calculateCartonsPerHour(order.targetCartons, totalSeconds);
    const throughputLabel = getThroughputLabel(cartonsPerHour);

    /* --- Effizienz --- */
    const optimalTime = calculateOptimalTime(order, WAREHOUSE_LAYOUT);
    const efficiency = calculateEfficiency(optimalTime, totalSeconds);

    /* --- Gesamtscore --- */
    const overallScore = calculateOverallScore(accuracy, efficiency);

    return {
        round: GameState.currentRound,
        orderId: order.orderId,
        targetCartons: order.targetCartons,
        totalCartons: totalCartons,

        // Zeiten
        timeSeconds: totalSeconds,
        timeFormatted: formatTime(totalSeconds),
        optimalSeconds: Math.round(optimalTime),
        optimalFormatted: formatTime(Math.round(optimalTime)),
        walkTimeSeconds: walkTime,
        pickTimeSeconds: pickTime,
        deadTimeSeconds: deadTime,
        deadTimePercent: deadTimePercent,

        // Genauigkeit
        totalArticles: order.items.length,
        correctArticles: correctArticles,
        wrongArticles: wrongArticles,
        quantityErrors: quantityErrors,
        overloaded: overloaded,
        totalErrors: totalErrors,
        accuracy: accuracy,

        // Effizienz und Throughput
        efficiency: efficiency,
        cartonsPerHour: cartonsPerHour,
        throughputLabel: throughputLabel,

        // Gesamtscore
        overallScore: overallScore,

        // Aktionen
        actionCount: GameState.actionCount,
        swapCount: GameState.swapCount,
        perfect: isOrderPerfect()
    };
}

/* Berechne die Gesamtauswertung nach 5 Runden. */
function evaluateFinal() {
    const results = GameState.roundResults;
    if (results.length === 0) return null;

    const totalSeconds = results.reduce((s, r) => s + r.timeSeconds, 0);
    const totalOptimal = results.reduce((s, r) => s + r.optimalSeconds, 0);
    const totalCartons = results.reduce((s, r) => s + r.targetCartons, 0);
    const totalErrors  = results.reduce((s, r) => s + r.totalErrors,  0);
    const totalWalk    = results.reduce((s, r) => s + r.walkTimeSeconds, 0);
    const totalPick    = results.reduce((s, r) => s + r.pickTimeSeconds, 0);
    const totalDead    = results.reduce((s, r) => s + r.deadTimeSeconds, 0);

    const avgAccuracy = Math.round(
        results.reduce((s, r) => s + r.accuracy, 0) / results.length
    );
    const avgEfficiency = Math.round(
        results.reduce((s, r) => s + r.efficiency, 0) / results.length
    );
    const avgOverall = calculateOverallScore(avgAccuracy, avgEfficiency);

    const avgCartonsPerHour = calculateCartonsPerHour(totalCartons, totalSeconds);
    const throughputLabel = getThroughputLabel(avgCartonsPerHour);

    // Beste/schwächste Runde nach Gesamtscore
    let best = results[0], worst = results[0];
    for (const r of results) {
        if (r.overallScore > best.overallScore) best = r;
        if (r.overallScore < worst.overallScore) worst = r;
    }

    return {
        totalTime: totalSeconds,
        totalTimeFormatted: formatTime(totalSeconds),
        totalOptimalFormatted: formatTime(totalOptimal),
        totalWalkSeconds: Math.round(totalWalk),
        totalPickSeconds: Math.round(totalPick),
        totalDeadSeconds: Math.round(totalDead),
        deadTimePercent: totalSeconds > 0
            ? Math.round((totalDead / totalSeconds) * 100) : 0,

        avgAccuracy: avgAccuracy,
        avgEfficiency: avgEfficiency,
        avgOverall: avgOverall,
        avgCartonsPerHour: avgCartonsPerHour,
        throughputLabel: throughputLabel,

        totalErrors: totalErrors,
        bestRound: best.round,
        worstRound: worst.round,
        verdict: getVerdict(avgOverall, avgCartonsPerHour, totalErrors)
    };
}

/* Verdict-Text basierend auf Gesamtscore, Durchsatz und Fehlerzahl.
 * Berücksichtigt jetzt mehr als nur Genauigkeit. */
function getVerdict(overallScore, cartonsPerHour, errors) {
    if (overallScore >= 90 && cartonsPerHour >= TIMING.CARTONS_PER_HOUR_PRO) {
        return "Profi-Niveau. Schnell, präzise und unter Industriestandard-Werten. " +
               "Sofort produktiv einsetzbar, geeignet auch für anspruchsvolle Picks.";
    }
    if (overallScore >= 80 && cartonsPerHour >= TIMING.CARTONS_PER_HOUR_SOLID) {
        return "Solide Leistung. Genauigkeit und Geschwindigkeit liegen im realistischen " +
               "Bereich für die produktive Kommissionierung. Mit kurzer Einarbeitung gut " +
               "einsetzbar.";
    }
    if (overallScore >= 65 || cartonsPerHour >= TIMING.CARTONS_PER_HOUR_TRAIN) {
        return "Einarbeitung empfohlen. Entweder Tempo oder Genauigkeit reichen noch " +
               "nicht für den Produktivbetrieb. Mit gezieltem Training erreichbar.";
    }
    return "Für die produktive Kommissionierung noch nicht geeignet. Sowohl Tempo als " +
           "auch Fehlerquote liegen deutlich unter dem nötigen Niveau. Längere Einarbeitung " +
           "oder eine andere Aufgabe empfohlen.";
}
