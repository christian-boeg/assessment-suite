/* ============================================================
 * APP · Controller und Event-Bindings
 * ------------------------------------------------------------
 * Verknüpft Datenlogik, UI und Benutzeraktionen.
 * Steuert Modus-Übergänge, Timer und Tastatur.
 * ============================================================ */

/* ============================================================
 * MODUS-ÜBERGÄNGE
 * ============================================================ */

function startPractice() {
    resetFullGame();
    GameState.mode = 'practice';
    GameState.practiceDurationMin = parseInt($('practice-duration').value, 10) || 3;
    GameState.practiceSecondsLeft = GameState.practiceDurationMin * 60;

    // Übungsmodus nutzt einen beliebigen Packzettel zum Vertrautmachen
    GameState.currentOrder = pickNextOrder();

    showScreen('screen-game');
    startTimer();
    renderAll();

    // Countdown-Intervall
    GameState.timerInterval = setInterval(() => {
        GameState.practiceSecondsLeft -= 1;
        updateTimerDisplay();
        if (GameState.practiceSecondsLeft <= 0) {
            endPractice();
        }
    }, 1000);
}

function endPractice() {
    stopTimer();
    GameState.practiceSecondsLeft = 0;
    showScreen('screen-transition');
}

function startAssessment() {
    resetFullGame();
    GameState.mode = 'assessment';
    showScreen('screen-game');
    startNextRound();
}

function startNextRound() {
    GameState.currentRound++;
    resetForNewRound();
    GameState.currentOrder = pickNextOrder();

    startTimer();
    renderAll();

    // Stopuhr im Sekundentakt updaten
    if (GameState.timerInterval) clearInterval(GameState.timerInterval);
    GameState.timerInterval = setInterval(updateTimerDisplay, 1000);
}

function finishCurrentRound() {
    stopTimer();
    const stats = evaluateRound();
    GameState.roundResults.push(stats);
    renderRoundResult(stats);
    showScreen('screen-round-result');
}

function showFinalScreen() {
    const final = evaluateFinal();
    renderFinalResult(final);
    showScreen('screen-final');
}

function restartToStart() {
    stopTimer();
    GameState.mode = 'start';
    GameState.currentRound = 0;
    GameState.roundResults = [];
    GameState.usedOrderIds = [];
    GameState.currentOrder = null;
    showScreen('screen-start');
}

/* ============================================================
 * TASTATUR
 * ============================================================ */

function handleKeydown(e) {
    // Modal offen? Nur Escape behandeln.
    if ($('action-modal').classList.contains('is-open')) {
        if (e.key === 'Escape') {
            closeModal();
        }
        return;
    }
    // Nur im Spielmodus reagieren
    if (GameState.screen !== 'screen-game') return;

    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (moveView(-1)) renderAll();
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (moveView(1)) renderAll();
    }
}

/* ============================================================
 * MODAL-AKTIONEN
 * ============================================================ */

function handleActionTake() {
    const pos = GameState.activePalletPosition;
    const qty = getModalQuantity();
    const result = takeCartons(pos, qty);
    if (result.ok) {
        setModalMessage(result.message, 'success');
        renderAll();
        // Modal-Werte aktualisieren
        const pallet = getPalletByPosition(pos);
        $('modal-warehouse-count').textContent = pallet.cartonCount;
        $('modal-onTarget-count').textContent = getOnTargetCount(pallet.articleNumber);
    } else {
        setModalMessage(result.message, 'error');
    }
}

function handleActionReturn() {
    const pos = GameState.activePalletPosition;
    const qty = getModalQuantity();
    const result = returnCartons(pos, qty);
    if (result.ok) {
        setModalMessage(result.message, 'success');
        renderAll();
        const pallet = getPalletByPosition(pos);
        $('modal-warehouse-count').textContent = pallet.cartonCount;
        $('modal-onTarget-count').textContent = getOnTargetCount(pallet.articleNumber);
    } else {
        setModalMessage(result.message, 'error');
    }
}

function handleActionSwap() {
    const pos = GameState.activePalletPosition;
    const result = swapPallets(pos);
    if (result.ok) {
        setModalMessage(result.message, 'success');
        renderAll();
        const pallet = getPalletByPosition(pos);
        $('modal-warehouse-count').textContent = pallet.cartonCount;
        $('modal-title').textContent = pallet.articleNumber;
        $('modal-article-name').textContent = pallet.articleName;
        $('modal-required-count').textContent = getRequiredFor(pallet.articleNumber);
        $('modal-onTarget-count').textContent = getOnTargetCount(pallet.articleNumber);
    } else {
        setModalMessage(result.message, 'error');
    }
}

/* ============================================================
 * EVENT-BINDINGS
 * ============================================================ */

function bindEvents() {
    // Startbildschirm
    $('btn-start-practice').addEventListener('click', startPractice);
    $('btn-start-assessment').addEventListener('click', startAssessment);

    // Übergang
    $('btn-start-assessment-from-practice').addEventListener('click', startAssessment);

    // Spiel-Navigation
    $('btn-move-left').addEventListener('click', () => {
        if (moveView(-1)) renderAll();
    });
    $('btn-move-right').addEventListener('click', () => {
        if (moveView(1)) renderAll();
    });
    $('btn-finish-round').addEventListener('click', () => {
        if (GameState.mode === 'practice') {
            endPractice();
        } else {
            finishCurrentRound();
        }
    });

    // Runden-Ergebnis
    $('btn-next-round').addEventListener('click', () => {
        if (GameState.currentRound >= GameState.totalRounds) {
            showFinalScreen();
        } else {
            showScreen('screen-game');
            startNextRound();
        }
    });

    // Final
    $('btn-restart').addEventListener('click', restartToStart);

    // Modal
    document.querySelectorAll('[data-modal-close]').forEach(el => {
        el.addEventListener('click', closeModal);
    });
    $('action-take').addEventListener('click', handleActionTake);
    $('action-return').addEventListener('click', handleActionReturn);
    $('action-swap').addEventListener('click', handleActionSwap);

    // Mengen-Buttons
    $('qty-decrease').addEventListener('click', () => {
        const input = $('qty-input');
        const v = Math.max(1, parseInt(input.value, 10) - 1);
        input.value = v;
    });
    $('qty-increase').addEventListener('click', () => {
        const input = $('qty-input');
        const v = parseInt(input.value, 10) + 1;
        input.value = isNaN(v) ? 1 : v;
    });

    // Tastatur
    document.addEventListener('keydown', handleKeydown);
}

/* ============================================================
 * BOOT
 * ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    showScreen('screen-start');
});
