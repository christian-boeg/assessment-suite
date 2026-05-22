# Roadmap

## Version 0.1 – MVP (erledigt)

- Startbildschirm mit Modus- und Zeitauswahl
- Übungsmodus mit Countdown
- 5-Runden-Assessment
- Sichtfeld mit drei Paletten
- Palettenaktionen: Kartons nehmen, zurücklegen, Palette tauschen
- Live-Zielpalette mit Warnungen
- Genauigkeits-Score pro Runde und im Schnitt
- Verdict-Text in vier Stufen

## Version 0.2 – KPI-Bewertung (aktuell)

- **Visuelle Palettendarstellung** als SVG mit korrekter Karton-Anzahl und sichtbaren Lücken
- **Zeit-KPIs** auf Industriestandard:
  - Pickzeit (2,5 s/Karton)
  - Wegzeit (7 km/h, 0,85 m je Stellplatz)
  - Totzeit (berechnet)
- **Soll-Zeit** pro Auftrag auf Basis der kürzesten Route
- **Effizienz-Score** als Verhältnis Soll/Ist
- **Kartons pro Stunde** mit Industrieschwellen (150/250/350)
- **Gesamtscore** als gewichteter Mix aus Genauigkeit (60 %) und Effizienz (40 %)
- Verdict berücksichtigt Tempo und Genauigkeit gemeinsam

## Version 0.3 – Differenzierung (geplant)

- **Schwierigkeitsstufen** mit konfigurierbarer Lager- und Auftragsgröße
- **Wegeoptimierungs-Score**:
  - Anzahl Bewegungen im Gang zählen
  - Unnötige Richtungswechsel erkennen
  - Vergleich gegen optimale Route
- **Mehr Demo-Daten** (20–30 Packzettel statt 10)
- **Erweiterte UX**:
  - Tastenkürzel für die häufigsten Aktionen
  - Tooltips und Lerntexte im Übungsmodus
  - Begründung der einzelnen KPI-Abzüge

## Version 0.4 – Auswertung (geplant)

- PDF-Export einer einzelnen Auswertung
- Anonyme Kennung statt Klarname
- Druckmodus für ausgedruckte Auswertung
- Vergleich gegen Benchmark-Werte aus realen Lagerstudien

## Später / offen

Diese Punkte sind bewusst nicht in der Roadmap verankert. Sie sind sinnvoll, sobald der Prototyp produktiv getestet wurde.

- Server und Datenbank für längerfristige Statistiken
- Mehrbenutzer- und Adminbereich
- Schnittstelle zu Lagerverwaltungssystemen (WMS)
- Mobile-First-Variante
- Mehrsprachige Oberfläche
