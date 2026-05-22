# Konzept

## Worum geht es?

Der Kommissioniertrainer ist ein browserbasierter Prototyp, der eine typische Tätigkeit aus der Lagerlogistik abbildet: das Zusammenstellen einer Zielpalette nach einem Packzettel.

Das Projekt richtet sich an drei Zielgruppen:

- **Lagerleiter**, die eine einfache Möglichkeit suchen, neue Mitarbeiter in die Kommissionierung einzuführen.
- **Personalverantwortliche in der Zeitarbeit**, die Bewerber niedrigschwellig auf grundlegende Fähigkeiten prüfen wollen, ohne dafür sofort einen echten Lagerplatz zu blockieren.
- **Bewerber und Quereinsteiger**, die spielerisch ein Gefühl dafür bekommen wollen, was Kommissionierung in der Praxis bedeutet.

## Welche Fähigkeiten werden geprüft?

- Lesen und Vergleichen von Artikelnummern
- Mengen korrekt erfassen und übertragen
- Orientierung in einem Lagergang mit begrenztem Sichtfeld
- Sinnvolle Reihenfolge beim Abarbeiten eines Packzettels
- Entscheidung zwischen Einzelentnahme und Palettentausch
- Fehlerarmes Arbeiten unter Zeitdruck

## Zeitmodell

Die Bewertung basiert nicht nur auf der reinen Gesamtzeit, sondern auf der branchenüblichen Zerlegung in:

- **Pickzeit** – produktive Tätigkeit am Karton (2,5 s/Karton)
- **Wegzeit** – Bewegung zwischen den Stellplätzen (7 km/h)
- **Totzeit** – nicht-produktive Zeit (Suchen, Lesen, Zögern)

Diese Zerlegung erlaubt eine differenzierte Diagnose: ein langsamer Spieler mit kurzer Pick- und Wegzeit, aber hoher Totzeit hat ein **Orientierungsproblem** im Lager – ein langsamer Spieler mit langer Pickzeit zeigt **mangelnde Routine im Greifen**.

## Visuelle Palettendarstellung

Paletten werden als SVG mit korrekter Karton-Anzahl dargestellt. Eine Palette mit 15 Kartons zeigt drei volle Lagen und eine angebrochene Lage mit sichtbarer Lücke. Diese visuelle Genauigkeit ist ein bewusstes Design-Element:

- **Erfahrene Kommissionierer** erkennen den Füllstand auf einen Blick und können effizient entscheiden, wann sich ein Palettentausch lohnt.
- **Bewerber ohne Lagererfahrung** verlassen sich auf die Zahlenanzeige, was bei Zeitdruck zu mehr Fehlern führt.

Der Unterschied im Verhalten ist genau die Information, die ein Assessment liefern soll.

## Was leistet die Demo bewusst NICHT?

- Keine echte Lager-Topologie mit Regalebenen, Wegen oder Hubwagen.
- Keine echte Zeitmessung gegen MTM- oder REFA-Standards (die GUI-Bedienung erlaubt das nicht direkt; die Soll-Zeit nutzt einen Realismus-Aufschlag).
- Keine psychometrisch validierte Eignungsdiagnostik.

Der Prototyp soll zeigen, dass eine digitale Vorauswahl machbar ist und dass Kernkompetenzen der Kommissionierung sich abbilden lassen. Eine wissenschaftlich belastbare Validierung wäre Aufgabe einer späteren Version.

## Architekturidee

Die Anwendung läuft komplett im Browser. Es gibt kein Backend, keine Datenbank und kein Login. Alle Daten sind statisch und fiktiv. Die Aufteilung in mehrere Module dient der Lesbarkeit und macht es einfach, später Daten gegen eine echte Quelle auszutauschen.

- `data.js` enthält ausschließlich Demo-Daten.
- `timing.js` enthält alle Zeit-Konstanten und KPI-Berechnungen.
- `gameState.js` hält den Zustand. Wird der Zustand zurückgesetzt, ist das Spiel sauber neu startbar.
- `warehouse.js` und `orders.js` enthalten die Spiellogik. Sie wissen nichts über DOM.
- `scoring.js` aggregiert die KPIs zu Rundenergebnissen.
- `ui.js` rendert. Sie weiß nichts über die Auswertung.
- `app.js` ist der Klebstoff: Events, Modus-Übergänge, Timer.
