/* ============================================================
 * KUNDENGESPRÄCH · Demo-Daten
 * ------------------------------------------------------------
 * Kontext: Einzelhandel (Bekleidungs-/Elektro-/Drogeriemarkt).
 *
 * Datenstruktur pro Szenario:
 *   id, title, customer (Name, Stimmung), context,
 *   startMood (0-100), nodes (Dialog-Graph)
 *
 * Jeder Knoten hat:
 *   id, speakerText (was der Kunde sagt),
 *   options: [{ text, mood (Δ), quality, nextNode, endsHere }]
 *
 * quality: 'best' | 'good' | 'neutral' | 'bad' | 'terrible'
 *   bestimmt die Score-Bewertung am Ende.
 *
 * Alles frei erfunden, keine echten Marken/Produkte/Personen.
 * ============================================================ */

const KG_SCENARIOS = [
    /* ============================================================
     * SZENARIO 1: REKLAMATION (Defekt nach 2 Wochen)
     * ============================================================ */
    {
        id: 'S-01',
        title: 'Reklamation eines defekten Produkts',
        customerName: 'Frau Reuter',
        context: 'Eine Kundin kommt mit einem Toaster zurück, den sie vor 2 Wochen gekauft hat. Er funktioniert nicht mehr.',
        startMood: 55,
        startNode: 'n1',
        nodes: {
            n1: {
                speakerText: "Guten Tag. Ich habe diesen Toaster hier vor zwei Wochen bei Ihnen gekauft, und heute morgen ging er nicht mehr an. Ich habe gerade keine Lust auf Diskussionen.",
                options: [
                    { text: "Guten Tag. Das tut mir leid zu hören. Darf ich kurz schauen, was wir tun können?", mood: +10, quality: 'best', nextNode: 'n2' },
                    { text: "Haben Sie den Kassenbon dabei?", mood: -10, quality: 'bad', nextNode: 'n2_bon' },
                    { text: "Da müssen Sie sich an den Hersteller wenden.", mood: -25, quality: 'terrible', nextNode: 'n2_eskaliert' },
                    { text: "Kein Problem, das regeln wir.", mood: +5, quality: 'good', nextNode: 'n2' }
                ]
            },
            n2: {
                speakerText: "Hier ist der Kassenbon. Ich hätte gern mein Geld zurück, ehrlich gesagt.",
                options: [
                    { text: "Innerhalb der ersten 6 Monate können wir bei einem Defekt einen Austausch oder eine Reparatur anbieten. Was wäre Ihnen lieber?", mood: +10, quality: 'best', nextNode: 'n3' },
                    { text: "Rückgabe geht erst nach Prüfung durch den Hersteller, das dauert 4-6 Wochen.", mood: -15, quality: 'bad', nextNode: 'n3_eskaliert' },
                    { text: "Geld zurück gibt's nur bei Nichtgefallen innerhalb von 14 Tagen, nicht bei Defekten.", mood: -20, quality: 'bad', nextNode: 'n3_eskaliert' },
                    { text: "Selbstverständlich, ich erstatte Ihnen den Kaufpreis sofort.", mood: +5, quality: 'neutral', nextNode: 'n3_kulant' }
                ]
            },
            n2_bon: {
                speakerText: "Ja, natürlich habe ich den Bon. Aber bitte machen Sie es nicht so kompliziert.",
                options: [
                    { text: "Selbstverständlich. Sagen Sie mir kurz, was genau nicht funktioniert, dann finden wir eine Lösung.", mood: +15, quality: 'best', nextNode: 'n3' },
                    { text: "Tut mir leid, ohne Bon können wir nichts machen.", mood: -20, quality: 'terrible', nextNode: 'n3_eskaliert' },
                    { text: "Ich hole mal den Marktleiter.", mood: -5, quality: 'neutral', nextNode: 'n3_leiter' }
                ]
            },
            n2_eskaliert: {
                speakerText: "Wie bitte?! Ich habe das BEI IHNEN gekauft! Ich will den Filialleiter sprechen!",
                options: [
                    { text: "Entschuldigen Sie bitte, das war falsch von mir. Wir kümmern uns natürlich um die Reklamation.", mood: +15, quality: 'good', nextNode: 'n3' },
                    { text: "Den hole ich Ihnen.", mood: -5, quality: 'neutral', nextNode: 'n3_leiter' },
                    { text: "Wie Sie wünschen.", mood: -10, quality: 'bad', nextNode: 'n3_leiter' }
                ]
            },
            n3: {
                speakerText: "Ein Austauschgerät wäre okay. Aber muss ich dafür extra wiederkommen?",
                options: [
                    { text: "Nein. Ich schaue gleich nach, ob wir das Modell vorrätig haben. Einen Moment.", mood: +10, quality: 'best', nextNode: 'n4', endsHere: true, finalText: "Sehr gut, vielen Dank. Das war angenehmer als erwartet." },
                    { text: "Nein, wir tauschen direkt. Bitte folgen Sie mir kurz zum Regal.", mood: +10, quality: 'best', nextNode: 'n4', endsHere: true, finalText: "Sehr gut, vielen Dank für die schnelle Hilfe." },
                    { text: "Doch, leider. Das Lager ist hier nicht zugänglich.", mood: -15, quality: 'bad', nextNode: 'n4', endsHere: true, finalText: "Das ist unprofessionell. Ich werde mir das nächste Mal überlegen, hier einzukaufen." },
                    { text: "Sie könnten in den nächsten 3 Werktagen wiederkommen.", mood: -10, quality: 'bad', nextNode: 'n4', endsHere: true, finalText: "Schade. Mir wäre eine sofortige Lösung lieber gewesen." }
                ]
            },
            n3_kulant: {
                speakerText: "Wirklich? Einfach so? Das ist nett, danke. Aber das macht es ja teuer für Sie, oder?",
                options: [
                    { text: "Kundenzufriedenheit hat bei uns Vorrang. Wir bringen das Gerät zum Hersteller zurück.", mood: +5, quality: 'good', nextNode: 'n4', endsHere: true, finalText: "Sehr angenehm. Ich komme gerne wieder." },
                    { text: "Ehrlich gesagt: ja. Aber wir wollen Ihre Zufriedenheit.", mood: 0, quality: 'neutral', nextNode: 'n4', endsHere: true, finalText: "Okay. Danke." }
                ]
            },
            n3_eskaliert: {
                speakerText: "Das ist eine Frechheit. Bei einem 50€-Gerät erwarte ich Service. Ich beschwere mich beim Filialleiter!",
                options: [
                    { text: "Bitte entschuldigen Sie. Lassen Sie mich das nochmal anders angehen: was wäre Ihnen lieber, Tausch oder Erstattung?", mood: +10, quality: 'good', nextNode: 'n3', endsHere: false },
                    { text: "Den Filialleiter rufe ich gerne.", mood: -5, quality: 'neutral', nextNode: 'n3_leiter' },
                    { text: "Dann müssen Sie das eben tun.", mood: -25, quality: 'terrible', nextNode: 'n4', endsHere: true, finalText: "Unverschämtheit. Ich gehe direkt zur Geschäftsleitung und schreibe eine Online-Bewertung." }
                ]
            },
            n3_leiter: {
                speakerText: "(Wartet sichtbar verärgert, bis der Filialleiter kommt — die Situation eskaliert weiter.)",
                options: [
                    { text: "Bevor ich ihn hole: lassen Sie mich nochmal versuchen, es zu lösen. Tausch oder Erstattung?", mood: +10, quality: 'good', nextNode: 'n3' },
                    { text: "Bitte warten Sie hier.", mood: -5, quality: 'neutral', nextNode: 'n4', endsHere: true, finalText: "Wahrscheinlich werde ich hier nicht mehr einkaufen." }
                ]
            },
            n4: { speakerText: "", options: [] } // dummy end node
        }
    },

    /* ============================================================
     * SZENARIO 2: BERATUNG (unsichere Kundin sucht Geschenk)
     * ============================================================ */
    {
        id: 'S-02',
        title: 'Beratung beim Geschenkkauf',
        customerName: 'Herr Wagner',
        context: 'Ein Kunde steht vor dem Regal mit Bluetooth-Lautsprechern und schaut suchend. Er sucht offenbar ein Geschenk.',
        startMood: 65,
        startNode: 'n1',
        nodes: {
            n1: {
                speakerText: "Hallo, ja… ich suche ein Geburtstagsgeschenk für meine Tochter. Sie wird 16. Ich kenn mich mit Technik nicht so gut aus.",
                options: [
                    { text: "Klar, ich helfe gerne. Was hört Ihre Tochter denn so für Musik, und wo soll der Lautsprecher hauptsächlich genutzt werden?", mood: +15, quality: 'best', nextNode: 'n2' },
                    { text: "Wir haben da drei Modelle, das mittlere ist unser Bestseller.", mood: 0, quality: 'neutral', nextNode: 'n2_modell' },
                    { text: "Was ist denn Ihr Budget?", mood: +5, quality: 'good', nextNode: 'n2_budget' },
                    { text: "Schauen Sie sich gerne in Ruhe um.", mood: -10, quality: 'bad', nextNode: 'n2_alleine' }
                ]
            },
            n2: {
                speakerText: "Oh, das ist nett. Sie hört eher Pop, am liebsten im Bad oder auf der Terrasse. Wasserdicht wäre also gut, oder?",
                options: [
                    { text: "Genau, dann brauchen wir mindestens IPX4-Schutz. Budget-mäßig, gibt's einen Rahmen?", mood: +10, quality: 'best', nextNode: 'n3' },
                    { text: "Wasserdicht ja, aber das wichtigste ist erstmal der Klang. Hier ist das Premium-Modell für 280 €.", mood: -10, quality: 'bad', nextNode: 'n3_teuer' },
                    { text: "Nehmen Sie den hier, der ist wasserdicht und gut.", mood: -5, quality: 'bad', nextNode: 'n3_schlechte_beratung' }
                ]
            },
            n2_modell: {
                speakerText: "Hmm, okay. Aber welcher davon wäre denn was für einen Teenager? Ich weiß nicht recht.",
                options: [
                    { text: "Erzählen Sie mir kurz, wofür sie ihn nutzen wird, dann kann ich konkreter empfehlen.", mood: +10, quality: 'good', nextNode: 'n2' },
                    { text: "Der Bestseller ist meistens eine sichere Wahl.", mood: -5, quality: 'bad', nextNode: 'n3_schlechte_beratung' }
                ]
            },
            n2_budget: {
                speakerText: "So 60 bis 100 Euro hatte ich gedacht. Ist das realistisch?",
                options: [
                    { text: "Auf jeden Fall. In diesem Bereich haben wir mehrere gute Optionen. Was hört sie für Musik?", mood: +10, quality: 'best', nextNode: 'n2' },
                    { text: "Klar, in der Preisklasse haben wir was. Hier ist ein Modell für 89 €.", mood: 0, quality: 'neutral', nextNode: 'n3_okay' }
                ]
            },
            n2_alleine: {
                speakerText: "(Schaut sich verloren um, geht nach ein paar Minuten ohne Kauf zur Tür.)",
                options: [
                    { text: "Moment, darf ich Ihnen doch kurz helfen? Was suchen Sie genau?", mood: +5, quality: 'good', nextNode: 'n2' },
                    { text: "(Nichts sagen, weiter Regal einräumen.)", mood: -20, quality: 'terrible', nextNode: 'n_ende', endsHere: true, finalText: "(Kunde verlässt den Laden ohne Kauf.)" }
                ]
            },
            n3: {
                speakerText: "Um die 80 Euro wären in Ordnung. Und es sollte auch nicht zu kompliziert zu bedienen sein.",
                options: [
                    { text: "Dann empfehle ich Ihnen den hier: 79 €, IPX5, einfache Kopplung per Knopfdruck. Ich kann ihn Ihnen kurz vorführen?", mood: +15, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Ja gerne. — Den nehme ich. Vielen Dank, das war wirklich hilfreich!" },
                    { text: "Hier wäre ein guter Mittelweg für 79 €. Robust und einfach.", mood: +10, quality: 'good', nextNode: 'n_kauf', endsHere: true, finalText: "Klingt gut, den nehme ich. Danke!" },
                    { text: "Für 80 € gibt's eigentlich nichts Vernünftiges, ich würde Ihnen zu 150 € raten.", mood: -15, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Hmm, das ist mir zu viel. Ich schau noch online. Danke trotzdem." }
                ]
            },
            n3_teuer: {
                speakerText: "280 Euro?! Das ist mir entschieden zu viel für ein Geburtstagsgeschenk.",
                options: [
                    { text: "Verstehe. Welches Budget hatten Sie sich denn vorgestellt?", mood: +10, quality: 'best', nextNode: 'n3' },
                    { text: "Wenn schenken, dann richtig — aber ich verstehe das.", mood: -5, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Ich schau mich noch woanders um." }
                ]
            },
            n3_schlechte_beratung: {
                speakerText: "Okay, naja, ich bin mir nicht sicher. Vielleicht überlege ich mir das nochmal.",
                options: [
                    { text: "Soll ich Ihnen kurz die Unterschiede zeigen? Manchmal hilft das bei der Entscheidung.", mood: +10, quality: 'good', nextNode: 'n3' },
                    { text: "Kein Problem.", mood: -10, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "(Kunde geht ohne Kauf.)" }
                ]
            },
            n3_okay: {
                speakerText: "Das könnte passen. Können Sie mir noch sagen, was den von dem hier daneben unterscheidet?",
                options: [
                    { text: "Gerne. Der hier hat etwas besseren Bass, der daneben hält länger Akku. Was wäre Ihrer Tochter wichtiger?", mood: +15, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Akku ist wichtiger, glaub ich. Den nehme ich. Danke für die Beratung!" },
                    { text: "Im Prinzip das Gleiche, nur die Farbe.", mood: -5, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Hm, okay. Ich überleg's mir nochmal." }
                ]
            },
            n_kauf: { speakerText: "", options: [] },
            n_ende: { speakerText: "", options: [] }
        }
    },

    /* ============================================================
     * SZENARIO 3: BESCHWERDE (lange Wartezeit, falsche Information)
     * ============================================================ */
    {
        id: 'S-03',
        title: 'Beschwerde wegen Wartezeit und Falschinformation',
        customerName: 'Frau Bayer',
        context: 'Eine Kundin hat 25 Minuten an der Service-Theke gewartet und wurde zudem von einem Kollegen falsch informiert.',
        startMood: 30,
        startNode: 'n1',
        nodes: {
            n1: {
                speakerText: "Endlich! Ich stehe hier seit 25 Minuten. Und dann sagt mir Ihr Kollege, ich bin hier falsch — dabei hat mich GENAU SEIN KOLLEGE hierhin geschickt. Das ist eine Zumutung.",
                options: [
                    { text: "Das tut mir wirklich leid. Beides hätte nicht passieren dürfen. Wobei kann ich Ihnen helfen?", mood: +15, quality: 'best', nextNode: 'n2' },
                    { text: "Hier ist viel los, wir tun was wir können.", mood: -15, quality: 'bad', nextNode: 'n2_eskaliert' },
                    { text: "Dann beschweren Sie sich am besten gleich beim Filialleiter.", mood: -10, quality: 'bad', nextNode: 'n2_eskaliert' },
                    { text: "Worum geht es denn?", mood: -5, quality: 'neutral', nextNode: 'n2_eskaliert' }
                ]
            },
            n2: {
                speakerText: "Ich wollte einen Pulli umtauschen, größere Größe. Aber jetzt nach der Wartezeit weiß ich gar nicht mehr, ob mir das überhaupt noch wert ist.",
                options: [
                    { text: "Verständlich. Ich tausche Ihnen das jetzt zügig um, damit wenigstens diese Sache nicht noch länger dauert. Welche Größe brauchen Sie?", mood: +20, quality: 'best', nextNode: 'n3' },
                    { text: "Möchten Sie zur Entschädigung einen 5€-Einkaufsgutschein? Dann tausche ich Ihnen den Pulli direkt um.", mood: +25, quality: 'best', nextNode: 'n3' },
                    { text: "Welche Größe denn?", mood: 0, quality: 'neutral', nextNode: 'n3' },
                    { text: "Wenn Sie sich nicht sicher sind, kommen Sie doch nochmal wieder.", mood: -25, quality: 'terrible', nextNode: 'n_ende', endsHere: true, finalText: "Ich glaub's nicht. Sie haben hier wirklich ein Problem mit Kundenfreundlichkeit. Ich schreibe eine Bewertung." }
                ]
            },
            n2_eskaliert: {
                speakerText: "Sie machen das hier echt nicht leichter. Wissen Sie, was? Ich will den Marktleiter sprechen. Sofort.",
                options: [
                    { text: "Bevor ich den Marktleiter hole, lassen Sie mich es nochmal versuchen. Was wollten Sie ursprünglich?", mood: +15, quality: 'good', nextNode: 'n2' },
                    { text: "Den hole ich sofort.", mood: 0, quality: 'neutral', nextNode: 'n_ende', endsHere: true, finalText: "(Marktleiter wird gerufen, Sache wird eskaliert.)" },
                    { text: "Sehr gerne, Sie haben das Recht dazu.", mood: -10, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Ja, das werde ich auch nutzen." }
                ]
            },
            n3: {
                speakerText: "Größe L. Hier ist der Pulli und der Kassenbon.",
                options: [
                    { text: "Einen Moment, ich schaue, ob L vorrätig ist. — Ja, hier ist er. Möchten Sie noch was, oder soll ich den Umtausch direkt machen?", mood: +10, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Direkter Umtausch reicht. Danke, das war jetzt wirklich angenehm." },
                    { text: "Moment, ich schaue. — Tut mir leid, L ist gerade aus. Bestellung dauert 3-5 Tage.", mood: -5, quality: 'neutral', nextNode: 'n4_kein_lager' },
                    { text: "Bitte einen Moment Geduld.", mood: 0, quality: 'neutral', nextNode: 'n4_kein_lager' }
                ]
            },
            n4_kein_lager: {
                speakerText: "Sie machen Witze, oder? Ich soll nach 25 Minuten Wartezeit nochmal wiederkommen?",
                options: [
                    { text: "Verständlich, Sie haben Recht. Wir bestellen Ihnen den Pulli und liefern ihn kostenfrei nach Hause. Plus ein 10€-Gutschein für die Unannehmlichkeit.", mood: +20, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Okay, das ist akzeptabel. Danke für das Entgegenkommen." },
                    { text: "Oder Sie nehmen das hier in einer anderen Farbe?", mood: -5, quality: 'neutral', nextNode: 'n_ende', endsHere: true, finalText: "Nein. Geben Sie mir das Geld zurück." },
                    { text: "Dann müssen Sie eben warten oder eine andere Filiale probieren.", mood: -25, quality: 'terrible', nextNode: 'n_ende', endsHere: true, finalText: "Ich kann's nicht fassen. Das war mein letzter Besuch hier." }
                ]
            },
            n_kauf: { speakerText: "", options: [] },
            n_ende: { speakerText: "", options: [] }
        }
    },

    /* ============================================================
     * SZENARIO 4: VERKAUF (Zusatzverkauf / Cross-Selling)
     * ============================================================ */
    {
        id: 'S-04',
        title: 'Zusatzverkauf bei Tastaturkauf',
        customerName: 'Herr Lipinski',
        context: 'Ein Kunde legt eine Tastatur (89 €) an der Kasse hin und holt seine Karte raus.',
        startMood: 70,
        startNode: 'n1',
        nodes: {
            n1: {
                speakerText: "(Legt die Tastatur auf die Theke und sucht die Karte.)",
                options: [
                    { text: "Schöne Wahl. Brauchen Sie noch eine Maus dazu, oder haben Sie schon eine passende?", mood: +5, quality: 'best', nextNode: 'n2' },
                    { text: "Macht 89 Euro.", mood: 0, quality: 'neutral', nextNode: 'n_kauf', endsHere: true, finalText: "(Bezahlt, geht.)" },
                    { text: "Ich kann Ihnen unsere Verlängerung der Garantie für 19 € anbieten?", mood: -5, quality: 'bad', nextNode: 'n2_garantie' },
                    { text: "Möchten Sie noch das passende USB-Hub für 35 € dazu? Sehr beliebt.", mood: -10, quality: 'bad', nextNode: 'n2_aufdraengen' }
                ]
            },
            n2: {
                speakerText: "Stimmt, meine Maus ist auch alt. Was haben Sie da?",
                options: [
                    { text: "Drei kann ich Ihnen schnell zeigen — eine günstige für 15 €, eine kabellose Standard für 35 € und eine Gaming-Maus für 80 €. Für was nutzen Sie den PC?", mood: +15, quality: 'best', nextNode: 'n3' },
                    { text: "Hier, die zur Tastatur passende Marke, kabellos, 49 €.", mood: +5, quality: 'good', nextNode: 'n3_direkt' },
                    { text: "Ehrlich gesagt würde ich Ihnen die Gaming-Maus empfehlen, beste Qualität. 80 €.", mood: -10, quality: 'bad', nextNode: 'n3_aufdraengen' }
                ]
            },
            n2_garantie: {
                speakerText: "Eine Garantie-Verlängerung? Auf eine 89-Euro-Tastatur? Nein danke, das brauche ich nicht.",
                options: [
                    { text: "Verstehe, kein Problem. Soll ich gleich abrechnen?", mood: +5, quality: 'good', nextNode: 'n_kauf', endsHere: true, finalText: "Ja, gerne." },
                    { text: "Schade, das ist ein gutes Angebot.", mood: -10, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Bitte einfach abrechnen. Ich habe es eilig." }
                ]
            },
            n2_aufdraengen: {
                speakerText: "Nein, danke. Ich nehme nur die Tastatur.",
                options: [
                    { text: "Selbstverständlich. Möchten Sie kontaktlos oder mit PIN bezahlen?", mood: +5, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Kontaktlos, danke." },
                    { text: "Wir haben gerade ein Angebot — sind Sie sicher?", mood: -15, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Sicher. Bitte einfach abrechnen." }
                ]
            },
            n3: {
                speakerText: "Eigentlich nur Büro und ab und zu Spiele. Die kabellose Standard für 35 klingt vernünftig.",
                options: [
                    { text: "Gute Wahl, die ist solide. Soll ich gleich beides zusammen abrechnen?", mood: +10, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Ja, sehr gerne. Danke für die schnelle Hilfe!" },
                    { text: "Möchten Sie sicherheitshalber auch noch das passende Mauspad dazu? Nur 8 €.", mood: +5, quality: 'good', nextNode: 'n_mauspad' },
                    { text: "Für 5 € mehr bekommen Sie die Premium-Variante mit besserer Reichweite.", mood: -10, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Nein, 35 ist mein Maximum. Die nehme ich so." }
                ]
            },
            n3_direkt: {
                speakerText: "Okay, das passt zusammen, das nehme ich.",
                options: [
                    { text: "Sehr gerne. Macht zusammen 138 €. Wie möchten Sie zahlen?", mood: +5, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Karte. Danke." }
                ]
            },
            n3_aufdraengen: {
                speakerText: "Gaming für 80? Nein, ich brauch keine Gaming-Maus. Lassen Sie mich einfach die Tastatur kaufen.",
                options: [
                    { text: "Selbstverständlich, Entschuldigung. Soll ich abrechnen?", mood: +5, quality: 'good', nextNode: 'n_kauf', endsHere: true, finalText: "Ja, bitte." },
                    { text: "Es gibt sie auch günstiger.", mood: -15, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Bitte einfach abrechnen, ich habe es eilig." }
                ]
            },
            n_mauspad: {
                speakerText: "Ach ja, mein altes ist auch durch. Klar, packen Sie das dazu.",
                options: [
                    { text: "Perfekt. Dann 132 € insgesamt. Karte oder bar?", mood: +5, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Karte. Vielen Dank, das war angenehm." }
                ]
            },
            n_kauf: { speakerText: "", options: [] },
            n_ende: { speakerText: "", options: [] }
        }
    },

    /* ============================================================
     * SZENARIO 5: SCHWIERIGER KUNDE (will Rabatt erzwingen)
     * ============================================================ */
    {
        id: 'S-05',
        title: 'Forderung nach Sonderrabatt',
        customerName: 'Herr Drechsler',
        context: 'Ein Kunde will einen Drucker für 240 € kaufen und verlangt vehement 20% Rabatt, weil er angeblich "Stammkunde" sei.',
        startMood: 50,
        startNode: 'n1',
        nodes: {
            n1: {
                speakerText: "Ich kaufe diesen Drucker. Aber ich bin Stammkunde hier, ich kaufe seit Jahren bei Ihnen. Ich erwarte 20% Rabatt, das ist branchenüblich.",
                options: [
                    { text: "Freut mich, dass Sie zu uns kommen. Wir haben keine generellen Stammkundenrabatte, aber lassen Sie mich schauen, ob ich Ihnen ein faires Angebot machen kann.", mood: +10, quality: 'best', nextNode: 'n2' },
                    { text: "Tut mir leid, Rabatte gibt's nicht. Festpreis.", mood: -15, quality: 'bad', nextNode: 'n2_eskaliert' },
                    { text: "20% sind viel. Ich kann Ihnen 5% anbieten, also 228 €.", mood: 0, quality: 'neutral', nextNode: 'n2_verhandelt' },
                    { text: "Klar, 20% bekommen Sie. Macht 192 €.", mood: +15, quality: 'terrible', nextNode: 'n2_kulant' }
                ]
            },
            n2: {
                speakerText: "Okay, was geht denn dann? 15%? Wenigstens das, ich nehm sonst den von der Konkurrenz.",
                options: [
                    { text: "Ich kann Ihnen bei diesem Drucker 5% nachlassen, also 228 €. Plus ein Set Original-Patronen gratis. Das wäre mein bestes Angebot.", mood: +15, quality: 'best', nextNode: 'n3' },
                    { text: "15% kann ich nicht. Aber 10%, also 216 €, wäre möglich.", mood: +5, quality: 'neutral', nextNode: 'n3_zehn' },
                    { text: "Dann müssen Sie das eben tun. Festpreise sind Festpreise.", mood: -20, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Gut, dann bin ich weg. Und ich komme nicht wieder." },
                    { text: "Sind Sie wirklich Stammkunde? Haben Sie eine Kundenkarte?", mood: -10, quality: 'neutral', nextNode: 'n2_karte' }
                ]
            },
            n2_eskaliert: {
                speakerText: "Was für eine Frechheit. Ich gehe direkt zur Konkurrenz und sage allen, wie unfreundlich Sie hier sind.",
                options: [
                    { text: "Moment, bitte. Lassen Sie mich nochmal schauen, was ich anbieten kann.", mood: +10, quality: 'good', nextNode: 'n2' },
                    { text: "Wie Sie meinen.", mood: -10, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "(Kunde geht laut schimpfend.)" }
                ]
            },
            n2_verhandelt: {
                speakerText: "5% sind nicht viel. Können Sie nicht 10%?",
                options: [
                    { text: "10% gehen leider nicht, aber ich gebe Ihnen noch ein gratis Original-Patronen-Set dazu. Damit wären Sie effektiv bei rund 15% Vorteil.", mood: +15, quality: 'best', nextNode: 'n3' },
                    { text: "Okay, ausnahmsweise 10%, also 216 €.", mood: +5, quality: 'neutral', nextNode: 'n3_zehn' },
                    { text: "Nein, mein Angebot bleibt bei 5%.", mood: -10, quality: 'neutral', nextNode: 'n3' }
                ]
            },
            n2_kulant: {
                speakerText: "Oh, das ging einfach. Naja, sehr gut!",
                options: [
                    { text: "(Schließt den Verkauf zu 192 €, beraubt das Unternehmen um knapp 50 € Marge.)", mood: 0, quality: 'terrible', nextNode: 'n_kauf', endsHere: true, finalText: "Wenn Sie immer so kulant sind, komme ich gerne wieder." }
                ]
            },
            n2_karte: {
                speakerText: "Nein, eine Karte habe ich nicht. Aber ich bin trotzdem Stammkunde, das werden Sie ja sehen können.",
                options: [
                    { text: "Verstehe. Ohne Kundenkarte kann ich leider keinen Stammkundenrabatt nachweisen. Aber 5% nachlassen geht.", mood: 0, quality: 'good', nextNode: 'n3' },
                    { text: "Dann tut mir leid.", mood: -15, quality: 'bad', nextNode: 'n_ende', endsHere: true, finalText: "Dann gehe ich woanders hin." }
                ]
            },
            n3: {
                speakerText: "Hmm. 228 € und gratis Patronen. Das ist okay, mache ich.",
                options: [
                    { text: "Sehr gerne. Soll ich Ihnen den Drucker an die Kasse bringen?", mood: +5, quality: 'best', nextNode: 'n_kauf', endsHere: true, finalText: "Ja, danke. Sie haben sich Mühe gegeben." },
                    { text: "(Schließt zu 228 € + Patronen ab.)", mood: 0, quality: 'good', nextNode: 'n_kauf', endsHere: true, finalText: "Danke." }
                ]
            },
            n3_zehn: {
                speakerText: "10%, na gut, das geht so. Ich nehme ihn.",
                options: [
                    { text: "(Schließt zu 216 € ab — Marge gerade noch akzeptabel.)", mood: 0, quality: 'neutral', nextNode: 'n_kauf', endsHere: true, finalText: "Danke. Bis demnächst." }
                ]
            },
            n_kauf: { speakerText: "", options: [] },
            n_ende: { speakerText: "", options: [] }
        }
    }
];

const KG_CONFIG = {
    ROUNDS_PER_ASSESSMENT: 3
};
