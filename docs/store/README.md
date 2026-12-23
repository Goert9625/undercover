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

## 2. Webadresse (Hosting) – wichtig

Die Android-App lädt das Spiel von einer Webadresse und speichert es dann offline.

**Die Seite muss also online bleiben.** Wenn du das GitHub-Repo auf privat stellst, ist GitHub Pages weg – und die App startet bei neuen Spielern nicht mehr.

Außerdem verlangt Google eine Datei direkt auf der Domain: `/.well-known/assetlinks.json`. Bei `goert9625.github.io/undercover/` geht das nicht, weil die Adresse in einem Unterordner liegt.

**Empfehlung: Cloudflare Pages (kostenlos)**

1. Auf pages.cloudflare.com ein kostenloses Konto anlegen und „Mit GitHub verbinden“ wählen. Das funktioniert auch mit einem **privaten** Repo.
2. Repo `undercover` wählen, Build-Befehl: leer lassen, Ausgabeordner: `spacejack`.
3. Projektname z. B. `lootorbit` → Adresse **https://lootorbit.pages.dev/**.

So bleibt dein Code privat auf GitHub, und das Spiel ist trotzdem erreichbar.

Hinweis: Was im Browser läuft, kann jeder technisch einsehen. Das ist bei allen Web-Spielen so.

## 3. Android-App erzeugen (PWABuilder)

1. https://www.pwabuilder.com öffnen und die Adresse eingeben: `https://lootorbit.pages.dev/`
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

- Die `assetlinks.json` aus der ZIP kommt in den Ordner `spacejack/.well-known/` (so dass sie unter `https://lootorbit.pages.dev/.well-known/assetlinks.json` erreichbar ist).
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
   - Datenschutzerklärung: `https://lootorbit.pages.dev/datenschutz.html`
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
