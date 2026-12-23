# LootOrbit im Google Play Store – Anleitung

Kostenlose Store-Version, ohne Werbung, ohne Käufe, ohne Mehrspieler und ohne Wiki-Link.

## 1. Was im Spiel schon vorbereitet ist

- **Store-Modus:** Wird das Spiel mit `?src=play` in der Adresse gestartet (oder aus der Android-App), merkt es sich das. Dann sind ausgeblendet:
  - Mehrspieler (Hauptmenü, Pause, Station, Taste T)
  - der Wiki-Link im Hauptmenü
- **Datenschutzerklärung:** `spacejack/datenschutz.html`
  - Vor dem Hochladen **`KONTAKT@BEISPIEL.DE` an beiden Stellen durch deine Spiel-E-Mail ersetzen.**
- **Store-Grafiken** (in diesem Ordner):
  - `screen-1-menu.png` … `screen-7-erkunden.png`: 7 Handy-Screenshots, 1080 × 1920 (empfohlene Reihenfolge: Kampf, Erkunden, Boss, Station, Karte, Guide, Menü)
  - `feature-graphic-1024x500.png`: Vorstellungsgrafik
  - App-Symbol 512 × 512: `spacejack/icons/icon-512.png`

## 2. Webadresse (Hosting) – GitHub mit zwei Repos

**Stand:** Öffentliche Version liegt im Repo `KlearStudio/lootorbit` → `https://klearstudio.github.io/lootorbit/`. Das Konto `goert9625` ist dort Mitarbeiter; Claude lädt neue Versionen direkt hoch. Für die App-Bestätigung (`.well-known/assetlinks.json`) kommt später ein zweites Repo `klearstudio.github.io` dazu. Die alte Adresse `goert9625.github.io/undercover/spacejack/` läuft parallel weiter.

Die Android-App lädt das Spiel von einer Webadresse und speichert es dann offline. **Die Seite muss also immer online bleiben.**

Aufteilung:
- **Privat:** `undercover` – Entwicklung, Tests, Wiki-Quellen, Anleitungen.
- **Öffentlich:** `SPIELNAME.github.io` im **neuen Spiel-Account** – nur das fertige Spiel, minifiziert (schwer lesbar). Wird bei jedem Update automatisch gefüllt.

Die Adresse ist dann `https://SPIELNAME.github.io/` (direkt auf der Domain). Deshalb klappt dort auch `/.well-known/assetlinks.json`.

**Schnellstart ohne Terminal (Spiel sofort online):**

1. Im neuen Konto ein **öffentliches** Repo anlegen, das **genau** `KONTONAME.github.io` heißt, und „Add a README file“ anhaken.
2. Die ZIP `LootOrbit-Webseite.zip` entpacken. Im Repo **Add file → Upload files** wählen und **den Inhalt** des entpackten Ordners hineinziehen (alle Dateien und Ordner, nicht den Ordner selbst) → „Commit changes“.
3. **Add file → Create new file**, Name `.nojekyll`, Inhalt leer lassen → „Commit changes“.
4. **Settings → Pages** → Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save.
5. Nach 1–2 Minuten läuft `https://KONTONAME.github.io/`.

So musst du bei jedem Update eine neue ZIP hochladen. Bequemer ist die automatische Übertragung:

**Automatische Updates (einmalig einrichten, ca. 15 Minuten):**

1. **Neuen GitHub-Account anlegen**, z. B. mit dem Namen `lootorbit` (falls frei). Am besten mit der Spiel-E-Mail.
2. Im neuen Account ein **öffentliches** Repo anlegen, das **genau** `lootorbit.github.io` heißt (Account-Name + `.github.io`).
3. **Schlüssel erzeugen** (am PC: Windows-Taste → „PowerShell“ öffnen, bzw. am Mac „Terminal“):
   `ssh-keygen -t ed25519 -C deploy -f lootorbit_deploy -N ""`
   Das ergibt zwei Dateien: `lootorbit_deploy` (privat) und `lootorbit_deploy.pub` (öffentlich).
4. Im **öffentlichen** Repo `lootorbit.github.io` → Settings → Deploy keys → „Add deploy key“:
   Inhalt von `lootorbit_deploy.pub` einfügen, **„Allow write access“ anhaken**.
5. Im **privaten** Repo `undercover` → Settings → Secrets and variables → Actions:
   - Reiter **Secrets** → „New repository secret“: Name `DEPLOY_KEY`, Inhalt der Datei `lootorbit_deploy` (ohne .pub).
   - Reiter **Variables** → „New repository variable“: Name `PAGES_REPO`, Wert `lootorbit/lootorbit.github.io`.
6. Im privaten Repo → Actions → „Öffentliche Spielversion“ → „Run workflow“. Nach ca. 1 Minute ist das Spiel im öffentlichen Repo.
7. Im öffentlichen Repo → Settings → Pages → Source: „Deploy from a branch“, Branch `main`, Ordner `/ (root)`. Nach ein paar Minuten läuft `https://klearstudio.github.io/lootorbit/`.
8. Erst **danach** `undercover` auf privat stellen (Settings → General → ganz unten „Change visibility“).

Ab dann wird das öffentliche Spiel bei jedem Update automatisch aktualisiert.

**Achtung, Spielstände:** Der Browser speichert Spielstände pro Adresse. Auf der neuen Adresse startet man deshalb leer. So nimmst du deinen Fortschritt mit: auf der alten Adresse Einstellungen → Sonstiges → „Spielstand übertragen“ → Code erstellen und kopieren; auf der neuen Adresse dasselbe Menü öffnen, Code einfügen, „Laden“.

Hinweis: Was im Browser läuft, kann man technisch immer herunterladen – bei jedem Web-Spiel. Durch das Minifizieren ist es aber kaum lesbar, und der Verlauf und alle Werkzeuge bleiben privat.

## 3. Android-App erzeugen (PWABuilder)

1. https://www.pwabuilder.com öffnen und die Adresse eingeben: `https://klearstudio.github.io/lootorbit/`
2. „Package for stores“ → **Android** → „Google Play“.
3. In den Optionen:
   - **Package ID:** z. B. `dev.lootorbit.game` (einmal festgelegt, nie mehr änderbar)
   - **App name:** LootOrbit
   - **Start URL:** `/?src=play` ← wichtig, damit Mehrspieler und Wiki ausgeblendet sind
   - **Display:** fullscreen
   - **Orientation:** portrait
   - **Signing key:** „Create new“ – **die heruntergeladene Schlüsseldatei und das Passwort gut aufbewahren!** Ohne sie kannst du nie wieder ein Update veröffentlichen.
4. Du bekommst eine ZIP mit `.aab` (für Google Play) und `assetlinks.json`.

## 4. Domain-Nachweis

- Die `assetlinks.json` aus der ZIP kommt im privaten Repo in den Ordner `spacejack/.well-known/`. Beim nächsten Update landet sie automatisch unter `https://lootorbit.github.io/.well-known/assetlinks.json`.
- **Wichtig:** Google Play signiert die App neu („Play App Signing“). Den SHA-256-Fingerabdruck aus der Play Console (Einrichtung → App-Signatur) musst du **zusätzlich** in die `assetlinks.json` eintragen.
  - Eine Vorlage mit zwei Einträgen liegt in diesem Ordner: `assetlinks.json`.
- Fehlt das, zeigt die App oben eine Browser-Adressleiste.

## 5. Google Play Console

1. Konto anlegen: https://play.google.com/console – „Für mich selbst“ (privat), **25 $ einmalig**, Ausweis-Bestätigung (nur für Google sichtbar).
2. **Entwicklername:** frei wählbar, z. B. „LootOrbit“. **Öffentliche E-Mail:** eine eigene Spiel-Adresse.
3. **Händlerstatus:** „Ich bin kein Händler“ – dann werden Adresse und Telefon nicht angezeigt.
4. App erstellen:
   - Name: LootOrbit
   - Sprache: Deutsch
   - Spiel
   - kostenlos
5. **App-Inhalte** ausfüllen:
   - Datenschutzerklärung: `https://lootorbit.github.io/datenschutz.html`
   - Werbung: **Nein**
   - App-Zugriff: keine Anmeldung nötig
   - Altersfreigabe-Fragebogen: Science-Fiction-Kampf gegen Raumschiffe, keine Gewalt gegen Menschen/Blut, keine Käufe, kein Chat
   - Zielgruppe: 13+ empfohlen (dann gelten keine strengen Kinder-Regeln)
   - Datensicherheit: **keine Daten erhoben, keine Daten geteilt**
6. **Geschlossener Test:**
   - mindestens **12 Tester** (Google-Konten von Familie/Freunden)
   - **14 Tage** am Stück
   - Erst danach kannst du die Freigabe für alle beantragen.
7. **Store-Eintrag:** Texte unten, Grafiken aus diesem Ordner.

## 6. Store-Texte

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

## 7. Später Geld verdienen – so geht's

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
