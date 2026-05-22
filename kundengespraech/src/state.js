/* ============================================================
 * KUNDENGESPRÄCH · State
 * ============================================================ */

const KGState = {
    screen: 'screen-start',
    mode: 'start',           // 'start' | 'practice' | 'assessment' | 'result'

    /* Runden */
    totalRounds: KG_CONFIG.ROUNDS_PER_ASSESSMENT,
    currentRound: 0,
    usedScenarioIds: [],
    roundResults: [],

    /* Aktuelles Szenario */
    currentScenario: null,
    currentNodeId: null,
    mood: 50,                // Stimmung des Kunden 0-100
    pathChoices: [],         // [{nodeId, optionIndex, mood, quality, text}]
    isFinished: false,
    finalText: ''            // letzter Satz des Kunden
};

function resetKGFullGame() {
    KGState.mode = 'start';
    KGState.currentRound = 0;
    KGState.usedScenarioIds = [];
    KGState.roundResults = [];
    KGState.currentScenario = null;
    resetKGRoundState();
}

function resetKGRoundState() {
    KGState.currentNodeId = null;
    KGState.mood = 50;
    KGState.pathChoices = [];
    KGState.isFinished = false;
    KGState.finalText = '';
}

function pickNextScenario() {
    let available = KG_SCENARIOS.filter(s => !KGState.usedScenarioIds.includes(s.id));
    if (available.length === 0) {
        KGState.usedScenarioIds = [];
        available = KG_SCENARIOS.slice();
    }
    const s = available[Math.floor(Math.random() * available.length)];
    KGState.usedScenarioIds.push(s.id);
    return JSON.parse(JSON.stringify(s));
}

function startScenario(scenario) {
    resetKGRoundState();
    KGState.currentScenario = scenario;
    KGState.mood = scenario.startMood;
    KGState.currentNodeId = scenario.startNode;
}

function getCurrentNode() {
    if (!KGState.currentScenario || !KGState.currentNodeId) return null;
    return KGState.currentScenario.nodes[KGState.currentNodeId];
}

function chooseOption(optionIndex) {
    if (KGState.isFinished) return null;
    const node = getCurrentNode();
    if (!node) return null;
    const option = node.options[optionIndex];
    if (!option) return null;

    // Stimmung anpassen
    KGState.mood = Math.max(0, Math.min(100, KGState.mood + option.mood));

    // Tracking
    KGState.pathChoices.push({
        nodeId: KGState.currentNodeId,
        optionIndex: optionIndex,
        moodDelta: option.mood,
        moodAfter: KGState.mood,
        quality: option.quality,
        text: option.text
    });

    // Endet das Gespräch hier?
    if (option.endsHere) {
        KGState.isFinished = true;
        KGState.finalText = option.finalText || '';
        return { ended: true, finalText: KGState.finalText };
    }

    KGState.currentNodeId = option.nextNode;
    return { ended: false, nextNode: option.nextNode };
}
