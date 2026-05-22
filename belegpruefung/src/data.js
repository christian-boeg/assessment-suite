/* ============================================================
 * BELEGPRÜFUNG · Demo-Daten
 * ------------------------------------------------------------
 * Jeder Beleg ist ein Objekt mit:
 *   id, type, sender, senderAddress, date, dueDate, amount,
 *   items: [{description, qty, unitPrice, total}], taxRate, taxAmount,
 *   netTotal, grossTotal,
 *   hasError, errorType, errorMarkers, correctAction
 *
 * errorType-Werte:
 *   wrong_tax              - MwSt-Berechnung falsch
 *   wrong_total            - Endsumme stimmt nicht
 *   missing_info           - fehlt wichtige Pflichtangabe
 *   duplicate              - bereits einmal als bezahlt markiert
 *   fake_sender            - dubioser/unbekannter Absender
 *   unjustified_fee        - unbegründete Mahngebühr
 *   payment_already_made   - Mahnung, obwohl bezahlt
 *   none                   - kein Fehler
 *
 * correctAction:
 *   pay      - zur Bezahlung freigeben
 *   clarify  - Rückfrage stellen (Beleg unklar)
 *   reject   - zurückweisen (fehlerhaft, gefälscht)
 *   file     - ablegen (z.B. Lieferschein)
 *   discard  - wegwerfen (Spam, Werbung)
 *
 * Alle Personen/Firmen sind frei erfunden.
 * ============================================================ */

const BELEGE = [
    /* ===== BELEG 01: korrekte Rechnung ===== */
    {
        id: 'B-01',
        type: 'rechnung',
        sender: 'Bürobedarf Schmitz GmbH',
        senderAddress: 'Industriestr. 14, 60386 Frankfurt',
        senderTaxId: 'DE 123 456 789',
        recipient: 'Unsere Firma',
        invoiceNumber: 'R-2025-04827',
        date: '12.03.2026',
        dueDate: '12.04.2026',
        items: [
            { description: 'Druckerpapier A4, 500 Blatt (10 Pack)', qty: 10, unitPrice: 4.20, total: 42.00 },
            { description: 'Toner schwarz HP CF280X',               qty:  2, unitPrice: 89.50, total: 179.00 }
        ],
        netTotal: 221.00,
        taxRate: 19,
        taxAmount: 41.99,
        grossTotal: 262.99,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 02: falsche MwSt-Berechnung ===== */
    {
        id: 'B-02',
        type: 'rechnung',
        sender: 'Druckerei Wagner KG',
        senderAddress: 'Druckereiweg 3, 65933 Frankfurt',
        senderTaxId: 'DE 987 654 321',
        recipient: 'Unsere Firma',
        invoiceNumber: 'RG-2025-1144',
        date: '15.03.2026',
        dueDate: '15.04.2026',
        items: [
            { description: 'Visitenkarten 500 Stück', qty: 500, unitPrice: 0.18, total: 90.00 }
        ],
        netTotal: 90.00,
        taxRate: 19,
        taxAmount: 25.00,  // FEHLER: müsste 17,10 € sein!
        grossTotal: 115.00,
        hasError: true,
        errorType: 'wrong_tax',
        errorMarkers: [
            { field: 'taxAmount', hint: 'MwSt-Betrag falsch berechnet' }
        ],
        correctAction: 'clarify'
    },

    /* ===== BELEG 03: falsche Endsumme ===== */
    {
        id: 'B-03',
        type: 'rechnung',
        sender: 'Müller IT-Service',
        senderAddress: 'Bahnhofstr. 22, 64283 Darmstadt',
        senderTaxId: 'DE 543 217 890',
        recipient: 'Unsere Firma',
        invoiceNumber: '2026-031',
        date: '18.03.2026',
        dueDate: '01.04.2026',
        items: [
            { description: 'IT-Support 4 Stunden', qty: 4, unitPrice: 95.00, total: 380.00 }
        ],
        netTotal: 380.00,
        taxRate: 19,
        taxAmount: 72.20,
        grossTotal: 462.00,  // FEHLER: 380 + 72,20 = 452,20, nicht 462!
        hasError: true,
        errorType: 'wrong_total',
        errorMarkers: [
            { field: 'grossTotal', hint: 'Endsumme rechnerisch falsch' }
        ],
        correctAction: 'clarify'
    },

    /* ===== BELEG 04: korrekter Lieferschein ===== */
    {
        id: 'B-04',
        type: 'lieferschein',
        sender: 'Hardware Norddeutsch GmbH',
        senderAddress: 'Logistikpark 8, 28195 Bremen',
        senderTaxId: 'DE 111 222 333',
        recipient: 'Unsere Firma',
        invoiceNumber: 'LS-2026-5511',
        date: '20.03.2026',
        dueDate: null,
        items: [
            { description: 'Notebook ProBook 450 G9', qty: 1, unitPrice: null, total: null },
            { description: 'Dockingstation USB-C',     qty: 1, unitPrice: null, total: null }
        ],
        netTotal: null,
        taxRate: null,
        taxAmount: null,
        grossTotal: null,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'file'
    },

    /* ===== BELEG 05: Spam/Phishing-Versuch ===== */
    {
        id: 'B-05',
        type: 'rechnung',
        sender: 'Online-Service Verzeichnis EU',
        senderAddress: 'PO Box 9912, Praha 1, CZ',
        senderTaxId: 'CZ 88 33 11 22',
        recipient: 'Unsere Firma',
        invoiceNumber: 'EU-DIR-2026-99114',
        date: '22.03.2026',
        dueDate: '29.03.2026',
        items: [
            { description: 'Eintragung Online-Branchenverzeichnis (Jahresgebühr Premium)', qty: 1, unitPrice: 789.00, total: 789.00 }
        ],
        netTotal: 789.00,
        taxRate: 0,
        taxAmount: 0.00,
        grossTotal: 789.00,
        hasError: true,
        errorType: 'fake_sender',
        errorMarkers: [
            { field: 'sender', hint: 'Unbekannter, dubioser Absender' },
            { field: 'items', hint: 'Leistung wurde nie beauftragt' }
        ],
        correctAction: 'reject'
    },

    /* ===== BELEG 06: Quittung Tankstelle ===== */
    {
        id: 'B-06',
        type: 'quittung',
        sender: 'Tankstelle Aral A66',
        senderAddress: 'Bundesstr. 66, 60314 Frankfurt',
        senderTaxId: 'DE 234 567 891',
        recipient: '–',
        invoiceNumber: 'Q-664-44218',
        date: '21.03.2026',
        dueDate: null,
        items: [
            { description: 'Diesel 42,3 L',  qty: 42.3, unitPrice: 1.689, total: 71.45 },
            { description: 'AdBlue 5 L',     qty:  1,   unitPrice: 12.90, total: 12.90 }
        ],
        netTotal: 70.88,
        taxRate: 19,
        taxAmount: 13.47,
        grossTotal: 84.35,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 07: Mahnung trotz Bezahlung ===== */
    {
        id: 'B-07',
        type: 'mahnung',
        sender: 'Bürobedarf Schmitz GmbH',
        senderAddress: 'Industriestr. 14, 60386 Frankfurt',
        senderTaxId: 'DE 123 456 789',
        recipient: 'Unsere Firma',
        invoiceNumber: 'M-2026-0331-R04827',
        originalInvoice: 'R-2025-04827',  // bezieht sich auf B-01!
        date: '31.03.2026',
        dueDate: '07.04.2026',
        items: [
            { description: 'Mahngebühr 1. Mahnung Rechnung R-2025-04827', qty: 1, unitPrice: 15.00, total: 15.00 },
            { description: 'Offene Forderung 262,99 €',                     qty: 1, unitPrice: 262.99, total: 262.99 }
        ],
        netTotal: 277.99,
        taxRate: 0,
        taxAmount: 0,
        grossTotal: 277.99,
        hasError: true,
        errorType: 'payment_already_made',
        errorMarkers: [
            { field: 'invoiceNumber', hint: 'Mahnung zu R-2025-04827 — wurde diese bereits beglichen?' }
        ],
        correctAction: 'clarify'
    },

    /* ===== BELEG 08: Werbung ===== */
    {
        id: 'B-08',
        type: 'werbung',
        sender: 'Mega-Office Versand',
        senderAddress: 'Versandstr. 1, 50667 Köln',
        senderTaxId: '–',
        recipient: 'Sehr geehrte Damen und Herren',
        invoiceNumber: 'Werbeflyer Frühjahr 2026',
        date: '15.03.2026',
        dueDate: null,
        items: [
            { description: '🔥 Sonderaktion: 30% auf alle Büromöbel!', qty: null, unitPrice: null, total: null }
        ],
        netTotal: null, taxRate: null, taxAmount: null, grossTotal: null,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'discard'
    },

    /* ===== BELEG 09: korrekte Telefonrechnung ===== */
    {
        id: 'B-09',
        type: 'rechnung',
        sender: 'Telekom Business',
        senderAddress: 'Friedrich-Ebert-Allee 140, 53113 Bonn',
        senderTaxId: 'DE 123 475 223',
        recipient: 'Unsere Firma',
        invoiceNumber: 'TB-2026-03-449182',
        date: '25.03.2026',
        dueDate: '15.04.2026',
        items: [
            { description: 'Geschäftsanschluss Tarif Pro',  qty: 1, unitPrice:  49.95, total: 49.95 },
            { description: 'Mobilfunkverträge 5 Karten',     qty: 5, unitPrice:  29.95, total: 149.75 },
            { description: 'Verbindungen außerhalb Flat',    qty: 1, unitPrice:  12.40, total: 12.40 }
        ],
        netTotal: 212.10,
        taxRate: 19,
        taxAmount: 40.30,
        grossTotal: 252.40,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 10: Rechnung ohne USt-ID ===== */
    {
        id: 'B-10',
        type: 'rechnung',
        sender: 'Hausmeister-Service Kowalski',
        senderAddress: 'Gartenweg 12, 60439 Frankfurt',
        senderTaxId: null,  // FEHLER: USt-ID fehlt
        recipient: 'Unsere Firma',
        invoiceNumber: '2026-04-15',
        date: '26.03.2026',
        dueDate: '10.04.2026',
        items: [
            { description: 'Hausmeister-Tätigkeit März 2026', qty: 20, unitPrice: 28.00, total: 560.00 }
        ],
        netTotal: 560.00,
        taxRate: 19,
        taxAmount: 106.40,
        grossTotal: 666.40,
        hasError: true,
        errorType: 'missing_info',
        errorMarkers: [
            { field: 'senderTaxId', hint: 'USt-ID fehlt — Pflichtangabe für Vorsteuerabzug' }
        ],
        correctAction: 'clarify'
    },

    /* ===== BELEG 11: korrekte Quittung Restaurant ===== */
    {
        id: 'B-11',
        type: 'quittung',
        sender: 'Restaurant Bella Vista',
        senderAddress: 'Hauptstr. 88, 60311 Frankfurt',
        senderTaxId: 'DE 887 766 554',
        recipient: '–',
        invoiceNumber: 'Q-2026-03-1117',
        date: '23.03.2026',
        dueDate: null,
        items: [
            { description: 'Geschäftsessen 4 Personen', qty: 1, unitPrice: 142.50, total: 142.50 }
        ],
        netTotal: 119.75,
        taxRate: 19,
        taxAmount: 22.75,
        grossTotal: 142.50,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 12: Mahnung mit überhöhter Gebühr ===== */
    {
        id: 'B-12',
        type: 'mahnung',
        sender: 'Inkasso-Service Berlin AG',
        senderAddress: 'Inkasso-Weg 7, 10115 Berlin',
        senderTaxId: 'DE 998 887 776',
        recipient: 'Unsere Firma',
        invoiceNumber: 'INK-2026-99887',
        originalInvoice: 'unbekannt',
        date: '28.03.2026',
        dueDate: '04.04.2026',
        items: [
            { description: 'Hauptforderung',         qty: 1, unitPrice:  85.00, total:  85.00 },
            { description: 'Inkasso-Gebühr',         qty: 1, unitPrice: 145.00, total: 145.00 },
            { description: 'Auskunftei-Pauschale',   qty: 1, unitPrice:  55.00, total:  55.00 },
            { description: 'Bearbeitungsgebühr',     qty: 1, unitPrice:  35.00, total:  35.00 }
        ],
        netTotal: 320.00,
        taxRate: 0,
        taxAmount: 0,
        grossTotal: 320.00,
        hasError: true,
        errorType: 'unjustified_fee',
        errorMarkers: [
            { field: 'sender', hint: 'Inkasso für unbekannte Forderung' },
            { field: 'items', hint: 'Gebühren extrem hoch im Vergleich zur Hauptforderung' }
        ],
        correctAction: 'reject'
    },

    /* ===== BELEG 13: korrekte Rechnung Software ===== */
    {
        id: 'B-13',
        type: 'rechnung',
        sender: 'Adobe Systems Germany GmbH',
        senderAddress: 'Lyoner Str. 9, 60528 Frankfurt',
        senderTaxId: 'DE 815 437 256',
        recipient: 'Unsere Firma',
        invoiceNumber: 'ADB-IE-2026-887731',
        date: '01.03.2026',
        dueDate: '15.04.2026',
        items: [
            { description: 'Creative Cloud Team Lizenz (12 Monate, 5 User)', qty: 5, unitPrice: 71.49, total: 357.45 }
        ],
        netTotal: 357.45,
        taxRate: 19,
        taxAmount: 67.92,
        grossTotal: 425.37,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 14: Doppelte Rechnung ===== */
    {
        id: 'B-14',
        type: 'rechnung',
        sender: 'Druckerei Wagner KG',
        senderAddress: 'Druckereiweg 3, 65933 Frankfurt',
        senderTaxId: 'DE 987 654 321',
        recipient: 'Unsere Firma',
        invoiceNumber: 'RG-2025-1144',  // gleiche Nummer wie B-02!
        date: '20.03.2026',              // wurde nochmal gestellt
        dueDate: '20.04.2026',
        items: [
            { description: 'Visitenkarten 500 Stück', qty: 500, unitPrice: 0.18, total: 90.00 }
        ],
        netTotal: 90.00,
        taxRate: 19,
        taxAmount: 17.10,
        grossTotal: 107.10,
        hasError: true,
        errorType: 'duplicate',
        errorMarkers: [
            { field: 'invoiceNumber', hint: 'Rechnungsnummer RG-2025-1144 existiert bereits (siehe B-02)' }
        ],
        correctAction: 'reject'
    },

    /* ===== BELEG 15: Werbung Bank ===== */
    {
        id: 'B-15',
        type: 'werbung',
        sender: 'Volksbank Region GmbH',
        senderAddress: 'Bahnhofsplatz 1, 60313 Frankfurt',
        senderTaxId: '–',
        recipient: 'Sehr geehrte Geschäftskunden',
        invoiceNumber: 'Mailing Q1/2026',
        date: '14.03.2026',
        dueDate: null,
        items: [
            { description: 'Angebot Geschäftskredit zu günstigen Konditionen', qty: null, unitPrice: null, total: null }
        ],
        netTotal: null, taxRate: null, taxAmount: null, grossTotal: null,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'discard'
    },

    /* ===== BELEG 16: Mahnung berechtigt ===== */
    {
        id: 'B-16',
        type: 'mahnung',
        sender: 'Energie Frankfurt AG',
        senderAddress: 'Stromweg 17, 60313 Frankfurt',
        senderTaxId: 'DE 776 554 332',
        recipient: 'Unsere Firma',
        invoiceNumber: 'M-EFR-2026-0388',
        originalInvoice: 'STR-2026-01-99771',
        date: '24.03.2026',
        dueDate: '07.04.2026',
        items: [
            { description: 'Hauptforderung Strom Januar 2026', qty: 1, unitPrice: 487.50, total: 487.50 },
            { description: '1. Mahngebühr',                      qty: 1, unitPrice:   5.00, total:   5.00 }
        ],
        netTotal: 492.50,
        taxRate: 0,
        taxAmount: 0,
        grossTotal: 492.50,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 17: korrekte Hosting-Rechnung ===== */
    {
        id: 'B-17',
        type: 'rechnung',
        sender: 'Hetzner Online GmbH',
        senderAddress: 'Industriestr. 25, 91710 Gunzenhausen',
        senderTaxId: 'DE 812 871 812',
        recipient: 'Unsere Firma',
        invoiceNumber: 'HZ-2026-03-44192',
        date: '03.03.2026',
        dueDate: '17.03.2026',
        items: [
            { description: 'Server-Hosting Dedicated AX41-NVMe', qty: 1, unitPrice: 39.00, total: 39.00 },
            { description: 'Backup-Speicher 500 GB',              qty: 1, unitPrice: 11.90, total: 11.90 }
        ],
        netTotal: 50.90,
        taxRate: 19,
        taxAmount: 9.67,
        grossTotal: 60.57,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 18: Rechnung mit fehlendem Datum ===== */
    {
        id: 'B-18',
        type: 'rechnung',
        sender: 'Steuerberater Dr. Lehmann',
        senderAddress: 'Anwaltsweg 3, 60322 Frankfurt',
        senderTaxId: 'DE 445 332 211',
        recipient: 'Unsere Firma',
        invoiceNumber: 'DRL-2026-077',
        date: null,                      // FEHLER: Rechnungsdatum fehlt
        dueDate: '15.04.2026',
        items: [
            { description: 'Steuerberatung Q1/2026', qty: 1, unitPrice: 850.00, total: 850.00 }
        ],
        netTotal: 850.00,
        taxRate: 19,
        taxAmount: 161.50,
        grossTotal: 1011.50,
        hasError: true,
        errorType: 'missing_info',
        errorMarkers: [
            { field: 'date', hint: 'Rechnungsdatum fehlt — Pflichtangabe' }
        ],
        correctAction: 'clarify'
    },

    /* ===== BELEG 19: korrekte Quittung Hotel ===== */
    {
        id: 'B-19',
        type: 'quittung',
        sender: 'Hotel Frankfurter Hof',
        senderAddress: 'Bethmannstr. 33, 60311 Frankfurt',
        senderTaxId: 'DE 887 998 776',
        recipient: 'Geschäftsreise',
        invoiceNumber: 'Q-FH-2026-991',
        date: '14.03.2026',
        dueDate: null,
        items: [
            { description: 'Übernachtung 2 Nächte',  qty: 2, unitPrice: 189.00, total: 378.00 },
            { description: 'Frühstück 2x',           qty: 2, unitPrice:  24.00, total:  48.00 }
        ],
        netTotal: 398.13,
        taxRate: 7,    // ermäßigter Satz Beherbergung
        taxAmount: 27.87,
        grossTotal: 426.00,
        hasError: false,
        errorType: 'none',
        errorMarkers: [],
        correctAction: 'pay'
    },

    /* ===== BELEG 20: Fake-Mahnung "Markeneintrag" ===== */
    {
        id: 'B-20',
        type: 'mahnung',
        sender: 'EU-Markenregister-Dienst',
        senderAddress: 'Postfach 882, 1040 Wien',
        senderTaxId: 'AT U 99887766',
        recipient: 'Unsere Firma',
        invoiceNumber: 'EUMR-2026-77881',
        originalInvoice: 'EUMR-2026-77880',
        date: '15.03.2026',
        dueDate: '22.03.2026',
        items: [
            { description: 'Eintragung Markenverzeichnis (1. Mahnung)', qty: 1, unitPrice: 1240.00, total: 1240.00 }
        ],
        netTotal: 1240.00,
        taxRate: 0,
        taxAmount: 0,
        grossTotal: 1240.00,
        hasError: true,
        errorType: 'fake_sender',
        errorMarkers: [
            { field: 'sender', hint: 'Kein offizielles Amt — Trittbrettfahrer-Mahnung' },
            { field: 'items', hint: 'Leistung wurde nie beauftragt' }
        ],
        correctAction: 'reject'
    }
];

/* ============================================================
 * SCHWIERIGKEITSSTUFEN
 * ============================================================ */
const BP_DIFFICULTIES = {
    'leicht':   { label: '10 Belege (Leicht)',    count: 10, timeMinutes: 15 },
    'mittel':   { label: '15 Belege (Mittel)',    count: 15, timeMinutes: 20 },
    'schwer':   { label: '20 Belege (Schwer)',    count: 20, timeMinutes: 25 }
};

/* ============================================================
 * AKTIONEN
 * ============================================================ */
const BP_ACTIONS = [
    { id: 'pay',     label: 'Zahlen',     description: 'Beleg ist korrekt, zur Bezahlung freigeben' },
    { id: 'clarify', label: 'Klären',     description: 'Beleg hat Unstimmigkeiten, Rückfrage stellen' },
    { id: 'reject',  label: 'Ablehnen',   description: 'Beleg ist fehlerhaft/dubios, zurückweisen' },
    { id: 'file',    label: 'Ablegen',    description: 'Beleg dokumentieren (z.B. Lieferschein)' },
    { id: 'discard', label: 'Wegwerfen',  description: 'Beleg ist Werbung/irrelevant' }
];
