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

Auto-Kampf-Rollenspiel für zwischendurch, komplett offline (eigene PWA, keine externen Dateien). Erreichbar unter `…/gluecksritter/`.

## Schicksalswurf
- Name, Aussehen und Klasse (Krieger, Waldläufer, Magier) wählen, dann wird das Schicksal gewürfelt:
  **Herkunft** (vom Bettlerkind bis zum Königskind, mit Startgold und Boni), **Attribute** und 2–3 **Eigenschaften** – gute wie Glückskind, Drachenblut oder das sehr seltene Sternenkind, schlechte wie Pechvogel oder Kränklich.
- Wie im Leben: nicht alle starten gleich. Man darf dreimal neu würfeln, danach ist das Schicksal besiegelt.

## Spielablauf
- **Taverne:** Aufträge (Leicht/Normal/Schwer/Elite) gegen Monster. Kämpfe laufen animiert (1×/2×/4×) – und man greift selbst ein:
  - **Schlagtakt:** Vor jedem eigenen Schlag läuft ein Zeiger über eine Leiste; Tippen im goldenen Feld = „Perfekt!“ (+30 % Schaden, mehr Mut), Treffer in Folge bauen eine Combo auf (bis +30 %).
  - **Parieren:** Jeden 4. Zug setzt der Gegner seinen Spezialzug ein. Wer genau bei „JETZT!“ tippt, blockt und kontert; zu früh geht schief.
  - **Mut & Spezialangriff:** Treffer füllen den Mut, voll gibt es den Klassen-Spezialangriff (Vernichtungsschlag, Pfeilhagel, Meteor).
  - **Heiltrank:** einmal pro Kampf +30 % Leben.
  - **Automatisch:** kämpft den Rest allein zu Ende (Spezialangriff und Trank automatisch, aber ohne Paraden).
  Eine Einschätzung (sicher/machbar/riskant/gefährlich) vergleicht die Kampfkraft. Gelegentlich Zufallsereignisse – gute wie schlechte.
- **Arena:** von Rang 100 auf Rang 1 klettern. **Turm:** jede Etage ein Boss mit garantierter Beute, alle 10 Etagen Unikat-Chance.
- **Markt:** Händler Gisbert (neue Ware alle 5 Kämpfe, Angebot des Tages mit −35 %), Wundertüten in drei Stufen und Schmiedin (Verbesserung bis +10, ab +3 mit Risiko – bei Fehlschlag ist nur das Gold weg).
- **Glücksrad:** einmal täglich gratis, danach gegen Gold. Die Feldgrößen entsprechen den echten Chancen; Glück vergrößert das Jackpot-Feld.

## Fortschritt
- Stufen bringen 3 Attributpunkte und einen Fähigkeitspunkt; Attribute lassen sich zusätzlich mit Gold kaufen (steigende Preise).
- 6 Fähigkeiten pro Klasse (je bis Stufe 5), freigeschaltet ab Stufe 1/3/6/10/15/20.
- Über 50 Grundformen (vom Kriegshammer bis zu den Glückssocken) mit Materialien je nach Stufe (Eisen → Stahl → … → Sternen, Leinen → … → Äther).
- **Seelenschmiede:** Verkaufte Gegenstände geben ✨ Splitter; damit lässt sich ein Lieblingsteil auf die eigene Stufe bringen – Name, Erinnerungen und Schmiedestufe bleiben.
- 8 Ausrüstungsplätze, 6 Seltenheiten: Gewöhnlich, Ungewöhnlich, Selten, Episch, Legendär (mit Spezialeffekt) und **Einzigartig** –
  30 Unikate mit eigenen Effekten (z. B. Phönixmantel, Ring der Zwillinge, Herz der Mutter, Neun Leben), jedes nur einmal. Glück und Fundglück erhöhen die Chancen.
- Die **Sammlung** der gefundenen Unikate bleibt auch bei „Neues Leben beginnen“ erhalten.
## Herz & Seele
- **Truhen statt Listen:** Beute kommt in Truhen, die man antippt. Das Leuchten klettert durch die Seltenheitsfarben, bevor sie aufspringt.
  Epische und bessere Funde bekommen eine eigene Feier (Strahlen, Funken, Fanfare). Ein Stufenaufstieg wird ebenfalls gefeiert.
- **Die Heldin / der Held spricht:** Sprüche zu Kampfbeginn, bei wenig Leben, nach Sieg oder Niederlage und beim Fund guter Gegenstände,
  passend zu Klasse, Herkunft und Eigenschaften. Gegner sticheln zurück, in Sprechblasen im Kampf.
- **Spannung im Kampf:** Herzschlag und rote Vignette bei wenig Leben, Bildschirmwackeln bei Krits, Zeitlupe vor dem letzten Treffer.
- **Auftraggeber mit Geschichten:** Jeder Auftrag hat eine Person mit einem Anliegen, die sich nach dem Sieg bedankt.
  **Wirtin Berta** in der Taverne kommentiert Siege, Niederlagen, Serien und Pechsträhnen.
- **Siegesserien:** jeder weitere Sieg in Folge bringt +5 % Gold (bis +50 %).
- **Gegenstände mit Geschichte:** Legendäre Gegenstände tragen eigene Namen und eine Legende. Jeder Gegenstand merkt sich Fundort und Datum
  und zählt die gemeinsamen Siege; mit der Zeit steigt er auf (Erprobt → Bewährt → Veteran → Legende, je +3 % Werte).
- **Dein Buch:** eine Chronik der großen Momente (Geburt, legendäre Funde, Ränge, Turm-Etagen, Meilensteine) und die Unikat-Sammlung.

- **Balance:** Turmbosse werden pro Etage um 2,5 % stärker, Arena-Gegner und späte Monster wachsen mit – der Turm bleibt eine Herausforderung.
- Gespeichert wird im Browser (localStorage `gr-save-v1`, Sammlung `gr-codex-v1`).

## Updates
Nach Änderungen in `gluecksritter/` die Versionsnummer in `gluecksritter/sw.js` (derzeit `gluecksritter-v4`) erhöhen.
In der Browser-Konsole steht `window.__gr` für Tests bereit (Werte, Kampfsimulation, Gegenstände erzeugen).
