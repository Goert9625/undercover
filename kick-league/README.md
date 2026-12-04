# Kick League

Flick-Fußball fürs Handy. Eigene, installierbare App unter `…/kick-league/`
(eigenes Manifest und eigener Service Worker, getrennt von Undercover und dem Quiz).
Nach Änderungen an `index.html` die Versionsnummer in `sw.js` (`kickleague-v7`) erhöhen.

## Online gegen Freunde

1. **Online spielen → Raum erstellen → Los**.
2. **📤 Freund einladen**: Der Link öffnet bei deinem Freund das Spiel und verbindet ihn automatisch.
   Alternativ den Raum-Code durchgeben (**Raum beitreten**).

Wie die Verbindung zustande kommt:

- **Direktverbindung** (WebRTC über PeerJS), ganz ohne eigenen Server. PeerJS vermittelt nur den
  Kontakt und bringt STUN-/TURN-Server mit, damit es auch im Mobilfunknetz klappt.
  Die PeerJS-Bibliothek liegt der App bei (`peerjs.min.js`), ein CDN wird nur im Notfall benutzt.
- Bricht die Verbindung ab, wird das Spiel pausiert und automatisch wieder verbunden
  (bis zu 2 Minuten lang). Der Host versucht sich selbst immer wieder anzumelden, bis der Gast da ist.
- Oben rechts im Spiel steht der Ping.

- **Revanche**: Nach dem Spiel drückt einer „🔄 Revanche“, der andere sieht „✅ Revanche annehmen“.
  Sobald beide wollen, startet das nächste Spiel. Geht einer ins Menü, sieht der andere das.
- **Neu laden / App geschlossen**: Das laufende Spiel wird gemerkt. Wer die App innerhalb von
  knapp 2 Minuten wieder öffnet, bekommt „▶ Fortsetzen“ angeboten und landet im selben Spielstand.
  Das klappt für Host und Gast.
- **📊 Bilanz gegen Freunde** (unter „Online spielen“): Siege, Unentschieden, Niederlagen, Tore,
  Quote und Serien pro Gegner. Wird auf dem Gerät gespeichert und nach jedem Spiel angezeigt.

### Netcode

Der Host entscheidet, beide Seiten rechnen aber dieselbe Physik. Die Physik benutzt
nur `+ − × ÷` und `Math.sqrt` und rechnet deshalb in jedem Browser bitgenau gleich.

- Jeder Schuss, Anstoß, jedes Foul und jedes Zur-Ruhe-Kommen beginnt eine „Epoche“.
  Der Host schickt dazu den exakten Startzustand.
- Während sich etwas bewegt, schickt der Host etwa 10-mal pro Sekunde einen Kontrollstand.
  Weicht der Gast ab, springt er zu diesem Bild zurück und rechnet von dort neu (Rollback).
- Eigene Schüsse des Gastes starten sofort, ohne auf den Host zu warten. Die Bestätigung des Hosts
  ergibt genau dieselbe Bahn, deshalb ruckelt nichts.
- Der Host startet die Uhr erst, wenn der Gast im Spiel ist. Schüsse in letzter Sekunde zählen
  noch, auch bei langsamer Verbindung.

### Eigener Relay-Server (optional, standardmäßig aus)

```bash
cd server
npm install
node relay.js                      # ws://…:3002
CERT=fullchain.pem KEY=privkey.pem node relay.js   # wss:// (für https-Seiten nötig)
```

Nur nötig, falls die Direktverbindung in einem Netz nicht klappt. Im Spiel einmal
`index.html?server=wss://dein-server:3002` öffnen (`?server=off` schaltet ihn wieder ab). Die Adresse
wird auf dem Gerät gespeichert, dann wird Server und Direktverbindung gleichzeitig versucht. Der Server hält Räume nach einem Verbindungsabbruch 2 Minuten offen.

## 🎯 Trainingszentrum

12 feste Spielsituationen in vier Stufen (Grundlagen, Technik, Taktik, Meister): Elfmeter,
Weitschuss, Torwart, Bande, Mauer, Doppelpass, Konter … Rot spielt allein aufs obere Tor,
die blauen Verteidiger stehen nur im Weg. Fouls sind aus.

- Pro Übung gibt es „Par“ + 2 Schüsse. Tor mit Par-Schüssen = ★★★, einer mehr = ★★, sonst ★.
  Jeder neue Stern bringt 15 🪙.
- **💡 Tipp**: Die KI rechnet mit der echten Physik eine Lösung aus und zeichnet sie ein
  (bis zum gelben Punkt zurückziehen). Mit Tipp gibt es höchstens ★.
- Jede Übung wurde mit dem Löser geprüft: Alle sind in der Par-Anzahl lösbar.

## Bot-KI

Die KI simuliert ihre Schüsse mit genau derselben Physik wie das Spiel. Dazu gehören Pfosten,
Feldformen, die Anstoß-Sperre, Kapitäne und bewegliche Hindernisse.

- **Halbprofi/Profi/Weltklasse** probieren verschiedene Schussstärken aus, also auch Pässe und
  kontrollierte Ballannahmen. Fouls vermeiden sie.
- **Profi/Weltklasse** spielen auch Stellungsspiel: Sie stellen Scheiben in die Schusslinie vor
  das eigene Tor.
- **Profi/Weltklasse** schauen einen Zug voraus: Für die besten Züge wird der stärkste Konter des
  Gegners durchgerechnet. Züge, nach denen der Gegner ein Tor schießen kann, werden verworfen.
- **Weltklasse** probiert zusätzlich jeden Winkel durch, mit dem der Ball getroffen werden kann
  (mehrere Stärken), rechnet knappe Fehlschüsse noch einmal fein nach und schießt ohne Zielfehler
  mit exakt der berechneten Bahn.
- **Profi/Weltklasse** denken schon, während dein Schuss noch rollt: Die Physik ist exakt, also
  steht vorher fest, wo alles liegen bleibt. Wenn der Bot dran ist, schießt er nach etwa 1 Sekunde.
  Kommt es anders (Tor, Foul), rechnet er normal neu.
- Die Suche ist auf 8 ms pro Bild begrenzt (Weltklasse 12 ms), das Spiel läuft dabei flüssig weiter.

## Farben

Gleiche oder zu ähnliche Teamfarben (z. B. Rot/Orange) lassen sich nicht wählen; sie werden im
Auswahlfeld ausgegraut. Online bekommt der Gast automatisch eine andere Farbe, falls es doch passiert.
