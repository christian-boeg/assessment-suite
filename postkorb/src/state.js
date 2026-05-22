/* ============================================================
 * POSTKORB · State
 * ------------------------------------------------------------
 * Hält den gesamten Zustand der Übung.
 * ============================================================ */

const PostkorbState = {
    /* --- Modus --- */
    screen: 'screen-start',       // start | game | result
    started: false,

    /* --- Konfiguration --- */
    role: 'fuehrungskraft',       // 'fuehrungskraft' | 'sachbearbeitung'
    duration: 'klassisch',        // 'kurz' | 'klassisch'

    /* --- Timer --- */
    timerStart: 0,
    timerInterval: null,
    secondsTotal: 0,
    secondsLeft: 0,

    /* --- Vorgänge --- */
    items: [],                    // Arbeitskopie aller Vorgänge
    activeItemId: null,           // welcher Vorgang ist gerade offen

    /* --- Aktionen / Tracking --- */
    decisions: {},                // { itemId: { action, delegateTo, scheduleDate, note, decisionOrder } }
    decisionCounter: 0,           // Reihenfolge, in der Entscheidungen getroffen wurden
    openedOrder: [],              // Reihenfolge der angeklickten Vorgänge (für Priorisierungs-Analyse)
};

/* Komplett-Reset. */
function resetPostkorb() {
    PostkorbState.started = false;
    PostkorbState.items = POSTKORB_VORGAENGE.map(v => ({ ...v }));
    PostkorbState.decisions = {};
    PostkorbState.decisionCounter = 0;
    PostkorbState.openedOrder = [];
    PostkorbState.activeItemId = null;
    stopPostkorbTimer();
}

/* ============================================================
 * TIMER
 * ============================================================ */

function startPostkorbTimer() {
    PostkorbState.timerStart = Date.now();
    PostkorbState.secondsTotal = POSTKORB_DURATIONS[PostkorbState.duration].minutes * 60;
    PostkorbState.secondsLeft = PostkorbState.secondsTotal;
}

function stopPostkorbTimer() {
    if (PostkorbState.timerInterval) {
        clearInterval(PostkorbState.timerInterval);
        PostkorbState.timerInterval = null;
    }
}

function getPostkorbElapsedSeconds() {
    if (!PostkorbState.timerStart) return 0;
    return Math.floor((Date.now() - PostkorbState.timerStart) / 1000);
}

function formatPostkorbTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

/* ============================================================
 * ITEM-HELPER
 * ============================================================ */

function getItemById(id) {
    return PostkorbState.items.find(it => it.id === id);
}

function getDecision(id) {
    return PostkorbState.decisions[id] || null;
}

function isDecided(id) {
    return !!PostkorbState.decisions[id];
}

function countDecisions() {
    return Object.keys(PostkorbState.decisions).length;
}

function countByAction(action) {
    return Object.values(PostkorbState.decisions).filter(d => d.action === action).length;
}

function countOpenUrgent() {
    return PostkorbState.items.filter(it =>
        it.urgency === 'high' && !isDecided(it.id)
    ).length;
}

/* Speichert oder aktualisiert eine Entscheidung für einen Vorgang. */
function saveDecision(id, payload) {
    const isNew = !PostkorbState.decisions[id];
    PostkorbState.decisions[id] = {
        action: payload.action,
        delegateTo: payload.delegateTo || null,
        scheduleDate: payload.scheduleDate || null,
        note: payload.note || '',
        decisionOrder: isNew ? ++PostkorbState.decisionCounter : PostkorbState.decisions[id].decisionOrder
    };
}

/* Entfernt eine Entscheidung wieder (Spieler kann zurücknehmen). */
function clearDecision(id) {
    delete PostkorbState.decisions[id];
}

/* Trackt, dass ein Vorgang geöffnet wurde (für Priorisierungs-Analyse). */
function trackItemOpened(id) {
    if (!PostkorbState.openedOrder.includes(id)) {
        PostkorbState.openedOrder.push(id);
    }
}
