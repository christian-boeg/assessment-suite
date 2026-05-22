/* ============================================================
 * FEHLERDIAGNOSE · State (v0.2)
 * ------------------------------------------------------------
 * Modi: 'practice' (Self-Service mit Live-Feedback)
 *       'assessment' (blind, harte Bewertung)
 *
 * Spieler muss am Ende EXPLIZIT eine Diagnose abgeben.
 * Im Assessment-Modus: keine Live-Hinweise auf Richtigkeit.
 * ============================================================ */

const FDState = {
    screen: 'screen-start',
    mode: 'start',           // 'start' | 'practice' | 'assessment' | 'result'
    feedbackMode: 'blind',   // 'live' (practice) | 'blind' (assessment)

    /* Runden */
    totalRounds: FD_CONFIG.ROUNDS_PER_ASSESSMENT,
    currentRound: 0,
    usedDefectIds: [],
    roundResults: [],

    /* Aktueller Defekt */
    currentDefect: null,
    isSolved: false,           // wurde die korrekte Diagnose abgegeben?
    diagnosisGiven: null,      // welcher Schritt wurde als finale Diagnose abgegeben
    diagnosisCorrect: false,

    /* Tracking pro Runde */
    appliedSteps: [],          // [{stepId, timestamp, cost, time, isUseful, leadsToSolution, coachNote}]
    cumulativeCost: 0,
    cumulativeTime: 0,
    activeStepResult: null,

    /* UI */
    timerStart: 0,
    timerInterval: null
};

function resetFDFullGame() {
    FDState.mode = 'start';
    FDState.feedbackMode = 'blind';
    FDState.currentRound = 0;
    FDState.usedDefectIds = [];
    FDState.roundResults = [];
    FDState.currentDefect = null;
    resetFDRoundState();
    stopFDTimer();
}

function resetFDRoundState() {
    FDState.isSolved = false;
    FDState.diagnosisGiven = null;
    FDState.diagnosisCorrect = false;
    FDState.appliedSteps = [];
    FDState.cumulativeCost = 0;
    FDState.cumulativeTime = 0;
    FDState.activeStepResult = null;
}

function pickNextDefect() {
    let available = DEFECTS.filter(d => !FDState.usedDefectIds.includes(d.id));
    if (available.length === 0) {
        FDState.usedDefectIds = [];
        available = DEFECTS.slice();
    }
    const def = available[Math.floor(Math.random() * available.length)];
    FDState.usedDefectIds.push(def.id);
    return JSON.parse(JSON.stringify(def));
}

function getStepById(stepId) {
    return DIAGNOSTIC_STEPS.find(s => s.id === stepId);
}

/* Spieler wendet einen Diagnose-Schritt an.
 * Im neuen Modell behebt KEIN Schritt direkt den Defekt — der Spieler
 * sammelt nur Informationen oder verbraucht Material/Zeit. */
function applyDiagnosticStep(stepId) {
    if (FDState.diagnosisGiven) {
        return { ok: false, message: "Diagnose bereits abgegeben." };
    }
    const step = getStepById(stepId);
    if (!step) return { ok: false, message: "Unbekannter Schritt." };

    const defect = FDState.currentDefect;
    const resultEntry = defect.stepResults[stepId] || {};

    const applied = {
        stepId: stepId,
        timestamp: Date.now(),
        cost: step.cost,
        time: step.time,
        category: step.category,
        isUseful: resultEntry.isUseful || false,
        leadsToSolution: resultEntry.leadsToSolution || false,
        coachNote: resultEntry.coachNote || ''
    };
    FDState.appliedSteps.push(applied);
    FDState.cumulativeCost += step.cost;
    FDState.cumulativeTime += step.time;

    FDState.activeStepResult = {
        stepId: stepId,
        label: step.label,
        result: resultEntry.result || "Keine spezifische Erkenntnis.",
        isUseful: applied.isUseful,
        leadsToSolution: applied.leadsToSolution,
        coachNote: applied.coachNote,
        cost: step.cost,
        time: step.time
    };
    return { ok: true, result: FDState.activeStepResult.result };
}

/* Spieler gibt EXPLIZITE Diagnose ab.
 * Nur EIN Versuch. Falsch = Defekt gilt als ungelöst. */
function submitDiagnosis(stepId) {
    if (FDState.diagnosisGiven) {
        return { ok: false, message: "Diagnose bereits abgegeben." };
    }
    const step = getStepById(stepId);
    if (!step) return { ok: false, message: "Unbekannter Schritt." };

    const defect = FDState.currentDefect;
    FDState.diagnosisGiven = stepId;

    if (stepId === defect.correctSolution) {
        FDState.diagnosisCorrect = true;
        FDState.isSolved = true;
        // Kosten und Zeit für die finale Maßnahme werden mitgerechnet
        FDState.cumulativeCost += step.cost;
        FDState.cumulativeTime += step.time;
        FDState.appliedSteps.push({
            stepId: stepId,
            timestamp: Date.now(),
            cost: step.cost,
            time: step.time,
            category: step.category,
            isUseful: true,
            leadsToSolution: true,
            coachNote: 'KORREKTE DIAGNOSE.',
            isFinalDiagnosis: true
        });
        return { ok: true, correct: true };
    } else {
        FDState.diagnosisCorrect = false;
        FDState.isSolved = false;
        // Falsche Diagnose: Materialeinsatz wird trotzdem verbraucht
        FDState.cumulativeCost += step.cost;
        FDState.cumulativeTime += step.time;
        FDState.appliedSteps.push({
            stepId: stepId,
            timestamp: Date.now(),
            cost: step.cost,
            time: step.time,
            category: step.category,
            isUseful: false,
            leadsToSolution: false,
            coachNote: 'FALSCHE DIAGNOSE. Korrekt wäre: ' + getStepById(defect.correctSolution).label + '.',
            isFinalDiagnosis: true,
            isWrongDiagnosis: true
        });
        return { ok: true, correct: false, correctAnswer: defect.correctSolution };
    }
}

/* ============================================================
 * TIMER
 * ============================================================ */
function startFDTimer() { FDState.timerStart = Date.now(); }
function stopFDTimer() {
    if (FDState.timerInterval) { clearInterval(FDState.timerInterval); FDState.timerInterval = null; }
}
function getFDRealElapsedSeconds() {
    if (!FDState.timerStart) return 0;
    return Math.floor((Date.now() - FDState.timerStart) / 1000);
}
function formatFDTime(s) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return h + ':' + String(m).padStart(2,'0') + ':' + String(sec).padStart(2,'0');
    return String(m).padStart(2,'0') + ':' + String(sec).padStart(2,'0');
}
