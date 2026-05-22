/* ============================================================
 * POSTKORB · Scoring
 * ------------------------------------------------------------
 * Berechnet die Bewertung am Ende der Übung.
 *
 * Vier Score-Komponenten, in 0-100 % normiert, gewichtet:
 *   - Priorisierung    (30%): wurden dringende Vorgänge zuerst angefasst?
 *   - Entscheidung     (30%): wurde pro Vorgang eine plausible Aktion gewählt?
 *   - Vollständigkeit  (20%): wie viele Vorgänge wurden bearbeitet?
 *   - Fallen           (20%): wurden versteckte Bomben korrekt behandelt?
 *
 * Gesamtscore = gewichteter Mittelwert.
 * ============================================================ */

const SCORE_WEIGHTS = {
    priority:     0.30,
    decision:     0.30,
    completeness: 0.20,
    traps:        0.20
};

function evaluatePostkorb() {
    const items = PostkorbState.items;
    const decisions = PostkorbState.decisions;

    /* --- Vollständigkeit --- */
    const total = items.length;
    const decided = Object.keys(decisions).length;
    const completenessScore = Math.round((decided / total) * 100);

    /* --- Entscheidungsqualität ---
     * Pro Vorgang: wurde eine der erwarteten Aktionen gewählt?
     * Außerdem: Bei Sachbearbeitung wird "delegate" nicht als korrekt gewertet
     * (auch wenn data.js es als Option führt). */
    let decisionGoodCount = 0;
    let decisionBadCount  = 0;
    const role = POSTKORB_ROLES[PostkorbState.role];
    for (const item of items) {
        const d = decisions[item.id];
        if (!d) continue;
        let expected = item.expectedActions.slice();
        if (!role.canDelegate) {
            expected = expected.filter(a => a !== 'delegate');
            if (expected.length === 0) expected = ['self'];
        }
        if (expected.includes(d.action)) {
            decisionGoodCount++;
        } else {
            decisionBadCount++;
        }
    }
    const decisionScore = decided > 0
        ? Math.round((decisionGoodCount / decided) * 100)
        : 0;

    /* --- Priorisierung ---
     * Wir vergleichen die Reihenfolge, in der die Entscheidungen getroffen
     * wurden, mit der "Soll-Reihenfolge" (high → normal → low).
     * Idealfall: Alle 'high' kommen vor allen 'normal' vor allen 'low'.
     *
     * Score: Anzahl der Inversionen messen.
     * Eine Inversion ist, wenn ein 'low' vor einem 'high' entschieden wurde,
     * oder ein 'normal' vor einem 'high'. */
    const urgencyRank = { high: 0, normal: 1, low: 2 };
    const decidedInOrder = Object.entries(decisions)
        .map(([id, d]) => ({ id, order: d.decisionOrder, urgency: getItemById(id).urgency }))
        .sort((a, b) => a.order - b.order);

    let inversions = 0;
    let maxInversions = 0;
    for (let i = 0; i < decidedInOrder.length; i++) {
        for (let j = i + 1; j < decidedInOrder.length; j++) {
            if (urgencyRank[decidedInOrder[i].urgency] > urgencyRank[decidedInOrder[j].urgency]) {
                inversions++;
            }
            // Maximum: jede dieser Paare wäre invers
            maxInversions++;
        }
    }
    const priorityScore = maxInversions > 0
        ? Math.round(((maxInversions - inversions) / maxInversions) * 100)
        : 100;

    /* --- Fallen --- */
    const traps = items.filter(it => it.isTrap);
    let trapsCorrect = 0;
    for (const t of traps) {
        const d = decisions[t.id];
        if (!d) continue;
        let expected = t.expectedActions.slice();
        if (!role.canDelegate) {
            expected = expected.filter(a => a !== 'delegate');
            if (expected.length === 0) expected = ['self'];
        }
        if (expected.includes(d.action)) trapsCorrect++;
    }
    const trapScore = traps.length > 0
        ? Math.round((trapsCorrect / traps.length) * 100)
        : 100;

    /* --- Gesamtscore --- */
    const overall = Math.round(
        priorityScore     * SCORE_WEIGHTS.priority +
        decisionScore     * SCORE_WEIGHTS.decision +
        completenessScore * SCORE_WEIGHTS.completeness +
        trapScore         * SCORE_WEIGHTS.traps
    );

    /* --- Zeit-Statistik --- */
    const elapsedSec = getPostkorbElapsedSeconds();
    const avgTimePerItem = decided > 0 ? Math.round(elapsedSec / decided) : 0;

    /* --- Aktionsverteilung --- */
    const actionCounts = {
        self:     countByAction('self'),
        delegate: countByAction('delegate'),
        schedule: countByAction('schedule'),
        file:     countByAction('file'),
        discard:  countByAction('discard')
    };

    /* --- Verdict --- */
    const verdict = getPostkorbVerdict(overall, priorityScore, decisionScore, trapScore);

    return {
        total: total,
        decided: decided,
        undecided: total - decided,
        decisionGoodCount: decisionGoodCount,
        decisionBadCount: decisionBadCount,
        trapsCorrect: trapsCorrect,
        trapsTotal: traps.length,
        priorityInversions: inversions,
        elapsedSeconds: elapsedSec,
        elapsedFormatted: formatPostkorbTime(elapsedSec),
        avgTimePerItem: avgTimePerItem,
        avgTimeFormatted: formatPostkorbTime(avgTimePerItem),
        actionCounts: actionCounts,

        priorityScore: priorityScore,
        decisionScore: decisionScore,
        completenessScore: completenessScore,
        trapScore: trapScore,
        overallScore: overall,
        verdict: verdict
    };
}

function getPostkorbVerdict(overall, priority, decision, traps) {
    if (overall >= 85 && traps >= 75) {
        return "Sehr gute Leistung. Priorisierung sicher, Entscheidungen plausibel, " +
               "auch die versteckten Schwerpunkte wurden erkannt. Profil entspricht " +
               "einer erfahrenen Führungskraft mit gutem Überblick.";
    }
    if (overall >= 70) {
        return "Solide Leistung mit Verbesserungspotenzial. Grundsätzliche Priorisierung " +
               "funktioniert, einzelne Entscheidungen wirken aber unsicher. Mit Training " +
               "in Delegation und Risikoeinschätzung gut entwickelbar.";
    }
    if (overall >= 50) {
        return "Mittlere Leistung. Es fehlt an Sicherheit in der Priorisierung oder " +
               "es wurden zu wenige Vorgänge bearbeitet. Coaching im Umgang mit " +
               "Zeitdruck und versteckten Risiken empfohlen.";
    }
    return "Für eine Position mit hoher Eigenverantwortung noch nicht ausreichend. " +
           "Sowohl Priorisierung als auch Entscheidungssicherheit zeigen deutliche " +
           "Schwächen. Längere Einarbeitung oder andere Aufgabe empfohlen.";
}
