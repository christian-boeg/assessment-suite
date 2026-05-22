/* ============================================================
 * BELEGPRÜFUNG · Controller
 * ============================================================ */

function startBPAssessment() {
    const diff = $bp('bp-difficulty').value;
    startBPRun(diff);
    showBPScreen('screen-game');
    renderBPAll();
    BPState.timerInterval = setInterval(() => {
        updateBPTimer();
    }, 1000);
}

function finishBP() {
    if (!BPState.started) return;
    BPState.started = false;
    stopBPTimer();
    const stats = evaluateBP();
    renderBPResult(stats);
    showBPScreen('screen-result');
}

function restartBP() {
    resetBP();
    showBPScreen('screen-start');
}

function bindBPEvents() {
    $bp('btn-start-bp').addEventListener('click', startBPAssessment);

    $bp('btn-finish-bp').addEventListener('click', () => {
        const done = countBPDecisions();
        const total = BPState.activeBelege.length;
        if (done < total) {
            if (!confirm('Du hast erst ' + done + ' von ' + total + ' Belegen bearbeitet. Wirklich abgeben?')) return;
        }
        finishBP();
    });

    $bp('btn-cancel-bp').addEventListener('click', () => {
        if (confirm('Übung abbrechen? Daten gehen verloren.')) restartBP();
    });

    $bp('btn-restart-bp').addEventListener('click', restartBP);
}

document.addEventListener('DOMContentLoaded', () => {
    resetBP();
    bindBPEvents();
    showBPScreen('screen-start');
});
