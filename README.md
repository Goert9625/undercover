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

# Glücksritter (`gluecksritter/`)

Arena-Wellenspiel für zwischendurch (ein Leben dauert etwa 3 Minuten), komplett offline (eigene PWA, keine externen Dateien). Erreichbar unter `…/gluecksritter/`.

## Schicksalswurf
- Jedes Leben beginnt mit einem Wurf: **Herkunft** (16 verschiedene, vom Bettlerkind über Gaukler-, Seefahrer- und Ritterkind bis zum Königskind, alle mit eigenen Boni),
  **Sternzeichen** (Fuchs, Bär, Eule … oder selten Drache und Sternschnuppe) und 2–3 **Eigenschaften** – überwiegend gute (z. B. Mutig, Goldnase, Schatzsucher, Wissbegierig),
  manchmal zweischneidige (Hitzkopf, Riese, Winzling) und nur selten schlechte. Mindestens eine Eigenschaft ist immer gut.
- Danach wählt man eine von drei **Gaben des Schicksals** (Erbstück, Zweitwaffe, Schutzengel, Meisterschliff, Schatzkarte …). Dreimal darf man neu würfeln.
- Aussehen (Hautton, Haare, Bart) wird mitgewürfelt; der Held ist gezeichnet, mit eigener Kleidung je Klasse.
- Klassen: Krieger (Schwert), Waldläufer (Bogen), Magier (Zauberstab); mit Ruhm freischaltbar: Schurke, Kampfmönch und der Glücksritter (Zufallswaffe, viel Glück).

## Spielablauf
- **Steuerung:** Finger irgendwo aufsetzen und ziehen (schwebender Stick), am PC WASD/Pfeiltasten. Die ganze Arena ist immer auf einem Bildschirm.
  Gestrichelte Kreise zeigen die Reichweite (gold: Nahkampf, violett: Fernkampf/Magie), das anvisierte Ziel ist rot markiert.
- **Kampf:** Bis zu 6 Waffen kreisen um den Helden und greifen automatisch den nächsten Gegner an – Schwert (Bogenhieb), Speer (Stich in Linie),
  Hammer (Fläche + Rückstoß), Dolch, Bogen (durchbohrt), Wurfmesser, Bumerang (kommt zurück), Schleuder (prallt ab), Zauberstab (zielsuchend),
  Feuerstab (Explosion), Blitzrute (springt über), Frostkristall (verlangsamt). Man selbst weicht aus und sammelt Gold.
- **Gegner** mit eigenem Verhalten: Ratten, Fledermäuse im Zickzack, schießende Goblins und Hexen, anstürmende Wildschweine (rote Warnlinie),
  explodierende Kürbisköpfe (Warnkreis), Spinnen, die sich teilen, heilende Irrlichter, Trolle, Wölfe, Geister. Ab Welle 3 eine goldene **Elite** mit Truhe.
- **6 Wellen:** 20–35 Sekunden, Welle 6 ist ein **Boss** (Ork-Häuptling, Spinnenkönigin, Vampirgraf oder Uralter Drache) mit angekündigten Angriffen.
- **Zwischen den Wellen:** Ernte-Gold, je Stufe eine von 4 Verbesserungen (Seltenheit hängt vom Glück ab), Truhen öffnen und der **Laden**:
  4 Angebote (Waffen und Gegenstände), neu würfeln mit steigenden Kosten, 🔒 sperren für später, zwei gleiche Waffen verschmelzen zur nächsten Stufe (I–IV), verkaufen.
- 15 Werte (Leben, Regeneration, Lebensraub, Schaden, Nahkampf, Fernkampf, Magie, Angriffstempo, Krit, Reichweite, Rüstung, Ausweichen, Tempo, Glück, Ernte),
  50 Gegenstände mit Vor- und Nachteilen, darunter 10 **Einzigartige** mit Spezialeffekt (Phönixasche, Ring der Zwillinge, Auge des Sturms, Neun Leben …).

## Fortschritt
- **Ruhm** für jede geschaffte Welle (mal Gefahrenstufe) schaltet Klassen frei; ein Sieg schaltet die nächste von 6 **Gefahrenstufen** frei.
- **Heldengrab** mit Grabinschrift jedes Lebens, **Sammlung** aller entdeckten Gegenstände, Wirtin Berta und Sprechblasen des Helden.
- Gespeichert wird im Browser (`gr2-meta`; ein laufendes Leben zwischen den Wellen in `gr2-run`).

## Updates
Nach Änderungen in `gluecksritter/` die Versionsnummer in `gluecksritter/sw.js` (derzeit `gluecksritter-v5`) erhöhen.
In der Browser-Konsole steht `window.__g` für Tests bereit.
