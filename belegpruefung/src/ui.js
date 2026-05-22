/* ============================================================
 * BELEGPRÜFUNG · UI
 * ============================================================ */

const $bp = (id) => document.getElementById(id);

const BELEG_TYPE_LABELS = {
    rechnung:    'RECHNUNG',
    quittung:    'QUITTUNG',
    mahnung:     'MAHNUNG',
    lieferschein:'LIEFERSCHEIN',
    werbung:     'WERBUNG'
};

function showBPScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.toggle('screen--active', s.id === screenId);
    });
    BPState.screen = screenId;
}

function renderBPAll() {
    if (BPState.screen !== 'screen-game') return;
    renderBPHeader();
    renderBPSidebar();
    renderBPBeleg();
    updateBPTimer();
}

/* ============================================================
 * HEADER
 * ============================================================ */

function renderBPHeader() {
    $bp('bp-total').textContent = BPState.activeBelege.length;
    $bp('bp-decided-count').textContent = countBPDecisions();
}

function updateBPTimer() {
    const el = $bp('bp-timer');
    if (!el) return;
    const elapsed = getBPElapsedSeconds();
    const remaining = Math.max(0, BPState.secondsTotal - elapsed);
    BPState.secondsLeft = remaining;
    el.textContent = formatBPTime(remaining);
    el.classList.toggle('is-low', remaining < 180);
    el.classList.toggle('is-critical', remaining < 60);
    if (remaining <= 0 && BPState.started) {
        finishBP();
    }
}

/* ============================================================
 * SIDEBAR (BELEG-LISTE LINKS)
 * ============================================================ */

function renderBPSidebar() {
    const list = $bp('bp-sidebar');
    list.innerHTML = '';

    BPState.activeBelege.forEach((beleg, idx) => {
        const decided = isBelegDecided(beleg.id);
        const active = idx === BPState.activeIndex;

        const item = document.createElement('div');
        item.className = 'sidebar-item';
        if (active) item.classList.add('is-active');
        if (decided) item.classList.add('is-done');

        const decision = getDecisionFor(beleg.id);
        const actionBadge = decision
            ? '<span class="sidebar-action sidebar-action--' + decision.action + '">' + getActionLabel(decision.action) + '</span>'
            : '';

        item.innerHTML =
            '<div class="sidebar-num">#' + (idx + 1) + '</div>' +
            '<div class="sidebar-body">' +
                '<div class="sidebar-type">' + (BELEG_TYPE_LABELS[beleg.type] || beleg.type) + '</div>' +
                '<div class="sidebar-sender">' + escapeHtmlBP(beleg.sender) + '</div>' +
                actionBadge +
            '</div>';
        item.addEventListener('click', () => {
            jumpBPToIndex(idx);
            renderBPAll();
        });
        list.appendChild(item);
    });
}

function getActionLabel(actionId) {
    return BP_ACTIONS.find(a => a.id === actionId)?.label || actionId;
}

/* ============================================================
 * BELEG-ANZEIGE (MITTE)
 * ============================================================ */

function renderBPBeleg() {
    const container = $bp('bp-beleg');
    const beleg = getActiveBeleg();
    if (!beleg) {
        container.innerHTML = '<div class="beleg-placeholder">Kein Beleg ausgewählt.</div>';
        return;
    }

    const decision = getDecisionFor(beleg.id);
    const markedFields = decision?.markedFields || [];

    const fieldClass = (fieldId) =>
        markedFields.includes(fieldId) ? 'beleg-field is-marked' : 'beleg-field';

    // Items rendern
    let itemsHtml = '';
    if (beleg.items && beleg.items.length > 0) {
        itemsHtml = '<table class="beleg-items"><thead><tr>' +
            '<th>Position</th><th>Menge</th><th>Einzelpreis</th><th>Gesamt</th>' +
            '</tr></thead><tbody>';
        for (const item of beleg.items) {
            itemsHtml += '<tr>' +
                '<td>' + escapeHtmlBP(item.description) + '</td>' +
                '<td>' + (item.qty != null ? item.qty : '–') + '</td>' +
                '<td>' + (item.unitPrice != null ? formatMoney(item.unitPrice) : '–') + '</td>' +
                '<td>' + (item.total != null ? formatMoney(item.total) : '–') + '</td>' +
            '</tr>';
        }
        itemsHtml += '</tbody></table>';
    }

    // Totals nur wenn vorhanden
    let totalsHtml = '';
    if (beleg.grossTotal != null) {
        totalsHtml =
            '<div class="beleg-totals">' +
                '<div class="' + fieldClass('netTotal') + '" data-field="netTotal">' +
                    '<span class="field-label">Netto</span>' +
                    '<span class="field-value">' + formatMoney(beleg.netTotal) + '</span>' +
                '</div>' +
                '<div class="' + fieldClass('taxAmount') + '" data-field="taxAmount">' +
                    '<span class="field-label">MwSt ' + beleg.taxRate + '%</span>' +
                    '<span class="field-value">' + formatMoney(beleg.taxAmount) + '</span>' +
                '</div>' +
                '<div class="' + fieldClass('grossTotal') + ' is-emphasized" data-field="grossTotal">' +
                    '<span class="field-label">Endbetrag</span>' +
                    '<span class="field-value">' + formatMoney(beleg.grossTotal) + '</span>' +
                '</div>' +
            '</div>';
    }

    container.innerHTML =
        '<div class="beleg-paper">' +
            '<div class="beleg-paper-head">' +
                '<div class="beleg-type-badge beleg-type-badge--' + beleg.type + '">' +
                    (BELEG_TYPE_LABELS[beleg.type] || beleg.type) +
                '</div>' +
                '<div class="beleg-id-mark">' + beleg.id + '</div>' +
            '</div>' +

            '<div class="' + fieldClass('sender') + '" data-field="sender">' +
                '<div class="field-label">Absender</div>' +
                '<div class="field-value">' +
                    '<strong>' + escapeHtmlBP(beleg.sender) + '</strong><br>' +
                    escapeHtmlBP(beleg.senderAddress || '') +
                    (beleg.senderTaxId ? '<br><span class="beleg-meta">USt-ID: ' + escapeHtmlBP(beleg.senderTaxId) + '</span>' : (beleg.type !== 'werbung' && beleg.type !== 'lieferschein' ? '<br><span class="beleg-meta beleg-meta--warning">USt-ID: nicht angegeben</span>' : '')) +
                '</div>' +
            '</div>' +

            '<div class="beleg-meta-grid">' +
                '<div class="' + fieldClass('invoiceNumber') + '" data-field="invoiceNumber">' +
                    '<span class="field-label">Beleg-Nr.</span>' +
                    '<span class="field-value">' + escapeHtmlBP(beleg.invoiceNumber || '–') + '</span>' +
                '</div>' +
                '<div class="' + fieldClass('date') + '" data-field="date">' +
                    '<span class="field-label">Datum</span>' +
                    '<span class="field-value">' + (beleg.date || '<span class="beleg-meta-warning">— FEHLT —</span>') + '</span>' +
                '</div>' +
                (beleg.dueDate ?
                    '<div class="' + fieldClass('dueDate') + '" data-field="dueDate">' +
                        '<span class="field-label">Fällig</span>' +
                        '<span class="field-value">' + beleg.dueDate + '</span>' +
                    '</div>' : '') +
            '</div>' +

            (beleg.originalInvoice ?
                '<div class="beleg-reference">Bezugnehmend auf Rechnung: <strong>' + escapeHtmlBP(beleg.originalInvoice) + '</strong></div>'
                : '') +

            '<div class="' + fieldClass('items') + '" data-field="items">' + itemsHtml + '</div>' +
            totalsHtml +

        '</div>' +

        renderBelegActions(beleg, decision) +
        renderNavigation();

    bindBelegEvents(beleg);
}

function renderBelegActions(beleg, decision) {
    let buttons = '';
    for (const action of BP_ACTIONS) {
        const isSelected = decision?.action === action.id;
        buttons += '<button class="action-btn' + (isSelected ? ' is-selected' : '') + '" data-action="' + action.id + '">' +
            '<span class="action-label">' + action.label + '</span>' +
            '<span class="action-desc">' + action.description + '</span>' +
        '</button>';
    }

    return '<div class="beleg-actions-section">' +
        '<div class="actions-hint">' +
            '<strong>Tipp:</strong> Klicke auf Felder im Beleg oben, um sie als auffällig zu markieren (z.B. falsche MwSt, fehlende USt-ID, dubioser Absender). Wähle dann unten die passende Aktion.' +
        '</div>' +
        '<div class="actions-grid">' + buttons + '</div>' +
    '</div>';
}

function renderNavigation() {
    const idx = BPState.activeIndex;
    const total = BPState.activeBelege.length;
    return '<div class="beleg-nav">' +
        '<button id="bp-prev" class="btn btn--ghost"' + (idx <= 0 ? ' disabled' : '') + '>← Vorheriger</button>' +
        '<span class="beleg-nav-pos">Beleg ' + (idx + 1) + ' von ' + total + '</span>' +
        '<button id="bp-next" class="btn btn--ghost"' + (idx >= total - 1 ? ' disabled' : '') + '>Nächster →</button>' +
    '</div>';
}

function bindBelegEvents(beleg) {
    // Feld-Klicks: Markierungs-Toggle
    document.querySelectorAll('.beleg-field').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFieldMark(beleg, el.dataset.field);
        });
    });

    // Aktion-Buttons
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            const existing = getDecisionFor(beleg.id);
            const marked = existing?.markedFields || [];
            saveBPDecision(beleg.id, action, marked);
            // Automatisch zum nächsten Beleg
            if (BPState.activeIndex < BPState.activeBelege.length - 1) {
                navigateBP(1);
            }
            renderBPAll();
        });
    });

    // Navigation
    $bp('bp-prev')?.addEventListener('click', () => { navigateBP(-1); renderBPAll(); });
    $bp('bp-next')?.addEventListener('click', () => { navigateBP(1); renderBPAll(); });
}

function toggleFieldMark(beleg, fieldId) {
    if (!fieldId) return;
    const existing = getDecisionFor(beleg.id);
    let marked = existing ? existing.markedFields.slice() : [];
    const action = existing?.action;
    if (marked.includes(fieldId)) {
        marked = marked.filter(f => f !== fieldId);
    } else {
        marked.push(fieldId);
    }
    if (action) {
        saveBPDecision(beleg.id, action, marked);
    } else {
        // Nur Markierung speichern, ohne Aktion (Spieler kann später entscheiden)
        BPState.decisions[beleg.id] = { action: null, markedFields: marked, timestamp: Date.now() };
    }
    renderBPBeleg();
    renderBPSidebar();
}

function formatMoney(n) {
    if (n == null) return '–';
    return n.toFixed(2).replace('.', ',') + ' €';
}

function escapeHtmlBP(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ============================================================
 * ERGEBNIS
 * ============================================================ */

function renderBPResult(stats) {
    $bp('bp-result-overall').textContent = stats.overallScore + ' %';
    $bp('bp-result-verdict').textContent = stats.verdict;

    const html = [
        scoreTileBP('Aktions-Treffer', stats.actionScore, '50%',
            stats.actionHits + ' von ' + stats.decided + ' korrekt'),
        scoreTileBP('Fehler-Markierung', stats.markerScore, '30%',
            'Erkennung auffälliger Felder'),
        scoreTileBP('Vollständigkeit', stats.completenessScore, '20%',
            stats.decided + ' von ' + stats.total + ' bearbeitet'),
        scoreTileBP('Fallen erkannt', stats.trapsTotal > 0 ? Math.round((stats.trapsCorrect / stats.trapsTotal) * 100) : 100, '',
            stats.trapsCorrect + ' von ' + stats.trapsTotal + ' fehlerhaften Belegen')
    ].join('');
    $bp('bp-result-scores').innerHTML = html;

    const statsHtml = [
        statTileBP('Gesamtzeit', stats.elapsedFormatted),
        statTileBP('Bezahlt', stats.actionCounts.pay || 0),
        statTileBP('Geklärt', stats.actionCounts.clarify || 0),
        statTileBP('Abgelehnt', stats.actionCounts.reject || 0),
        statTileBP('Abgelegt', stats.actionCounts.file || 0),
        statTileBP('Weggeworfen', stats.actionCounts.discard || 0)
    ].join('');
    $bp('bp-result-stats').innerHTML = statsHtml;
}

function scoreTileBP(label, value, weight, detail) {
    let mod = '';
    if (value >= 85) mod = 'is-good';
    else if (value < 50) mod = 'is-bad';
    return '<div class="score-card">' +
        '<div class="score-card-head">' +
            '<span class="score-card-label">' + label + '</span>' +
            (weight ? '<span class="score-card-weight">' + weight + '</span>' : '') +
        '</div>' +
        '<div class="score-card-value ' + mod + '">' + value + ' %</div>' +
        '<div class="score-card-detail">' + detail + '</div>' +
    '</div>';
}

function statTileBP(label, value) {
    return '<div class="stat-row">' +
        '<span class="stat-row-label">' + label + '</span>' +
        '<span class="stat-row-value">' + value + '</span>' +
    '</div>';
}
