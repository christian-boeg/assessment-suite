/* ============================================================
 * FEHLERDIAGNOSE · UI (v0.2)
 * ------------------------------------------------------------
 * Neuerungen:
 *   - "Diagnose stellen"-Button als finale Aktion
 *   - feedbackMode='blind' versteckt isUseful/leadsToSolution
 *   - Bewerter-Ansicht mit komplettem Klick-Protokoll
 * ============================================================ */

const $fd = (id) => document.getElementById(id);

const CATEGORY_LABELS = {
    sicht:     'Sichtprüfung',
    lesen:     'Werte lesen',
    mess:      'Messungen',
    eingriff:  'Eingriffe / Tauschen'
};

function showFDScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.toggle('screen--active', s.id === screenId);
    });
    FDState.screen = screenId;
}

function renderFDAll() {
    if (FDState.screen !== 'screen-game') return;
    renderDefectBriefing();
    renderToolbox();
    renderLogbook();
    renderActiveResult();
    updateFDHeader();
}

/* ============================================================
 * HEADER
 * ============================================================ */
function updateFDHeader() {
    const elTime = $fd('fd-time');
    const elCost = $fd('fd-cost');
    const elRound = $fd('fd-round');
    const elMode = $fd('fd-mode-badge');
    if (elTime) elTime.textContent = formatFDTime(FDState.cumulativeTime);
    if (elCost) elCost.textContent = FDState.cumulativeCost + ' €';
    if (elRound) {
        if (FDState.mode === 'practice') elRound.textContent = 'Übung';
        else elRound.textContent = FDState.currentRound + ' / ' + FDState.totalRounds;
    }
    if (elMode) {
        elMode.textContent = FDState.mode === 'practice' ? 'Übungsmodus' : 'Assessment';
        elMode.classList.toggle('mode-badge--practice', FDState.mode === 'practice');
        elMode.classList.toggle('mode-badge--assessment', FDState.mode === 'assessment');
    }
}

/* ============================================================
 * LINKS: BRIEFING
 * ============================================================ */
function renderDefectBriefing() {
    const defect = FDState.currentDefect;
    if (!defect) return;
    $fd('fd-defect-id').textContent = defect.id;
    $fd('fd-defect-title').textContent = defect.title;
    $fd('fd-customer-report').textContent = defect.customerReport;
    $fd('fd-visible-symptoms').textContent = defect.visibleSymptoms;
}

/* ============================================================
 * MITTE: WERKZEUGKASTEN + DIAGNOSE-BUTTON
 * ============================================================ */
function renderToolbox() {
    const container = $fd('fd-toolbox');
    container.innerHTML = '';

    // Diagnose-Button oben (sichtbar wenn noch keine abgegeben)
    if (!FDState.diagnosisGiven) {
        const diagBox = document.createElement('div');
        diagBox.className = 'diagnosis-cta';
        diagBox.innerHTML =
            '<div class="diagnosis-cta-text">' +
                '<strong>Wenn du dich entschieden hast, gib eine Diagnose ab.</strong><br>' +
                '<span class="diagnosis-cta-hint">Nur ein Versuch. Sammle vorher die Informationen, die du brauchst.</span>' +
            '</div>' +
            '<button id="btn-submit-diagnosis" class="btn btn--accent">Diagnose stellen →</button>';
        container.appendChild(diagBox);
        $fd('btn-submit-diagnosis').onclick = openDiagnosisDialog;
    }

    // Gruppiere nach Kategorie
    const byCategory = {};
    for (const step of DIAGNOSTIC_STEPS) {
        if (!byCategory[step.category]) byCategory[step.category] = [];
        byCategory[step.category].push(step);
    }

    const order = ['sicht', 'lesen', 'mess', 'eingriff'];
    for (const cat of order) {
        const group = document.createElement('div');
        group.className = 'tool-group';

        const groupHead = document.createElement('div');
        groupHead.className = 'tool-group-header';
        groupHead.textContent = CATEGORY_LABELS[cat];
        group.appendChild(groupHead);

        const grid = document.createElement('div');
        grid.className = 'tool-grid';

        for (const step of byCategory[cat]) {
            const btn = document.createElement('button');
            btn.className = 'tool-btn';
            btn.dataset.stepId = step.id;
            const alreadyApplied = FDState.appliedSteps.some(s => s.stepId === step.id);
            if (alreadyApplied) btn.classList.add('is-applied');
            if (FDState.diagnosisGiven) btn.disabled = true;

            const costText = step.cost > 0 ? step.cost + ' €' : '';
            const timeText = formatFDTime(step.time);

            btn.innerHTML =
                '<span class="tool-btn-label">' + step.label + '</span>' +
                '<span class="tool-btn-meta">' +
                    '<span class="tool-btn-time">' + timeText + '</span>' +
                    (costText ? '<span class="tool-btn-cost">' + costText + '</span>' : '') +
                '</span>';

            btn.addEventListener('click', () => {
                if (FDState.diagnosisGiven) return;
                applyDiagnosticStep(step.id);
                renderFDAll();
            });
            grid.appendChild(btn);
        }
        group.appendChild(grid);
        container.appendChild(group);
    }
}

/* ============================================================
 * DIAGNOSE-DIALOG
 * Modal zum Abgeben der finalen Diagnose
 * ============================================================ */
function openDiagnosisDialog() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'diagnosis-modal';

    let stepsHtml = '';
    const byCategory = {};
    for (const step of DIAGNOSTIC_STEPS) {
        if (!byCategory[step.category]) byCategory[step.category] = [];
        byCategory[step.category].push(step);
    }
    const order = ['eingriff', 'mess', 'lesen', 'sicht'];
    for (const cat of order) {
        stepsHtml += '<div class="diag-cat-header">' + CATEGORY_LABELS[cat] + '</div>';
        stepsHtml += '<div class="diag-grid">';
        for (const step of byCategory[cat]) {
            stepsHtml += '<button class="diag-option" data-step="' + step.id + '">' +
                '<span class="diag-option-label">' + step.label + '</span>' +
                (step.cost > 0 ? '<span class="diag-option-cost">' + step.cost + ' €</span>' : '') +
            '</button>';
        }
        stepsHtml += '</div>';
    }

    overlay.innerHTML =
        '<div class="modal-card">' +
            '<div class="modal-header">' +
                '<h3>Diagnose stellen</h3>' +
                '<button class="modal-close" id="modal-cancel">×</button>' +
            '</div>' +
            '<div class="modal-body">' +
                '<p class="modal-intro">' +
                    'Welche Maßnahme behebt diesen Defekt? Wähle <strong>genau eine</strong>. ' +
                    'Eine falsche Wahl kann nicht zurückgenommen werden.' +
                '</p>' +
                stepsHtml +
            '</div>' +
        '</div>';
    document.body.appendChild(overlay);

    $fd('modal-cancel').onclick = () => overlay.remove();
    overlay.onclick = (e) => {
        if (e.target === overlay) overlay.remove();
    };
    overlay.querySelectorAll('.diag-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const stepId = btn.dataset.step;
            const step = getStepById(stepId);
            if (!confirm('Diagnose: "' + step.label + '"?\n\nKein zweiter Versuch möglich.')) return;
            overlay.remove();
            submitDiagnosis(stepId);
            onDefectFinished();
        });
    });
}

/* ============================================================
 * RECHTS: LOGBUCH + ERGEBNIS
 * ============================================================ */
function renderLogbook() {
    const container = $fd('fd-logbook');
    container.innerHTML = '';
    if (FDState.appliedSteps.length === 0) {
        container.innerHTML = '<div class="logbook-empty">Noch keine Schritte ausgeführt.</div>';
        return;
    }
    FDState.appliedSteps.forEach((entry, idx) => {
        const step = getStepById(entry.stepId);
        const label = step ? step.label : (entry.stepId === '_GIVE_UP_' ? '— aufgegeben —' : entry.stepId);
        const time = step ? step.time : (entry.time || 0);
        const cost = step ? step.cost : (entry.cost || 0);
        const li = document.createElement('div');
        li.className = 'logbook-entry';
        // Im Übungsmodus zeigen wir Wertung. Im Assessment NICHT.
        if (FDState.feedbackMode === 'live') {
            if (entry.leadsToSolution) li.classList.add('is-solution');
            else if (entry.isUseful)   li.classList.add('is-useful');
            else                       li.classList.add('is-useless');
        }
        li.innerHTML =
            '<div class="logbook-num">#' + (idx + 1) + '</div>' +
            '<div class="logbook-body">' +
                '<div class="logbook-label">' + label + '</div>' +
                '<div class="logbook-meta">' +
                    formatFDTime(time) +
                    (cost > 0 ? ' · ' + cost + ' €' : '') +
                '</div>' +
            '</div>';
        container.appendChild(li);
    });
}

function renderActiveResult() {
    const container = $fd('fd-result-pane');
    const result = FDState.activeStepResult;
    if (!result) {
        container.innerHTML = '<div class="result-placeholder">Wähle einen Diagnose-Schritt aus dem Werkzeugkasten.</div>';
        return;
    }

    // Im Assessment-Modus: KEINE Badges, kein "FEHLER BEHOBEN", nichts.
    let badge = '';
    if (FDState.feedbackMode === 'live') {
        if (result.leadsToSolution) badge = '<span class="result-badge result-badge--solved">DIAGNOSTISCH ENTSCHEIDEND</span>';
        else if (result.isUseful)   badge = '<span class="result-badge result-badge--useful">Hilfreich</span>';
        else                        badge = '<span class="result-badge result-badge--useless">Wenig Erkenntnisgewinn</span>';
    }

    container.innerHTML =
        '<div class="result-content">' +
            '<div class="result-step-label">' + result.label + '</div>' +
            badge +
            '<div class="result-text">' + escapeHtmlFD(result.result) + '</div>' +
            (FDState.feedbackMode === 'live' && result.coachNote
                ? '<div class="result-coach">💡 ' + escapeHtmlFD(result.coachNote) + '</div>'
                : ''
            ) +
        '</div>';
}

function escapeHtmlFD(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ============================================================
 * RUNDEN-ABSCHLUSS
 * ============================================================ */
function onDefectFinished() {
    const stats = evaluateFDRound();
    FDState.roundResults.push(stats);
    renderRoundResult(stats);
    showFDScreen('screen-round-result');
}

function renderRoundResult(stats) {
    $fd('fd-round-result-title').textContent =
        FDState.mode === 'practice'
            ? 'Übungs-Defekt abgeschlossen'
            : 'Runde ' + stats.round + ' von ' + FDState.totalRounds;

    $fd('fd-round-overall').textContent = stats.overallScore + ' %';

    // Status-Banner: gelöst / nicht gelöst
    const statusEl = $fd('fd-round-status');
    if (stats.isSolved) {
        statusEl.className = 'round-status round-status--solved';
        statusEl.innerHTML = '<strong>Diagnose korrekt.</strong> Defekt wurde behoben.';
    } else {
        statusEl.className = 'round-status round-status--failed';
        statusEl.innerHTML =
            '<strong>Diagnose nicht korrekt.</strong> ' +
            'Abgegeben: <em>' + escapeHtmlFD(stats.diagnosisGivenLabel) + '</em>. ' +
            'Korrekt wäre gewesen: <em>' + escapeHtmlFD(stats.correctSolutionLabel) + '</em>.';
    }

    // Score-Komponenten + Statistik
    const html = [
        scoreTile('Lösungserfolg', stats.successScore, stats.isSolved ? 'gelöst' : 'nicht gelöst'),
        scoreTile('Diagnostische Tiefe', stats.depthScore, stats.usefulSteps + '/' + stats.stepsApplied + ' sinnvoll'),
        scoreTile('Kosten', stats.costScore, stats.totalCost + ' €'),
        scoreTile('Zeit', stats.timeScore, stats.totalTimeFormatted)
    ].join('');
    $fd('fd-round-stats').innerHTML = html;

    // Bewerter-Detail-Tabelle
    renderBewerterDetail(stats);

    const btn = $fd('btn-next-round');
    if (FDState.mode === 'practice') {
        btn.textContent = 'Zur Übersicht';
    } else if (FDState.currentRound >= FDState.totalRounds) {
        btn.textContent = 'Zur Gesamtauswertung';
    } else {
        btn.textContent = 'Weiter zum nächsten Defekt';
    }
}

function renderBewerterDetail(stats) {
    const container = $fd('fd-bewerter-detail');
    if (!container) return;

    let rows = '';
    stats.stepDetails.forEach((s) => {
        let cls = '';
        if (s.isFinalDiagnosis && s.isWrongDiagnosis) cls = 'detail-row--wrong-diagnosis';
        else if (s.isFinalDiagnosis) cls = 'detail-row--correct-diagnosis';
        else if (s.isUseful) cls = 'detail-row--useful';
        else cls = 'detail-row--useless';

        const tag = s.isFinalDiagnosis
            ? (s.isWrongDiagnosis ? '❌ Falsche Diagnose' : '✓ Korrekte Diagnose')
            : (s.isUseful ? 'sinnvoll' : 'unnötig');

        rows += '<tr class="' + cls + '">' +
            '<td>' + s.index + '</td>' +
            '<td>' + escapeHtmlFD(s.label) + '</td>' +
            '<td>' + (s.cost > 0 ? s.cost + ' €' : '–') + '</td>' +
            '<td>' + formatFDTime(s.time) + '</td>' +
            '<td>' + tag + '</td>' +
            '<td>' + escapeHtmlFD(s.coachNote) + '</td>' +
        '</tr>';
    });

    container.innerHTML =
        '<h3 class="detail-title">Bewerter-Auswertung · jeder Schritt</h3>' +
        '<table class="detail-table">' +
            '<thead><tr>' +
                '<th>#</th>' +
                '<th>Schritt</th>' +
                '<th>Kosten</th>' +
                '<th>Zeit</th>' +
                '<th>Bewertung</th>' +
                '<th>Begründung</th>' +
            '</tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
        '</table>' +
        '<div class="detail-summary">' +
            '<div>Ursache: <strong>' + escapeHtmlFD(stats.rootCause) + '</strong></div>' +
            '<div>Korrekte Maßnahme: <strong>' + escapeHtmlFD(stats.correctSolutionLabel) + '</strong></div>' +
            '<div>Abgegebene Diagnose: <strong>' + escapeHtmlFD(stats.diagnosisGivenLabel) + '</strong></div>' +
        '</div>';
}

function renderFinalResult(final) {
    const html = [
        scoreTile('⌀ Lösungserfolg', final.avgSuccessScore, final.solvedCount + '/' + final.totalRounds + ' gelöst'),
        scoreTile('⌀ Diagnostische Tiefe', final.avgDepthScore, ''),
        scoreTile('⌀ Kosten', final.avgCostScore, '⌀ ' + final.avgCost + ' €'),
        scoreTile('⌀ Zeit', final.avgTimeScore, '⌀ ' + final.avgTimeFormatted),
        statTile('Beste Runde', 'R' + final.bestRound),
        statTile('Schwächste Runde', 'R' + final.worstRound)
    ].join('');
    $fd('fd-final-stats').innerHTML = html;
    $fd('fd-final-overall').textContent = final.avgOverall + ' %';
    $fd('fd-final-verdict').textContent = final.verdict;
}

function scoreTile(label, score, detail) {
    let mod = '';
    if (score >= 85) mod = 'is-good';
    else if (score < 50) mod = 'is-bad';
    return '<div class="result-stat">' +
        '<span class="result-stat-label">' + label + '</span>' +
        '<span class="result-stat-value ' + mod + '">' + score + ' %</span>' +
        (detail ? '<span class="result-stat-detail">' + detail + '</span>' : '') +
    '</div>';
}

function statTile(label, value) {
    return '<div class="result-stat">' +
        '<span class="result-stat-label">' + label + '</span>' +
        '<span class="result-stat-value">' + value + '</span>' +
    '</div>';
}
