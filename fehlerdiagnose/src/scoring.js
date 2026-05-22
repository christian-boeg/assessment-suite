/* ============================================================
 * FEHLERDIAGNOSE · Scoring (v0.2)
 * ------------------------------------------------------------
 * Kalibrierungsziele:
 *   - Random-Klicker mit anschließend zufälliger Diagnose: ≤ 15 %
 *   - Idealer Spieler (3-5 gezielte Schritte, korrekte Diagnose): 85-100 %
 *
 * Strukturelle Änderungen vs v0.1:
 *   - Diagnose muss explizit abgegeben werden (1 Versuch)
 *   - Falsche Diagnose → Defekt UNGELÖST, harter Score-Deckel
 *   - Klicks sind nicht mehr kostenlos
 *   - Cost/Time-Rahmen halbiert (enger)
 *   - Neue Score-Komponente "Diagnostische Tiefe": belohnt
 *     Spieler, die wenige aber GEZIELTE Schritte machen
 *
 * Komponenten (gewichtet):
 *   - Lösungserfolg     (50%): 100 wenn korrekt diagnostiziert, sonst 0
 *   - Diagnostische Tiefe (20%): Anteil sinnvoller Klicks (isUseful)
 *   - Kosten-Effizienz   (20%): Materialaufwand
 *   - Zeit-Effizienz     (10%): Werkstattzeit
 *
 * Score-Deckel:
 *   - Falsche Diagnose oder keine Diagnose → max 15 %
 * ============================================================ */

const FD_SCORE_WEIGHTS = {
    success:    0.50,
    depth:      0.20,
    cost:       0.20,
    time:       0.10
};

function getCostBudgetForDefect(defect) {
    const correctStep = DIAGNOSTIC_STEPS.find(s => s.id === defect.correctSolution);
    const correctCost = correctStep ? correctStep.cost : 0;
    return {
        ideal:      correctCost,                    // Nur die korrekte Lösung — alles billiger gibts nicht
        acceptable: correctCost + 30,               // + ein paar Mess-Schritte mit Materialeinsatz
        maxCost:    correctCost + 500               // bei diesem Wert: Cost-Score 0
    };
}

function getTimeBudgetForDefect(defect) {
    const correctStep = DIAGNOSTIC_STEPS.find(s => s.id === defect.correctSolution);
    const correctTime = correctStep ? correctStep.time : 0;
    return {
        ideal:      correctTime + 600,              // korrekte Maßnahme + 10 min Diagnose
        acceptable: correctTime + 1500,             // + 25 min Analyse
        maxTime:    correctTime + 4500              // bei diesem Wert: Time-Score 0
    };
}

function evaluateFDRound() {
    const defect = FDState.currentDefect;
    const steps = FDState.appliedSteps;
    const isSolved = FDState.diagnosisCorrect === true;

    /* --- 1. Lösungserfolg --- */
    const successScore = isSolved ? 100 : 0;

    /* --- 2. Diagnostische Tiefe ---
     * Anteil der diagnostischen Klicks (ohne die finale Diagnose-Maßnahme),
     * die isUseful=true waren.
     * Strafe für viele unnütze Klicks: ein Spieler, der 10 sinnlose Schritte
     * macht und einen sinnvollen, kommt auf 10%. */
    const diagnosticSteps = steps.filter(s => !s.isFinalDiagnosis);
    let depthScore;
    if (diagnosticSteps.length === 0) {
        // Kein einziger Diagnose-Schritt gemacht: 0 Tiefe (bei korrekter Lösung trotzdem nicht 100)
        depthScore = isSolved ? 30 : 0;
    } else {
        const usefulCount = diagnosticSteps.filter(s => s.isUseful).length;
        depthScore = Math.round((usefulCount / diagnosticSteps.length) * 100);
        // Mini-Bonus bei sehr wenigen, fast nur nützlichen Klicks
        if (diagnosticSteps.length <= 4 && usefulCount === diagnosticSteps.length) {
            depthScore = Math.min(100, depthScore + 10);
        }
        // Strafe bei sehr vielen Klicks insgesamt
        if (diagnosticSteps.length > 10) {
            depthScore = Math.max(0, depthScore - (diagnosticSteps.length - 10) * 5);
        }
    }

    /* --- 3. Kosten-Effizienz --- */
    const costBudget = getCostBudgetForDefect(defect);
    const totalCost = FDState.cumulativeCost;
    let costScore;
    if (totalCost <= costBudget.ideal) {
        costScore = 100;
    } else if (totalCost <= costBudget.acceptable) {
        const range = costBudget.acceptable - costBudget.ideal;
        const over = totalCost - costBudget.ideal;
        costScore = Math.round(100 - (over / range) * 30);
    } else {
        const range = costBudget.maxCost - costBudget.acceptable;
        const over = Math.min(range, totalCost - costBudget.acceptable);
        costScore = Math.max(0, Math.round(70 - (over / range) * 70));
    }

    /* --- 4. Zeit-Effizienz --- */
    const timeBudget = getTimeBudgetForDefect(defect);
    const totalTime = FDState.cumulativeTime;
    let timeScore;
    if (totalTime <= timeBudget.ideal) {
        timeScore = 100;
    } else if (totalTime <= timeBudget.acceptable) {
        const range = timeBudget.acceptable - timeBudget.ideal;
        const over = totalTime - timeBudget.ideal;
        timeScore = Math.round(100 - (over / range) * 30);
    } else {
        const range = timeBudget.maxTime - timeBudget.acceptable;
        const over = Math.min(range, totalTime - timeBudget.acceptable);
        timeScore = Math.max(0, Math.round(70 - (over / range) * 70));
    }

    /* --- Gesamtscore --- */
    let overall = Math.round(
        successScore * FD_SCORE_WEIGHTS.success +
        depthScore   * FD_SCORE_WEIGHTS.depth +
        costScore    * FD_SCORE_WEIGHTS.cost +
        timeScore    * FD_SCORE_WEIGHTS.time
    );

    /* --- Score-Deckel: ohne korrekte Diagnose max 15 % --- */
    if (!isSolved) {
        overall = Math.min(15, overall);
    }

    /* Bewerter-Detail: jeden Schritt mit Coach-Note exportieren */
    const stepDetails = steps.map((s, i) => {
        const step = getStepById(s.stepId);
        return {
            index: i + 1,
            stepId: s.stepId,
            label: step ? step.label : (s.stepId === '_GIVE_UP_' ? '— aufgegeben —' : s.stepId),
            category: s.category,
            cost: s.cost,
            time: s.time,
            isUseful: s.isUseful,
            isFinalDiagnosis: !!s.isFinalDiagnosis,
            isWrongDiagnosis: !!s.isWrongDiagnosis,
            coachNote: s.coachNote || ''
        };
    });

    return {
        round: FDState.currentRound,
        defectId: defect.id,
        defectTitle: defect.title,
        rootCause: defect.rootCause,
        correctSolution: defect.correctSolution,
        correctSolutionLabel: getStepById(defect.correctSolution).label,
        diagnosisGiven: FDState.diagnosisGiven,
        diagnosisGivenLabel: FDState.diagnosisGiven
            ? (FDState.diagnosisGiven === '_GIVE_UP_'
                ? '— aufgegeben —'
                : (getStepById(FDState.diagnosisGiven) ? getStepById(FDState.diagnosisGiven).label : FDState.diagnosisGiven))
            : '— keine Diagnose abgegeben —',
        isSolved: isSolved,
        stepsApplied: diagnosticSteps.length,
        usefulSteps: diagnosticSteps.filter(s => s.isUseful).length,
        uselessSteps: diagnosticSteps.filter(s => !s.isUseful).length,
        totalCost: totalCost,
        totalTime: totalTime,
        totalTimeFormatted: formatFDTime(totalTime),
        successScore: successScore,
        depthScore: depthScore,
        costScore: costScore,
        timeScore: timeScore,
        overallScore: overall,
        stepDetails: stepDetails
    };
}

function evaluateFDFinal() {
    const results = FDState.roundResults;
    if (results.length === 0) return null;
    const avg = (key) => Math.round(results.reduce((s, r) => s + r[key], 0) / results.length);
    const solved = results.filter(r => r.isSolved).length;
    let best = results[0], worst = results[0];
    for (const r of results) {
        if (r.overallScore > best.overallScore) best = r;
        if (r.overallScore < worst.overallScore) worst = r;
    }
    return {
        totalRounds: results.length,
        solvedCount: solved,
        avgOverall: avg('overallScore'),
        avgSuccessScore: avg('successScore'),
        avgDepthScore: avg('depthScore'),
        avgCostScore: avg('costScore'),
        avgTimeScore: avg('timeScore'),
        avgCost: Math.round(results.reduce((s, r) => s + r.totalCost, 0) / results.length),
        avgTime: Math.round(results.reduce((s, r) => s + r.totalTime, 0) / results.length),
        avgTimeFormatted: formatFDTime(Math.round(results.reduce((s, r) => s + r.totalTime, 0) / results.length)),
        bestRound: best.round,
        worstRound: worst.round,
        verdict: getFDVerdict(avg('overallScore'), solved, results.length)
    };
}

function getFDVerdict(score, solved, total) {
    const allSolved = solved === total;
    if (score >= 85 && allSolved) {
        return "Sehr gute Diagnoseleistung. Defekte werden zuverlässig und mit gezieltem Vorgehen " +
               "identifiziert. Material- und Zeiteinsatz sind angemessen. Geeignet für selbständige " +
               "Diagnose im Kundeneinsatz.";
    }
    if (score >= 70 && solved >= total - 1) {
        return "Solide Diagnoseleistung. Defekte werden überwiegend richtig erkannt, aber mit " +
               "teilweise unnötigem Material- oder Zeiteinsatz. Mit gezieltem Training in " +
               "Diagnose-Systematik gut entwickelbar.";
    }
    if (score >= 50) {
        return "Grundkenntnisse vorhanden, aber unsicheres Vorgehen. Diagnosen sind teilweise " +
               "falsch oder es werden zu viele/zu teure Schritte gemacht. Strukturiertes " +
               "Diagnose-Training empfohlen.";
    }
    if (score >= 25) {
        return "Erhebliche Defizite in der Fehlerdiagnose. Mehrere falsche Diagnosen, unsystematisches " +
               "Vorgehen. Längere Einarbeitung unter Anleitung erforderlich.";
    }
    return "Für selbständige Diagnose nicht geeignet. Defekte werden überwiegend nicht erkannt, " +
           "Diagnosen sind falsch. Grundausbildung im Diagnose-Vorgehen erforderlich.";
}
