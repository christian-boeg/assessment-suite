# Spielregeln

## Übersicht

Das Spiel besteht aus zwei Phasen:

1. **Übungsmodus** (optional, 1–5 Minuten frei wählbar)
2. **Assessment** (5 feste Runden)

Im Übungsmodus zählen Fehler und Zeit nicht. Er dient ausschließlich zum Kennenlernen des Lagers und der Steuerung. Nach Ablauf der Übungszeit wird der gesamte Spielstand zurückgesetzt und das Assessment beginnt.

## Die Spielwelt

- Der Lagergang besteht aus **21 Stellplätzen (Position 1 = Leerpaletten-Vorrat, Positionen 2–21 = Artikel)**.
- Jeder Stellplatz trägt eine Palette mit Kartons **eines Artikels**.
- Die Artikel stehen **nicht** sortiert nach Artikelnummer.
- Sichtbar sind immer **3 Paletten gleichzeitig** (Sichtfenster), Navigation springt in 3er-Blöcken.
- Die eigene **Zielpalette** ist dauerhaft auf dem Bildschirm sichtbar und wird live aktualisiert.

## Palettendarstellung

Paletten werden visuell dargestellt mit:

- EUR-Palette (80 × 120 cm) am Boden
- Kartons in Lagen zu je 4 Stück gestapelt
- Maximal 7 Lagen = 28 Kartons (volle Palette)
- Bei nicht-vollen Lagen wird die Lücke sichtbar dargestellt

Eine Palette mit 15 Kartons zeigt also 3 volle Lagen und eine angebrochene Lage mit 3 statt 4 Kartons. Diese visuelle Genauigkeit hilft erfahrenen Kommissionierern, den Füllstand auf einen Blick einzuschätzen.

## Steuerung

| Aktion              | Tastatur     | Mausklick               |
|---------------------|--------------|-------------------------|
| Im Gang nach links  | Pfeil-links  | Button „‹"              |
| Im Gang nach rechts | Pfeil-rechts | Button „›"              |
| Palette öffnen      | –            | Klick auf Palettenkarte |
| Modal schließen     | Escape       | „×" oder „Abbrechen"    |

Die Minimap unter dem Gang zeigt alle 21 Positionen auf einen Blick. Ein Klick springt direkt zum Block, der die gewählte Position enthält.

## Eine Palette öffnen

Beim Klick auf eine Palette erscheint ein Aktionsdialog mit:

- Position und Artikelnummer
- Bestand auf der Lagerpalette
- Soll-Menge laut Packzettel (falls auf der Liste)
- Bereits auf der Zielpalette liegende Menge

Verfügbar sind drei Aktionen:

- **Kartons nehmen**: Die eingestellte Menge geht von der Lagerpalette auf die Zielpalette.
- **Kartons zurücklegen**: Die eingestellte Menge geht von der Zielpalette zurück auf die Lagerpalette.
- **Palette tauschen**: Tauscht den Inhalt der Lagerpalette komplett mit dem Inhalt der Zielpalette. Sinnvoll, wenn die Lagerpalette schon viele passende Kartons enthält.

## Eine Runde

Pro Runde wird ein zufälliger Packzettel ausgewählt (kein Packzettel kommt innerhalb eines 5-Runden-Spiels doppelt vor). Der Packzettel zeigt:

- Soll-Mengen pro Artikel
- Zielmenge insgesamt (24 oder 28 Kartons)

Der Spieler ist fertig, wenn er den Button **„Runde abschließen"** drückt. Auch eine unvollständige oder fehlerhafte Runde wird gewertet.

## Bewertung

### Genauigkeit

- Start: 100 %
- −25 % je falschem Artikel auf der Zielpalette
- −15 % je Mengenfehler (richtiger Artikel, falsche Menge)
- −10 % bei Überladung der Zielpalette
- Untergrenze: 0 %

### Zeit-KPIs

Die Gesamtzeit pro Runde wird zerlegt in:

- **Pickzeit** – 2,5 Sekunden je gegriffenem Karton, 8 Sekunden je Palettentausch
- **Wegzeit** – berechnet aus zurückgelegter Distanz bei 7 km/h, plus 0,4 s Beschleunigung je Bewegung
- **Totzeit** – Differenz zur Gesamtzeit (Suchen, Lesen, Zögern)

### Soll-Zeit und Effizienz

Für jeden Auftrag wird eine Soll-Zeit berechnet:

- Kürzeste Route zu allen benötigten Paletten
- Pickzeit für alle Kartons
- Aufschlag für die GUI-Bedienung (Klicken, Mengeneingabe)

Die Effizienz ist das Verhältnis Soll-Zeit zu Ist-Zeit, gedeckelt bei 100 %.

### Kartons pro Stunde

Aus Gesamtzeit und Zielmenge wird der Durchsatz hochgerechnet. Vier Stufen:

- ≥ 350: Profi
- 250 – 349: Solide
- 150 – 249: Einarbeitung
- < 150: Zu langsam

### Gesamtscore

Pro Runde: 60 % Genauigkeit + 40 % Effizienz.

Über alle 5 Runden wird der Durchschnitt gebildet und in eine textuelle Einschätzung übersetzt.

## Verdict-Stufen

| Gesamtscore | Durchsatz | Einschätzung                                  |
|-------------|-----------|-----------------------------------------------|
| ≥ 90 %      | ≥ 350 K/h | Profi-Niveau, sofort produktiv einsetzbar     |
| ≥ 80 %      | ≥ 250 K/h | Solide Leistung, kurze Einarbeitung           |
| ≥ 65 %      | ≥ 150 K/h | Einarbeitung empfohlen                        |
| darunter    | —         | Für produktive Kommissionierung nicht geeignet |
