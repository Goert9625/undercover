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
Nach Änderungen an der App in `sw.js` die Versionsnummer (`undercover-v16`) und in `index.html` `APP_VERSION` erhöhen.

---

# Promi Quiz (`quiz/`)

Bilder raten mit Freunden, jeder am eigenen Handy. Erreichbar unter `…/quiz/` auf derselben Seite wie Undercover.
Es braucht **keinen eigenen Server**: Die Spielleitung und die Mitspieler verbinden sich direkt miteinander (WebRTC über PeerJS).
Für das erste Zusammenfinden wird der kostenlose öffentliche PeerJS-Vermittlungsdienst genutzt.

## Ablauf
1. **Quiz leiten** → Quiz anlegen → Bilder hineinziehen. Heißt die Datei `Helene_Fischer.jpg`, wird der Name automatisch erkannt.
   Alternativen sind mit „/“ möglich: `Christina Rusch / Shakira`.
2. **Spielen** → Zeit, Bildmodus (wird langsam scharf / unscharf / sofort scharf), Anzahl Bilder, Tempo-Bonus wählen → **Raum öffnen**.
3. Mitspieler scannen den QR-Code oder geben den 4-stelligen Raumcode unter **Mitspielen** ein.
4. Antworten werden automatisch bewertet: ganzer Name 10, Vor- oder Nachname 5, kleine Tippfehler und Umlaute werden verziehen.
   Die Spielleitung kann jede Bewertung mit einem Tipp ändern oder die Lösung korrigieren (wird im Quiz gespeichert).
5. Haben alle geantwortet, wird nach 3 Sekunden automatisch aufgelöst.

## Gut zu wissen
- Bilder und Quiz liegen nur im Browser der Spielleitung (IndexedDB). Über **Als Datei exportieren / Importieren** lassen sie sich auf ein anderes Gerät bringen oder weitergeben.
- Lädt die Spielleitung die Seite neu, geht es mit **Fortsetzen** weiter; die Handys der Mitspieler verbinden sich von selbst wieder.
- Die Bibliotheken liegen in `quiz/vendor/` (PeerJS 1.5.5, qrcode-generator 2.0.4, beide MIT) – kein CDN nötig.
- Test mit eigenem Vermittlungsserver: `npx peer --port 9000` und die Seite mit `?peer=localhost:9000` öffnen.
- Nach Änderungen in `quiz/sw.js` die Versionsnummer (`promiquiz-v1`) und in `quiz/index.html` `APP_VERSION` erhöhen.
