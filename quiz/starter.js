"use strict";
/* Fertige Fragenrunden zum Sofort-Losspielen (ohne KI).
   Werden beim ersten Start in die Bibliothek übernommen; gelöschte Runden lassen sich unter
   „Fertige Fragenrunden“ wieder hinzufügen. Format wie im Editor (siehe normQ in index.html). */
const STARTER_VERSION = 1;
const STARTER = (() => {
  const mc = (text, options, correct) => ({ type: "mc", text, options, correct });
  const map = (text, place, lat, lng, tol, sat) => ({ type: "map", text, place, lat, lng, tol, ...(sat ? { sat: true } : {}) });
  const yr = (text, answer, yrMin, yrMax) => ({ type: "yr", text, answer, yrMin, yrMax });
  const est = (text, answer, unit, tol) => ({ type: "est", text, answer, unit, tol });
  const buz = (text, sol) => ({ type: "buz", text, sol });
  const sets = [
    { key: "allg", title: "Allgemeinwissen", qs: [
      mc("Wie heißt die Hauptstadt von Australien?", ["Sydney", "Canberra", "Melbourne", "Perth"], 1),
      mc("Wie viele Bundesländer hat Deutschland?", ["14", "15", "17", "16"], 3),
      mc("Welches ist das größte Organ des Menschen?", ["Haut", "Leber", "Lunge", "Gehirn"], 0),
      mc("Welcher Planet ist der Sonne am nächsten?", ["Venus", "Mars", "Merkur", "Erde"], 2),
      mc("Wer malte die Mona Lisa?", ["Michelangelo", "Leonardo da Vinci", "Raffael", "Rembrandt"], 1),
      mc("Welches chemische Symbol hat Gold?", ["Go", "Gd", "Ag", "Au"], 3),
      mc("Wie viele Spieler einer Fußballmannschaft stehen gleichzeitig auf dem Feld?", ["11", "10", "12", "9"], 0),
      mc("Welches ist das größte Tier der Welt?", ["Afrikanischer Elefant", "Pottwal", "Blauwal", "Walhai"], 2),
      mc("In welcher Stadt steht das Kolosseum?", ["Athen", "Rom", "Neapel", "Istanbul"], 1),
      mc("Welche Farbe entsteht, wenn man Blau und Gelb mischt?", ["Lila", "Orange", "Braun", "Grün"], 3),
      mc("Welche Sprache spricht man in Brasilien?", ["Portugiesisch", "Spanisch", "Französisch", "Englisch"], 0),
      mc("Welcher Ozean ist der größte?", ["Atlantik", "Indischer Ozean", "Pazifik", "Arktischer Ozean"], 2),
      mc("Wer schrieb „Faust“?", ["Friedrich Schiller", "Johann Wolfgang von Goethe", "Gotthold Ephraim Lessing", "Heinrich Heine"], 1),
      mc("Wie viele Minuten hat ein Tag?", ["1240", "1460", "1440", "1340"], 2),
      mc("Welches Gas nehmen Pflanzen für die Photosynthese auf?", ["Sauerstoff", "Stickstoff", "Helium", "Kohlendioxid"], 3),
      mc("Wie viele Saiten hat eine normale Gitarre?", ["6", "5", "7", "4"], 0),
    ] },
    { key: "welt", title: "Wo liegt …? Welt", qs: [
      map("Wo steht der Eiffelturm?", "Eiffelturm, Paris", 48.8584, 2.2945, 50),
      map("Wo steht die Freiheitsstatue?", "Freiheitsstatue, New York", 40.6892, -74.0445, 100),
      map("Wo steht das Opernhaus von Sydney?", "Sydney Opera House", -33.8568, 151.2153, 150),
      map("Wo liegt Machu Picchu?", "Machu Picchu, Peru", -13.1631, -72.545, 200, true),
      map("Wo stehen die Pyramiden von Gizeh?", "Pyramiden von Gizeh, Ägypten", 29.9792, 31.1342, 100, true),
      map("Wo liegt Tokio?", "Tokio, Japan", 35.6762, 139.6503, 100),
      map("Wo liegt Kapstadt?", "Kapstadt, Südafrika", -33.9249, 18.4241, 150),
      map("Wo liegt der Mount Everest?", "Mount Everest", 27.9881, 86.925, 150, true),
      map("Wo steht die Christusstatue Cristo Redentor?", "Cristo Redentor, Rio de Janeiro", -22.9519, -43.2105, 150),
      map("Wo liegt Reykjavík?", "Reykjavík, Island", 64.1466, -21.9426, 150),
      map("Wo liegt der Rote Platz?", "Roter Platz, Moskau", 55.7539, 37.6208, 150),
      map("Wo steht das Taj Mahal?", "Taj Mahal, Agra (Indien)", 27.1751, 78.0421, 150),
      map("Wo liegt der Kilimandscharo?", "Kilimandscharo, Tansania", -3.0674, 37.3556, 150, true),
      map("Wo liegt New Orleans?", "New Orleans, USA", 29.9511, -90.0715, 150),
    ] },
    { key: "de", title: "Wo liegt …? Deutschland", qs: [
      map("Wo liegt die Zugspitze?", "Zugspitze", 47.4211, 10.9853, 25, true),
      map("Wo steht das Brandenburger Tor (das berühmte)?", "Brandenburger Tor, Berlin", 52.5163, 13.3777, 25),
      map("Wo steht der Kölner Dom?", "Kölner Dom", 50.9413, 6.9583, 25),
      map("Wo steht Schloss Neuschwanstein?", "Schloss Neuschwanstein", 47.5576, 10.7498, 25),
      map("Wo steht die Elbphilharmonie?", "Elbphilharmonie, Hamburg", 53.5413, 9.9841, 25),
      map("Wo liegt Leipzig?", "Leipzig", 51.3397, 12.3731, 25),
      map("Wo liegt Westerland auf Sylt?", "Westerland, Sylt", 54.9079, 8.3103, 25),
      map("Wo steht die Frauenkirche, die 2005 wieder geweiht wurde?", "Frauenkirche, Dresden", 51.0519, 13.7415, 25),
      map("Wo liegt Konstanz am Bodensee?", "Konstanz", 47.6779, 9.1732, 25),
      map("Wo liegt Frankfurt am Main?", "Frankfurt am Main", 50.1109, 8.6821, 25),
      map("Wo liegt Nürnberg?", "Nürnberg", 49.4521, 11.0767, 25),
      map("Wo liegt Kap Arkona auf Rügen?", "Kap Arkona, Rügen", 54.6797, 13.4325, 25, true),
    ] },
    { key: "wann", title: "Wann war das?", qs: [
      yr("Wann landeten die ersten Menschen auf dem Mond?", 1969, 1900, 2026),
      yr("Wann fiel die Berliner Mauer?", 1989, 1900, 2026),
      yr("In welchem Jahr wurde Deutschland wiedervereinigt?", 1990, 1900, 2026),
      yr("Wann erreichte Kolumbus Amerika?", 1492, 1000, 2026),
      yr("Wann sank die Titanic?", 1912, 1800, 2026),
      yr("Wann stellte Apple das erste iPhone vor?", 2007, 1980, 2026),
      yr("Wann begann der Erste Weltkrieg?", 1914, 1800, 2026),
      yr("Wann wurde die Bundesrepublik Deutschland gegründet?", 1949, 1900, 2026),
      yr("Seit wann gibt es den Euro als Bargeld?", 2002, 1980, 2026),
      yr("Wann veröffentlichte Martin Luther seine 95 Thesen?", 1517, 1000, 2026),
      yr("Wann wurde Deutschland in Brasilien Fußball-Weltmeister?", 2014, 1950, 2026),
      yr("Wann wurde die Bastille gestürmt (Beginn der Französischen Revolution)?", 1789, 1500, 2026),
      yr("Wann gelang den Brüdern Wright der erste Motorflug?", 1903, 1800, 2026),
      yr("Wann wurde Julius Caesar ermordet?", -44, -1000, 1000),
    ] },
    { key: "schaetzen", title: "Schätzen", qs: [
      est("Wie hoch ist die Zugspitze?", 2962, "m", 20),
      est("Wie viele Knochen hat ein erwachsener Mensch?", 206, "", 2),
      est("Wie weit ist der Mond im Durchschnitt von der Erde entfernt?", 384400, "km", 10000),
      est("Wie hoch ist der Mount Everest?", 8849, "m", 50),
      est("Wie viele Tasten hat ein normales Klavier?", 88, "", 0),
      est("Wie viele Länder gehören zur Europäischen Union?", 27, "", 0),
      est("Wie viele Sekunden hat eine Stunde?", 3600, "", 0),
      est("Wie lang ist ein Marathon?", 42.195, "km", 0.2),
      est("Wie viele Zähne hat ein Erwachsener mit Weisheitszähnen?", 32, "", 0),
      est("Wie schnell ist Schall in Luft (bei 20 °C)?", 343, "m/s", 5),
      est("Bei wie viel Grad Fahrenheit kocht Wasser auf Meereshöhe?", 212, "°F", 0),
      est("Wie viele Beine hat ein Insekt?", 6, "", 0),
    ] },
    { key: "buzzer", title: "Buzzer: Schnell gewusst", qs: [
      buz("Wie heißt die Hauptstadt von Kanada?", "Ottawa"),
      buz("Welches chemische Element hat das Symbol O?", "Sauerstoff"),
      buz("Wer war der erste Bundeskanzler der Bundesrepublik?", "Konrad Adenauer"),
      buz("Wie viele Beine hat eine Spinne?", "Acht"),
      buz("Wie heißt der kleinste Planet unseres Sonnensystems?", "Merkur"),
      buz("In welchem Land liegt Timbuktu?", "Mali"),
      buz("Wie heißt die Eule von Harry Potter?", "Hedwig"),
      buz("Welche Stadt nennt man „The Big Apple“?", "New York"),
      buz("Aus welchem Land kommt die Band ABBA?", "Schweden"),
      buz("Welches ist das schnellste Landtier?", "Gepard"),
      buz("Welches Tier ist das Wappentier der USA?", "Weißkopfseeadler"),
      buz("Wie heißt der längste Fluss der Welt (nach gängiger Angabe)?", "Nil"),
    ] },
  ];
  return sets.map(s => ({ id: "starter-" + s.key, title: s.title, starter: true,
    qs: s.qs.map((q, i) => ({ id: "st-" + s.key + "-" + (i + 1), pts: 10, time: 0, ...q })) }));
})();
