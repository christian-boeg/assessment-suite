/* ============================================================
 * FEHLERDIAGNOSE · Controller (v0.2)
 * ============================================================ */

function startPractice() {
    resetFDFullGame();
    FDState.mode = 'practice';
    FDState.feedbackMode = 'live';   // Übung zeigt Wertung live
    FDState.currentDefect = JSON.parse(JSON.stringify(
        DEFECTS.find(d => d.id === FD_CONFIG.PRACTICE_DEFECT_ID)
    ));
    resetFDRoundState();
    showFDScreen('screen-game');
    startFDTimer();
    renderFDAll();
}

function startAssessment() {
    resetFDFullGame();
    FDState.mode = 'assessment';
    FDState.feedbackMode = 'blind';  // Assessment: keine Live-Hinweise
    FDState.currentRound = 0;
    startNextRound();
}

function startNextRound() {
    FDState.currentRound++;
    resetFDRoundState();
    FDState.currentDefect = pickNextDefect();
    showFDScreen('screen-game');
    startFDTimer();
    renderFDAll();
}

function backToStart() {
    resetFDFullGame();
    showFDScreen('screen-start');
}

function showFinalScreen() {
    const final = evaluateFDFinal();
    renderFinalResult(final);
    showFDScreen('screen-final');
}

function bindFDEvents() {
    $fd('btn-start-practice').addEventListener('click', startPractice);
    $fd('btn-start-assessment').addEventListener('click', startAssessment);

    $fd('btn-give-up').addEventListener('click', () => {
        if (FDState.diagnosisGiven) return;
        if (confirm('Diesen Defekt aufgeben? Wird als "nicht gelöst" bewertet.')) {
            const defect = FDState.currentDefect;
            FDState.diagnosisGiven = '_GIVE_UP_';
            FDState.diagnosisCorrect = false;
            FDState.isSolved = false;
            FDState.appliedSteps.push({
                stepId: '_GIVE_UP_',
                timestamp: Date.now(),
                cost: 0,
                time: 0,
                category: 'meta',
                isUseful: false,
                leadsToSolution: false,
                coachNote: 'AUFGEGEBEN. Korrekt wäre gewesen: ' + getStepById(defect.correctSolution).label + '.',
                isFinalDiagnosis: true,
                isWrongDiagnosis: true
            });
            onDefectFinished();
        }
    });

    $fd('btn-cancel-fd').addEventListener('click', () => {
        if (confirm('Übung abbrechen? Alle Daten gehen verloren.')) backToStart();
    });

    $fd('btn-next-round').addEventListener('click', () => {
        if (FDState.mode === 'practice') {
            backToStart();
        } else if (FDState.currentRound >= FDState.totalRounds) {
            showFinalScreen();
        } else {
            startNextRound();
        }
    });

    $fd('btn-restart').addEventListener('click', backToStart);
}

document.addEventListener('DOMContentLoaded', () => {
    resetFDFullGame();
    bindFDEvents();
    showFDScreen('screen-start');
});
