/* ============================================================
 * BELEGPRÜFUNG · Scoring
 * ------------------------------------------------------------
 * Drei Komponenten:
 *   - Aktions-Treffer (50%): wurde die richtige Aktion gewählt?
 *   - Fehler-Markierung (30%): wurden auffällige Felder erkannt?
 *   - Vollständigkeit (20%): wie viele Belege bearbeitet?
 * ============================================================ */

const BP_SCORE_WEIGHTS = {
    action:       0.50,
    markers:      0.30,
    completeness: 0.20
};

function evaluateBP() {
    const belege = BPState.activeBelege;
    const decisions = BPState.decisions;
    const total = belege.length;
    const decided = Object.keys(decisions).length;

    /* === 1. Aktions-Treffer === */
    let actionHits = 0;
    let actionMisses = 0;
    for (const beleg of belege) {
        const d = decisions[beleg.id];
        if (!d) continue;
        if (d.action === beleg.correctAction) {
            actionHits++;
        } else {
            actionMisses++;
        }
    }
    const actionScore = decided > 0 ? Math.round((actionHits / decided) * 100) : 0;

    /* === 2. Fehler-Markierung ===
     * Pro Beleg mit Fehlern: wurden die richtigen Felder markiert?
     * Pro Beleg ohne Fehler: keine Markierungen erwartet (false positive bestraft).
     *
     * Score pro Beleg:
     *   100% wenn perfekte Markierung (alle Soll-Felder, keine Falschen)
     *   teilweise wenn manche Soll-Felder fehlen oder Falsche dabei
     *   0% wenn völlig daneben
     *
     * Gesamt: Durchschnitt über alle bearbeiteten Belege. */
    let markerScoreSum = 0;
    let markerScoreCount = 0;
    for (const beleg of belege) {
        const d = decisions[beleg.id];
        if (!d) continue;
        const expectedFields = beleg.errorMarkers.map(m => m.field);
        const markedFields = d.markedFields || [];

        if (expectedFields.length === 0 && markedFields.length === 0) {
            markerScoreSum += 100;  // korrekt: nichts zu markieren, nichts markiert
        } else if (expectedFields.length === 0 && markedFields.length > 0) {
            // false positive: 50% Strafe
            markerScoreSum += Math.max(0, 100 - markedFields.length * 25);
        } else {
            // Es gibt erwartete Felder
            const correctMarks = markedFields.filter(f => expectedFields.includes(f)).length;
            const wrongMarks = markedFields.filter(f => !expectedFields.includes(f)).length;
            const recall = correctMarks / expectedFields.length;
            const precision = markedFields.length > 0 ? correctMarks / markedFields.length : 0;
            // F1-artige Mischung
            const f1 = (recall + precision) > 0 ? (2 * recall * precision) / (recall + precision) : 0;
            markerScoreSum += Math.round(f1 * 100);
        }
        markerScoreCount++;
    }
    const markerScore = markerScoreCount > 0 ? Math.round(markerScoreSum / markerScoreCount) : 0;

    /* === 3. Vollständigkeit === */
    const completenessScore = Math.round((decided / total) * 100);

    /* === Gesamt === */
    const overall = Math.round(
        actionScore       * BP_SCORE_WEIGHTS.action +
        markerScore       * BP_SCORE_WEIGHTS.markers +
        completenessScore * BP_SCORE_WEIGHTS.completeness
    );

    /* === Aktions-Verteilung === */
    const actionCounts = {};
    for (const action of BP_ACTIONS) actionCounts[action.id] = 0;
    for (const d of Object.values(decisions)) {
        actionCounts[d.action] = (actionCounts[d.action] || 0) + 1;
    }

    /* === Fallen-Statistik ===
     * Belege mit hasError=true: wurden sie korrekt behandelt? */
    const traps = belege.filter(b => b.hasError);
    let trapsCorrect = 0;
    for (const t of traps) {
        const d = decisions[t.id];
        if (d && d.action === t.correctAction) trapsCorrect++;
    }

    return {
        total: total,
        decided: decided,
        undecided: total - decided,
        actionHits: actionHits,
        actionMisses: actionMisses,
        actionScore: actionScore,
        markerScore: markerScore,
        completenessScore: completenessScore,
        overallScore: overall,
        actionCounts: actionCounts,
        trapsTotal: traps.length,
        trapsCorrect: trapsCorrect,
        elapsedSeconds: getBPElapsedSeconds(),
        elapsedFormatted: formatBPTime(getBPElapsedSeconds()),
        verdict: getBPVerdict(overall, actionScore, trapsCorrect, traps.length)
    };
}

function getBPVerdict(overall, action, trapsCorrect, trapsTotal) {
    const trapsRatio = trapsTotal > 0 ? trapsCorrect / trapsTotal : 1;
    if (overall >= 85 && trapsRatio >= 0.8) {
        return "Sehr gute Belegbearbeitung. Aktionen werden zuverlässig richtig gewählt, " +
               "Unstimmigkeiten erkannt, auch dubiose Belege durchschaut. Geeignet für " +
               "selbständige Rechnungsbearbeitung.";
    }
    if (overall >= 70) {
        return "Solide Belegbearbeitung. Grundlegende Routine vorhanden, vereinzelt werden " +
               "Unstimmigkeiten übersehen oder falsche Aktionen gewählt. Mit weiterem Training " +
               "in Rechnungsprüfung gut entwickelbar.";
    }
    if (overall >= 50) {
        return "Mittlere Leistung. Aktionen werden teilweise richtig gewählt, aber die " +
               "Erkennung von Fehlern und gefälschten Belegen ist unsicher. Schulung in " +
               "Beleg-/Rechnungsprüfung empfohlen.";
    }
    return "Für die selbständige Belegprüfung noch nicht geeignet. Falsche Aktionen und " +
           "übersehene Fehler kommen häufig vor. Längere Einarbeitung mit Vier-Augen-Prinzip " +
           "erforderlich.";
}
