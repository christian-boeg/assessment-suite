/* ============================================================
 * DATA · Fiktive Demo-Daten
 * ------------------------------------------------------------
 * Enthält:
 *   - 20 feste Lagerpaletten (WAREHOUSE_LAYOUT)
 *   - 10 Packzettel (ORDER_TEMPLATES)
 *
 * Alle Daten sind frei erfunden. Keine echten Firmen-,
 * Kunden- oder Artikeldaten.
 * ============================================================ */

/* 21 feste Palettenpositionen.
 * Position 1 ist eine Leerpaletten-Station (Vorrat an unbenutzten
 * EUR-Paletten am Gang-Anfang), Positionen 2-21 sind Artikel-Paletten.
 * Bewusst nicht nach Artikelnummer sortiert, damit der Spieler suchen muss. */
const WAREHOUSE_LAYOUT = [
    { position:  1, articleNumber: null,     articleName: "Leerpaletten",        cartonCount: 0,  isEmptyPalletStack: true },
    { position:  2, articleNumber: "A-1048", articleName: "Kartonware A-1048", cartonCount: 22 },
    { position:  3, articleNumber: "A-1012", articleName: "Kartonware A-1012", cartonCount: 18 },
    { position:  4, articleNumber: "A-1099", articleName: "Kartonware A-1099", cartonCount: 26 },
    { position:  5, articleNumber: "A-1003", articleName: "Kartonware A-1003", cartonCount: 30 },
    { position:  6, articleNumber: "A-1077", articleName: "Kartonware A-1077", cartonCount: 24 },
    { position:  7, articleNumber: "A-1024", articleName: "Kartonware A-1024", cartonCount: 28 },
    { position:  8, articleNumber: "A-1056", articleName: "Kartonware A-1056", cartonCount: 20 },
    { position:  9, articleNumber: "A-1031", articleName: "Kartonware A-1031", cartonCount: 24 },
    { position: 10, articleNumber: "A-1088", articleName: "Kartonware A-1088", cartonCount: 16 },
    { position: 11, articleNumber: "A-1019", articleName: "Kartonware A-1019", cartonCount: 32 },
    { position: 12, articleNumber: "A-1064", articleName: "Kartonware A-1064", cartonCount: 22 },
    { position: 13, articleNumber: "A-1007", articleName: "Kartonware A-1007", cartonCount: 18 },
    { position: 14, articleNumber: "A-1042", articleName: "Kartonware A-1042", cartonCount: 25 },
    { position: 15, articleNumber: "A-1085", articleName: "Kartonware A-1085", cartonCount: 12 },
    { position: 16, articleNumber: "A-1028", articleName: "Kartonware A-1028", cartonCount: 28 },
    { position: 17, articleNumber: "A-1071", articleName: "Kartonware A-1071", cartonCount: 20 },
    { position: 18, articleNumber: "A-1015", articleName: "Kartonware A-1015", cartonCount: 24 },
    { position: 19, articleNumber: "A-1093", articleName: "Kartonware A-1093", cartonCount: 18 },
    { position: 20, articleNumber: "A-1037", articleName: "Kartonware A-1037", cartonCount: 26 },
    { position: 21, articleNumber: "A-1060", articleName: "Kartonware A-1060", cartonCount: 20 }
];

/* 10 fiktive Packzettel.
 * Jeweils sortiert nach Artikelnummer.
 * Summe der requiredCartons = targetCartons. */
const ORDER_TEMPLATES = [
    {
        orderId: "PZ-001",
        targetCartons: 28,
        items: [
            { articleNumber: "A-1012", requiredCartons:  5 },
            { articleNumber: "A-1048", requiredCartons: 15 },
            { articleNumber: "A-1099", requiredCartons:  8 }
        ]
    },
    {
        orderId: "PZ-002",
        targetCartons: 24,
        items: [
            { articleNumber: "A-1003", requiredCartons:  6 },
            { articleNumber: "A-1024", requiredCartons:  6 },
            { articleNumber: "A-1056", requiredCartons:  8 },
            { articleNumber: "A-1088", requiredCartons:  4 }
        ]
    },
    {
        orderId: "PZ-003",
        targetCartons: 28,
        items: [
            { articleNumber: "A-1007", requiredCartons:  2 },
            { articleNumber: "A-1019", requiredCartons:  5 },
            { articleNumber: "A-1031", requiredCartons:  7 },
            { articleNumber: "A-1042", requiredCartons:  9 },
            { articleNumber: "A-1064", requiredCartons:  5 }
        ]
    },
    {
        orderId: "PZ-004",
        targetCartons: 24,
        items: [
            { articleNumber: "A-1077", requiredCartons: 20 },
            { articleNumber: "A-1085", requiredCartons:  4 }
        ]
    },
    {
        orderId: "PZ-005",
        targetCartons: 28,
        items: [
            { articleNumber: "A-1015", requiredCartons: 10 },
            { articleNumber: "A-1037", requiredCartons: 12 },
            { articleNumber: "A-1071", requiredCartons:  6 }
        ]
    },
    {
        orderId: "PZ-006",
        targetCartons: 24,
        items: [
            { articleNumber: "A-1003", requiredCartons:  3 },
            { articleNumber: "A-1028", requiredCartons:  4 },
            { articleNumber: "A-1042", requiredCartons:  5 },
            { articleNumber: "A-1060", requiredCartons:  6 },
            { articleNumber: "A-1093", requiredCartons:  6 }
        ]
    },
    {
        orderId: "PZ-007",
        targetCartons: 28,
        items: [
            { articleNumber: "A-1019", requiredCartons: 18 },
            { articleNumber: "A-1056", requiredCartons: 10 }
        ]
    },
    {
        orderId: "PZ-008",
        targetCartons: 24,
        items: [
            { articleNumber: "A-1012", requiredCartons:  4 },
            { articleNumber: "A-1024", requiredCartons:  5 },
            { articleNumber: "A-1031", requiredCartons:  3 },
            { articleNumber: "A-1048", requiredCartons:  6 },
            { articleNumber: "A-1099", requiredCartons:  6 }
        ]
    },
    {
        orderId: "PZ-009",
        targetCartons: 28,
        items: [
            { articleNumber: "A-1015", requiredCartons:  7 },
            { articleNumber: "A-1037", requiredCartons:  9 },
            { articleNumber: "A-1060", requiredCartons: 12 }
        ]
    },
    {
        orderId: "PZ-010",
        targetCartons: 24,
        items: [
            { articleNumber: "A-1007", requiredCartons:  3 },
            { articleNumber: "A-1064", requiredCartons:  5 },
            { articleNumber: "A-1071", requiredCartons:  4 },
            { articleNumber: "A-1077", requiredCartons:  4 },
            { articleNumber: "A-1088", requiredCartons:  8 }
        ]
    }
];
