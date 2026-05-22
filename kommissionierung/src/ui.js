/* ============================================================
 * UI · DOM-Rendering und Event-Bindings
 * ------------------------------------------------------------
 * Direkte DOM-Manipulation. Kein Framework.
 * Funktionen sind nach Bereichen gruppiert:
 *   - Screen-Wechsel
 *   - Header / Topbar
 *   - Packzettel-Panel
 *   - Lagergang
 *   - Zielpalette
 *   - Modal
 *   - Ergebnis-Screens
 * ============================================================ */

const $ = (id) => document.getElementById(id);

/* ============================================================
 * SCREEN-WECHSEL
 * ============================================================ */

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.toggle('screen--active', s.id === screenId);
    });
    GameState.screen = screenId;
}

/* ============================================================
 * KOMPLETT-RENDER
 * Wird nach jeder Aktion aufgerufen, die den Zustand ändert.
 * ============================================================ */

function renderAll() {
    if (GameState.screen !== 'screen-game') return;
    renderHeader();
    renderOrderPanel();
    renderWarehouse();
    renderTargetPanel();
}

/* ============================================================
 * HEADER / TOPBAR
 * ============================================================ */

function renderHeader() {
    // Modus-Badge
    const badge = $('mode-badge');
    if (GameState.mode === 'practice') {
        badge.textContent = 'Übung';
        badge.classList.add('mode-badge--practice');
        badge.classList.remove('mode-badge--assessment');
    } else {
        badge.textContent = 'Assessment';
        badge.classList.add('mode-badge--assessment');
        badge.classList.remove('mode-badge--practice');
    }

    // Runden-Anzeige
    if (GameState.mode === 'practice') {
        $('round-indicator').textContent = 'Übung';
    } else {
        $('round-indicator').textContent =
            GameState.currentRound + ' / ' + GameState.totalRounds;
    }

    // Fehler-Zähler
    $('error-counter').textContent = GameState.errorCount;
}

function updateTimerDisplay() {
    const el = $('timer-display');
    if (!el) return;
    if (GameState.mode === 'practice') {
        // Countdown
        el.textContent = formatTime(Math.max(0, GameState.practiceSecondsLeft));
    } else {
        // Stoppuhr aufwärts
        el.textContent = formatTime(getElapsedSeconds());
    }
}

/* ============================================================
 * PACKZETTEL-PANEL
 * ============================================================ */

function renderOrderPanel() {
    const order = GameState.currentOrder;
    const tbody = $('order-table-body');

    if (!order) {
        $('order-id').textContent = '–';
        $('order-target').textContent = '– Kartons';
        tbody.innerHTML = '';
        return;
    }

    $('order-id').textContent = order.orderId;
    $('order-target').textContent = order.targetCartons + ' Kartons';

    tbody.innerHTML = '';
    for (const item of order.items) {
        const onTarget = getOnTargetCount(item.articleNumber);
        const status = getItemStatus(item);
        const tr = document.createElement('tr');
        if (status === 'ok') tr.classList.add('row-complete');
        if (status === 'over') tr.classList.add('row-over');

        const statusLabel = {
            'open':    'Offen',
            'partial': 'Offen',
            'ok':      'OK',
            'over':    'Zu viel'
        }[status];
        const statusClass = {
            'open':    'status-tag--open',
            'partial': 'status-tag--open',
            'ok':      'status-tag--ok',
            'over':    'status-tag--over'
        }[status];

        tr.innerHTML =
            '<td><span class="article-number">' + item.articleNumber + '</span></td>' +
            '<td>' + item.requiredCartons + '</td>' +
            '<td>' + onTarget + '</td>' +
            '<td><span class="status-tag ' + statusClass + '">' + statusLabel + '</span></td>';
        tbody.appendChild(tr);
    }
}

/* ============================================================
 * LAGERGANG
 * ============================================================ */

function renderWarehouse() {
    const visible = getVisiblePallets();
    const row = $('pallet-row');
    row.innerHTML = '';

    // Required-Artikel ermitteln (für Marker)
    const requiredArticles = new Set(
        (GameState.currentOrder?.items || []).map(i => i.articleNumber)
    );

    for (const pallet of visible) {
        const card = document.createElement('div');
        card.className = 'pallet-card';
        card.dataset.position = pallet.position;

        if (pallet.isEmptyPalletStack) {
            // Leerpaletten-Stapel: nicht klickbar, eigenes SVG, eigener Header
            card.classList.add('is-empty-stack');
            card.innerHTML =
                '<div class="pallet-header">' +
                    '<span class="pallet-position">Position ' + String(pallet.position).padStart(2, '0') + '</span>' +
                    '<span class="pallet-article pallet-article--label">Leerpaletten</span>' +
                '</div>' +
                '<div class="pallet-svg-container">' +
                    buildEmptyPalletStackSVG() +
                '</div>' +
                '<div class="pallet-footer">' +
                    '<span class="pallet-count-label">Vorrat · nicht klickbar</span>' +
                '</div>';
            // KEIN Klick-Handler
        } else {
            // Normale Artikel-Palette
            if (pallet.cartonCount === 0) card.classList.add('is-empty');
            if (requiredArticles.has(pallet.articleNumber)) card.classList.add('is-required');

            card.innerHTML =
                '<div class="pallet-header">' +
                    '<span class="pallet-position">Position ' + String(pallet.position).padStart(2, '0') + '</span>' +
                    '<span class="pallet-article">' + pallet.articleNumber + '</span>' +
                '</div>' +
                '<div class="pallet-svg-container">' +
                    buildPalletSVG(pallet.cartonCount, 'warehouse') +
                '</div>' +
                '<div class="pallet-footer">' +
                    '<span class="pallet-count-value">' + pallet.cartonCount + '</span>' +
                    '<span class="pallet-count-label">Kartons</span>' +
                '</div>';
            card.addEventListener('click', () => openModal(pallet.position));
        }

        row.appendChild(card);
    }

    // Positionsanzeige: Block-Bereich
    const blockIndex = getCurrentBlockIndex();
    const start = GameState.viewStart + 1;
    const end = Math.min(GameState.viewStart + VIEW_SIZE, GameState.pallets.length);
    $('position-indicator').textContent = start + '–' + end;
    const blockEl = $('block-indicator');
    if (blockEl) blockEl.textContent = (blockIndex + 1) + ' / ' + getBlockCount();

    // Nav-Buttons enablen/disablen
    $('btn-move-left').disabled = blockIndex === 0;
    $('btn-move-right').disabled = blockIndex >= getBlockCount() - 1;

    // Minimap
    renderMinimap(requiredArticles);
}

/* Erzeugt ein SVG eines kleinen Stapels leerer EUR-Paletten.
 * Wird für Position 1 (Leerpaletten-Vorrat) verwendet. */
function buildEmptyPalletStackSVG() {
    // 4 leere Paletten übereinander gestapelt
    const stroke = '#3D2817';
    const palHi  = '#A0734A';
    const palMid = '#7A5535';
    const palLo  = '#5C3F26';

    const PAL_H = 22;
    const KLOTZ_H = 6;
    const STACK_GAP = 0;     // Paletten liegen direkt aufeinander
    const STACK_COUNT = 4;
    const TOTAL_H = STACK_COUNT * (PAL_H + KLOTZ_H);
    const FLOOR_Y = 268;
    const TOP_Y = FLOOR_Y - TOTAL_H;

    let svg = '<svg viewBox="0 0 200 280" class="pallet-svg" xmlns="http://www.w3.org/2000/svg">';
    svg += '<defs>';
    svg += '<linearGradient id="emptyPalGrad" x1="0" y1="0" x2="0" y2="1">';
    svg += '<stop offset="0%" stop-color="' + palHi  + '"/>';
    svg += '<stop offset="50%" stop-color="' + palMid + '"/>';
    svg += '<stop offset="100%" stop-color="' + palLo  + '"/>';
    svg += '</linearGradient>';
    svg += '</defs>';

    // Bodenlinie
    svg += '<line x1="0" y1="' + FLOOR_Y + '" x2="200" y2="' + FLOOR_Y + '" stroke="' + palLo + '" stroke-width="0.8" opacity="0.3"/>';

    // Stapel zeichnen, von unten nach oben
    for (let i = 0; i < STACK_COUNT; i++) {
        const baseY = FLOOR_Y - (i + 1) * (PAL_H + KLOTZ_H);
        // Brett oben
        svg += '<rect x="10" y="' + baseY + '" width="180" height="' + PAL_H + '" fill="url(#emptyPalGrad)" stroke="' + stroke + '" stroke-width="0.5"/>';
        svg += '<line x1="10" y1="' + (baseY+7) + '" x2="190" y2="' + (baseY+7) + '" stroke="' + stroke + '" stroke-width="0.3" opacity="0.6"/>';
        svg += '<line x1="10" y1="' + (baseY+14) + '" x2="190" y2="' + (baseY+14) + '" stroke="' + stroke + '" stroke-width="0.3" opacity="0.6"/>';
        // Klötze (nur sichtbar für unterste Palette, sonst werden sie vom darüber liegenden Brett verdeckt)
        if (i === 0) {
            svg += '<rect x="15"  y="' + (baseY+PAL_H) + '" width="22" height="' + KLOTZ_H + '" fill="' + palLo + '" stroke="' + stroke + '" stroke-width="0.5"/>';
            svg += '<rect x="89"  y="' + (baseY+PAL_H) + '" width="22" height="' + KLOTZ_H + '" fill="' + palLo + '" stroke="' + stroke + '" stroke-width="0.5"/>';
            svg += '<rect x="163" y="' + (baseY+PAL_H) + '" width="22" height="' + KLOTZ_H + '" fill="' + palLo + '" stroke="' + stroke + '" stroke-width="0.5"/>';
        } else {
            // Schmaler Spalt zwischen Paletten als Schattenkante
            svg += '<rect x="10" y="' + (baseY+PAL_H) + '" width="180" height="' + KLOTZ_H + '" fill="' + palLo + '" opacity="0.8"/>';
        }
    }

    svg += '</svg>';
    return svg;
}

/* Erzeugt ein SVG-String für eine Palette mit beliebiger Karton-Anzahl.
 * Annahmen:
 *   - 4 Kartons pro Lage (2 vorne sichtbar, 2 hinten)
 *   - max 7 Lagen = 28 Kartons (28 ist die volle Palette)
 *   - bei nicht-vollen Lagen wird die Lücke vorne-rechts gezeigt
 *
 * Parameter:
 *   cartons - Anzahl Kartons (0..28+)
 *   variant - 'warehouse' (Standardfarbe) oder 'target' (etwas heller)
 *
 * Layout (viewBox 200×280):
 *   Bodenlinie: y=270
 *   Palette: y=240..262 (Deckbrett + Klötze)
 *   Kartons: jede Lage 32px hoch, von unten nach oben gestapelt
 *   Erste Lage liegt direkt auf der Palette (oberkante y=240)
 */
function buildPalletSVG(cartons, variant) {
    const isTarget = variant === 'target';
    // Farben (etwas unterschiedlich für Lager/Ziel)
    const kartonGradId = isTarget ? 'kartonTarget' : 'kartonWh';
    const palGradId    = isTarget ? 'palTarget'    : 'palWh';
    const kartonTopColor = isTarget ? '#C8965A' : '#A87842';
    const kartonHi  = isTarget ? '#D4A574' : '#C8965A';
    const kartonLo  = isTarget ? '#9C7142' : '#8B5A2B';
    const palHi  = '#A0734A';
    const palMid = '#7A5535';
    const palLo  = '#5C3F26';
    const stroke = '#3D2817';

    const LAYER_H = 32;
    const PAL_TOP_Y = 240;
    const PAL_H = 22;
    const KLOTZ_H = 6;
    const FLOOR_Y = PAL_TOP_Y + PAL_H + KLOTZ_H;     // 268

    const layers = [];
    let rem = cartons;
    // Wir bauen Lagen von unten nach oben:
    // Lage 1 hat oberkante = PAL_TOP_Y (y=240) → Karton-Rect bei y=240-32=208
    // Lage 2 bei y=208-32=176, usw.
    // Lagen-Index (1-basiert) → y-Position des Karton-Rects:
    //   y = PAL_TOP_Y - layerIndex * LAYER_H
    let layerIndex = 0;
    while (rem > 0 && layerIndex < 10) {
        layerIndex++;
        const inThisLayer = Math.min(4, rem);
        layers.push({ index: layerIndex, count: inThisLayer });
        rem -= inThisLayer;
    }

    // SVG-Defs (einmal pro Aufruf, IDs eindeutig per variant)
    let svg = '<svg viewBox="0 0 200 280" class="pallet-svg" xmlns="http://www.w3.org/2000/svg">';
    svg += '<defs>';
    svg += '<linearGradient id="' + kartonGradId + '" x1="0" y1="0" x2="0" y2="1">';
    svg += '<stop offset="0%" stop-color="' + kartonHi + '"/>';
    svg += '<stop offset="100%" stop-color="' + kartonLo + '"/>';
    svg += '</linearGradient>';
    svg += '<linearGradient id="' + palGradId + '" x1="0" y1="0" x2="0" y2="1">';
    svg += '<stop offset="0%" stop-color="' + palHi  + '"/>';
    svg += '<stop offset="50%" stop-color="' + palMid + '"/>';
    svg += '<stop offset="100%" stop-color="' + palLo  + '"/>';
    svg += '</linearGradient>';
    svg += '</defs>';

    // Bodenlinie (subtil)
    svg += '<line x1="0" y1="' + FLOOR_Y + '" x2="200" y2="' + FLOOR_Y + '" stroke="' + palLo + '" stroke-width="0.8" opacity="0.3"/>';

    // Karton-Lagen von unten nach oben zeichnen
    for (const layer of layers) {
        const y = PAL_TOP_Y - layer.index * LAYER_H;
        const c = layer.count;
        // c kann 1..4 sein
        // Sichtbar von vorn sind die zwei vorderen Kartons (je 80×28).
        // Die hinteren zwei sieht man nicht direkt, deuten wir aber bei
        // unvollständigen Lagen schwächer hinter der Lücke an.

        // Wir mappen:
        //  c=4 → vorne 2 voll, hinten 2 voll
        //  c=3 → vorne 2 voll, hinten 1 voll (deuten den fehlenden hinteren an: nichts)
        //         ABER: bei 3 ist 1 vorne ODER 1 hinten weg.
        //         Konvention: vorne-rechts fehlt, hinten beide da.
        //  c=2 → eine ganze Lage (vorne 2 ODER hinten 2). Konvention: vorne 2.
        //  c=1 → vorne-links 1 Karton, Rest leer.

        // Wenn ein Karton hinten ist (Lücke vorne), zeichnen wir ihn als
        // schwächeres Rect (Andeutung).

        const drawFront = (slot, full) => {
            // slot: 'left' (x=20) oder 'right' (x=100)
            const x = slot === 'left' ? 20 : 100;
            if (full) {
                svg += '<rect x="' + x + '" y="' + y + '" width="80" height="28" fill="url(#' + kartonGradId + ')" stroke="' + stroke + '" stroke-width="0.5"/>';
                // Klebebandstreifen mittig
                svg += '<line x1="' + x + '" y1="' + (y+7) + '" x2="' + (x+80) + '" y2="' + (y+7) + '" stroke="' + stroke + '" stroke-width="0.4" opacity="0.5"/>';
            }
        };
        const drawBackHint = (slot, present) => {
            // Hinteren Karton andeuten, sichtbar nur wenn vorderer Karton derselben Spalte fehlt
            const x = slot === 'left' ? 22 : 102;
            if (present) {
                svg += '<rect x="' + x + '" y="' + (y+2) + '" width="76" height="24" fill="' + kartonTopColor + '" stroke="' + stroke + '" stroke-width="0.3" opacity="0.45"/>';
            }
        };

        // Lade Lage-Layout je nach c:
        if (c === 4) {
            drawFront('left', true);
            drawFront('right', true);
        } else if (c === 3) {
            drawFront('left', true);
            // vorne rechts fehlt → hinten rechts noch da (Andeutung)
            drawBackHint('right', true);
        } else if (c === 2) {
            // Beide vorderen Plätze belegt, hintere fehlen
            drawFront('left', true);
            drawFront('right', true);
        } else if (c === 1) {
            // Nur vorne links
            drawFront('left', true);
        }
    }

    // EUR-Palette (Holz) - oben bei y=240, unten bei y=262
    svg += '<rect x="10" y="' + PAL_TOP_Y + '" width="180" height="' + PAL_H + '" fill="url(#' + palGradId + ')" stroke="' + stroke + '" stroke-width="0.5"/>';
    // Brettlinien-Andeutung
    svg += '<line x1="10" y1="' + (PAL_TOP_Y+7) + '" x2="190" y2="' + (PAL_TOP_Y+7) + '" stroke="' + stroke + '" stroke-width="0.3" opacity="0.6"/>';
    svg += '<line x1="10" y1="' + (PAL_TOP_Y+14) + '" x2="190" y2="' + (PAL_TOP_Y+14) + '" stroke="' + stroke + '" stroke-width="0.3" opacity="0.6"/>';
    // Klötze (3 Stück)
    svg += '<rect x="15"  y="' + (PAL_TOP_Y+PAL_H) + '" width="22" height="' + KLOTZ_H + '" fill="' + palLo + '" stroke="' + stroke + '" stroke-width="0.5"/>';
    svg += '<rect x="89"  y="' + (PAL_TOP_Y+PAL_H) + '" width="22" height="' + KLOTZ_H + '" fill="' + palLo + '" stroke="' + stroke + '" stroke-width="0.5"/>';
    svg += '<rect x="163" y="' + (PAL_TOP_Y+PAL_H) + '" width="22" height="' + KLOTZ_H + '" fill="' + palLo + '" stroke="' + stroke + '" stroke-width="0.5"/>';

    svg += '</svg>';
    return svg;
}

function renderMinimap(requiredArticles) {
    const minimap = $('warehouse-minimap');
    minimap.innerHTML = '';
    const viewEnd = GameState.viewStart + VIEW_SIZE;
    for (let i = 0; i < GameState.pallets.length; i++) {
        const p = GameState.pallets[i];
        const cell = document.createElement('div');
        cell.className = 'minimap-cell';
        if (i >= GameState.viewStart && i < viewEnd) cell.classList.add('in-view');
        if (p.isEmptyPalletStack) {
            cell.classList.add('is-empty-stack');
            cell.title = 'Position ' + p.position + ' · Leerpaletten';
        } else {
            if (requiredArticles.has(p.articleNumber)) cell.classList.add('is-required');
            cell.title = 'Position ' + p.position + ' · ' + p.articleNumber;
        }
        cell.addEventListener('click', () => {
            jumpToPosition(p.position);
            renderAll();
        });
        minimap.appendChild(cell);
    }
}

/* ============================================================
 * ZIELPALETTE
 * ============================================================ */

function renderTargetPanel() {
    const order = GameState.currentOrder;
    const total = getTargetTotalCartons();
    const goal = order ? order.targetCartons : 0;

    $('target-current').textContent = total;
    $('target-goal').textContent = goal || '–';

    // SVG-Vorschau (zeigt aktuellen Füllstand)
    const svgContainer = $('target-svg');
    if (svgContainer) {
        svgContainer.innerHTML = buildPalletSVG(total, 'target');
    }

    // Progress-Bar
    const fill = $('target-progress-fill');
    if (goal > 0) {
        const pct = Math.min(100, (total / goal) * 100);
        fill.style.width = pct + '%';
        fill.classList.toggle('is-over', total > goal);
        fill.classList.toggle('is-complete', total === goal);
    } else {
        fill.style.width = '0%';
        fill.classList.remove('is-over', 'is-complete');
    }

    // Inhalt
    const content = $('target-content');
    content.innerHTML = '';
    const entries = Object.entries(GameState.targetPallet.contents)
        .filter(([, qty]) => qty > 0)
        .sort(([a], [b]) => a.localeCompare(b));

    if (entries.length === 0) {
        const li = document.createElement('li');
        li.className = 'target-empty';
        li.textContent = 'Noch leer';
        content.appendChild(li);
    } else {
        const expected = new Set((order?.items || []).map(i => i.articleNumber));
        for (const [art, qty] of entries) {
            const li = document.createElement('li');
            if (!expected.has(art)) li.classList.add('is-unexpected');
            li.innerHTML =
                '<span class="target-art">' + art + '</span>' +
                '<span class="target-qty">' + qty + '</span>';
            content.appendChild(li);
        }
    }

    // Warnungen
    const warnings = $('target-warnings');
    warnings.innerHTML = '';
    if (total > goal && goal > 0) {
        const w = document.createElement('div');
        w.className = 'target-warning';
        w.textContent = 'Zielpalette überladen (' + (total - goal) + ' Kartons zu viel).';
        warnings.appendChild(w);
    }
    const unexpected = getUnexpectedArticles();
    if (unexpected.length > 0) {
        const w = document.createElement('div');
        w.className = 'target-warning';
        w.textContent = 'Nicht auf Packzettel: ' + unexpected.map(u => u.articleNumber).join(', ');
        warnings.appendChild(w);
    }
}

/* ============================================================
 * MODAL · Aktionsmenü pro Palette
 * ============================================================ */

function openModal(position) {
    const pallet = getPalletByPosition(position);
    if (!pallet) return;
    GameState.activePalletPosition = position;

    $('modal-position').textContent = 'Position ' + String(position).padStart(2, '0');
    $('modal-title').textContent = pallet.articleNumber;
    $('modal-article-name').textContent = pallet.articleName;
    $('modal-warehouse-count').textContent = pallet.cartonCount;
    $('modal-required-count').textContent = getRequiredFor(pallet.articleNumber);
    $('modal-onTarget-count').textContent = getOnTargetCount(pallet.articleNumber);

    $('qty-input').value = '1';
    clearModalMessage();
    $('action-modal').classList.add('is-open');
}

function closeModal() {
    $('action-modal').classList.remove('is-open');
    GameState.activePalletPosition = null;
}

function setModalMessage(text, type) {
    const el = $('modal-message');
    el.textContent = text;
    el.className = 'modal-message is-visible' + (type ? ' is-' + type : '');
}

function clearModalMessage() {
    const el = $('modal-message');
    el.textContent = '';
    el.className = 'modal-message';
}

function getModalQuantity() {
    const v = parseInt($('qty-input').value, 10);
    return isNaN(v) || v < 1 ? 1 : v;
}

/* ============================================================
 * RUNDEN-ERGEBNIS
 * ============================================================ */

function renderRoundResult(stats) {
    $('round-result-title').textContent =
        'Runde ' + stats.round + ' von ' + GameState.totalRounds + ' abgeschlossen';

    // Zwei Tile-Gruppen: Genauigkeit und Zeit-KPIs
    const html = [
        // === Genauigkeit ===
        statBlock('Zielmenge', stats.targetCartons + ' Kartons'),
        statBlock('Tatsächlich', stats.totalCartons + ' Kartons',
            stats.totalCartons === stats.targetCartons ? 'good' :
            stats.totalCartons > stats.targetCartons ? 'bad' : ''),
        statBlock('Richtige Artikel', stats.correctArticles + ' / ' + stats.totalArticles,
            stats.correctArticles === stats.totalArticles ? 'good' : ''),
        statBlock('Mengenfehler', stats.quantityErrors, stats.quantityErrors === 0 ? 'good' : 'bad'),
        statBlock('Falsche Artikel', stats.wrongArticles, stats.wrongArticles === 0 ? 'good' : 'bad'),
        statBlock('Überladung', stats.overloaded ? 'Ja' : 'Nein', stats.overloaded ? 'bad' : 'good'),

        // === Zeit / KPIs ===
        statBlock('Gesamtzeit', stats.timeFormatted),
        statBlock('Soll-Zeit', stats.optimalFormatted),
        statBlock('Pickzeit', stats.pickTimeSeconds + ' s'),
        statBlock('Wegzeit', stats.walkTimeSeconds + ' s'),
        statBlock('Totzeit', stats.deadTimeSeconds + ' s (' + stats.deadTimePercent + ' %)',
            stats.deadTimePercent > 50 ? 'bad' : (stats.deadTimePercent < 20 ? 'good' : '')),
        statBlock('Kartons / Stunde', stats.cartonsPerHour + ' (' + stats.throughputLabel + ')',
            stats.cartonsPerHour >= TIMING.CARTONS_PER_HOUR_PRO ? 'good' :
            stats.cartonsPerHour < TIMING.CARTONS_PER_HOUR_TRAIN ? 'bad' : ''),
        statBlock('Effizienz', stats.efficiency + ' %',
            stats.efficiency >= 80 ? 'good' : (stats.efficiency < 50 ? 'bad' : '')),
        statBlock('Palettenwechsel', stats.swapCount),
        statBlock('Genauigkeit', stats.accuracy + ' %',
            stats.accuracy >= 90 ? 'good' : (stats.accuracy < 60 ? 'bad' : ''))
    ].join('');
    $('round-result-stats').innerHTML = html;

    // Hauptscore: Gesamtscore
    $('round-result-accuracy').textContent = stats.overallScore + ' %';
    const lbl = $('round-result-accuracy-label');
    if (lbl) lbl.textContent = 'Gesamtscore';

    // Button-Beschriftung anpassen
    const btn = $('btn-next-round');
    if (GameState.currentRound >= GameState.totalRounds) {
        btn.textContent = 'Zur Gesamtauswertung';
    } else {
        btn.textContent = 'Weiter zur nächsten Runde';
    }
}

function renderFinalResult(final) {
    const html = [
        statBlock('Gesamtzeit', final.totalTimeFormatted),
        statBlock('Soll-Zeit', final.totalOptimalFormatted),
        statBlock('⌀ Genauigkeit', final.avgAccuracy + ' %',
            final.avgAccuracy >= 90 ? 'good' : (final.avgAccuracy < 60 ? 'bad' : '')),
        statBlock('⌀ Effizienz', final.avgEfficiency + ' %',
            final.avgEfficiency >= 80 ? 'good' : (final.avgEfficiency < 50 ? 'bad' : '')),
        statBlock('⌀ Kartons / h', final.avgCartonsPerHour + ' (' + final.throughputLabel + ')',
            final.avgCartonsPerHour >= TIMING.CARTONS_PER_HOUR_PRO ? 'good' :
            final.avgCartonsPerHour < TIMING.CARTONS_PER_HOUR_TRAIN ? 'bad' : ''),
        statBlock('Fehler gesamt', final.totalErrors,
            final.totalErrors === 0 ? 'good' : (final.totalErrors > 5 ? 'bad' : '')),
        statBlock('Wegzeit gesamt', final.totalWalkSeconds + ' s'),
        statBlock('Pickzeit gesamt', final.totalPickSeconds + ' s'),
        statBlock('Totzeit', final.totalDeadSeconds + ' s (' + final.deadTimePercent + ' %)',
            final.deadTimePercent > 50 ? 'bad' : (final.deadTimePercent < 20 ? 'good' : '')),
        statBlock('Beste Runde', 'Runde ' + final.bestRound, 'good'),
        statBlock('Schwächste Runde', 'Runde ' + final.worstRound),
        statBlock('Runden gespielt', GameState.totalRounds)
    ].join('');
    $('final-stats').innerHTML = html;

    // Hauptanzeige: Gesamtscore statt Genauigkeit allein
    $('final-accuracy').textContent = final.avgOverall + ' %';
    const lbl = $('final-accuracy-label');
    if (lbl) lbl.textContent = 'Gesamtscore';

    $('final-verdict-text').textContent = final.verdict;
}

function statBlock(label, value, mod) {
    const cls = mod ? ' is-' + mod : '';
    return '<div class="result-stat">' +
        '<span class="result-stat-label">' + label + '</span>' +
        '<span class="result-stat-value' + cls + '">' + value + '</span>' +
    '</div>';
}
