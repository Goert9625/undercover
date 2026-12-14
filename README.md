# Undercover

Partyspiel zum Weitergeben auf einem Handy: Zivilisten, Undercover-Agenten und Mr. White.
Läuft komplett offline als installierbare App (PWA).

## Installieren
- **Android (Chrome):** Seite öffnen → Menü ⋮ → „App installieren“ / „Zum Startbildschirm hinzufügen“.
- **iPhone (Safari):** Seite öffnen → Teilen-Symbol → „Zum Home-Bildschirm“.

## Schutz vor versehentlichem Schließen
- Startet im Vollbild ohne Browserleiste. Alle Spiele-Apps haben den App-Bereich (`scope`) der ganzen Seite, damit „Alle Spiele“ und der Wechsel in ein anderes Spiel im Vollbild bleiben statt in den Browser zu springen. Läuft eine Seite doch im Browser, schaltet sie auf dem Handy beim ersten Tippen in den Vollbildmodus (iPhone-Safari erlaubt das nicht – dort hilft nur „Zum Home-Bildschirm“). Außerhalb von GitHub Pages (z. B. als Claude-Artefakt) führt „Alle Spiele“ zu https://goert9625.github.io/undercover/.
- Die Zurück-Taste beendet nie ein laufendes Spiel; auf dem Startbildschirm muss man zweimal Zurück drücken.
- Der Bildschirm bleibt an, während die App offen ist.
- Wird die App trotzdem geschlossen, geht die Runde beim nächsten Öffnen genau dort weiter.

## Updates
Undercover liegt in `undercover/` (eigene App, eigener Service Worker). Nach Änderungen in `undercover/sw.js` die Versionsnummer (derzeit `uc-undercover-v27`) und in `undercover/index.html` `APP_VERSION` erhöhen.

Die Hauptadresse (`index.html`) ist die Startseite **BSmart** mit Links zu allen Apps. Sie lässt sich selbst als App „BSmart“ installieren und hat ein eigenes Icon (`icons/`, vier Spielfarben mit „B“). Ihr Manifest hat `launch_handler: navigate-existing`, damit ein Tipp auf das BSmart-Icon immer die Übersicht öffnet und nicht das zuletzt gespielte Spiel (wirkt, wo der Browser das unterstützt). `sw.js` auf der Hauptadresse entfernt den alten Undercover-Service-Worker, der früher alle Unterordner übernommen hat.

---

# BSmart Quiz (`quiz/`) und Promi Quiz (`quiz/promi.html`)

Quizabend mit Freunden, jeder am eigenen Handy. Erreichbar unter `…/quiz/` (Startseite `…/` verlinkt alle Spiele); das Promi Quiz ist von dort verlinkt.
Es braucht **keinen eigenen Server** (kein NAS, kein PHP): Spielleitung und Mitspieler verbinden sich direkt miteinander (WebRTC über PeerJS).
Für das erste Zusammenfinden wird der kostenlose öffentliche PeerJS-Vermittlungsdienst genutzt.

## BSmart Quiz – Ablauf
1. **Quiz leiten** → **Neue Fragenrunde** → Fragen anlegen. Fünf Typen:
   📋 Multiple Choice · 🔢 Schätzfrage · ⏳ Wann? (Jahreszahl per Regler) · 🗺️ Wo ist …? (Punkt auf der Karte) · 🔔 Buzzer.
   Fragen können ein Bild oder einen Ton haben. Bei Kartenfragen den Ort suchen oder auf die Karte tippen;
   pro Frage wählbar: Straßenkarte oder 🛰️ Satellitenbild (Esri), für Mitspieler immer ohne Ortsnamen.
2. **✨ KI-Fragen**: Thema, Typ, Anzahl wählen → **Fragen jetzt erstellen** (mit eigenem Claude-API-Schlüssel unter ⚙️ Einstellungen,
   nur auf dem Gerät gespeichert) oder ohne Schlüssel: Auftrag kopieren → bei claude.ai einfügen → Antwort zurück einfügen.
   Die Claude-Bibliothek (`quiz/vendor/anthropic/`, @anthropic-ai/sdk, MIT) wird erst bei Bedarf geladen.
3. **Spielen** → Zeiten pro Fragetyp, Kartenwertung (nach Entfernung / nur der Nächste) → **Raum öffnen**. QR-Code oder Raumcode.
4. **📺 Beamer** öffnet ein zweites Fenster ohne Lösungen für Fernseher/Beamer (gleicher Rechner).
5. Punkte werden automatisch vergeben, Buzzer-Fragen entscheidet die Spielleitung mit ✓/✗. Spieler ohne Handy lassen sich
   im Warteraum hinzufügen; Punkte für alle per −/+ korrigierbar. **Zufallsrunde** zieht Fragen aus allen Runden.
6. **📱 Ein Handy, reihum** (ohne Spielleitung, ohne Internet-Verbindung zwischen Geräten): Namen eintragen, das Handy geht bei jeder
   Frage von Person zu Person (Startspieler wechselt), danach gemeinsame Auflösung. Buzzer-Fragen werden laut beantwortet,
   danach tippt man an, wer richtig lag. Das Spiel lässt sich nach Neuladen fortsetzen.
7. **📚 Fertige Fragenrunden** (`quiz/starter.js`, 80 Fragen): Allgemeinwissen, Wo liegt …? Welt / Deutschland, Wann war das?,
   Schätzen, Buzzer. Werden beim ersten Start übernommen; gelöschte lassen sich in der Bibliothek wieder hinzufügen.
   Neue Runden dort ergänzen und `STARTER_VERSION` erhöhen, dann werden fehlende beim nächsten Start nachgeladen.
8. Import: eigene Exporte und der Katalog-Export des alten BSmart Quiz (`bsmart_catalog.json`).

## Promi Quiz – Ablauf
1. **Quiz leiten** → Quiz anlegen → Bilder hineinziehen. Heißt die Datei `Helene_Fischer.jpg`, wird der Name automatisch erkannt.
   Alternativen sind mit „/“ möglich: `Christina Rusch / Shakira`.
2. **Spielen** → Zeit, Bildmodus (wird langsam scharf / unscharf / sofort scharf), Anzahl Bilder, Tempo-Bonus wählen → **Raum öffnen**.
3. Antworten werden automatisch bewertet: ganzer Name 10, Vor- oder Nachname 5, kleine Tippfehler und Umlaute werden verziehen.
   Die Spielleitung kann jede Bewertung mit einem Tipp ändern oder die Lösung korrigieren (wird im Quiz gespeichert).

## Gut zu wissen
- Haben alle geantwortet, wird nach 3 Sekunden automatisch aufgelöst.
- Fragen und Bilder liegen nur im Browser der Spielleitung (IndexedDB). Über **Als Datei exportieren / Importieren** lassen sie sich auf ein anderes Gerät bringen oder weitergeben.
- Lädt die Spielleitung die Seite neu, geht es mit **Fortsetzen** weiter; die Handys der Mitspieler verbinden sich von selbst wieder.
- Gemeinsamer Code: `quiz/shared.js` (Verbindung, Speicher, Rangliste) und `quiz/shared.css` (Design).
- Bibliotheken in `quiz/vendor/`: PeerJS 1.5.5, qrcode-generator 2.0.4, Leaflet 1.9.4 (alle MIT/BSD) – kein CDN nötig.
- Vermittlungsserver: standardmäßig der öffentliche PeerJS-Server. Unter ⚙️ Einstellungen lässt sich ein eigener eintragen
  (z. B. `npx peer --port 9000` hinter HTTPS); er wird automatisch in Einladungslink und QR-Code übernommen.
- Kartenfragen laden die Kacheln von CARTO/OpenStreetMap bzw. Esri (Satellit), die Ortssuche im Editor nutzt Nominatim (OpenStreetMap). Beides braucht Internet.
- Test mit eigenem Vermittlungsserver: `npx peer --port 9000` und die Seite mit `?peer=localhost:9000` öffnen.
- Nach Änderungen in `quiz/` die Versionsnummer in `quiz/sw.js` (`bsmartquiz-v11`) und `APP_VERSION` der geänderten Seite erhöhen.

---

# Kick League (`kick-league/`)

Flick-Fußball mit Bot-KI und Online-Modus gegen Freunde. Erreichbar unter `…/kick-league/`. Details in `kick-league/README.md`.

---

# Space Jack (`spacejack/`, früher „Glücksritter“)

Weltraum-Erkundungsspiel mit endloser offener Welt, offline spielbar (eigene PWA); nur der Mehrspieler-Modus braucht Internet. Erreichbar unter `…/spacejack/`; die alte Adresse `…/gluecksritter/` leitet dorthin weiter und räumt den alten Service Worker ab. Spielstände bleiben erhalten.
Man fliegt ein selbst gebautes Raumschiff durchs offene All (keine Spielfeldgrenze, die Kamera folgt dem Schiff) gegen Aliens, Piraten- und Alien-Schiffe, Satelliten, Meteoren und Kometen.

## Mehrspieler (6-stelliger Code)
- In der Pause oder an einer Station: **👥 Mehrspieler**. Einer eröffnet einen Raum und bekommt einen **6-stelligen Code** (teilbar per „📤 Code teilen“), bis zu 3 weitere Piloten treten mit dem Code bei.
- Gäste fliegen im Universum des Hosts: Alle sehen sich gegenseitig (mit Name und Hüllenbalken, auch auf Mini- und Sternenkarte), kämpfen gegen dieselben Gegner, und **jeder bekommt die Beute** eines Abschusses.
- Stationen, Missionen, Piratenlager und Planeten werden geteilt: Gemeinsam befreite oder geplünderte Stationen gelten für alle; Lager-Beute bekommt jeder, der beim Angriff in der Nähe ist.
- **Pfeile am Rand:** Ist ein Mitspieler außerhalb des Bildschirms, zeigt ein kleiner blauer Pfeil am Bildschirmrand seine Richtung, mit Name und Entfernung.
- **Schenken:** Im Mehrspieler-Fenster kann man Mitspielern je Klick 5 Rohstoffe oder 50 Credits schicken.
- Der Host berechnet Gegner und Welt (Peer-to-Peer über PeerJS, wie Kick League); dockt er an, läuft das Spiel für die Gäste weiter. Gäste behalten Schiff, Rohstoffe und Beute; gespeichert wird immer der eigene Spielstand. Nach dem Trennen geht es zurück ins eigene Universum.

## Welt-Fortschritt
- **Sternenkarte:** lässt sich mit dem Finger verschieben, mit zwei Fingern, Mausrad oder ＋/− zoomen; ⌖ springt zurück zum eigenen Schiff.
- **Gesäuberte Sektoren:** Jeder Abschuss in einem Sektor zählt (Bedarf: 16 + 3 × Level). Der Fortschritt steht oben neben dem Level („40 % gesäubert“). Ist ein Sektor gesäubert, wird das dauerhaft gespeichert: Dort tauchen nur noch selten Gegner auf, auf der Karte ist er grün mit ✓ markiert. Asteroiden zum Abbauen gibt es weiterhin.
- **Sektoren statt Level:** Im Spiel heißt das Level jetzt **Sektor** (Sektor 1, 2, 3 …); in dieser Beschreibung ist mit „Level“ dasselbe gemeint. Jeder Sektor ist größer als der vorige: Sektor 1 umfasst zwei Gebiets-Ringe um die Heimat, Sektor 2 drei, Sektor 3 vier und so weiter – man muss also immer länger fliegen. Gegner werden pro Sektor deutlich stärker (mehr Leben, mehr Schaden), Bosse ebenso.
- **Gegner auf der Karte** erscheinen als Dreiecke, die in ihre Flugrichtung zeigen, eingefärbt nach Gefahr (grün bis rot). **Neue Gegner und Meteore entstehen außerhalb der Minikarte** (ab etwa 3000 Einheiten Entfernung) und fliegen bzw. liegen dann sichtbar herein. Nach einem Sprung (Wurmloch, Neustart) wird die Umgebung einmal mit Meteoren außerhalb des Bildschirms gefüllt.
- **📍 Kartenmarkierung:** Auf der Sternenkarte setzt ein Tippen eine Markierung (rastet an bekannten Stationen und Planeten ein); erneut darauf tippen entfernt sie. Im Flug zeigt ein rosa Pfeil am Bildschirmrand mit Entfernung dorthin, beim Erreichen verschwindet sie.
- **Lebensbalken am Schiff:** Unter dem eigenen Schiff zeigt ein Balken die Hülle (grün → gelb → rot).
- **🚚 Dauerhafte Frachter:** Auf jeder Handelsroute pendelt ständig ein Frachter (auch auf der Karte als blaue Raute). Er lädt, was die Raffinerien herstellen, und bringt es Station für Station Richtung Heimat (bis zu 60 Einheiten). Die Rohstoffe liegen im Stationslager, bis du sie beim Andocken abholst – über der Station steht dann „📦 n abholen“. Greifen Piraten einen Frachter an, kannst du ihn verteidigen; wird er zerstört, ist die Ladung weg und nach einer Minute startet ein neuer. Frachter verschwinden nicht mehr nach einem Ereignis.
- **🚀 Schnellreise über Handelsrouten:** An jeder eigenen Station (sobald dir mindestens zwei gehören) reist du entlang der Handelsrouten sofort zu einer anderen eigenen Station. Bezahlt wird mit der eigenen Währung **⚛️ Warpzellen**: 1 Zelle je angefangene 4k Strecke. Du kommst angedockt am Ziel an.
- **⚛️ Warpfabrik (Stationsausbau, Stufe 1–3):** Stellt Warpzellen her. Jede Zelle kostet 2 Silber, 4 Wasserstoff und 2 Plasma und braucht 4 Minuten (Stufe 2: 2 Min., Stufe 3: 1:20). Im Ausbau-Menü gibst du 1 oder 3 Zellen in Auftrag (Warteschlange 8/12/16). Fertige Zellen holst du beim Andocken an dieser Station ab.
- **Herstellungs-Fortschritt:** Beim Andocken und im Ausbau-Menü zeigt „Herstellung“ für Raffinerie und Warpfabrik Fortschrittsbalken, Restzeit und Lagerfüllung. Im Flug steht der Countdown direkt unter dem Stationsnamen (🏭 0:08 · ⚛️ 3:08). Die Herstellung läuft nur, während du fliegst.
- **Gerettete Notruf-Frachter** verschwinden nicht mehr, sondern fliegen zur nächsten Station weiter.
- **Eigene Symbole** für Frachter, Händler, Wrack und Notruf (statt Lkw-, Einkaufswagen- und Ufo-Emojis) – an den Randpfeilen, über den Schiffen und in den Meldungen. Auf der Karte: Frachter als kleines Schiff, Händler als gelbe Raute. Die Kartenmarkierung zeigt am Rand nur noch die Entfernung. Stationshandel heißt jetzt 💱 Handel, das Stationsgeschütz hat 🎯.
- **Neue Lackiererei / Hangar:** Alle Teile, Muster und Lackeffekte als Vorschau-Kacheln mit Mini-Schiff zum Durchwischen. 12 fertige **Farbschemata** (Polizei, Pirat, Hornisse, Eiskristall, Lava, Tarnkappe, Neonnacht, Galaxie, Dschungel, Gold-Edition, Rubin, Regenbogen). Neu: **Lackeffekte** Metallic, Neon (leuchtet), Chrom, Regenbogen (Farbwechsel) und Holo (wandernder Schimmer); 7 neue Muster (Flammen, Zickzack, Schachbrett, Halbseite, Ringe, Blitz, Heck) und deutlich mehr Farben für Rumpf, Akzent, Flamme und Cockpitglas.
- **7 neue Waffen** (als Startwaffe mit Ruhm freischaltbar, auch in Shops/Beute): Sägeblatt (prallt ab), Flakgeschütz (3 explodierende Granaten), Partikelstrahl (durchschlägt 3 Gegner), Phasenlanze (langer Nahkampf-Stich), Gravitonbombe (große Explosion, verlangsamt), Schwarmraketen (3 Lenkraketen), Kettenblitz (springt auf 5 Gegner).
- **7 neue Gegner** (als eigene Raumschiffe in Fraktionsfarben): Schwarmdrohne, Scharfschütze (schnelle Fernschüsse), Plünderer (Rammangriff), Schildträger (viel Hülle, Schildring), Brutschiff (setzt beim Tod Drohnen frei), Tarnjäger (flackert unsichtbar), Kanonenboot (Dauerfeuer).
- **Wurmlöcher ohne Beschriftung und mit Rückweg:** Jedes Wurmloch führt immer zum selben Ziel; dort entsteht ein türkises Rückweg-Wurmloch, das dich zurückbringt. Beide stehen auf der Karte.
- **19 neue Raumschiff-Teile** (alle mit eigenen Werten, auch als Beute und im Handel): Rümpfe Rochen, Schwert, Käfer, Doppelrumpf, Speerspitze, Tropfen · Flügel Fledermaus, Klingen, Stummel, Breitflügel, Dreidecker · Cockpits Rundum, Dreieck, Kanzel, Vierfach · Triebwerke Großdüse, Breit, Fünffach, Seitlich.
- **Waffen schießen nur auf sichtbare Gegner:** Ziele außerhalb des Bildschirms (oder tief im Nebel) werden nicht mehr beschossen.
- **Farbige Nebel:** Jeder Nebel hat eine eigene Farbe (Violett, Türkis, Rosa, Grün, Blau, Bernstein, Dunkelrot); die Nebel-Einblendung entfällt.
- **🚀 Gegner-Staffeln:** Gegner kommen allein oder in kleinen Gruppen von 1–5 derselben Sorte. Viele davon sind Schiffe aus dem Baukasten: Eine Staffel hat einen gemeinsamen Bauplan und dieselben Farben, damit man die Zugehörigkeit sieht. Ab drei Schiffen führt ein Anführer (gestrichelter Ring) die Gruppe an. Staffelschiffe sind deutlich stärker, besonders wenn sie allein fliegen, und lassen dafür mehr Credits fallen. Insgesamt sind weniger Gegner gleichzeitig unterwegs. Die Verteidiger eines Lagers tragen die Farben ihrer Station.
- **👑 Boss-Eskorten:** Erscheint ein Boss, kommen Begleitstaffeln mit (beim Lager-Boss zwei, beim Wächter eine). Fällt der Boss unter 50 % Hülle, ruft er eine weitere Staffel als Verstärkung. Auch seine Beschwörungen erscheinen als einfarbige Gruppe.
- **🤝 Fraktionen & Ruf:** Vier Fraktionen (🏴‍☠️ Rote Korsaren, ⚔️ Söldnergilde, ⚙️ Eisenbund, 👽 Xeno-Kollektiv) teilen sich die Sektoren, dazu der feindliche 🐝 Schwarm. Staffeln tragen die Farben ihrer Fraktion, jede Station gehört einer Fraktion. Abschüsse senken den Ruf (der Rivale freut sich), Handel an ihren Stationen und Schwarm-Abschüsse steigern ihn. Ab −12 jagen dich ihre Staffeln gezielt, ab +12 sind sie verbündet: Ihre Schiffe greifen nicht mehr an, und ihre Stationen zahlen mehr. Der Ruf steht im Stationsmenü.
- **💀 Kopfgeld-Asse:** Ab Sektor 2 taucht selten ein benanntes Ass auf (z. B. „Rote Viper“, „Graf Zahnrad“), mit eigenem Bauplan, goldenem Ring und viel Hülle. Besiegt bringt es viele Credits und eine Trophäe: ein Bauteil seines Schiffs (selten bis legendär), das du an einer Station einbauen oder verkaufen kannst.
- **✈️ Formationsflug:** Staffeln fliegen in V-Formation hinter ihrem Anführer. Fällt der Anführer, zerstreut sich die Gruppe und wird schwächer.
- **🛰️ Verkehr & Patrouillen:** Friedliche Händler und Patrouillen der Fraktionen fliegen zwischen den Stationen. Patrouillen greifen feindliche Schiffe in ihrer Nähe an.
- **📈 Rohstoffbörse:** An jeder Station lassen sich alle Rohstoffe (Erz, Silizium, Gold, Palladium …) verkaufen und kaufen. Oben wählt man „Verkaufen“ oder „Kaufen“, pro Rohstoff stellt man die Menge mit einem Regler oder per Eingabefeld ein; der Knopf zeigt vorher, wie viele Credits es bringt bzw. kostet. Jede Station zahlt andere Preise, die über die Zeit schwanken; manchmal ist ein Rohstoff „sehr gefragt“ (fast doppelter Preis). Spezialstationen zahlen für ihre Güter mehr, Massenverkauf drückt den Preis eine Weile. Die Börse merkt sich den besten Preis, den du anderswo gesehen hast.
- **🚀 Flotte:** An eigenen Stationen lassen sich bis zu 4 Schiffe mit eigenen Bauteilen und eigenem Look halten und wechseln. Neue Schiffe kosten 600 / 1800 / 4000 Credits.
- **🕳️ Anomalien:** Selten gibt es Schwarze Löcher (starker Sog, Schaden am Ereignishorizont, seltene Meteore am Rand) und Geisterstationen (Erkunden bringt einen Schatz, einen Datenkern für Ruf, oder eine Falle mit Phantomschiffen). Entdeckte Anomalien stehen auf der Karte.
- **🔧 Reparatur nur an Stationen:** Unterwegs repariert sich das Schiff nicht mehr. „Nanostruktur“ gibt stattdessen +2 maximale Hülle je Punkt, „Munitionsraub“ (früher Energieraub) und der Vampirkern bringen bei Treffern Munition statt Hülle, und das Herz des Mutterschiffs gibt bei niedriger Hülle 4 s Notschild.
- **🚀 Nur Raumschiffe als Gegner:** Keine Satelliten, Aliens, Meteor-, Kristall- oder Minen-Gegner mehr – alle Gegner und Bosse sind Raumschiffe aus dem Baukasten in Fraktionsfarben.
- **🛰️ Eigene Stationen am Kartenrand:** Liegen eigene Stationen außerhalb des Ausschnitts, sitzen sie auf der großen und der kleinen Karte genau am Rand in ihrer Richtung – egal wie weit weg.
- **🔓 Freischaltungen über eigene Stationen:** Am Anfang gibt es nur Handel, Werft (Grundausbauten) und Abflug. Mit eigenen (besiedelten) Stationen kommen dazu: 1 → Rohstoffbörse, Aufträge, weitere Werft-Ausbauten · 2 → 3. Waffenplatz, Lackiererei, Bauteile im Handel, Erkundungs-Ausbauten · 3 → Stationsausbau, Schnellreise · 4 → Flotte. Gesperrtes ist mit 🔒 und der nötigen Stationszahl zu sehen; Neues wird an der Station kurz erklärt.
- **🎯 Erste Ziele:** Sieben Einstiegsziele mit Credit-Belohnung (Erz abbauen, ersten Ausbau kaufen, Gegner besiegen, Station befreien und besiedeln, an der Börse verkaufen, Sektor 3 erreichen) führen durch das Spiel.
- **🔧 Werft in Gruppen:** Kampf, Überleben, Erkunden & Abbau – jeder Ausbau mit kurzer Erklärung, ein „★ Empfohlen“ zeigt, was sich gerade lohnt.
- **☠️ Giftiger Nebel:** Bloßes Entdecken reicht nicht. Jeder Sektor ist genau ein Kreisring um die Heimat, und die Sektoren werden nach außen breiter (Sektor 1 bis 1,5 Kartenfelder, Sektor 2 bis 4,5, Sektor 3 bis 8,5 …). Sektor 1 ist immer frei. Der nächste Sektor lichtet sich als Ganzes, sobald im Sektor davor eine Station besiedelt ist (nur befreien oder ein Piratenlager plündern reicht nicht). Außerhalb liegt giftiger Nebel: giftgrüne Schwaden ohne harte Grenze, die nach außen dichter werden; wo Nebel ist, gibt es Schaden (knapp 2 % Hülle pro Sekunde). Der Bildschirm färbt sich nicht extra. Fortschritt steht im Flug, auf der Karte und an der Station; auf beiden Karten ist der Nebel weich grün schattiert (ausblendbar). Die bisherigen farbigen Nebelwolken bleiben und sind harmlos. Im Mehrspieler zählen die Eroberungen aller Piloten gemeinsam.
- **💚 Reparatur an Stationen:** In der Nähe der Heimatstation und besiedelter Stationen wird die Hülle automatisch repariert (befreite, aber noch nicht besiedelte Stationen reparieren nicht) (10 % pro Sekunde) – sichtbar an einem grünen Reparaturstrahl, Funken und „+“-Zahlen.
- **🎯 Gegner im Fernkampf:** Gegner fliegen ruhiger und gleiten statt hektisch hin und her zu zucken. Niemand rammt mehr – alle halten Abstand und schießen mit der typischen Waffe ihres Sektors: Pulsblaster, Doppelblaster, Lenkraketen, Streukanonen, Ionenlanzen, Plasmawerfer, Salvenwerfer (je weiter draußen, desto gefährlicher). Beim Wechsel in einen neuen Sektor wird die dortige Gegnerwaffe angezeigt. Alle Gegnerschiffe sind so groß wie das eigene Schiff (Anführer, Elite und Asse etwas größer). Angreifer erkennt man sofort an einem **rot pulsierenden Schein mit rotem Ring**, friedliche Schiffe an einem **gestrichelten grünen Ring**. Dazu hängt über jedem Schiff ein Lebensbalken: **rot mit ⚔ = greift an**, **grün mit ☮ = friedlich** (Händler, Patrouillen verbündeter Fraktionen). Pro Sektor werden normale Gegner und Bosse deutlich stärker: mehr Hülle und Schaden, Gegner feuern schneller, Bosse sind schneller und wechseln ihre Angriffe häufiger. Gruppen wachsen langsam: In Sektor 1 kommen in den ersten zwei Minuten nur Einzelschiffe, danach höchstens Zweiergruppen; ab Sektor 2 bis zu Sektornummer + 1 Schiffe (maximal 5), und insgesamt sind deutlich weniger Gegner gleichzeitig unterwegs. Feinde außerhalb des Bildschirms zeigen rote Pfeile am Bildschirmrand (Bosse mit größerem roten Pfeil); je näher, desto kräftiger. Bosskämpfe steigern sich genauso: In Sektor 1 hat ein Boss nur einen einzelnen Begleiter, ruft höchstens ein Schiff zu Hilfe, holt keine Verstärkung bei halber Hülle und feuert kleinere Salven (weniger Kugeln im Ring, kürzere Laser- und Spiralsalven, weniger Minen). Mit jedem Sektor wachsen Begleitgruppen, Verstärkung und Angriffsmuster bis zur vollen Stärke.
- **📈 Schwierigkeitskurve und Ende bei Sektor 100:** Bis Sektor 8 steigt die Stärke der Gegner steil an (Hülle ×1,85, Schaden ×1,45 pro Sektor), danach gleichmäßig weiter (+25 % Hülle und +12 % Schaden des Sektor-8-Werts pro Sektor). Gegnerschiffe sind schon ab Sektor 1 etwas stärker (+40 % Hülle, +25 % Schaden). Ein Späherschiff hat so in Sektor 1 / 8 / 20 / 50 / 100 etwa 8 / 590 / 2.370 / 6.820 / 14.240 Hülle und trifft mit 2 / 22 / 54 / 134 / 268; Bosse folgen derselben Kurve. Das All endet nach Sektor 100: Ein roter Rand auf der Karte markiert das Ende, dahinter gibt es nichts mehr, und das Schiff wird am Rand gestoppt. Beim ersten Erreichen von Sektor 100 erscheint eine Meldung.
- **⚔️ Waffen freischalten:** Man startet immer mit genau einer Waffe, dem 🔫 Pulslaser – die Startwaffen-Auswahl ist aus dem Startbildschirm entfernt. Alle 4 Sektoren, in denen man eine Station besiedelt hat, wird eine weitere Waffe frei (die letzte der 24 also in Sektor 92) (befreien oder plündern allein zählt nicht – das gilt für alle Freischaltungen) (zuerst die übrigen Anfangswaffen, dann immer stärkere) – erst dann gibt es sie im Handel und in Lootboxen. Fünf Stufen I–V mit Schussfarben Grün, Blau, Rot, Gelb, Lila; aufrüstbar bis Sektor 2 auf II, bis Sektor 4 auf III, bis Sektor 6 auf IV, danach V. Nur 2 Waffenplätze, der 3. ab 2 eigenen Stationen. Jede Stufe macht mehr Schaden (×1 / 1,7 / 2,8 / 4,4 / 6,5) und gibt es nur per Upgrade in der Werft (entsprechend teuer) – kein Verschmelzen mehr. Laden, Händler und Lootboxen bieten nur Waffen an, die man noch nicht hat, immer auf Stufe I; doppelte Waffen gibt es nicht. Gegner-Leben und -Schaden sind auf aufgerüstete Waffen ausgelegt: ohne Upgrades braucht man in Sektor 11 und 50 etwa 2,5- bis 5-mal so viele Treffer. Credits pro Abschuss steigen mit dem Sektor im selben Maß wie die Ladenpreise. Später freigeschaltete Waffen haben höheren Grundschaden (+50 % pro Platz in der Freischalt-Reihenfolge).
- **🎲 Schwächerer Startwurf:** Keine Start-Gegenstände durch die Herkunft, höchstens 30 Start-Credits, seltene Herkünfte und Sternbilder seltener, immer 2 Eigenschaften; Startwaffen nur aus Sektor 1.
- **🏳️ Fraktionsabzeichen:** Jedes Fraktionsschiff (Gegner, Patrouillen, Händler, Bosse) trägt ein Abzeichen in Fraktionsfarbe (Korsaren ✕, Gilde ✦, Eisenbund ■, Smaragd-Kartell ◆, Schwarm ▲); kleine Schiffe werden größer gezeichnet.
- **⭕ Runde Sektor-Ringe:** Die Sektorstufe richtet sich nach dem Abstand zur Heimat wie ein Kreis, nicht mehr nach einem Quadrat.
- **🎨 Einheitliche Icons:** Treibstoff (Kanister), Munition (Patronen), Silber (gestapelte Barren), Gold (Münze), Blei (Block), Händler (Waage), Wrack, Nanostruktur, Munitionsraub, Tempo (Tacho) und Reichweite haben eigene, unverwechselbare Symbole; die Stationsknöpfe nutzen Linien-Icons statt Emojis. Auf der Karte haben fremde Stationen einen Rand in Fraktionsfarbe, die Legende erklärt alle Kartensymbole. Klassenwechsel erscheinen nur noch als kurze Meldung.
- **⚙️ Karteneinstellungen:** In der Sternenkarte unter „Was soll die Karte zeigen?“ lassen sich Sektorraster, Namen, Stationen, Piratenlager, Planeten, Signale, Handelsrouten, Frachter, Händler, Wurmlöcher, Anomalien, Ereignisse, Gegner, Erze, Fundstücke und Mitspieler einzeln ausblenden – gilt auch für die Minikarte und bleibt gespeichert.
- **⛏️ Abbaulaser:** Meteore werden nur noch mit dem Abbaulaser abgebaut – Waffen treffen keine Meteore mehr (und verbrauchen keine Munition dafür). Der Laser zielt automatisch auf den nächsten Meteor in Reichweite und braucht keine Munition. In der Werft lässt er sich aufrüsten: Grundwert 6 Schaden pro Sekunde und 150 Reichweite, jede Stufe +70 % Schaden und +25 Reichweite. Der frühere Notabbau entfällt.
- **Stärkere Gegner:** Leben pro Sektor ×1,85 (vorher ×1,6), Schaden ×1,45 (vorher ×1,32), Bosse ×1,75 Leben und ×1,4 Schaden. Meteore werden pro Sektor nur ×1,3 zäher.
- **Kostenanzeige „Habe/Brauche“:** Überall, wo Kosten stehen (Werft, Waffen, Stationsausbau, Besiedeln, Raffinerie), steht jetzt z. B. „123/7 Erz“ – grün, wenn es reicht, rot, wenn nicht.
- **Gefahrenanzeige:** Unter jedem Gegner liegt ein farbiger Bogen von Grün (leicht) über Gelb bis Rot (zu stark für die jetzige Ausrüstung). Berechnet aus dem Schaden pro Sekunde deiner Waffen und dem Schaden des Gegners im Verhältnis zu deiner Hülle.
- **Ereignisse im All:** Ab und zu passiert unterwegs etwas: **⚡ Ionensturm** (Waffen −30 %, etwa 30 s), **🛸 treibendes Wrack** (hinfliegen und durchsuchen: Credits, Rohstoffe, manchmal eine Lootbox) oder **🆘 Notruf** (Piraten greifen einen Frachter an – alle Piraten zerstören, bevor der Frachter fällt). Ein Pfeil am Rand zeigt, wo das Ereignis ist.
- **Eigene Stationen ausbauen (🏗️ Ausbau):** Jede eigene Station hat drei Ausbauten mit je 3 Stufen: **Geschütz** (stärkere, schnellere Abwehr mit mehr Reichweite), **Lager** (mehr Platz) und **Raffinerie** (stellt mit der Zeit Erz, Wasserstoff, Blei und später Silizium und Kristall her). Beim Andocken wird das Lager automatisch geleert.
- **Handelsrouten:** Gehören dir zwei oder mehr Stationen (die Heimat zählt mit), verbinden Handelsrouten sie (gestrichelte Linien auf der Karte). Sie bringen laufend Credits, die du an jeder eigenen Station abholst. Fliegst du in der Nähe einer Route, siehst du manchmal einen Frachter – und manchmal wird er von Piraten angegriffen. Verteidigst du ihn, gibt es eine Belohnung; fällt er, ist ein Teil der Routen-Credits verloren.
- **🌀 Wurmlöcher:** Selten liegt in einem Gebiet ein Wurmloch. Wer hineinfliegt, kommt ein bis zwei Sektoren weiter draußen heraus – mit 50 % Chance auf eine Lootbox, aber auch mit stärkeren Gegnern. Entdeckte Wurmlöcher stehen auf der Karte.
- **📡 Scanner:** Neues Werft-Bauteil „Fernscanner“. Jede Stufe vergrößert den Entdeckungsradius für Stationen, Planeten und Wurmlöcher um 700.
- **📋 Aufträge:** An jeder Station gibt es Aufträge (bis zu 3 gleichzeitig): Rohstoffe zu einer anderen Station bringen, Rohstoffe hier abliefern oder eine Anzahl Gegner zerstören. Lieferungen werden an der Zielstation automatisch abgegeben, Jagd-Aufträge an jeder Station.
- **🌫️ Nebel:** Ab Sektor 2 gibt es Nebelwolken. Sie sind unregelmäßig geformt, haben weiche Ränder und stehen nicht auf der Karte – man sieht sie erst beim Hinfliegen, und die Sicht nimmt langsam ab, je tiefer man hineinfliegt. Dort ist die Sicht stark eingeschränkt und es tauchen mehr Gegner auf, dafür sind seltene Meteore (Credits, Legendär, Gold, Silber, Palladium) zwei- bis dreimal so häufig.
- **Stationen an den Level-Grenzen:** Außenposten liegen immer am Übergang zum nächsten Level. Jede gesperrte Station bewacht ein **Wächter-Boss** (je nach Level stärker); ist er besiegt, ist die Station frei.
- **Stationen besiedeln:** mit Aliens an Bord, **mit Material aufbauen** (Erz, Silizium, ab Level 3 Silber, ab Level 5 Gold) oder **Kolonisten anheuern** (Credits). Auch geplünderte Piratenlager lassen sich so übernehmen.
- **Treibstoff & Sauerstoff** (eine gemeinsame Anzeige) sinken außerhalb der Schutzzone, beim Fliegen schneller. Leer: Notantrieb, das Schiff fliegt langsamer. **Munition** verbrauchen alle Waffen; ist sie leer, feuert keine Waffe mehr. Dann hilft der **Notabbau**: Fliegt man ganz nah an einen Meteor, baut das Schiff ihn langsam ab (etwa 7 s). Der Zielkegel mit Reichweite lässt sich in den Einstellungen oder im Pausenmenü ausschalten.
- **Auffüllen mit Rohstoffen:** Wasserstoff (aus Eis- und Gasmeteoren) wird zu Treibstoff, Blei (aus Bleimeteoren) zu Munition – an Stationen, unterwegs per Tipp auf die Anzeige oben oder im Pausenmenü. **Auto-Nachladen** (Einstellungen/Pause, standardmäßig an) füllt automatisch nach, sobald eine Anzeige unter 30 % fällt. Die Heimatstation füllt im Notfall auf 40 %. Tank- und Magazin-Ausbau in der Werft.
- **Hülle:** Beim Andocken wird das Schiff automatisch und kostenlos instand gesetzt (keine Reparatur-Kosten mehr).
- **Meteoriten liefern je genau einen Rohstoff** und haben je Erz eine eigene Farbe: Erz, Kristall, Plasma, Wasserstoff, Blei, Silizium (ab Level 2), Silber (3), Gold (4), Palladium (6). Ganz selten: **Credit-Meteoriten** und **legendäre Meteoriten** (ab Level 2) mit einer legendären Lootbox voller Schiffsteile. Es gibt **kleine, mittlere und große Meteoriten**: kleine geben 1 Einheit, mittlere 2–4, große (am seltensten, ca. 6 %) 5–7. Pro Sektor kommen 10 % dazu (Sektor 11: 2 / 4–8 / 10–14, Sektor 50: 6 / 12–24 / 30–41). Auf der Karte sind Meteoriten kleine Punkte, die mit der Größe leicht wachsen.
- **Planeten erscheinen auf der Karte erst, wenn sie wirklich im Bild waren** (oder der Scanner sie erfasst).
- **Ruhigeres All:** Zufallsereignisse (Ionensturm, Wrack, Notruf, Frachter in Not) kommen nur noch alle 5–8 Minuten. Gegnergruppen erscheinen etwa halb so oft, und es sind gleichzeitig weniger (höchstens 12), damit man in Ruhe Rohstoffe sammeln kann.
- **Rohstoff-Namen mit System:** Jeder Meteor heißt wie das, was er liefert (Eisenmeteor, Kristallmeteor, Goldmeteor …). Aus „Erz“ wird **Eisen**. Die drei Grundstoffe passen zu den Werft-Bereichen: Eisen → Rumpf, Kristall → Waffen, Plasma → Antrieb. Wasserstoff wird zu Treibstoff, Blei zu Munition. Die Rohstoffanzeige ist in Grundstoffe, Vorräte, seltene Metalle und Besonderes gegliedert, mit dem Zweck unter jedem Namen.
- **Händler mit Schiebebalken:** Kaufen und Verkaufen beim fliegenden Händler geht jetzt wie in der Rohstoffbörse mit Schiebebalken und Mengenfeld.
- **Stationsmenü in Reitern:** Station (Dienste als Kacheln), Schiff (Rohstoffe, Versorgung, Werte, Ausrüstung), Übersicht (alle eigenen Stationen und Förderstationen mit Lager, Ausbauten und Markierungsknopf) und Mehr (Ruf, Mehrspieler, Beenden).
- **Pausemenü aufgeräumt:** Werte, Ausrüstung, Rohstoff-Erklärung und Einstellungen sind eingeklappt.
- **Werte erklärt:** Unter „Was bedeuten die Werte?“ (Station, Werft, Pause) steht zu jedem Wert, was er bewirkt. Bei Nahbereich, Ballistik und Energie steht, welche eigenen Waffen davon wie stark profitieren.
- **6 Modulplätze:** Die kleinen Zusatzgeräte (früher unbegrenzt) heißen jetzt Module, und es gibt genau 6 Plätze. Jedes Modul lässt sich antippen: Name, Seltenheit, Werte, Wirkung, dazu „Ausbauen und verkaufen“. Sind alle Plätze voll, bietet Lootbox, Laden oder Händler an, ein altes Modul gegen das neue zu tauschen (das alte wird verkauft) oder das neue zu verkaufen. Alte Spielstände mit mehr als 6 Modulen behalten sie, bis man welche verkauft.
- **Mehr Bauteile:** Den Großteil der Werte bringen jetzt die Schiffsteile. Lootboxen enthalten öfter Bauteile (55 % statt 35 %), und die Läden bieten öfter Rumpf, Flügel, Cockpit und Triebwerk an.
- **⭐ Basis-Station:** Ab 2 eigenen Stationen legt man an einer eigenen Station mit „Als Basis“ fest, wohin die Frachter liefern. Alle Rohstoffe aus Raffinerien und Förderstationen wandern Station für Station dorthin, und die Credits aus den Handelsrouten holt man nur dort ab. Andere Stationen zeigen, wie viele Credits in der Basis warten. Anfangs ist die Heimatstation die Basis.
- **Bosse mit weniger Begleitern:** Ein Boss bringt nur noch eine kleine Begleitgruppe mit (1–3 Schiffe statt bis zu 2×5). Verstärkung bei halber Lebensenergie kommt erst ab Sektor 5. Solange ein Boss in der Nähe ist, tauchen keine zusätzlichen Gegnergruppen auf.
- **Automatisch tanken und laden:** Beim Andocken an einer eigenen Station werden Treibstoff und Munition automatisch aufgefüllt, zuerst mit Wasserstoff und Blei aus dem Laderaum. Fehlt etwas, kauft die Station es zum Grundpreis für Credits dazu. Was passiert ist, steht oben im Stationsmenü.
- **Weniger Aliens zum Besiedeln:** Die erste Station kostet 3 Aliens, jede weitere 1 mehr (höchstens 10). Vorher waren es 4, dann +2 pro Station. Man kann Aliens auch schon abgeben, wenn sie noch nicht reichen: Sie wohnen dann dort, und den Rest bringt man später.
- **Mehr Meteoriten, weniger Planeten-Ausbeute:** Es spawnen mehr Meteoriten (bis 60 statt 40 in der Nähe), und Meteoritenfelder kommen öfter. Landungen auf Planeten bringen etwa halb so viele Rohstoffe wie vorher.
- **Tanken ohne automatisches Bezahlen:** Beim Andocken an einer eigenen Station wird nur noch mit eigenem Wasserstoff und Blei (auch aus dem Stationslager) getankt und geladen. Credits werden dabei nie automatisch ausgegeben: Fehlt etwas, kauft man den Rest im Reiter „Schiff“ per „Kaufen“ (an eigenen Stationen zum Grundpreis, an fremden 50 % teurer).
- **Keine Raffinerie-Stationen mehr:** Der Stationstyp Raffinerie ist weg. Ein Teil der Stationen ist jetzt eine normale Station mit Laden und Werft. Die übrigen Typen sehen von außen verschieden aus: 🎯 Kopfgeldbüro mit Geschütztürmen und kreisendem Zielring, 🔬 Forschungslabor mit drei leuchtenden Kuppeln, 🕶️ Schwarzmarkt mit dunklen Stacheln und roten Lichtern, 🏗️ Großwerft mit zwei langen Kränen.
- **🤖 Helferdrohnen:** Jede eigene Station hat eine Drohne. Der Ausbau „Drohnenhangar“ (ersetzt die alte Raffinerie, Stufen bleiben erhalten) bringt bis zu drei weitere. Im Stationsmenü unter „Drohnen“ bekommt jede Drohne bis zu zwei Ziele: eine Meteoritenart (Rohstoffe je nach Sektor der Station) oder einen entdeckten Planeten in Reichweite (5,2k). Bei einer Meteoritenart fliegt die Drohne zu einem echten Meteoriten dieser Sorte (in der Nähe der Station), zerlegt ihn mit ihrem Laser und bringt dessen Ausbeute ins Stationslager – nichts entsteht aus dem Nichts. Es werden dafür keine extra Meteoriten erzeugt: Ist keiner in der Nähe, fliegt die Drohne ein Stück suchen; findet sie nichts, gibt sie auf und nimmt sich ihr nächstes Ziel vor. Bist du weit weg von der Station (dort sind keine Meteoriten geladen), wird die Suche ausgewürfelt: in etwa 60 % der Fälle findet sie einen Meteoriten mit zufälliger Menge, sonst kommt sie leer zurück. Planeten liefern pro Flug eine kleine Menge. Ist das Lager voll, wartet sie. Drohnen sind als kleine Raumschiffe im All zu sehen.
- **Frachter transportieren wirklich:** Förderstationen liefern nicht mehr unsichtbar, sondern schicken ihre Ausbeute mit einer eigenen orangen Förderdrohne zur nächsten eigenen Station. Handels-Credits entstehen an den Stationen der Routen. Die Frachter laden sie zusammen mit dem Stationslager und fliegen alles Station für Station zur ⭐ Basis. Über jedem Frachter steht die Ladung (📦 Rohstoffe, 💰 Credits). Wird ein Frachter zerstört, sind Ladung und Credits an Bord verloren.
- **Keine Waffen-Meldung mehr** beim Einflug in einen neuen Sektor.
- **Weniger Chaos im Kampf:** Normale Gegner schießen nur noch Einzelschüsse, auch wenn die Sektorwaffe eigentlich mehrere Kugeln verschießt (Doppelblaster, Streukanonen, Salvenwerfer); dafür trifft der Einzelschuss 50 % stärker. Mehrfachschüsse haben nur noch Anführer, Elite-Schiffe, Kopfgeld-Asse und Bosse. Gegnergruppen sind kleiner (höchstens 4 statt 5 Schiffe), insgesamt sind höchstens 2 + 0,8 × Level Gegner gleichzeitig in der Nähe (max. 8 statt 12). Piratenlager haben weniger Verteidiger (2 + Level/2, höchstens 6, statt 4 + Level, bis 12).
- **Bosse mit höchstens 3 Begleitern, und das selten:** Allein spielend bringt ein Boss nur in etwa 30 % der Fälle Begleiter mit, dann 1 bis höchstens 3 Schiffe (je höher das Level, desto eher 3). Die Verstärkung bei halber Lebensenergie gibt es allein nicht mehr. Bewacht ein Boss ein Piratenlager, sind seine Begleiter die einzigen Verteidiger (kein zusätzliches Elite-Schiff). Im Mehrspieler kommen Begleiter häufiger (+20 % pro Mitspieler, bis 90 %) und pro Mitspieler bis zu 2 Schiffe mehr; dort gibt es auch die Verstärkung bei halber Lebensenergie (1 Schiff pro Spieler).
- **Beschwörung zählt mit:** Auch Schiffe, die ein Boss im Kampf herbeiruft (z. B. die Kristallfregatte), zählen jetzt zu den höchstens 3 Begleitern (im Mehrspieler +2 pro Mitspieler). Pro Beschwörung kommen nur noch 1–3 Schiffe statt 3–5, und ist die Grenze erreicht, greift der Boss anders an.
- **Keine Schiffe mehr im Kampf:** Niemand ruft während eines Kampfes weitere Schiffe herbei. Bosse haben statt „Beschwören“ einen Angriff (Feuerstoß, Laser oder Säure), die Verstärkung bei halber Hülle gibt es nicht mehr (auch nicht im Mehrspieler), und Schwarmschiffe zerfallen beim Abschuss nicht mehr in Drohnen. Begleiter kommen nur noch beim Erscheinen des Bosses mit (höchstens 3, im Mehrspieler +2 pro Mitspieler).
- **Eine Aufgabe pro Station:** Gesperrte Stationen und Piratenlager zeigen beim Anfliegen genau eine Aufgabe, keine Auswahl mehr. Sie wird beim ersten Besuch ausgewürfelt: Gesperrte Stationen haben meist einen Wächter (60 %), sonst ein Minispiel; Piratenlager haben meist Verteidiger (55 %, ab Sektor 4 teils mit Boss), sonst ein Minispiel. Das Besetzen mit Aliens als zweite Option entfällt.
- **Bosse nur auf Wunsch und mit Abstand:** Wächter erscheinen nicht mehr automatisch beim Näherkommen. Man ruft sie bewusst im Stationsmenü („Wächter herausfordern“). Wächter, Lager-Bosse und Verteidiger tauchen 750–1000 Einheiten entfernt an der Stelle auf, die am weitesten von allen Spielern weg ist.
- **Neue Minispiele:** 🔌 Kabel flicken (Farben verbinden), 🧠 Sicherheitscode (Leuchtfolge nachtippen, drei Runden), 🔢 Notstart (Zahlen der Reihe nach tippen) und 📡 Antenne ausrichten (der bisherige Zeiger-Hack). Je höher der Sektor, desto mehr Kabel, längere Folgen, mehr Zahlen und weniger Zeit. Zwei Fehler oder abgelaufene Zeit = verloren: bei gesperrten Stationen 30 Sekunden Sperre, bei Piratenlagern Alarm und Kampf.
- **Minikarte aufgeräumt:** Eigene Stationen werden auf der kleinen Karte nur noch angezeigt, wenn sie in Reichweite sind. Nur die Heimatbasis bleibt immer als Pfeil am Rand sichtbar. Die große Sternenkarte zeigt weiterhin alles.
- **Abwechslung beim Landen:** Jeder Landeanflug ist eines von drei Spielen: der bisherige 🪐 Landeanflug (etwa die Hälfte), ☄️ Trümmerfeld (beim Abstieg mit ◀ ▶ Brocken ausweichen, je nach Planet Eisbrocken, Ascheregen, Sturmwolken oder Kristallsplitter; 2 Treffer = Absturz) oder 🔥 Wiedereintritt (mit „Bremsen“ die Hitze im wandernden grünen Bereich halten, bis der Abstieg geschafft ist). Absturz kostet wie bisher 15 % Hülle, dann neuer Anflug.
- **Mehr Spiele beim Aliens-Befreien:** Neu sind 🧩 Zeichen-Paare (Karten aufdecken und alle Paare finden, gegen die Zeit) und 💨 Sauerstoff (3–4 Kapseln verlieren Luft, durch Antippen auffüllen, bis das Rettungsschiff da ist). Welches der fünf Spiele kommt (mit Funkpeilung, Vertrauens-Code und Kapselfang), wird pro Landung ausgewürfelt statt fest nach Planetentyp.
- **Eigene Stationen:** Nach dem Besiedeln (oder später per ✏️ im Stationsmenü) gibt man der Station einen Namen und wählt eine Markierung, die auf Karte und Minikarte erscheint. Beim Besiedeln zeigt das Menü den Fortschritt, z. B. „Aliens: 3/4 · es fehlen 1“, auch für Material und Credits.
- **Planeten** tragen eigene Namen (z. B. Elimar, Saria Minor).
- **🪐 Planeten mit Profil:** Neun Planetentypen – Wüste, Eis, Dschungel, Alien, Lava, Gasriese (Wasserstoff), Metallwelt (Blei), Kristallwelt (Kristall, Silizium, später Palladium) und Ozeanwelt (Plasma, Wasserstoff). Jeder Planet hat einen **Hauptrohstoff** (doppelte Ausbeute) und manchmal eine Besonderheit: 🟡 Goldader, 🏛️ Alien-Ruinen (Alien-Tech bei jedem Abbau), 🌋 Instabil (doppelte Ausbeute, kostet 15 % Hülle) oder sehr selten 💎 Juwelwelt (Gold und Palladium).
- **Nachwachsende Vorkommen:** Abbauen leert das Vorkommen, in 10 Minuten Spielzeit ist es wieder voll – ein Stammplanet lohnt sich also immer wieder. Füllstand steht beim Planeten im All („Landen · Kristall 70 %“), auf der Karte als farbiger Balken und beim Landen.
- **⛏️ Förderstation:** Ab 3 Landungen auf einem Planeten und einer besiedelten Station in seinem Sektor kann man dort eine Förderstation bauen (Stufe I–III, Rohstoffe + Credits). Sie fördert den Hauptrohstoff selbst in ein Lager (I: 3/min, II: 6/min, III: 10/min, mehr in äußeren Sektoren). Abholen beim Landen – oder, sobald man Handelsrouten hat (ab 2 Stationen), bringen Frachter das Lager automatisch zur nächsten eigenen Station. Auf der Karte markiert ein gelbes Feld den Planeten.
- **Meldungen im Flug** sind standardmäßig aus (keine Einblendungen beim Fliegen); in der Pause lassen sie sich unter „💬 Meldungen im Flug“ wieder einschalten. In Menüs gibt es weiterhin kurze Rückmeldungen. Wichtige Hinweise erscheinen im Flug trotzdem kurz als schwebender Text am Schiff („Kein Platz für Aliens“, „Kein Blei an Bord“, „Aliens befreit 3/4“, „Kopfgeld-Auftrag erfüllt“). Ein Handelsschiff in der Nähe bekommt einen gelben Randpfeil 🛒, Mehrspieler-Nachrichten (Beitritt, Verlassen, Geschenke) kommen immer durch. Abgebaute Meteore zählen nicht mehr als Abschüsse für Jagd-Aufträge.
- **Karte:** Meteore erscheinen als kleine Achtecke in ihrer Farbe. Jedes Gebiet zeigt sein Level als kleine Zahl in der Ecke.
- **Munition oder Treibstoff leer:** keine Textmeldungen mehr, stattdessen blinkt die Anzeige oben (langsam unter 25 %, schnell wenn leer). Ist der Vorrat leer und fehlt auch der Rohstoff, zeigt ein Pfeil am Bildschirmrand mit dem Symbol aus der Leiste zum nächsten passenden Meteor (sonst zur nächsten eigenen Station).
- **Meteoriten-Ansammlungen:** Ab und zu taucht ein Feld aus 5–15 Meteoriten derselben Sorte auf. Die Sorte folgt der normalen Häufigkeit, Felder aus seltenen Sorten sind also auch selten. Neue Meteore entstehen immer außerhalb des Bildschirms.
- **Schwierigkeit:** Gegner werden pro Level um rund 60 % zäher und 30 % gefährlicher, Bosse ähnlich. Man muss sich in jedem Level-Gebiet erst ausrüsten, bevor das nächste machbar ist; Werft-Ausbauten werden mit jeder Stufe deutlich teurer.
- **Stationstypen mit eigenen Diensten:** Viele Stationen haben einen Typ (Farbe, Name und eigene Form im All): 🎯 Kopfgeldbüro (Laden + Aufträge), 🔬 Forschungslabor (Werft + Waffen-Modifikationen), 🕶️ Schwarzmarkt (Laden mit besserer Ware + Lootbox kaufen), 🏗️ Großwerft (nur Werft, 20 % günstiger). Die Heimatstation und normale Stationen ohne Typ haben Laden und Werft zusammen.
- **Gebiete leeren dauert länger:** Ein Sektor braucht 30 + 8 × Level Abschüsse. Gesäuberte Sektoren bleiben fast leer – für mehr Gegner muss man weiter hinaus fliegen.
- **Handelsschiff:** Ab und zu kreuzt außerhalb der Schutzzonen ein fliegender Händler (gelb auf der Minikarte). Hinfliegen und anfunken: Rohstoffe kaufen und verkaufen und ein Sonderangebot. Nach einer Weile zieht es weiter.
- **Höchstens 4 Waffen** (ältere Spielstände mit mehr Waffen behalten die 4 besten, der Rest wird verschrottet).
- **Bosse:** acht verschiedene mit eigenen Angriffen (Spirale, Laser mit Vorwarnung, Minenfeld, Nova-Ringe, Teleport, Sturmangriff, Feuerstoß …); unter 50 % Hülle werden sie schneller und heftiger.
- **Aliens nur auf Planeten:** Zum Mitnehmen muss man ein Minispiel schaffen (Funkpeilung, Vertrauens-Code oder Kapselfang, je nach Planet). Misslingt es, erst beim nächsten Landen wieder.
- **Lootboxen sind sehr selten** (Elite 8 %, Boss 40 %, Lager 20 %), Alien-Tech ebenfalls seltener. Keine Kartenfragmente mehr als Beute im All. Leveln ist langsamer.
- **Läden:** Kein Neu-Würfeln. Jede Station hat ihren eigenen Laden (Waffenhändler, Schiffsausrüster oder Kuriositätenladen), weiter draußen gibt es bessere Ware; Verkauftes wird nach einigen Minuten nachgeliefert. Die Rohstoffbörse gibt es nicht mehr.
- **Gabe:** Die drei angebotenen Gaben und die Auswahl bleiben gespeichert, bis man losfliegt.
- **Bildschirm:** runde Minikarte mit Level-Anzeige darunter, weniger Einblendungen; Erklärungen in Menüs sind eingeklappt (ℹ️), Werft als kompaktes Kachelraster.
- **Eigener Name:** in den ⚙️ Einstellungen im Hauptmenü, im Schicksal-Bildschirm (✏️) oder im Pausenmenü änderbar.
- **Rohstoffe haben feste Aufgaben** (in der Werft unter „Wofür brauche ich was?“ erklärt).

## Schicksal und Konto
- Das **Schicksal** wird einmal zugeteilt und begleitet den Piloten auf jedem Flug: Name, **Herkunft** (16 verschiedene, vom Schrottsammlerkind bis zum Thronerben),
  **Sternbild** und 2–3 **Eigenschaften** (überwiegend gute, manchmal zweischneidige, selten schlechte).
- Bei jedem Andocken an einer Station wandern 30 % der neu verdienten Credits aufs **💠 Konto**. Neu würfeln kostet 400 Credits, jedes weitere Mal 200 mehr.
- Vor jedem Flug wählt man eine von drei **Gaben** und eine **Startwaffe** (3 sofort, weitere mit Ruhm freischaltbar).

## Hangar
- Schiffe aus dem Baukasten: 10 Rümpfe, 9 Flügelformen, 5 Cockpits, 5 Triebwerke, 6 Muster und Farben für Rumpf, Akzente, Flamme und Cockpitglas – rund 56,7 Millionen Kombinationen.
- Erreichbar über den **Hangar** im Hauptmenü (mit Schiffsvorschau), über „Schiff anpassen“ oder durch Tippen auf das Schiff im Schicksal-Bildschirm. Das Schiff wird gespeichert.
- **Lackiererei:** Auch während eines Flugs (an Stationen oder in der Pause) lassen sich Farben und Muster ändern; die Änderung wird ins gespeicherte Schiff übernommen.
- Auch feindliche Alien-Jäger, Kopfgeldjäger und das Piraten-Flaggschiff werden aus dem Baukasten gebaut.
- Im Hangar gewählte Teile sind Grundausstattung ohne Werte. Im Flug findet man im Laden und in Lootboxen **Bauteile** (Rumpf, Flügel, Cockpit, Triebwerk) in vier Stufen
  mit Werten, z. B. Flügel für mehr Antrieb oder Ausweichen. Eingebaut verändern sie das Aussehen des Schiffs; Lootbox-Bauteile kann man auch verschrotten.

## Klasse
- Feste Klassen gibt es nicht. Aus Waffen und Werten ergibt sich im Flug eine Klasse (z. B. „Gepanzerter Rammjäger“, „Flinker Scharfschütze“, „Plasmaritter“, „Artillerist“);
  ändert sie sich, wird das beim Abflug angezeigt.

## Spielablauf
- **Steuerung:** Finger irgendwo aufsetzen und ziehen (schwebender Stick), am PC WASD/Pfeiltasten. Der Zielkegel zeigt Richtung und Reichweite, das anvisierte Ziel ist rot markiert.
- **Symbole:** Waffen, Gegenstände, Werte, Credits und Eigenschaften sind als Vektor-Symbole gezeichnet (keine Emojis).
- **Kampf:** Bis zu 6 Waffen feuern automatisch, aber nur auf Gegner in ihrem **Zielkegel** (etwa ±40°, Nahbereich ±60°). Waffen sind nicht am Schiff zu sehen, sondern an Farbe und Form ihrer Schüsse;
  höhere Stufen schießen größer und mit farbigem Ring. 17 Grundwaffen: Plasmaschneider, Energieklinge, Lanzenstrahl, Schockramme, Railgun, Pulslaser,
  Kreiseldrohne, Prallkugel, Ionensucher, Plasmawerfer, Teslaspule, Kryostrahler, **Heckbomben** (werfen Bomben nach hinten ab), Streukanone, Raketenwerfer, Gatling-Laser und Novapuls (Welle rund ums Schiff).
- **Halterungen:** Jede Waffe sitzt in einer Halterung – Bug, Steuerbord, Heck oder Backbord – und schießt nur in diese Richtung. Umstellen durch Antippen der Waffe an einer Station oder in der Pause.
- **Waffen-Mods:** Waffen aus Laden und Lootboxen haben oft einen Mod (Zwillingslauf, Streufeuer, Schwerkaliber, Schnellfeuer, Sprengkopf, Kryokern, Durchschlag, Abpraller, Langlauf, Vampirkern).
  Zusammen mit 4 Stufen und 4 Halterungen ergeben sich über 2.000 Waffenvarianten.
- **Gegner:** Späherdrohnen, Alien-Jäger, Tentakelaliens, Meteore, Kometen, Kampfsatelliten, Rammer, Kristallasteroiden, Raumminen, Kopfgeldjäger, Psi-Kreuzer,
  Panzerkreuzer, Reparatursatelliten, Phantomschiffe und Gefangenentransporter. Ab Level 3 gelegentlich goldene Elite-Schiffe mit Lootbox.
- **Fundstücke:** Im All treiben Lootboxen und Kartenfragmente; Pfeile am Bildschirmrand zeigen, wo sie liegen. Reparatur-Kits gibt es nicht. Stufenaufstiege und Lootboxen öffnet man jederzeit über den violetten Knopf oben links.

## Offene Welt
- **Keine Wellen mehr:** Das All ist in Sektoren aufgeteilt und endlos. Das **Level** eines Sektors steigt mit der Entfernung zur Heimatstation (Level 1 = Heimatsektor, ohne Obergrenze);
  höhere Level bringen stärkere Gegner, neue Gegnerarten und mehr Beute. Pro Sektor treten genau **zwei Gegnertypen** auf (beim Einflug angezeigt). Jedes neue Rekord-Level gibt Ruhm.
- **Welt per Zufallssaat:** Jeder Flug hat sein eigenes, festes Universum – Stationen und Planeten liegen bei jedem Besuch an derselben Stelle.
- **Minikarte** oben rechts (Stationen als Quadrate, Planeten als Kreise, Gegner, Fundstücke; entfernte Stationen am Rand). Antippen öffnet die **Sternenkarte** mit Namen, Leveln und Legende.
- **Kartennebel:** Die Karten zeigen nur selbst entdeckte Orte. **Kartenfragmente** (selten von Gegnern, oft von Elite-Schiffen, immer von Bossen und aus geplünderten Lagern, oder treibend im All) markieren das nächste unbekannte Signal als **?**.
- **Gegner** tauchen außerhalb des sichtbaren Bereichs auf und kommen angeflogen; es sind deutlich weniger unterwegs als früher. Verteidiger von Piratenlagern starten aus der Station.
- **Reparatur** nur angedockt an einer Station (Schutzzone) gegen Erz und Kristall; Andocken allein repariert nicht mehr.
- **Aliens an Bord** nimmt man bewusst auf: auf Planeten mit **Alien-Siedlung** oder grünem **Notsignal** wählt man, wie viele mitfliegen, und Rettungskapseln nimmt man per Knopf auf (kein Einsaugen). Die Plätze sind begrenzt (6, je Passagierdeck in der Werft +2).
- **Rohstoffe:** Erz, Kristall, Plasma und Alien-Tech – aus Erzasteroiden und Kristalladern, von Gegnern (je nach Typ), Elite-Schiffen und Bossen, von Planeten und aus geplünderten Lagern.
- **Gesperrte Stationen (Nebenmission):** Gefangenentransporter kreisen um die Station. Abschießen, die grünen **Rettungskapseln** per Knopf an Bord nehmen – so werden befreundete Aliens befreit.
  Sind genug befreit, ist die Station frei und kann mit Aliens **besiedelt** werden (4 Aliens, jede weitere Station 2 mehr).
- **Besiedelte Stationen** sind **Handelsposten und Speicherpunkt:** Laden (eigenes Angebot je Station), **Werft** (Schiffs-Ausbau und Waffen-Aufrüstung mit Rohstoffen), **Rohstoffbörse**,
  Lackiererei, volle Reparatur. Ihr Abwehrsystem schützt eine Zone rundherum, in der keine Gegner auftauchen.
- **Piratenlager** kann man nur plündern: entweder **befreien** (alle Verteidiger zerstören, ab Level 4 manchmal mit Boss) oder **hacken** (Timing-Minispiel: 3 Treffer, bei 2 Fehlern geht der Alarm los).
- **Planeten:** Anfliegen und **landen** – ein kleiner Landeanflug mit Schub und Steuerung, Aufsetzen nur langsam auf der Plattform. Auf der Oberfläche Rohstoffe abbauen (wird bei jeder Landung weniger);
  Planeten mit grünem **Notsignal** haben gestrandete Aliens zum Retten.
- **Bosse** (Alien-Mutterschiff, Piraten-Flaggschiff, Kristallkoloss, Weltraumkrake) bewachen manche Piratenlager.
- **Abschuss:** Die Rettungskapsel bringt den Piloten zur zuletzt besuchten Station; dabei gehen 30 % der Rohstoffe und Credits verloren.
- 15 Werte und 50 Gegenstände mit Weltraum-Namen, darunter 10 **Einzigartige** (Phönixkern, Zwillingskanonen, Schiffskatze, Quantenwürfel …).

## Fortschritt
- **Ruhm** (neue Level, befreite, besiedelte und geplünderte Stationen, Bosse) schaltet Startwaffen frei.
- **Gedenkwand** mit jedem Flug, **Sammlung** aller entdeckten Gegenstände, Berta aus der Stationskantine und Funksprüche des Piloten.
- Gespeichert wird im Browser (`gr2-meta` mit Schicksal, Schiff und Konto; der laufende Flug wird nur beim Andocken an einer Station in `gr2-run` gespeichert).

## Updates
Nach Änderungen in `spacejack/` die Versionsnummer in `spacejack/sw.js` (derzeit `spacejack-v77`) erhöhen.
In der Browser-Konsole steht `window.__g` für Tests bereit.
