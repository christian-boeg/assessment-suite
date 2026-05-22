/* ============================================================
 * POSTKORB · App-Controller
 * ------------------------------------------------------------
 * Start, Übergänge, Events, Timer.
 * ============================================================ */

function startAssessment() {
    resetPostkorb();

    PostkorbState.role     = $('pk-role').value;
    PostkorbState.duration = $('pk-duration').value;

    showPkScreen('screen-game');
    startPostkorbTimer();
    PostkorbState.started = true;

    // Erste Sicht: noch kein Vorgang ausgewählt
    renderPkAll();

    // Timer-Intervall
    PostkorbState.timerInterval = setInterval(() => {
        updatePkTimer();
        renderSidebar();  // Prognose aktualisieren
    }, 1000);
}

function finishAssessment() {
    if (!PostkorbState.started) return;
    PostkorbState.started = false;
    stopPostkorbTimer();
    const result = evaluatePostkorb();
    renderResult(result);
    showPkScreen('screen-result');
}

function restartToStart() {
    stopPostkorbTimer();
    resetPostkorb();
    showPkScreen('screen-start');
}

/* ============================================================
 * EVENT-BINDINGS
 * ============================================================ */

function bindAppEvents() {
    // Startbildschirm
    $('btn-start-assessment').addEventListener('click', startAssessment);

    // Spielbildschirm
    $('btn-finish-early').addEventListener('click', () => {
        const done = countDecisions();
        const total = PostkorbState.items.length;
        if (done < total) {
            if (!confirm('Du hast erst ' + done + ' von ' + total + ' Vorgängen bearbeitet. ' +
                         'Wirklich vorzeitig beenden?')) return;
        }
        finishAssessment();
    });

    $('btn-cancel').addEventListener('click', () => {
        if (confirm('Übung abbrechen? Alle Eingaben gehen verloren.')) {
            restartToStart();
        }
    });

    // Ergebnis
    $('btn-result-restart').addEventListener('click', restartToStart);

    // Rolle-Beschreibung beim Ändern aktualisieren
    $('pk-role').addEventListener('change', updateRoleDescription);
    updateRoleDescription();
}

function updateRoleDescription() {
    const role = POSTKORB_ROLES[$('pk-role').value];
    const el = $('pk-role-desc');
    if (el) el.textContent = role.description;
}

/* ============================================================
 * BOOT
 * ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    resetPostkorb();
    bindAppEvents();
    showPkScreen('screen-start');
});
