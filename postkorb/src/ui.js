/* ============================================================
 * POSTKORB · UI
 * ------------------------------------------------------------
 * DOM-Rendering. Drei Hauptbereiche:
 *   - Eingangsliste links
 *   - Vorgang-Detail in der Mitte
 *   - Übersicht/Stats rechts
 * ============================================================ */

const $ = (id) => document.getElementById(id);

function showPkScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.toggle('screen--active', s.id === screenId);
    });
    PostkorbState.screen = screenId;
}

/* ============================================================
 * KOMPLETT-RENDER
 * ============================================================ */

function renderPkAll() {
    if (PostkorbState.screen !== 'screen-game') return;
    renderInbox();
    renderActiveItem();
    renderSidebar();
    updatePkTimer();
}

/* ============================================================
 * HEADER / TIMER
 * ============================================================ */

function updatePkTimer() {
    const el = $('pk-timer');
    if (!el) return;
    const elapsed = getPostkorbElapsedSeconds();
    const remaining = Math.max(0, PostkorbState.secondsTotal - elapsed);
    PostkorbState.secondsLeft = remaining;
    el.textContent = formatPostkorbTime(remaining);

    // Warnungs-Farbe wenn unter 5 Minuten
    el.classList.toggle('is-low', remaining < 300);
    el.classList.toggle('is-critical', remaining < 60);

    if (remaining <= 0 && PostkorbState.started) {
        finishAssessment();
    }
}

/* ============================================================
 * EINGANGSLISTE (LINKS)
 * ============================================================ */

const TYPE_LABELS = {
    email:      'E-MAIL',
    phone_note: 'NOTIZ',
    voicemail:  'VOICEMAIL',
    letter:     'BRIEF'
};

function renderInbox() {
    const list = $('pk-inbox');
    list.innerHTML = '';
    const items = PostkorbState.items;

    for (const item of items) {
        const decision = getDecision(item.id);
        const isActive = item.id === PostkorbState.activeItemId;
        const isDone = !!decision;

        const li = document.createElement('div');
        li.className = 'inbox-item';
        if (isActive) li.classList.add('is-active');
        if (isDone) li.classList.add('is-done');

        const showUrgentBadge = item.urgencyHint === 'visible' && item.urgency === 'high';

        li.innerHTML =
            '<div class="inbox-item-meta">' +
                '<span class="inbox-type">' + TYPE_LABELS[item.type] + '</span>' +
                '<span class="inbox-time">' + item.receivedAt + '</span>' +
            '</div>' +
            '<div class="inbox-sender">' + escapeHtml(item.sender) + '</div>' +
            '<div class="inbox-subject">' + escapeHtml(item.subject) + '</div>' +
            (showUrgentBadge ? '<span class="badge badge--urgent">DRINGEND</span>' : '') +
            (isDone ? '<span class="badge badge--done">' + decisionLabel(decision.action) + '</span>' : '');

        li.addEventListener('click', () => openItem(item.id));
        list.appendChild(li);
    }
}

function decisionLabel(action) {
    return {
        self:     'Selbst erledigt',
        delegate: 'Delegiert',
        schedule: 'Termin',
        file:     'Abgelegt',
        discard:  'Verworfen'
    }[action] || action;
}

function escapeHtml(s) {
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/* ============================================================
 * VORGANG-DETAIL (MITTE)
 * ============================================================ */

function renderActiveItem() {
    const container = $('pk-detail');
    const id = PostkorbState.activeItemId;
    if (!id) {
        container.innerHTML =
            '<div class="detail-placeholder">' +
                '<p>Wähle einen Vorgang aus der Eingangsliste links, um ihn zu bearbeiten.</p>' +
            '</div>';
        return;
    }

    const item = getItemById(id);
    const decision = getDecision(id);
    const role = POSTKORB_ROLES[PostkorbState.role];

    const html = [
        '<div class="detail-header">',
            '<div class="detail-meta">',
                '<span class="detail-id">' + item.id + '</span>',
                '<span class="detail-type">' + TYPE_LABELS[item.type] + '</span>',
                '<span class="detail-time">' + item.receivedAt + ' Uhr</span>',
            '</div>',
        '</div>',

        '<div class="detail-sender-block">',
            '<span class="detail-label">Von</span>',
            '<span class="detail-sender">' + escapeHtml(item.sender) + '</span>',
        '</div>',

        '<h2 class="detail-subject">' + escapeHtml(item.subject) + '</h2>',

        '<div class="detail-body">',
            escapeHtml(item.body).replace(/\n/g, '<br>'),
        '</div>',

        '<div class="detail-actions-section">',
            '<span class="detail-label">Deine Entscheidung</span>',
            '<div class="action-buttons">',
                actionButton('self',     'Selbst erledigen', decision),
                role.canDelegate
                    ? actionButton('delegate', 'Delegieren', decision)
                    : '',
                actionButton('schedule', 'Termin setzen',  decision),
                actionButton('file',     'Ablegen',        decision),
                actionButton('discard',  'Wegwerfen',      decision),
            '</div>',

            // Sub-Inputs je nach gewählter Aktion
            renderActionDetails(item, decision, role),

            '<div class="note-field">',
                '<label class="detail-label" for="pk-note">Notiz / Begründung (optional)</label>',
                '<textarea id="pk-note" class="note-textarea" placeholder="Kurze Begründung deiner Entscheidung..." rows="3">' +
                    escapeHtml(decision?.note || '') +
                '</textarea>',
            '</div>',

            '<div class="action-confirm-row">',
                decision
                    ? '<button id="btn-clear-decision" class="btn btn--ghost">Entscheidung zurücknehmen</button>'
                    : '',
                '<button id="btn-save-decision" class="btn btn--primary">' +
                    (decision ? 'Aktualisieren' : 'Entscheidung speichern') +
                '</button>',
            '</div>',
        '</div>'
    ].join('');

    container.innerHTML = html;

    // Event-Bindings für diese Detailansicht
    bindDetailEvents(item);
}

function actionButton(action, label, decision) {
    const isSelected = decision && decision.action === action;
    return '<button class="action-btn' + (isSelected ? ' is-selected' : '') + '" data-action="' + action + '">' +
           label +
           '</button>';
}

function renderActionDetails(item, decision, role) {
    // State: was hat der Spieler gerade in den Action-Buttons gewählt?
    // (entweder die gespeicherte Decision, oder die noch nicht gespeicherte Auswahl)
    const currentAction = window._pkPendingAction || decision?.action;

    if (currentAction === 'delegate' && role.canDelegate) {
        let html = '<div class="action-detail"><label class="detail-label" for="pk-delegate-to">An wen delegieren?</label>';
        html += '<select id="pk-delegate-to" class="detail-select">';
        html += '<option value="">— bitte wählen —</option>';
        for (const m of TEAM_MEMBERS) {
            const sel = (decision?.delegateTo === m.id) ? ' selected' : '';
            html += '<option value="' + m.id + '"' + sel + '>' + escapeHtml(m.name) + ' (' + escapeHtml(m.role) + ')</option>';
        }
        html += '</select></div>';
        return html;
    }

    if (currentAction === 'schedule') {
        const currentDate = decision?.scheduleDate || '';
        let html = '<div class="action-detail"><label class="detail-label" for="pk-schedule-date">Wann einplanen?</label>';
        html += '<select id="pk-schedule-date" class="detail-select">';
        html += '<option value="">— bitte wählen —</option>';
        for (const opt of [
            ['today', 'Heute später'],
            ['tomorrow', 'Morgen'],
            ['this_week', 'Diese Woche'],
            ['next_week', 'Nächste Woche'],
            ['later', 'Später / Termin offen']
        ]) {
            const sel = currentDate === opt[0] ? ' selected' : '';
            html += '<option value="' + opt[0] + '"' + sel + '>' + opt[1] + '</option>';
        }
        html += '</select></div>';
        return html;
    }

    return '';
}

function bindDetailEvents(item) {
    // Action-Buttons → setzen die pending-action und re-rendern
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            window._pkPendingAction = btn.dataset.action;
            // Wenn keine Entscheidung gespeichert ist, _pkPendingAction merken;
            // Wenn eine Entscheidung gespeichert ist, ändern wir nur die Auswahl visuell
            // bis der User "Aktualisieren" klickt.
            renderActiveItem();
        });
    });

    // Speichern
    $('btn-save-decision')?.addEventListener('click', () => {
        const action = window._pkPendingAction || getDecision(item.id)?.action;
        if (!action) {
            alert('Bitte zuerst eine Aktion auswählen.');
            return;
        }

        const payload = { action: action };

        if (action === 'delegate') {
            const sel = $('pk-delegate-to');
            if (!sel || !sel.value) {
                alert('Bitte wähle aus, an wen delegiert werden soll.');
                return;
            }
            payload.delegateTo = sel.value;
        }

        if (action === 'schedule') {
            const sel = $('pk-schedule-date');
            if (!sel || !sel.value) {
                alert('Bitte wähle einen Termin-Zeitpunkt.');
                return;
            }
            payload.scheduleDate = sel.value;
        }

        const noteEl = $('pk-note');
        if (noteEl) payload.note = noteEl.value.trim();

        saveDecision(item.id, payload);
        window._pkPendingAction = null;

        // Auto-zum nächsten unbearbeiteten Vorgang springen
        const next = findNextUndecided(item.id);
        if (next) {
            openItem(next.id);
        } else {
            PostkorbState.activeItemId = null;
            renderPkAll();
        }
    });

    // Zurücknehmen
    $('btn-clear-decision')?.addEventListener('click', () => {
        if (confirm('Entscheidung wirklich zurücknehmen?')) {
            clearDecision(item.id);
            window._pkPendingAction = null;
            renderActiveItem();
            renderInbox();
            renderSidebar();
        }
    });
}

function openItem(id) {
    PostkorbState.activeItemId = id;
    trackItemOpened(id);
    window._pkPendingAction = null;
    renderPkAll();
}

function findNextUndecided(currentId) {
    const items = PostkorbState.items;
    const idx = items.findIndex(it => it.id === currentId);
    // Erst von currentId+1 bis Ende suchen, dann von Anfang bis currentId
    for (let i = 1; i <= items.length; i++) {
        const nextIdx = (idx + i) % items.length;
        if (!isDecided(items[nextIdx].id)) return items[nextIdx];
    }
    return null;
}

/* ============================================================
 * SIDEBAR (RECHTS)
 * ============================================================ */

function renderSidebar() {
    const sidebar = $('pk-sidebar');
    if (!sidebar) return;
    const total = PostkorbState.items.length;
    const done = countDecisions();
    const urgentOpen = countOpenUrgent();
    const elapsed = getPostkorbElapsedSeconds();
    const avgTime = done > 0 ? Math.round(elapsed / done) : 0;
    const pct = Math.round((done / total) * 100);

    // Prognose: Schaffe ich es?
    let prognose = '';
    let prognoseClass = '';
    if (done > 0) {
        const remainingItems = total - done;
        const remainingTime = PostkorbState.secondsTotal - elapsed;
        const projectedTime = remainingItems * avgTime;
        if (projectedTime > remainingTime) {
            const missing = Math.round((projectedTime - remainingTime) / Math.max(1, avgTime));
            prognose = 'Knapp · ca. ' + missing + ' könnten übrig bleiben';
            prognoseClass = 'is-warning';
        } else {
            prognose = 'Im Plan · alle schaffbar';
            prognoseClass = 'is-good';
        }
    } else {
        prognose = 'Noch keine Daten';
    }

    sidebar.innerHTML =
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">Bearbeitet</span>' +
            '<span class="sidebar-value-big">' + done + ' / ' + total + '</span>' +
            '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '</div>' +
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">Sichtbar dringend offen</span>' +
            '<span class="sidebar-value ' + (urgentOpen > 0 ? 'is-warning' : 'is-good') + '">' + urgentOpen + '</span>' +
        '</div>' +
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">Selbst erledigt</span>' +
            '<span class="sidebar-value">' + countByAction('self') + '</span>' +
        '</div>' +
        (POSTKORB_ROLES[PostkorbState.role].canDelegate
            ? '<div class="sidebar-block">' +
                  '<span class="sidebar-label">Delegiert</span>' +
                  '<span class="sidebar-value">' + countByAction('delegate') + '</span>' +
              '</div>'
            : '') +
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">Terminiert</span>' +
            '<span class="sidebar-value">' + countByAction('schedule') + '</span>' +
        '</div>' +
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">Abgelegt / Verworfen</span>' +
            '<span class="sidebar-value">' + (countByAction('file') + countByAction('discard')) + '</span>' +
        '</div>' +
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">⌀ Zeit/Vorgang</span>' +
            '<span class="sidebar-value">' + formatPostkorbTime(avgTime) + '</span>' +
        '</div>' +
        '<div class="sidebar-block">' +
            '<span class="sidebar-label">Prognose</span>' +
            '<span class="sidebar-prognose ' + prognoseClass + '">' + prognose + '</span>' +
        '</div>';
}

/* ============================================================
 * ERGEBNIS-SCREEN
 * ============================================================ */

function renderResult(result) {
    $('pk-result-overall').textContent = result.overallScore + ' %';
    $('pk-result-verdict').textContent = result.verdict;

    const html = [
        scoreCard('Priorisierung', result.priorityScore, '30%',
            'Wurden dringende Vorgänge zuerst bearbeitet?',
            result.priorityInversions + ' Reihenfolge-Inversionen'),
        scoreCard('Entscheidungsqualität', result.decisionScore, '30%',
            'Wurde pro Vorgang eine plausible Aktion gewählt?',
            result.decisionGoodCount + ' von ' + result.decided + ' plausibel'),
        scoreCard('Vollständigkeit', result.completenessScore, '20%',
            'Wie viele Vorgänge wurden bearbeitet?',
            result.decided + ' von ' + result.total + ' bearbeitet'),
        scoreCard('Versteckte Schwerpunkte', result.trapScore, '20%',
            'Wurden unauffällig wichtige Vorgänge erkannt?',
            result.trapsCorrect + ' von ' + result.trapsTotal + ' erkannt')
    ].join('');
    $('pk-result-scores').innerHTML = html;

    const statsHtml = [
        statRow('Gesamtzeit', result.elapsedFormatted),
        statRow('⌀ Zeit pro Vorgang', result.avgTimeFormatted),
        statRow('Nicht bearbeitet', result.undecided),
        statRow('Selbst erledigt', result.actionCounts.self),
        statRow('Delegiert', result.actionCounts.delegate),
        statRow('Terminiert', result.actionCounts.schedule),
        statRow('Abgelegt', result.actionCounts.file),
        statRow('Verworfen', result.actionCounts.discard)
    ].join('');
    $('pk-result-stats').innerHTML = statsHtml;
}

function scoreCard(label, value, weight, description, detail) {
    let mod = '';
    if (value >= 85) mod = 'is-good';
    else if (value < 50) mod = 'is-bad';
    return '<div class="score-card">' +
        '<div class="score-card-head">' +
            '<span class="score-card-label">' + label + '</span>' +
            '<span class="score-card-weight">' + weight + '</span>' +
        '</div>' +
        '<div class="score-card-value ' + mod + '">' + value + ' %</div>' +
        '<div class="score-card-desc">' + description + '</div>' +
        '<div class="score-card-detail">' + detail + '</div>' +
    '</div>';
}

function statRow(label, value) {
    return '<div class="stat-row">' +
        '<span class="stat-row-label">' + label + '</span>' +
        '<span class="stat-row-value">' + value + '</span>' +
    '</div>';
}
