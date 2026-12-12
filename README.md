# Undercover

Partyspiel zum Weitergeben auf einem Handy: Zivilisten, Undercover-Agenten und Mr. White.
Läuft komplett offline als installierbare App (PWA).

## Installieren
- **Android (Chrome):** Seite öffnen → Menü ⋮ → „App installieren“ / „Zum Startbildschirm hinzufügen“.
- **iPhone (Safari):** Seite öffnen → Teilen-Symbol → „Zum Home-Bildschirm“.

## Schutz vor versehentlichem Schließen
- Startet im Vollbild ohne Browserleiste.
- Die Zurück-Taste beendet nie ein laufendes Spiel; auf dem Startbildschirm muss man zweimal Zurück drücken.
- Der Bildschirm bleibt an, während die App offen ist.
- Wird die App trotzdem geschlossen, geht die Runde beim nächsten Öffnen genau dort weiter.

## Updates
Undercover liegt in `undercover/` (eigene App, eigener Service Worker). Nach Änderungen in `undercover/sw.js` die Versionsnummer (`uc-undercover-v19`) und in `undercover/index.html` `APP_VERSION` erhöhen.

Die Hauptadresse (`index.html`) ist nur eine Startseite mit Links zu allen Apps. `sw.js` auf der Hauptadresse entfernt den alten Undercover-Service-Worker, der früher alle Unterordner übernommen hat.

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
- Nach Änderungen in `quiz/` die Versionsnummer in `quiz/sw.js` (`bsmartquiz-v8`) und `APP_VERSION` der geänderten Seite erhöhen.

---

# Kick League (`kick-league/`)

Flick-Fußball mit Bot-KI und Online-Modus gegen Freunde. Erreichbar unter `…/kick-league/`. Details in `kick-league/README.md`.

---

# Tiefenläufer (`tiefenlaeufer/`)

Karten-Dungeon für zwischendurch, komplett offline (eigene PWA, keine externen Dateien). Erreichbar unter `…/tiefenlaeufer/`.

## So spielt man
- Du bist die helle Karte in der Mitte eines 3×3-Felds. Tippe ein Nachbarfeld an oder wische (am PC: Pfeiltasten/WASD).
  Du läufst auf die Karte und nutzt sie; die Karten hinter dir rutschen nach, hinten erscheint eine neue.
- Jede Nachbarkarte zeigt vorher, was passiert (z. B. `−3 ❤`, `+5 🪙`, `🗡 2→5`).
- **Monster:** Die Waffe fängt Schaden ab und nutzt sich dabei ab, den Rest schluckt die Rüstung, dann das Leben. Sonderlinge: 🐍 Gift, 👻 Geist (Waffe wirkt nicht), 🗿 Golem (doppelte Abnutzung).
- Nach 12 Schritten erscheint der **Ausgang** 🚪. Jede Etage ist härter, dafür wählt man einen von drei **Segen** (Roguelike-Teil). Alle 5 Etagen versperrt ein **Boss** den Ausgang.
- Truhen, Brunnen, Schreine, Fallen und Mimics sorgen für Abwechslung.

## Monster
- 44 Monster (von der Ratte bis zum Weltenfresser), jedes mit eigenen Eigenschaften (z. B. gepanzert, ausweichend, regeneriert, Mehrfachangriff)
  und einem eigenen Spezialzug: harter Schlag, Gift, Selbstheilung, Lebensraub, Wut oder Betäubung.
- Schwere Aufträge bringen oft Varianten: Riesig, Flink, Gepanzert, Tollwütig, Vampirisch, Giftig, Dornig.
- Auch Turmbosse und Arena-Gegner haben eigene Spezialzüge. Der Kampfbildschirm passt immer auf eine Seite, Kämpfe dauern etwa 10–15 Sekunden.

## Fortschritt (der „Grind“)
- Gold bleibt nach dem Tod und kauft im **Lager** dauerhafte Verbesserungen (Leben, Startwaffe, Rüstung, Heilung, Gold, Glück, Würfelglück, Phönixfeder).
- **Helden** mit eigenen Stärken (Ritter, Diebin, Heilerin, Berserker, Magier).
- **Erfolge** mit Goldbelohnung, **Sammlung** aller entdeckten Karten, **Tageslauf** (gleicher Dungeon für alle, einmal am Tag, +50 % Gold, Serie 🔥).
- Ein laufender Lauf wird nach jedem Schritt gespeichert und geht nach dem Schließen genau dort weiter. Alles liegt nur im Browser (localStorage).

## Updates
Nach Änderungen in `tiefenlaeufer/` die Versionsnummer in `tiefenlaeufer/sw.js` (`tiefenlaeufer-v1`) erhöhen.

---

# Space Jack (`gluecksritter/`, früher „Glücksritter“)

Weltraum-Erkundungsspiel mit endloser offener Welt, komplett offline (eigene PWA, keine externen Dateien). Erreichbar unter `…/gluecksritter/`.
Man fliegt ein selbst gebautes Raumschiff durchs offene All (keine Spielfeldgrenze, die Kamera folgt dem Schiff) gegen Aliens, Piraten- und Alien-Schiffe, Satelliten, Meteoren und Kometen.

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
  Zusammen mit 4 Stufen und 4 Halterungen ergeben sich über 2.000 Waffenvarianten. Beim Verschmelzen bleibt der Mod erhalten.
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
Nach Änderungen in `gluecksritter/` die Versionsnummer in `gluecksritter/sw.js` (derzeit `gluecksritter-v15`) erhöhen.
In der Browser-Konsole steht `window.__g` für Tests bereit.
