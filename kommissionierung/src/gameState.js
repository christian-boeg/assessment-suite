/* ============================================================
 * GAME STATE · Zentraler Zustand
 * ------------------------------------------------------------
 * Hält den gesamten Spielzustand:
 *   - aktueller Modus (start/practice/assessment/result/final)
 *   - aktuelle Position im Gang
 *   - Lagerpaletten (Arbeitskopie)
 *   - Zielpalette
 *   - aktueller Packzettel
 *   - Timer, Fehler, Runden, Statistik
 * ============================================================ */

const GameState = {
    /* --- Modus --- */
    mode: 'start',               // 'start' | 'practice' | 'assessment'
    screen: 'screen-start',      // welcher Screen ist aktiv

    /* --- Runden --- */
    totalRounds: 5,
    currentRound: 0,             // 1..5 im Assessment, 0 in Practice
    usedOrderIds: [],            // welche Packzettel kamen schon vor
    roundResults: [],            // Array von Runden-Stats

    /* --- Timer --- */
    timerStart: 0,
    timerInterval: null,
    practiceSecondsLeft: 0,
    practiceDurationMin: 3,

    /* --- Lager --- */
    pallets: [],                 // tiefe Kopie von WAREHOUSE_LAYOUT
    viewStart: 0,                // 0..17 (zeigt Slots 0..2 bzw. 17..19)

    /* --- Zielpalette --- */
    targetPallet: {              // die "eigene" Palette des Spielers
        contents: {}             // { "A-1012": 5, "A-1048": 8, ... }
    },
    targetGoal: 0,               // 24 oder 28

    /* --- Aktueller Auftrag --- */
    currentOrder: null,

    /* --- Aktionen / Fehler --- */
    errorCount: 0,
    actionCount: 0,
    swapCount: 0,

    /* --- KPI-Tracking --- */
    walkTimeSeconds: 0,          // kumulierte Wegzeit (Sekunden)
    pickTimeSeconds: 0,          // kumulierte Pickzeit (Sekunden)
    lastSlotPosition: 2,         // letzte virtuelle Spieler-Position
                                  // (Mitte des Sichtfensters = viewStart+2)
    totalCartonsPicked: 0,       // wie viele Kartons wurden insgesamt gepickt

    /* --- Modal-Kontext --- */
    activePalletPosition: null,  // welche Palette ist gerade im Modal offen
};

/* ============================================================
 * RESET-Funktionen
 * ============================================================ */

/* Komplett-Reset, z.B. nach Übung oder bei Restart. */
function resetFullGame() {
    GameState.currentRound = 0;
    GameState.usedOrderIds = [];
    GameState.roundResults = [];
    GameState.errorCount = 0;
    GameState.actionCount = 0;
    GameState.swapCount = 0;
    GameState.walkTimeSeconds = 0;
    GameState.pickTimeSeconds = 0;
    GameState.totalCartonsPicked = 0;
    GameState.lastSlotPosition = 2;
    GameState.viewStart = 0;
    resetWarehouse();
    resetTargetPallet();
    stopTimer();
}

/* Lager auf Anfangszustand zurücksetzen. */
function resetWarehouse() {
    GameState.pallets = WAREHOUSE_LAYOUT.map(p => ({ ...p }));
}

/* Zielpalette komplett leeren. */
function resetTargetPallet() {
    GameState.targetPallet = { contents: {} };
}

/* Zähler für eine neue Runde zurücksetzen, Layout bleibt erhalten. */
function resetForNewRound() {
    GameState.errorCount = 0;
    GameState.actionCount = 0;
    GameState.swapCount = 0;
    GameState.walkTimeSeconds = 0;
    GameState.pickTimeSeconds = 0;
    GameState.totalCartonsPicked = 0;
    GameState.lastSlotPosition = 2;
    GameState.viewStart = 0;
    resetWarehouse();
    resetTargetPallet();
}

/* ============================================================
 * TIMER
 * ============================================================ */

function startTimer() {
    GameState.timerStart = Date.now();
}

function stopTimer() {
    if (GameState.timerInterval) {
        clearInterval(GameState.timerInterval);
        GameState.timerInterval = null;
    }
}

function getElapsedSeconds() {
    if (!GameState.timerStart) return 0;
    return Math.floor((Date.now() - GameState.timerStart) / 1000);
}

function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
