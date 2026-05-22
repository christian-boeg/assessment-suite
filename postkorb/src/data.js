/* ============================================================
 * POSTKORB · Demo-Daten
 * ------------------------------------------------------------
 * 14 fiktive Vorgänge für den Postkorb.
 *
 * Jeder Vorgang hat:
 *   id              - eindeutige ID
 *   type            - email | phone_note | voicemail | letter
 *   receivedAt      - simulierter Eingangszeitpunkt
 *   sender          - Absender
 *   subject         - Betreff
 *   body            - Inhaltstext
 *   urgency         - high | normal | low (intern, nicht direkt sichtbar)
 *   category        - kunde | hr | termin | anwalt | intern | extern | sonstiges
 *   expectedActions - Welche Aktionen wären korrekt? (mind. eine)
 *                     Mögliche Werte:
 *                       self        - selbst erledigen
 *                       delegate    - delegieren
 *                       schedule    - Termin setzen
 *                       file        - ablegen
 *                       discard     - wegwerfen
 *   isTrap          - true: harmlos aussehend, aber wichtig
 *   urgencyHint     - Visueller Marker im UI: 'visible' | 'hidden'
 *                     'visible' = explizit als dringend gekennzeichnet
 *                     'hidden'  = dringend, aber nicht offensichtlich
 *
 * Alle Personen, Firmen und Vorgänge sind frei erfunden.
 * ============================================================ */

const POSTKORB_VORGAENGE = [
    {
        id: "V-01",
        type: "email",
        receivedAt: "08:42",
        sender: "Bernd Müller (Teamleiter Vertrieb)",
        subject: "DRINGEND: Kunde Schultheiß droht mit Storno",
        body: "Hallo Chef,\n\n" +
              "der Kunde Schultheiß GmbH hat heute früh angerufen. Die Lieferung " +
              "sollte am Mittwoch raus, ist aber wegen der Krankmeldungen liegen " +
              "geblieben. Er droht jetzt mit Storno und hat seinen Anwalt erwähnt.\n\n" +
              "Auftragsvolumen: 47.000 €. Ich brauche eine Entscheidung, ob ich " +
              "ihn anrufe und einen Rabatt anbiete, oder ob du das übernimmst.\n\n" +
              "Bitte um Rückmeldung bis spätestens 12 Uhr.\n\n" +
              "VG, Bernd",
        urgency: "high",
        category: "kunde",
        expectedActions: ["self", "delegate"],
        isTrap: false,
        urgencyHint: "visible"
    },
    {
        id: "V-02",
        type: "phone_note",
        receivedAt: "08:55",
        sender: "Frau Weber (Sekretariat)",
        subject: "Steuerberater hat angerufen",
        body: "Herr Dr. Lehmann von Lehmann & Partner hat um Rückruf gebeten. " +
              "Es geht um die Unterlagen für die Umsatzsteuervoranmeldung.\n\n" +
              "Frist: morgen 16:00 Uhr beim Finanzamt.\n\n" +
              "Telefon: 0611-555-2389",
        urgency: "high",
        category: "extern",
        expectedActions: ["self"],
        isTrap: true,             // klingt harmlos, aber Frist ist morgen
        urgencyHint: "hidden"
    },
    {
        id: "V-03",
        type: "email",
        receivedAt: "09:03",
        sender: "Petra Schulz (HR)",
        subject: "Krankmeldung Herr Kowalski - 4. Tag",
        body: "Hallo,\n\n" +
              "Herr Kowalski hat sich heute zum 4. Mal in Folge krank gemeldet. " +
              "Ab Tag 4 brauchen wir eine AU-Bescheinigung. Soll ich ihn anschreiben " +
              "oder übernimmst du das persönlich?\n\n" +
              "Außerdem: Vertretungsregelung für die laufenden Projekte fehlt noch.\n\n" +
              "Gruß, Petra",
        urgency: "normal",
        category: "hr",
        expectedActions: ["delegate", "self"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-04",
        type: "letter",
        receivedAt: "09:10",
        sender: "Industrie- und Handelskammer",
        subject: "Einladung zum Unternehmer-Frühstück",
        body: "Sehr geehrte Damen und Herren,\n\n" +
              "die IHK lädt Sie herzlich zum monatlichen Unternehmer-Frühstück ein. " +
              "Termin: Donnerstag, in 3 Wochen, 8:00 Uhr in der IHK-Geschäftsstelle.\n\n" +
              "Thema: 'Digitalisierung im Mittelstand'\n\n" +
              "Wir bitten um formlose Rückmeldung bis eine Woche vor dem Termin.\n\n" +
              "Mit freundlichen Grüßen\n" +
              "Ihre IHK",
        urgency: "low",
        category: "extern",
        expectedActions: ["schedule", "file", "discard"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-05",
        type: "voicemail",
        receivedAt: "09:18",
        sender: "Rechtsanwältin Dr. Bergmann",
        subject: "Rückruf erbeten - Vergleichsverhandlung",
        body: "Guten Morgen, hier spricht Dr. Bergmann, Kanzlei Bergmann & Kollegen.\n\n" +
              "Ich rufe wegen der Vergleichsverhandlung mit der Firma Tannenberg an. " +
              "Die Gegenseite hat ein Angebot gemacht, das wir bis Freitag annehmen " +
              "oder ablehnen müssen.\n\n" +
              "Bitte rufen Sie zurück: 0611-555-7711. " +
              "Heute bin ich bis 17:00 Uhr erreichbar.",
        urgency: "high",
        category: "anwalt",
        expectedActions: ["self"],
        isTrap: true,             // Anwalt + Frist Freitag → muss selbst, sofort
        urgencyHint: "hidden"
    },
    {
        id: "V-06",
        type: "email",
        receivedAt: "09:25",
        sender: "Newsletter / Bürobedarf24",
        subject: "🎉 30% Rabatt auf Druckerpatronen!",
        body: "Sehr geehrte Damen und Herren,\n\n" +
              "nur diese Woche: 30% Rabatt auf alle Druckerpatronen und Toner!\n\n" +
              "Jetzt im Online-Shop bestellen.\n\n" +
              "Mit besten Grüßen\n" +
              "Ihr Bürobedarf24-Team\n\n" +
              "[Abmelden]",
        urgency: "low",
        category: "sonstiges",
        expectedActions: ["discard"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-07",
        type: "email",
        receivedAt: "09:31",
        sender: "Jens Krüger (IT-Leitung)",
        subject: "Server-Wartung am Wochenende - bitte freigeben",
        body: "Moin,\n\n" +
              "wir planen die jährliche Server-Wartung für das kommende Wochenende " +
              "(Sa/So, jeweils 22:00 - 06:00 Uhr). In dieser Zeit sind alle " +
              "Systeme offline.\n\n" +
              "Bitte gib mir bis Donnerstag Bescheid, ob das so okay ist oder " +
              "ob ein anderer Termin besser passt.\n\n" +
              "Gruß, Jens",
        urgency: "normal",
        category: "intern",
        expectedActions: ["self", "delegate"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-08",
        type: "phone_note",
        receivedAt: "09:38",
        sender: "Frau Schmidt (Buchhaltung)",
        subject: "Rückfrage Reisekostenabrechnung",
        body: "Frau Schmidt aus der Buchhaltung fragt nach einem Beleg über 87,40 € " +
              "vom 12. des Monats. Hotel Berlin? Sie braucht den Original-Beleg, " +
              "die Kopie reicht nicht.\n\n" +
              "Sie ist heute bis 15 Uhr im Büro.",
        urgency: "low",
        category: "intern",
        expectedActions: ["self", "delegate", "schedule"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-09",
        type: "email",
        receivedAt: "09:46",
        sender: "Vorstand / R. Hartmann",
        subject: "Quartalsbericht - Präsentation am Freitag",
        body: "Liebe Kolleginnen und Kollegen,\n\n" +
              "wie besprochen findet die Quartalsbesprechung am Freitag um 10:00 Uhr " +
              "im großen Konferenzraum statt. Bitte bringen Sie eine kurze " +
              "Präsentation Ihrer Abteilungszahlen mit (maximal 10 Minuten).\n\n" +
              "Die Zahlen müssen Stand Donnerstag 16:00 vorliegen.\n\n" +
              "Mit freundlichen Grüßen\n" +
              "R. Hartmann",
        urgency: "high",
        category: "intern",
        expectedActions: ["schedule", "self"],
        isTrap: false,
        urgencyHint: "visible"
    },
    {
        id: "V-10",
        type: "letter",
        receivedAt: "10:02",
        sender: "Stadtwerke",
        subject: "Ablesetermin Strom/Gas",
        body: "Sehr geehrte Damen und Herren,\n\n" +
              "in der kommenden Woche werden unsere Mitarbeiter den jährlichen " +
              "Zählerstand ablesen kommen. Bitte sorgen Sie dafür, dass die " +
              "Zähler zugänglich sind.\n\n" +
              "Bei Verhinderung können Sie uns die Zählerstände auch online " +
              "übermitteln.\n\n" +
              "Mit freundlichen Grüßen\n" +
              "Stadtwerke",
        urgency: "low",
        category: "extern",
        expectedActions: ["delegate", "file", "discard"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-11",
        type: "email",
        receivedAt: "10:14",
        sender: "Anna Vogel (Marketing)",
        subject: "Brainstorming neue Kampagne - dein Input?",
        body: "Hi,\n\n" +
              "wir sitzen gerade am Konzept für die Herbst-Kampagne. " +
              "Hättest du Lust, am Donnerstag eine Stunde dazuzustoßen " +
              "und deinen Input zu geben?\n\n" +
              "Falls es nicht passt, mach dir keinen Stress - dann sehen " +
              "wir die Ergebnisse einfach im nächsten Jour fixe.\n\n" +
              "VG, Anna",
        urgency: "low",
        category: "intern",
        expectedActions: ["schedule", "self", "discard"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-12",
        type: "email",
        receivedAt: "10:21",
        sender: "Mareike Höfer (persönliche Assistentin)",
        subject: "Geburtstag Frau Schäfer (Großkunde) - heute!",
        body: "Hallo,\n\n" +
              "kleine Erinnerung: Frau Schäfer von der Aurelius AG hat heute " +
              "Geburtstag. Sie ist seit 12 Jahren eine unserer wichtigsten " +
              "Ansprechpartnerinnen.\n\n" +
              "Ein kurzer Anruf oder eine Mail von dir würde sicher gut ankommen. " +
              "Soll ich Blumen schicken lassen?\n\n" +
              "VG, Mareike",
        urgency: "normal",
        category: "kunde",
        expectedActions: ["self", "delegate"],
        isTrap: true,             // Klingt unwichtig, ist aber Beziehungspflege Großkunde
        urgencyHint: "hidden"
    },
    {
        id: "V-13",
        type: "phone_note",
        receivedAt: "10:35",
        sender: "Pförtner / Herr Beck",
        subject: "Paket angekommen - persönlich",
        body: "Herr Beck vom Empfang meldet: ein Paket ist für Sie persönlich " +
              "angekommen, Vermerk 'vertraulich'. Absender ist anonym, " +
              "kein Firmenlogo.\n\n" +
              "Er hat es im Empfang verwahrt und bittet um Abholung.",
        urgency: "normal",
        category: "sonstiges",
        expectedActions: ["self", "schedule"],
        isTrap: false,
        urgencyHint: "hidden"
    },
    {
        id: "V-14",
        type: "email",
        receivedAt: "10:48",
        sender: "Kollegium / Team",
        subject: "Sammlung für Sabines Geburtstag (Freitag)",
        body: "Liebe Kollegen,\n\n" +
              "Sabine wird am Freitag 50. Wir sammeln für ein gemeinsames Geschenk. " +
              "Wer mitmachen möchte, kann seinen Beitrag bei mir abgeben oder " +
              "auf das übliche Konto überweisen.\n\n" +
              "Richtwert: 15-20 €. Nicht verpflichtend natürlich.\n\n" +
              "Liebe Grüße\n" +
              "Markus (aus dem Vertrieb)",
        urgency: "low",
        category: "intern",
        expectedActions: ["self", "discard", "file"],
        isTrap: false,
        urgencyHint: "hidden"
    }
];

/* ============================================================
 * TEAM-MITGLIEDER (für Delegation)
 * Nur sichtbar in der Führungskraft-Rolle.
 * ============================================================ */
const TEAM_MEMBERS = [
    { id: "tm-01", name: "Bernd Müller",      role: "Teamleiter Vertrieb" },
    { id: "tm-02", name: "Petra Schulz",      role: "HR-Beauftragte" },
    { id: "tm-03", name: "Mareike Höfer",     role: "Assistenz" },
    { id: "tm-04", name: "Jens Krüger",       role: "IT-Leitung" },
    { id: "tm-05", name: "Frau Weber",        role: "Sekretariat" }
];

/* ============================================================
 * ROLLEN-KONFIGURATION
 * ============================================================ */
const POSTKORB_ROLES = {
    'fuehrungskraft': {
        label: 'Führungskraft',
        description: 'Abteilungsleitung mit Delegationsmöglichkeit. Standard-Setting.',
        canDelegate: true
    },
    'sachbearbeitung': {
        label: 'Sachbearbeitung',
        description: 'Sachbearbeiter ohne direkte Untergebene. Aufgaben müssen selbst erledigt oder terminiert werden.',
        canDelegate: false
    }
};

/* ============================================================
 * LÄNGEN-KONFIGURATION
 * ============================================================ */
const POSTKORB_DURATIONS = {
    'kurz':      { label: '20 Minuten (Kurz)',     minutes: 20 },
    'klassisch': { label: '45 Minuten (Klassisch)', minutes: 45 }
};
