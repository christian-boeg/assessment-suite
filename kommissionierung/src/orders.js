/* ============================================================
 * ORDERS · Packzettel-Auswahl und Status
 * ------------------------------------------------------------
 * Funktionen für:
 *   - zufällige Auswahl eines noch nicht benutzten Packzettels
 *   - Soll/Ist-Status pro Artikel
 *   - Prüfung, ob Runde "vollständig" wäre
 * ============================================================ */

/* Wähle einen zufälligen, noch nicht benutzten Packzettel aus.
 * Wenn alle 10 benutzt sind, beginnt der Pool von vorn. */
function pickNextOrder() {
    let available = ORDER_TEMPLATES.filter(
        o => !GameState.usedOrderIds.includes(o.orderId)
    );
    if (available.length === 0) {
        GameState.usedOrderIds = [];
        available = ORDER_TEMPLATES.slice();
    }
    const order = available[Math.floor(Math.random() * available.length)];
    GameState.usedOrderIds.push(order.orderId);

    // Tiefe Kopie, damit Original unverändert bleibt
    return {
        orderId: order.orderId,
        targetCartons: order.targetCartons,
        items: order.items.map(i => ({ ...i }))
    };
}

/* Status eines einzelnen Items im Packzettel. */
function getItemStatus(item) {
    const onTarget = getOnTargetCount(item.articleNumber);
    if (onTarget === 0) return 'open';
    if (onTarget < item.requiredCartons) return 'partial';
    if (onTarget === item.requiredCartons) return 'ok';
    return 'over'; // zu viele
}

/* Welche Artikel sind auf der Zielpalette,
 * obwohl sie NICHT auf dem Packzettel stehen? */
function getUnexpectedArticles() {
    if (!GameState.currentOrder) return [];
    const expected = new Set(GameState.currentOrder.items.map(i => i.articleNumber));
    return Object.entries(GameState.targetPallet.contents)
        .filter(([art, qty]) => qty > 0 && !expected.has(art))
        .map(([art, qty]) => ({ articleNumber: art, quantity: qty }));
}

/* Ist die aktuelle Runde "perfekt" abgeschlossen
 * (alle Soll-Mengen genau, keine fremden Artikel)? */
function isOrderPerfect() {
    if (!GameState.currentOrder) return false;
    const unexpected = getUnexpectedArticles();
    if (unexpected.length > 0) return false;
    for (const item of GameState.currentOrder.items) {
        if (getOnTargetCount(item.articleNumber) !== item.requiredCartons) {
            return false;
        }
    }
    return true;
}

/* Wie viele Kartons "verlangt" der Packzettel
 * für einen bestimmten Artikel? (0 wenn nicht enthalten) */
function getRequiredFor(articleNumber) {
    if (!GameState.currentOrder) return 0;
    const item = GameState.currentOrder.items.find(
        i => i.articleNumber === articleNumber
    );
    return item ? item.requiredCartons : 0;
}
