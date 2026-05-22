/* ============================================================
 * KUNDENGESPRÄCH · Scoring
 * ------------------------------------------------------------
 * Vier Komponenten:
 *   - Endstimmung (40%): wie zufrieden geht der Kunde?
 *   - Antwortqualität (35%): wie viele "best"/"good"-Antworten?
 *   - Konsistenz (15%): keine Stimmungsausschläge nach unten
 *   - Effizienz (10%): wenige Antworten = direkte Lösung
 * ============================================================ */

const KG_SCORE_WEIGHTS = {
    mood:         0.40,
    quality:      0.35,
    consistency:  0.15,
    efficiency:   0.10
};

const QUALITY_POINTS = {
    'best':      100,
    'good':       80,
    'neutral':    55,
    'bad':        25,
    'terrible':    0
};

function evaluateKGRound() {
    const choices = KGState.pathChoices;

    /* --- 1. Endstimmung (0-100) ---
     * Bei 100: perfekt. Bei 0: katastrophal. */
    const moodScore = KGState.mood;

    /* --- 2. Antwortqualität ---
     * Durchschnitt der QualityPoints aller Antworten. */
    let qualityScore = 0;
    if (choices.length > 0) {
        const sum = choices.reduce((s, c) => s + (QUALITY_POINTS[c.quality] ?? 50), 0);
        qualityScore = Math.round(sum / choices.length);
    }

    /* --- 3. Konsistenz ---
     * Wie oft fiel die Stimmung um >=10 Punkte?
     * Score: 100% bei keinen Abstürzen, -20% pro Absturz. */
    let crashes = 0;
    for (const c of choices) {
        if (c.moodDelta <= -10) crashes++;
    }
    const consistencyScore = Math.max(0, 100 - crashes * 20);

    /* --- 4. Effizienz ---
     * Optimum: 2-4 Antworten zum Ziel.
     * Strafe bei mehr als 5, weil Spieler "zurück-rudert" nach schlechten Antworten. */
    let efficiencyScore;
    const len = choices.length;
    if (len <= 4) efficiencyScore = 100;
    else if (len <= 6) efficiencyScore = 80;
    else efficiencyScore = Math.max(40, 100 - (len - 4) * 15);

    /* --- Gesamt --- */
    const overall = Math.round(
        moodScore        * KG_SCORE_WEIGHTS.mood +
        qualityScore     * KG_SCORE_WEIGHTS.quality +
        consistencyScore * KG_SCORE_WEIGHTS.consistency +
        efficiencyScore  * KG_SCORE_WEIGHTS.efficiency
    );

    return {
        round: KGState.currentRound,
        scenarioId: KGState.currentScenario.id,
        scenarioTitle: KGState.currentScenario.title,
        startMood: KGState.currentScenario.startMood,
        endMood: KGState.mood,
        moodDelta: KGState.mood - KGState.currentScenario.startMood,
        choiceCount: len,
        crashes: crashes,
        finalText: KGState.finalText,
        moodScore: moodScore,
        qualityScore: qualityScore,
        consistencyScore: consistencyScore,
        efficiencyScore: efficiencyScore,
        overallScore: overall
    };
}

function evaluateKGFinal() {
    const results = KGState.roundResults;
    if (results.length === 0) return null;
    const avg = (key) => Math.round(results.reduce((s, r) => s + r[key], 0) / results.length);

    let best = results[0], worst = results[0];
    for (const r of results) {
        if (r.overallScore > best.overallScore) best = r;
        if (r.overallScore < worst.overallScore) worst = r;
    }

    return {
        totalRounds: results.length,
        avgOverall: avg('overallScore'),
        avgMood: avg('moodScore'),
        avgQuality: avg('qualityScore'),
        avgConsistency: avg('consistencyScore'),
        avgEfficiency: avg('efficiencyScore'),
        avgEndMood: avg('endMood'),
        totalCrashes: results.reduce((s, r) => s + r.crashes, 0),
        bestRound: best.round,
        worstRound: worst.round,
        verdict: getKGVerdict(avg('overallScore'), avg('endMood'))
    };
}

function getKGVerdict(score, endMood) {
    if (score >= 85 && endMood >= 75) {
        return "Sehr gute Gesprächsführung. Empathie, klare Kommunikation und Lösungsorientierung " +
               "zeichnen die Antworten aus. Auch eskalierte Situationen werden souverän entschärft. " +
               "Geeignet für anspruchsvollen Kundenkontakt.";
    }
    if (score >= 70) {
        return "Solide Gesprächsführung mit Verbesserungspotenzial. Grundsätzlich kundenorientiert, " +
               "aber gelegentlich werden Chancen verpasst oder unnötige Reibung erzeugt. Mit gezieltem " +
               "Kommunikationstraining gut entwickelbar.";
    }
    if (score >= 50) {
        return "Mittlere Leistung. Antworten sind oft sachlich richtig, aber nicht immer kundenorientiert. " +
               "Es entstehen Spannungen, die vermeidbar wären. Schulung in Kundenkommunikation empfohlen.";
    }
    return "Für den direkten Kundenkontakt noch nicht geeignet. Antworten verärgern den Kunden zu " +
           "häufig, Eskalationen werden nicht entschärft. Längere Einarbeitung mit Coaching empfohlen.";
}
