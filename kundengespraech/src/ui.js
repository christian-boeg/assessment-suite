/* ============================================================
 * KUNDENGESPRÄCH · UI
 * ============================================================ */

const $kg = (id) => document.getElementById(id);

function showKGScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.toggle('screen--active', s.id === screenId);
    });
    KGState.screen = screenId;
}

function renderKGAll() {
    if (KGState.screen !== 'screen-game') return;
    renderKGHeader();
    renderContext();
    renderDialog();
    renderMoodBar();
    renderHistory();
}

/* ============================================================
 * HEADER + MOOD-BAR
 * ============================================================ */

function renderKGHeader() {
    const elRound = $kg('kg-round');
    const elMode = $kg('kg-mode-badge');
    if (elRound) {
        if (KGState.mode === 'practice') elRound.textContent = 'Übung';
        else elRound.textContent = KGState.currentRound + ' / ' + KGState.totalRounds;
    }
    if (elMode) {
        elMode.textContent = KGState.mode === 'practice' ? 'Übung' : 'Assessment';
        elMode.classList.toggle('mode-badge--practice', KGState.mode === 'practice');
        elMode.classList.toggle('mode-badge--assessment', KGState.mode === 'assessment');
    }
    $kg('kg-customer-name').textContent = KGState.currentScenario?.customerName || '–';
}

function renderMoodBar() {
    const fill = $kg('mood-fill');
    const value = $kg('mood-value');
    const label = $kg('mood-label');
    if (!fill) return;
    const mood = KGState.mood;
    fill.style.width = mood + '%';

    // Farbe
    fill.classList.remove('is-low', 'is-mid', 'is-high');
    let labelText;
    if (mood >= 75)      { fill.classList.add('is-high'); labelText = 'zufrieden'; }
    else if (mood >= 45) { fill.classList.add('is-mid');  labelText = 'neutral'; }
    else                 { fill.classList.add('is-low');  labelText = 'verärgert'; }

    value.textContent = mood;
    label.textContent = labelText;
}

/* ============================================================
 * KONTEXT-PANEL
 * ============================================================ */

function renderContext() {
    const sc = KGState.currentScenario;
    if (!sc) return;
    $kg('kg-scenario-id').textContent = sc.id;
    $kg('kg-scenario-title').textContent = sc.title;
    $kg('kg-context-text').textContent = sc.context;
}

/* ============================================================
 * DIALOG
 * ============================================================ */

function renderDialog() {
    const container = $kg('kg-dialog');
    container.innerHTML = '';

    if (KGState.isFinished) {
        // Zeige finalen Kunden-Spruch
        const finalBox = document.createElement('div');
        finalBox.className = 'dialog-final';
        finalBox.innerHTML =
            '<div class="customer-speech is-final">' +
                '<div class="speech-speaker">' + escapeHtmlKG(KGState.currentScenario.customerName) + '</div>' +
                '<div class="speech-text">' + escapeHtmlKG(KGState.finalText) + '</div>' +
            '</div>' +
            '<button id="btn-finish-scenario" class="btn btn--primary btn--large">Auswertung anzeigen</button>';
        container.appendChild(finalBox);
        $kg('btn-finish-scenario').addEventListener('click', onScenarioFinished);
        return;
    }

    const node = getCurrentNode();
    if (!node) return;

    // Kunden-Spruch
    const speech = document.createElement('div');
    speech.className = 'customer-speech';
    speech.innerHTML =
        '<div class="speech-speaker">' + escapeHtmlKG(KGState.currentScenario.customerName) + '</div>' +
        '<div class="speech-text">' + escapeHtmlKG(node.speakerText) + '</div>';
    container.appendChild(speech);

    // Antwort-Optionen
    const choicesEl = document.createElement('div');
    choicesEl.className = 'choices';
    node.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.innerHTML =
            '<span class="choice-letter">' + String.fromCharCode(65 + idx) + '</span>' +
            '<span class="choice-text">' + escapeHtmlKG(opt.text) + '</span>';
        btn.addEventListener('click', () => onChoiceClicked(idx));
        choicesEl.appendChild(btn);
    });
    container.appendChild(choicesEl);
}

function escapeHtmlKG(s) {
    return String(s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function onChoiceClicked(idx) {
    chooseOption(idx);
    renderKGAll();
}

/* ============================================================
 * HISTORIE (RECHTS)
 * ============================================================ */

function renderHistory() {
    const container = $kg('kg-history');
    container.innerHTML = '';
    if (KGState.pathChoices.length === 0) {
        container.innerHTML = '<div class="history-empty">Noch keine Antworten gegeben.</div>';
        return;
    }
    KGState.pathChoices.forEach((c, idx) => {
        const el = document.createElement('div');
        el.className = 'history-entry quality-' + c.quality;
        const moodSign = c.moodDelta > 0 ? '+' : '';
        el.innerHTML =
            '<div class="history-num">#' + (idx + 1) + '</div>' +
            '<div class="history-body">' +
                '<div class="history-text">"' + escapeHtmlKG(c.text.slice(0, 80)) + (c.text.length > 80 ? '…' : '') + '"</div>' +
                '<div class="history-mood">Stimmung ' + moodSign + c.moodDelta + ' → ' + c.moodAfter + '</div>' +
            '</div>';
        container.appendChild(el);
    });
}

/* ============================================================
 * RUNDEN-ABSCHLUSS
 * ============================================================ */

function onScenarioFinished() {
    const stats = evaluateKGRound();
    KGState.roundResults.push(stats);
    renderRoundResult(stats);
    showKGScreen('screen-round-result');
}

function renderRoundResult(stats) {
    $kg('kg-round-result-title').textContent =
        KGState.mode === 'practice'
            ? 'Übung beendet'
            : 'Runde ' + stats.round + ' von ' + KGState.totalRounds;

    $kg('kg-round-overall').textContent = stats.overallScore + ' %';

    const html = [
        scoreTileKG('Endstimmung', stats.moodScore, stats.startMood + ' → ' + stats.endMood),
        scoreTileKG('Antwortqualität', stats.qualityScore, ''),
        scoreTileKG('Konsistenz', stats.consistencyScore, stats.crashes + ' Stimmungsabstürze'),
        scoreTileKG('Effizienz', stats.efficiencyScore, stats.choiceCount + ' Antworten'),
        statTileKG('Szenario', stats.scenarioId),
        statTileKG('Status', stats.endMood >= 50 ? 'positiv beendet' : 'negativ beendet')
    ].join('');
    $kg('kg-round-stats').innerHTML = html;

    // Letztes Kunden-Statement
    $kg('kg-final-speech').textContent = '"' + stats.finalText + '"';

    const btn = $kg('btn-next-round');
    if (KGState.mode === 'practice') {
        btn.textContent = 'Zur Übersicht';
    } else if (KGState.currentRound >= KGState.totalRounds) {
        btn.textContent = 'Zur Gesamtauswertung';
    } else {
        btn.textContent = 'Weiter zum nächsten Szenario';
    }
}

function renderKGFinal(final) {
    $kg('kg-final-overall').textContent = final.avgOverall + ' %';
    const html = [
        scoreTileKG('⌀ Endstimmung', final.avgMood, 'Ø ' + final.avgEndMood + ' Punkte'),
        scoreTileKG('⌀ Antwortqualität', final.avgQuality, ''),
        scoreTileKG('⌀ Konsistenz', final.avgConsistency, final.totalCrashes + ' Abstürze gesamt'),
        scoreTileKG('⌀ Effizienz', final.avgEfficiency, ''),
        statTileKG('Beste Runde', 'R' + final.bestRound),
        statTileKG('Schwächste Runde', 'R' + final.worstRound)
    ].join('');
    $kg('kg-final-stats').innerHTML = html;
    $kg('kg-final-verdict').textContent = final.verdict;
}

function scoreTileKG(label, score, detail) {
    let mod = '';
    if (score >= 85) mod = 'is-good';
    else if (score < 50) mod = 'is-bad';
    return '<div class="result-stat">' +
        '<span class="result-stat-label">' + label + '</span>' +
        '<span class="result-stat-value ' + mod + '">' + score + ' %</span>' +
        (detail ? '<span class="result-stat-detail">' + detail + '</span>' : '') +
    '</div>';
}

function statTileKG(label, value) {
    return '<div class="result-stat">' +
        '<span class="result-stat-label">' + label + '</span>' +
        '<span class="result-stat-value">' + value + '</span>' +
    '</div>';
}
