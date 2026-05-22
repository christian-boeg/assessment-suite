/* ============================================================
 * KUNDENGESPRÄCH · Controller
 * ============================================================ */

function startKGPractice() {
    resetKGFullGame();
    KGState.mode = 'practice';
    // Übung: Szenario 1 (Reklamation, mittlere Schwierigkeit)
    const sc = JSON.parse(JSON.stringify(KG_SCENARIOS[0]));
    startScenario(sc);
    showKGScreen('screen-game');
    renderKGAll();
}

function startKGAssessment() {
    resetKGFullGame();
    KGState.mode = 'assessment';
    KGState.currentRound = 0;
    startNextKGRound();
}

function startNextKGRound() {
    KGState.currentRound++;
    const sc = pickNextScenario();
    startScenario(sc);
    showKGScreen('screen-game');
    renderKGAll();
}

function backToKGStart() {
    resetKGFullGame();
    showKGScreen('screen-start');
}

function showKGFinalScreen() {
    const final = evaluateKGFinal();
    renderKGFinal(final);
    showKGScreen('screen-final');
}

/* ============================================================
 * EVENTS
 * ============================================================ */

function bindKGEvents() {
    $kg('btn-start-practice').addEventListener('click', startKGPractice);
    $kg('btn-start-assessment').addEventListener('click', startKGAssessment);

    $kg('btn-cancel-kg').addEventListener('click', () => {
        if (confirm('Übung abbrechen? Daten gehen verloren.')) {
            backToKGStart();
        }
    });

    $kg('btn-next-round').addEventListener('click', () => {
        if (KGState.mode === 'practice') {
            backToKGStart();
        } else if (KGState.currentRound >= KGState.totalRounds) {
            showKGFinalScreen();
        } else {
            startNextKGRound();
        }
    });

    $kg('btn-restart').addEventListener('click', backToKGStart);
}

document.addEventListener('DOMContentLoaded', () => {
    resetKGFullGame();
    bindKGEvents();
    showKGScreen('screen-start');
});
