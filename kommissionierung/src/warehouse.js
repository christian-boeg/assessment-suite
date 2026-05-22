/* ============================================================
 * WAREHOUSE · Lagergang und Palettenaktionen
 * ------------------------------------------------------------
 * Funktionen für:
 *   - Sichtfeld-Verwaltung (3 sichtbare Paletten)
 *   - Bewegung im Gang
 *   - Kartons nehmen / zurücklegen
 *   - Palette tauschen
 * ============================================================ */

const VIEW_SIZE = 3;

/* Welche 3 Paletten sind aktuell sichtbar? */
function getVisiblePallets() {
    return GameState.pallets.slice(
        GameState.viewStart,
        GameState.viewStart + VIEW_SIZE
    );
}

/* Wie viele 3er-Blöcke gibt es im Lager? */
function getBlockCount() {
    return Math.ceil(GameState.pallets.length / VIEW_SIZE);
}

/* In welchem Block (0-basiert) liegt der aktuelle Sichtfenster-Start? */
function getCurrentBlockIndex() {
    return Math.floor(GameState.viewStart / VIEW_SIZE);
}

/* Bewege das Sichtfeld um einen ganzen Block nach links/rechts.
 * delta sollte +1 oder -1 sein (für Block-weite Schritte).
 * Gibt zurück, ob sich tatsächlich etwas bewegt hat. */
function moveView(delta) {
    // delta in Block-Einheiten umsetzen
    const blockDelta = delta > 0 ? 1 : (delta < 0 ? -1 : 0);
    if (blockDelta === 0) return false;

    const currentBlock = getCurrentBlockIndex();
    const newBlock = Math.max(0, Math.min(getBlockCount() - 1, currentBlock + blockDelta));
    if (newBlock === currentBlock) return false;

    const newStart = newBlock * VIEW_SIZE;
    // Spieler-Position ist die Mitte des Sichtfensters (Position = newStart + 2 da 1-basiert)
    const newSlotPosition = newStart + 2;
    const walkTime = calculateWalkTime(GameState.lastSlotPosition, newSlotPosition);
    GameState.walkTimeSeconds += walkTime;
    GameState.lastSlotPosition = newSlotPosition;

    GameState.viewStart = newStart;
    return true;
}

/* Springe direkt zu einer bestimmten Position (z.B. via Minimap).
 * Wählt den Block aus, der diese Position enthält. */
function jumpToPosition(position) {
    // position ist 1-basiert (1..21)
    const targetIndex = position - 1;
    const targetBlock = Math.floor(targetIndex / VIEW_SIZE);
    const newStart = targetBlock * VIEW_SIZE;
    if (newStart === GameState.viewStart) return;

    const newSlotPosition = newStart + 2;
    const walkTime = calculateWalkTime(GameState.lastSlotPosition, newSlotPosition);
    GameState.walkTimeSeconds += walkTime;
    GameState.lastSlotPosition = newSlotPosition;

    GameState.viewStart = newStart;
}

/* Gibt die Palette an einer bestimmten Position zurück. */
function getPalletByPosition(position) {
    return GameState.pallets.find(p => p.position === position);
}

/* ============================================================
 * KARTON-AKTIONEN
 * ============================================================ */

/* Nehme N Kartons von einer Lagerpalette und lege sie auf die Zielpalette.
 * Gibt ein Result-Objekt zurück mit { ok, message } */
function takeCartons(position, quantity) {
    const pallet = getPalletByPosition(position);
    if (!pallet) {
        return { ok: false, message: "Palette nicht gefunden." };
    }
    if (pallet.isEmptyPalletStack) {
        return { ok: false, message: "Hier liegen nur Leerpaletten, keine Artikel." };
    }
    if (quantity <= 0) {
        return { ok: false, message: "Menge muss größer als 0 sein." };
    }
    if (pallet.cartonCount < quantity) {
        return { ok: false, message: "Nicht genug Kartons auf der Palette." };
    }

    pallet.cartonCount -= quantity;
    const art = pallet.articleNumber;
    GameState.targetPallet.contents[art] =
        (GameState.targetPallet.contents[art] || 0) + quantity;

    GameState.actionCount++;
    GameState.totalCartonsPicked += quantity;
    GameState.pickTimeSeconds += calculatePickTime(quantity);
    // Spieler muss zu dieser Palette gegangen sein, falls noch nicht dort
    addWalkTimeIfMovedTo(position);

    return { ok: true, message: `${quantity} × ${art} auf Zielpalette gelegt.` };
}

/* Lege N Kartons eines Artikels von der Zielpalette zurück
 * auf die zugehörige Lagerpalette (an genau dieser Position). */
function returnCartons(position, quantity) {
    const pallet = getPalletByPosition(position);
    if (!pallet) {
        return { ok: false, message: "Palette nicht gefunden." };
    }
    if (pallet.isEmptyPalletStack) {
        return { ok: false, message: "Hier liegen nur Leerpaletten, keine Artikel." };
    }
    if (quantity <= 0) {
        return { ok: false, message: "Menge muss größer als 0 sein." };
    }
    const art = pallet.articleNumber;
    const onTarget = GameState.targetPallet.contents[art] || 0;
    if (onTarget < quantity) {
        return { ok: false, message: "So viele Kartons hast du nicht auf der Zielpalette." };
    }

    GameState.targetPallet.contents[art] = onTarget - quantity;
    if (GameState.targetPallet.contents[art] === 0) {
        delete GameState.targetPallet.contents[art];
    }
    pallet.cartonCount += quantity;

    GameState.actionCount++;
    GameState.pickTimeSeconds += calculatePickTime(quantity);
    addWalkTimeIfMovedTo(position);

    return { ok: true, message: `${quantity} × ${art} zurückgelegt.` };
}

/* Hilfsfunktion: wenn der Spieler eine Aktion an einer Palette macht,
 * die nicht in der Mitte des Sichtfensters liegt, kostet das zusätzlich
 * Wegzeit (links/rechts vom Standpunkt zur Palette). */
function addWalkTimeIfMovedTo(targetPosition) {
    if (targetPosition !== GameState.lastSlotPosition) {
        const walkTime = calculateWalkTime(GameState.lastSlotPosition, targetPosition);
        GameState.walkTimeSeconds += walkTime;
        GameState.lastSlotPosition = targetPosition;
    }
}

/* Tausche die Lagerpalette mit dem aktuellen Inhalt der Zielpalette.
 * Anschließend befindet sich die alte Zielpalette am Lagerplatz
 * und die ehemalige Lagerpalette ist die neue Zielpalette.
 *
 * Achtung: Die "Zielpalette" ist abstrakt (nur Inhalt + Goal).
 * Beim Tausch übernimmt die Zielpalette also den kompletten
 * Inhalt der Lagerpalette an dieser Position. */
function swapPallets(position) {
    const pallet = getPalletByPosition(position);
    if (!pallet) {
        return { ok: false, message: "Palette nicht gefunden." };
    }
    if (pallet.isEmptyPalletStack) {
        return { ok: false, message: "Hier liegen nur Leerpaletten, kein Tausch möglich." };
    }

    // Aktueller Inhalt der Zielpalette wird an dieser Lagerposition
    // "abgesetzt". Vereinfachung: pro Position nur 1 Artikel.
    // Wenn auf der Zielpalette mehrere Artikel waren, fassen wir sie
    // unter dem dominierenden Artikel zusammen (es ist ein Demo-Spiel).

    const targetContents = GameState.targetPallet.contents;
    const targetEntries = Object.entries(targetContents);

    // Neue Zielpalette = Inhalt der Lagerpalette
    GameState.targetPallet.contents = {};
    if (pallet.cartonCount > 0) {
        GameState.targetPallet.contents[pallet.articleNumber] = pallet.cartonCount;
    }

    // Wenn die alte Zielpalette nur 1 Artikel hatte → an die Lagerpalette schreiben
    // Falls sie mehrere hatte → wir behalten den ursprünglichen Artikel,
    // verwerfen aber die Kartons (Demo-Vereinfachung), und zählen das als Fehler.
    if (targetEntries.length === 0) {
        // Zielpalette war leer
        pallet.cartonCount = 0;
        GameState.swapCount++;
        GameState.actionCount++;
        GameState.pickTimeSeconds += TIMING.SWAP_TIME_S;
        addWalkTimeIfMovedTo(position);
        return {
            ok: true,
            message: `Palette getauscht. Du hast jetzt ${pallet.cartonCount === 0 ? 0 : ''}${GameState.targetPallet.contents[pallet.articleNumber] || 0} × ${pallet.articleNumber} auf deiner Zielpalette.`
        };
    }

    if (targetEntries.length === 1 && targetEntries[0][0] === pallet.articleNumber) {
        // Sauberer Fall: gleicher Artikel
        pallet.cartonCount = targetEntries[0][1];
    } else if (targetEntries.length === 1) {
        // Anderer Artikel: Artikel der Lagerpalette ändert sich
        pallet.articleNumber = targetEntries[0][0];
        pallet.articleName = "Kartonware " + targetEntries[0][0];
        pallet.cartonCount = targetEntries[0][1];
    } else {
        // Mehrere Artikel auf Zielpalette → Konflikt.
        // Wir nehmen den Artikel mit der größten Menge.
        let dominant = targetEntries[0];
        for (const e of targetEntries) {
            if (e[1] > dominant[1]) dominant = e;
        }
        pallet.articleNumber = dominant[0];
        pallet.articleName = "Kartonware " + dominant[0];
        pallet.cartonCount = dominant[1];
    }

    GameState.swapCount++;
    GameState.actionCount++;
    GameState.pickTimeSeconds += TIMING.SWAP_TIME_S;
    addWalkTimeIfMovedTo(position);
    return {
        ok: true,
        message: `Paletten getauscht. Jetzt hast du ${GameState.targetPallet.contents[Object.keys(GameState.targetPallet.contents)[0]] || 0} × ${Object.keys(GameState.targetPallet.contents)[0] || '–'} auf deiner Zielpalette.`
    };
}

/* ============================================================
 * UTILITY
 * ============================================================ */

/* Wie viele Kartons hat die Zielpalette insgesamt? */
function getTargetTotalCartons() {
    return Object.values(GameState.targetPallet.contents)
        .reduce((sum, n) => sum + n, 0);
}

/* Wie viele Kartons eines Artikels sind auf der Zielpalette? */
function getOnTargetCount(articleNumber) {
    return GameState.targetPallet.contents[articleNumber] || 0;
}
