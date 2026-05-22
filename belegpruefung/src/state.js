/* ============================================================
 * BELEGPRÜFUNG · State
 * ============================================================ */

const BPState = {
    screen: 'screen-start',

    /* Konfiguration */
    difficulty: 'mittel',
    timerStart: 0,
    timerInterval: null,
    secondsTotal: 0,
    secondsLeft: 0,

    /* Belege */
    activeBelege: [],         // Arbeitskopie der Belege
    activeIndex: 0,           // aktueller Beleg-Index
    decisions: {},            // { belegId: { action, markedFields: [field, ...] } }
    started: false
};

function resetBP() {
    BPState.activeBelege = [];
    BPState.activeIndex = 0;
    BPState.decisions = {};
    BPState.started = false;
    stopBPTimer();
}

function startBPRun(difficulty) {
    resetBP();
    BPState.difficulty = difficulty;
    const config = BP_DIFFICULTIES[difficulty];

    // Stelle einen zufälligen Mix zusammen
    const pool = BELEGE.slice();
    shuffle(pool);
    BPState.activeBelege = pool.slice(0, config.count);

    // Timer
    BPState.secondsTotal = config.timeMinutes * 60;
    BPState.secondsLeft = BPState.secondsTotal;
    BPState.timerStart = Date.now();
    BPState.started = true;
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

function getActiveBeleg() {
    return BPState.activeBelege[BPState.activeIndex];
}

function getDecisionFor(belegId) {
    return BPState.decisions[belegId] || null;
}

function isBelegDecided(belegId) {
    return !!BPState.decisions[belegId];
}

function countBPDecisions() {
    return Object.keys(BPState.decisions).length;
}

function saveBPDecision(belegId, action, markedFields) {
    BPState.decisions[belegId] = {
        action: action,
        markedFields: markedFields || [],
        timestamp: Date.now()
    };
}

function navigateBP(delta) {
    const newIdx = BPState.activeIndex + delta;
    if (newIdx >= 0 && newIdx < BPState.activeBelege.length) {
        BPState.activeIndex = newIdx;
        return true;
    }
    return false;
}

function jumpBPToIndex(idx) {
    if (idx >= 0 && idx < BPState.activeBelege.length) {
        BPState.activeIndex = idx;
    }
}

/* ============================================================
 * TIMER
 * ============================================================ */

function stopBPTimer() {
    if (BPState.timerInterval) {
        clearInterval(BPState.timerInterval);
        BPState.timerInterval = null;
    }
}

function getBPElapsedSeconds() {
    if (!BPState.timerStart) return 0;
    return Math.floor((Date.now() - BPState.timerStart) / 1000);
}

function formatBPTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
