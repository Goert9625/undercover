# LootOrbit im Google Play Store – Anleitung

Kostenlose Store-Version: ohne Werbung, ohne Käufe, ohne Mehrspieler, ohne Wiki, ohne Freischaltcode (seit v432).

## Stand

| Schritt | Status |
|---|---|
| Store-Modus im Spiel (`?src=play` blendet Mehrspieler und Wiki aus) | ✅ fertig |
| Spielstand übertragen (Einstellungen → Sonstiges) | ✅ fertig |
| Öffentliche Spielseite `https://klearstudio.github.io/lootorbit/` | ✅ läuft |
| Android-Paket mit PWABuilder | ✅ erstellt |
| Bestätigungs-Repo `klearstudio.github.io` mit `assetlinks.json` | ✅ läuft, von Google bestätigt |
| Kontakt-E-Mail in der Datenschutzerklärung | ✅ klear-studio@mail.de |
| Play-Console-Konto, App angelegt, interner Test, Store-Grafiken (v433) | ✅ erledigt |
| Geschlossener Test mit 12 Testern über 14 Tage | ⏳ offen |
| Zugriff auf Produktion beantragen, öffentlicher Release | ⏳ nach dem Test |
| Zweiter Fingerabdruck (Play App Signing) in `assetlinks.json` | ✅ eingetragen |

## 1. Wo was liegt

| Was | Wo |
|---|---|
| Entwicklung, Tests, Anleitungen | Repo `Goert9625/undercover` |
| Alte Spieladresse (mit Wiki und Mehrspieler) | `https://goert9625.github.io/undercover/spacejack/` |
| Öffentliches Spiel (minifiziert, ohne Wiki) | Repo `KlearStudio/lootorbit` → `https://klearstudio.github.io/lootorbit/` |
| App-Bestätigung | Repo `KlearStudio/klearstudio.github.io` → `https://klearstudio.github.io/.well-known/assetlinks.json` |
| Store-Grafiken, `assetlinks.json` (Sicherung) | dieser Ordner `docs/store/` |

- Bei jedem Update für KlearStudio baut Claude mit `tools/build-public.mjs` die öffentliche Version (ohne Wiki, ohne Mehrspieler, ohne Code) und lädt sie nach `KlearStudio/lootorbit`.
- Die Konten sind gegenseitig als Mitarbeiter eingetragen: `KlearStudio` in `undercover` und `goert9625` in `lootorbit`.
- **Spielstände gelten pro Adresse.** Mitnehmen geht so: auf der alten Adresse Einstellungen → Sonstiges → „Spielstand übertragen“ → Code erstellen und kopieren. Auf der neuen Adresse dasselbe Menü öffnen, Code einfügen und „Laden“ tippen.
- Was im Browser läuft, kann man technisch immer herunterladen. Durch das Minifizieren ist es aber kaum lesbar. Verlauf und Werkzeuge bleiben in `undercover`.

## 2. Was im Spiel vorbereitet ist

- **Store-Modus:** Startet das Spiel mit `?src=play` oder aus der Android-App, merkt es sich das dauerhaft. Dann sind Mehrspieler (Hauptmenü, Pause, Station, Taste T) und der Wiki-Link ausgeblendet.
- **Datenschutzerklärung:** `https://klearstudio.github.io/lootorbit/datenschutz.html`
  - Vor dem Store-Start **`KONTAKT@BEISPIEL.DE` durch die Spiel-E-Mail ersetzen** (Claude Bescheid geben).
- **Store-Grafiken** in diesem Ordner:
  - `screen-1-abbau.png` … `screen-7-boss.png`: 7 Handy-Screenshots, 1080 × 1920, aktuelles Spiel ohne Tipps (v432): Meteoriten-Abbau, Kampf, Lackiererei, Station, Werft, Truhe, Boss.
  - `feature-graphic-1024x500.png`: Vorstellungsgrafik.
  - App-Symbol 512 × 512 für Google Play: `icon-play-512.png` (quadratisch, ohne durchsichtige Ecken – Google rundet selbst ab).

**Freischaltcode / Mehrspieler (seit v432 entfernt):**
- Die öffentliche Version (`klearstudio.github.io/lootorbit/` und Android-App) startet **ohne Code** und hat **keinen Mehrspieler** – auch kein Freischalten per Code. `peerjs.min.js` wird nicht mehr mitgeliefert.
- In der Play Console unter **App-Inhalte → App-Zugriff** daher „**Alle Funktionen sind ohne Einschränkungen verfügbar**“ wählen.
- Nur die Entwickler-Adresse `goert9625.github.io/undercover/spacejack/` braucht weiterhin einen Code.

## 3. Android-Paket (PWABuilder) – erledigt

So wurde es erstellt. Für ein neues Paket genauso vorgehen:

1. https://www.pwabuilder.com → `https://klearstudio.github.io/lootorbit/` → Start.
2. Package For Stores → **Android** → Generate Package.
3. Optionen:
   - **Package ID:** `io.github.klearstudio.lootorbit` (nie mehr änderbar)
   - **App name:** LootOrbit
   - **Start URL:** `/lootorbit/?src=play`
   - **Display:** fullscreen
   - **Signing key:** beim ersten Mal „Create new“, danach **immer den vorhandenen Schlüssel verwenden**
4. Die ZIP enthält `.aab` (für Google Play), `assetlinks.json` und den Signierschlüssel.

> ⚠️ **Schlüsseldatei (`.keystore`) und Passwörter doppelt sichern**, z. B. USB-Stick und Passwort-Manager. **Nicht** in ein Repo hochladen. Ohne sie kann man die App nie wieder aktualisieren.

Ein neues Paket braucht es nur, wenn sich Name, Symbol oder Einstellungen der App ändern. **Spiel-Updates kommen automatisch**, weil die App die Webseite lädt.

## 4. App-Bestätigung (`assetlinks.json`)

Damit die App ohne Browser-Adressleiste läuft, muss Android prüfen können, dass App und Webseite zusammengehören.

1. Im Konto KlearStudio ein **öffentliches** Repo `klearstudio.github.io` anlegen.
2. Claude legt dort `.well-known/assetlinks.json`, `.nojekyll` und eine Startseite an, die auf das Spiel weiterleitet.
3. Im Repo **Settings → Pages** → Branch `main`, Ordner `/ (root)` → Save.
4. Prüfen: `https://klearstudio.github.io/.well-known/assetlinks.json` zeigt die Datei.

**Zweiter Fingerabdruck:** Google Play signiert die App beim Hochladen neu. Nach dem ersten Hochladen steht in der Play Console unter **Testen und veröffentlichen → App-Integrität → App-Signatur** ein **SHA-256-Zertifikat-Fingerabdruck**. Diesen an Claude schicken, er kommt zusätzlich in die Datei. Fehlt er, zeigt die App aus dem Store oben eine Adressleiste.

## 5. Google Play Console

1. Konto anlegen: https://play.google.com/console – „Für mich selbst“, **25 $ einmalig**, Ausweis-Bestätigung (nur für Google sichtbar).
2. **Entwicklername:** `KlearStudio`. **Öffentliche E-Mail:** eine eigene Spiel-Adresse.
3. **Händlerstatus:** „Ich bin kein Händler“. Dann werden Adresse und Telefon nicht angezeigt.
4. App erstellen: Name LootOrbit, Sprache Deutsch, Spiel, kostenlos.
5. **App-Inhalte** ausfüllen:
   - Datenschutzerklärung: `https://klearstudio.github.io/lootorbit/datenschutz.html`
   - Werbung: **Nein**
   - App-Zugriff: „Alle Funktionen sind ohne Einschränkungen verfügbar“ (seit v432 kein Code mehr)
   - Altersfreigabe-Fragebogen: Science-Fiction-Kampf gegen Raumschiffe, keine Gewalt gegen Menschen, kein Blut, keine Käufe, kein Chat
   - Zielgruppe: 13+ empfohlen (dann gelten keine strengen Kinder-Regeln)
   - Datensicherheit: **keine Daten erhoben, keine Daten geteilt**
6. **Geschlossener Test:**
   - `.aab` unter Testen → Geschlossener Test hochladen.
   - Mindestens **12 Tester** (Google-Konten von Familie und Freunden), **14 Tage** am Stück.
   - Danach kann man die Freigabe für alle beantragen.
   - Jetzt auch den **zweiten Fingerabdruck** holen (Abschnitt 4).
7. **Store-Eintrag:** Texte unten, Grafiken aus diesem Ordner.

## 6. Updates

- **Spielinhalt:** Claude aktualisiert die Webseite. Die App holt sich die neue Version beim nächsten Start von selbst. Kein neues Hochladen im Store nötig.
- **App selbst** (Name, Symbol, Einstellungen): neues Paket mit PWABuilder, **mit dem vorhandenen Schlüssel**, und eine höhere Versionsnummer (Version code) eintragen.

## 7. Store-Texte

**App-Name (max. 30):**
LootOrbit

**Kurzbeschreibung (max. 80):**
Weltraum-Abenteuer: Rohstoffe abbauen, Stationen befreien, 20 Bosse besiegen.

**Vollständige Beschreibung:**

Starte mit einem kleinen Schiff an deiner Heimatstation – und fliege hinaus in ein riesiges, ringförmiges Universum mit 100 Sektoren.

🚀 **Erkunde das All**
Baue Meteoriten ab, lande auf Planeten, rette Aliens und entdecke treibende Wracks, Notrufe und fliegende Händler.

🛰️ **Befreie Stationen**
Besiege Wächter oder knacke Minispiele, besiedle die Station mit Aliens und mach sie zu deiner: mit Laden, Werft, Drohnen, Frachtern und Aufträgen.

⚔️ **Kämpfe und plündere**
In Fraktionsnebeln lauern Truppen mit neuen Waffen. Sammle Waffen, Module und Schiffsbauteile in fünf Seltenheitsstufen und rüste dein Schiff immer weiter auf.

👑 **20 gewaltige Sektor-Bosse**
Alle fünf Sektoren wartet ein eigener Boss mit Angriffsmustern, Schwachpunkt und zweiter Phase. Sie sind schwer – lerne ihre Muster und komm stärker zurück.

🛠️ **Dein eigenes Schiff**
Gestalte Rumpf, Flügel, Cockpit, Triebwerk und Farben im Hangar.

✨ **Fair und entspannt**
- Komplett kostenlos
- Keine Werbung
- Keine Käufe
- Kein Konto nötig
- Offline spielbar
- Dein Spielstand bleibt auf deinem Handy

## 8. Später Geld verdienen – so geht's

**Wichtig vorab:** Eine kostenlose App kann bei Google Play **nicht nachträglich kostenpflichtig** werden. Geld verdienen geht später nur über **In-App-Käufe** (oder Werbung). Das ist aber kein Nachteil, eher im Gegenteil.

**Woran du merkst, dass es sich lohnt:** In der Play Console siehst du Installationen, täglich aktive Spieler und wie viele nach 7 bzw. 30 Tagen noch spielen. Faustregel: Nur etwa 1–5 % der aktiven Spieler kaufen etwas.

**Was dann nötig wird:**

- Händlerstatus auf „Händler“ umstellen → **Name, Adresse, Telefon werden öffentlich** (oder eine kostenpflichtige Geschäftsadresse nutzen, ca. 5–20 €/Monat).
- Zahlungsprofil bei Google (Bankkonto, Steuerdaten).
- In Deutschland meist Gewerbeanmeldung (ca. 20–60 € einmalig), Einnahmen in die Steuererklärung (Kleinunternehmerregelung möglich). Google behält 15 % ein und führt in der EU die Mehrwertsteuer ab.
- Mehrspieler wieder einbauen? Dann Datenschutzerklärung erweitern.

**Mögliche Modelle (meine Reihenfolge):**

1. **Unterstützer-Paket / Kosmetik:**
   - Beispiele: besondere Lackierungen, Schiffsdesigns, ein Ehrentitel
   - Niemand verliert etwas, die Spieler bleiben freundlich gestimmt.
   - Gut für ein kleines Projekt.
2. **Vollversion ab Sektor 6:**
   - Bringt mehr Geld, aber wer schon weiter ist, muss Bestandsschutz bekommen.
   - Bewertungen können leiden, wenn plötzlich etwas gesperrt wird.
3. **Werbung:**
   - Bei dieser Art App (Web-App im Store) technisch umständlich.
   - Passt nicht zu „Keine Werbung“ in der Beschreibung.
   - Eher nicht.

Den Kauf selbst (Google Play Billing) kann ich dann ohne eigenen Server einbauen.
