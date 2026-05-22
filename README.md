# Assessment Suite

> Browser-based training and assessment modules for HR, onboarding and candidate pre-selection.
> Pure HTML / CSS / JavaScript — no backend, no build step, no external dependencies.

*Deutsche Version → [siehe unten](#deutsch)*

---

## English

### Overview

The Assessment Suite is a collection of five browser-based exercises that test and train
practical skills. Each module targets a different competency and is mapped to one or more
of Germany's top-10 apprenticeship occupations (BIBB ranking 2025). Everything runs locally
in the browser — no installation, no sign-up, no data collection.

All modules are calibrated so that **random clicking does not produce good scores**. Guessing
or working without a plan reliably lands in the lower range; good results require genuine
understanding. Every module transparently explains how it is scored before you start.

### ⚠️ Important note on validity

> **Demo version:** This demo serves **solely to showcase the functionality**. It has
> **no occupational-psychology or aptitude-diagnostic validity** and is **not suitable for
> personnel selection, aptitude assessment or validation purposes**. Scores are illustrative only.
>
> **Full version:** The paid version is designed in line with the current state of
> aptitude-diagnostic research and is validated according to the relevant standards
> (incl. DIN 33430).

### The five modules

| Module | What it measures | Mapped occupations |
|---|---|---|
| **Order Picking** (`kommissionierung`) | Accuracy, speed, efficient route planning | Warehouse logistics |
| **In-Tray Exercise** (`postkorb`) | Prioritisation, decisions under time pressure, delegation | Office / retail / industrial clerks |
| **Fault Diagnosis** (`fehlerdiagnose`) | Systematic troubleshooting, cost-aware procedure | Automotive, electronics, IT, plumbing/heating (SHK) |
| **Customer Conversation** (`kundengespraech`) | Customer communication, de-escalation, advice, sales | Sales, retail, medical assistants |
| **Document Review** (`belegpruefung`) | Accuracy, detection of faulty / fraudulent documents | Industrial and office clerks |

### Scoring at a glance

Each module weights several criteria and produces an overall percentage plus a written verdict.

- **Order Picking** — Accuracy (60%), Efficiency (40%). Plus industry KPIs: picking time, travel
  time, idle time, throughput in cartons/hour.
- **In-Tray** — Prioritisation (30%), Decision quality (30%), Completeness (20%), Hidden priorities (20%).
- **Fault Diagnosis** — Solution success (50%), Diagnostic depth (20%), Material cost (20%), Time (10%).
  A wrong final diagnosis caps the score at 15%.
- **Customer Conversation** — Final mood (40%), Answer quality (35%), Consistency (15%), Efficiency (10%).
- **Document Review** — Correct action (50%), Error marking (30%), Completeness (20%).

### Practice vs. Assessment mode

Most modules offer two modes:

- **Practice / Self-Service** — live feedback after each step; good for learning.
- **Assessment** — no hints during the exercise; a full evaluation is shown only at the end,
  so genuine ability is what counts.

### Getting started

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. Click a module tile to start. An **"ℹ Anleitung & Bewertung"**
(instructions & scoring) button on every screen opens a guide that explains the goal, the steps and
the scoring.

### Project structure

```
assessment-suite/
├── index.html            # hub / module overview
├── hub.css               # hub styling
├── kommissionierung/     # Module 01 — Order Picking
├── postkorb/             # Module 02 — In-Tray Exercise
├── fehlerdiagnose/       # Module 03 — Fault Diagnosis
├── kundengespraech/      # Module 04 — Customer Conversation
└── belegpruefung/        # Module 05 — Document Review
```

Each module follows the same layout:

```
<module>/
├── index.html            # entry point
├── css/style.css         # styling
└── src/
    ├── data.js           # demo data model
    ├── state.js          # game/session state (gameState.js in Module 01)
    ├── scoring.js        # evaluation logic
    ├── ui.js             # DOM rendering
    └── app.js            # controller (events, boot)
```

### Tech

- Vanilla HTML, CSS and JavaScript — no framework
- SVG for pallet rendering (Module 01)
- No external dependencies, no build process, no backend

### Privacy

All content is fictional. No real personal, customer or company data is used or stored. There is
no login; everything runs locally in the browser.

### Language

The user interface and all content are in **German**. This README is bilingual; the code comments
are in German.

### Status

Version 0.6 — five modules, with built-in instructions and scoring guides.
Module 03 (Fault Diagnosis) has been hardened against random clicking (v0.2 scoring).

### License

No license has been assigned yet. Add one before publishing if you intend others to reuse the code.

---

<a name="deutsch"></a>

## Deutsch

### Überblick

Die Assessment Suite ist eine Sammlung von fünf browserbasierten Übungen, mit denen sich praktische
Kompetenzen testen und trainieren lassen. Jedes Modul prüft eine andere Fähigkeit und ist einem oder
mehreren der zehn häufigsten Ausbildungsberufe Deutschlands zugeordnet (BIBB-Rangliste 2025). Alles
läuft lokal im Browser — ohne Installation, ohne Anmeldung, ohne Datenerfassung.

Alle Module sind so kalibriert, dass **zielloses Klicken nicht zu guten Ergebnissen führt**. Wer rät
oder ohne Plan vorgeht, landet zuverlässig im unteren Bereich; gute Ergebnisse erfordern echtes
Verständnis. Jedes Modul erklärt vor dem Start transparent, wie bewertet wird.

### ⚠️ Wichtiger Hinweis zur Validität

> **Demo-Version:** Diese Demo dient **ausschließlich der Funktionsdarstellung**. Sie besitzt
> **keine arbeitspsychologische bzw. eignungsdiagnostische Validität** und ist **nicht zur
> Personalauswahl, Eignungsbeurteilung oder Validierung geeignet**. Die Ergebnisse sind rein
> illustrativ.
>
> **Vollversion:** Die kostenpflichtige Version ist nach aktuellem Stand der eignungsdiagnostischen
> Forschung konzipiert und wird nach den einschlägigen Standards (u. a. DIN 33430) validiert.

### Die fünf Module

| Modul | Was wird geprüft | Passende Berufe |
|---|---|---|
| **Kommissioniertrainer** (`kommissionierung`) | Genauigkeit, Tempo, effiziente Wegplanung | Lagerlogistik |
| **Postkorbübung** (`postkorb`) | Priorisierung, Entscheidung unter Zeitdruck, Delegation | Büro-, Einzelhandels-, Industriekaufleute |
| **Fehlerdiagnose** (`fehlerdiagnose`) | Systematische Fehlersuche, kostenbewusstes Vorgehen | Kfz, Elektronik, IT, Anlagenmechanik (SHK) |
| **Kundengespräch** (`kundengespraech`) | Kundenkommunikation, Deeskalation, Beratung, Verkauf | Verkauf, Einzelhandel, med. Fachangestellte |
| **Belegprüfung** (`belegpruefung`) | Genauigkeit, Erkennung fehlerhafter / dubioser Belege | Industrie- und Bürokaufleute |

### Bewertung im Überblick

Jedes Modul gewichtet mehrere Kriterien und liefert eine Gesamtprozentzahl plus eine schriftliche
Einschätzung.

- **Kommissioniertrainer** — Genauigkeit (60%), Effizienz (40%). Zusätzlich Industrie-Kennzahlen:
  Pickzeit, Wegzeit, Totzeit, Durchsatz in Kartons/Stunde.
- **Postkorbübung** — Priorisierung (30%), Entscheidungsqualität (30%), Vollständigkeit (20%),
  Versteckte Schwerpunkte (20%).
- **Fehlerdiagnose** — Lösungserfolg (50%), Diagnostische Tiefe (20%), Material-Kosten (20%),
  Zeit (10%). Eine falsche Enddiagnose deckelt den Score bei 15%.
- **Kundengespräch** — Endstimmung (40%), Antwortqualität (35%), Konsistenz (15%), Effizienz (10%).
- **Belegprüfung** — Aktions-Treffer (50%), Fehler-Markierung (30%), Vollständigkeit (20%).

### Übungs- vs. Assessment-Modus

Die meisten Module bieten zwei Modi:

- **Übung / Self-Service** — Live-Rückmeldung nach jedem Schritt; gut zum Lernen.
- **Assessment** — keine Hinweise während der Bearbeitung; die vollständige Auswertung erscheint
  erst am Ende, sodass echtes Können zählt.

### Schnellstart

`index.html` direkt im Browser öffnen oder den Ordner lokal bereitstellen:

```bash
python3 -m http.server 8000
```

Anschließend <http://localhost:8000> aufrufen. Ein Klick auf eine Modul-Kachel startet das jeweilige
Modul. Der Button **„ℹ Anleitung & Bewertung"** auf jeder Seite öffnet eine Anleitung, die Ziel,
Ablauf und Bewertung erklärt.

### Projektstruktur

```
assessment-suite/
├── index.html            # Hub / Modulübersicht
├── hub.css               # Styling der Übersicht
├── kommissionierung/     # Modul 01 — Kommissioniertrainer
├── postkorb/             # Modul 02 — Postkorbübung
├── fehlerdiagnose/       # Modul 03 — Fehlerdiagnose
├── kundengespraech/      # Modul 04 — Kundengespräch
└── belegpruefung/        # Modul 05 — Belegprüfung
```

Jedes Modul folgt demselben Aufbau:

```
<modul>/
├── index.html            # Einstiegspunkt
├── css/style.css         # Stilisierung
└── src/
    ├── data.js           # Demo-Datenmodell
    ├── state.js          # Spiel-/Sitzungszustand (in Modul 01: gameState.js)
    ├── scoring.js        # Bewertungslogik
    ├── ui.js             # DOM-Rendering
    └── app.js            # Controller (Events, Start)
```

### Technik

- Reines HTML, CSS und JavaScript — kein Framework
- SVG für die Palettendarstellung (Modul 01)
- Keine externen Abhängigkeiten, kein Build-Prozess, kein Backend

### Datenschutz

Alle Inhalte sind frei erfunden. Es werden keine echten Personen-, Kunden- oder Firmendaten
verwendet oder gespeichert. Es gibt keine Anmeldung; alles läuft lokal im Browser.

### Sprache

Die Benutzeroberfläche und alle Inhalte sind auf **Deutsch**. Dieses README ist zweisprachig, die
Code-Kommentare sind auf Deutsch.

### Status

Version 0.6 — fünf Module, mit integrierten Anleitungs- und Bewertungshinweisen.
Modul 03 (Fehlerdiagnose) wurde gegen zielloses Klicken gehärtet (v0.2-Bewertung).

### Lizenz

Es ist noch keine Lizenz festgelegt. Vor einer Veröffentlichung sollte eine Lizenz ergänzt werden,
falls andere den Code weiterverwenden dürfen sollen.
