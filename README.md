# Wolf im Schafspelz

Ein Stealth-Party-Spiel in Pixelart: Du bist ein Wolf, verkleidet als Partygast, und musst jedes Schaf auf dem Fest erledigen, ohne dass die anderen etwas merken.

## Starten

`index.html` im Browser öffnen. Kein Build, keine Abhängigkeiten.

## Steuerung

| Taste | Aktion |
| --- | --- |
| WASD / Pfeile | laufen |
| Leertaste | beißen |
| E | Leiche tragen / ablegen / verstecken, Fallen stellen, Verkleidung wechseln |
| V | Sichtkegel ein/aus |
| N | Minikarte ein/aus |
| M | Ton |
| P / Esc | Pause |

Auf Touch-Geräten erscheinen ein Stick und zwei Knöpfe.

## Regeln

- Schafe haben Sichtkegel. Wer eine Leiche, einen Biss oder dich mit einer Leiche sieht, rennt zu einem Ausgang.
- Jedes Fest hat mehrere Ausgänge (Tore, Treppenhaus, Notausgänge). Fliehende Schafe verteilen sich darauf, und wer den Wolf auf seinem Fluchtweg oder am Ausgang sieht, schlägt einen Haken und nimmt einen anderen. Am Tor zu lauern lohnt sich also nicht.
- Wird eine Leiche gefunden (oder flieht ein Schaf), kommt ein Spürhund (höchstens zwei gleichzeitig). Er schnüffelt an der Leiche, nimmt die Witterung auf und sucht dich: Er läuft die Spur ab und beschnüffelt Verstecke in der Nähe. Auf etwa zweieinhalb Kacheln riecht er dich, wenn du nicht versteckt bist.
- Verstecke für den Wolf: Schränke, Kisten, Klokabinen, Heuballen und Büsche (`E`). Versteckt bist du unsichtbar. Beschnüffelt der Hund dein Versteck, findet er dich vielleicht. Wer sich vor seinen Augen versteckt, wird sofort herausgezogen.
- Versteckte Leichen kann der Spürhund ebenfalls aufstöbern.
- Unfälle (Fallen) sind kein Mord: Dann schaut sich der Hund nur das Opfer an, bringt es weg und sucht nicht nach dir. Nur wenn er dich mit einer Leiche sieht oder du erkannt bist, wird er misstrauisch.
- In der Kostümkiste wechselst du die Wolle und bist wieder unerkannt.
- Fallen (Bowle, Lautsprecher, Heuboden, Grill, Bienen) gelten als Unfälle: niemand verdächtigt dich.
- Gesehen werden beim Fallenstellen macht dich trotzdem verdächtig.
- Zu viele Flüchtlinge (siehe Level), und das Fest ist verloren.

## Feste

1. **Scheunenparty**: Nacht in der alten Scheune mit Halle, Bar, Lounge, Heulager, WC und Küche.
2. **Grillfest am Teich**: Sonntagnachmittag auf der Weide mit Bühne, Limo-Stand, Toilettenwagen und Steg.
3. **Büro-Weihnachtsfeier**: 7. Stock der Wollmann AG mit Empfang und Aufzug (einziger Ausgang), Großraumbüro, Besprechungsraum hinter Glas, Chefbüro, Teeküche, WC, Serverraum, Lager, Kantine mit Tanzfläche und Dachterrasse. Fallen: Server kurzschließen (Stromausfall auf der Etage), Kopierer überhitzen, Heizpilz, Wasserspender und Kaffee vergiften, Snackautomat ankippen. Verstecke: unter Schreibtischen, in Kartons und im Putzschrank.

## Das Leben der Schafe

- Jedes Schaf hat Bedürfnisse (Blase, Durst, Hunger, Gesellschaft, Spaß, Müdigkeit) und einen Charakter (Partylöwe, Plaudertasche, Vielfraß, Schluckspecht, Mauerblümchen, Frischluftfan).
- Schafe gehen aufs Klo, stellen sich an, waschen sich danach die Hände und rennen in der Not hinter einen Busch.
- Cliquen treffen sich zum Quatschen, Paare tanzen zusammen, Gedankenblasen zeigen, was sie vorhaben.
- Personal: Der DJ macht die Musik (Pause = Stille), der Barkeeper und der Grillmeister bedienen.
- Wer zu viel trinkt, torkelt und schläft irgendwann ein.
- Zeitvertreib: Darts, Tischkicker, Spielautomat, Klavier, Schaukel, Angeln am Steg, Hufeisenwerfen, Federball, Picknickdecken und Marshmallows am Lagerfeuer. Schaukelseil und Steg lassen sich ansägen.
- Eine Leiche in der Klokabine bleibt versteckt, bis das nächste Schaf die Tür öffnet.
- Steht der Wolf nah an einem Schaf, zeigt die Leiste unter dem Spielfeld, wer es ist und was es vorhat.

## Aufbau

- `tools/build_levels.py`: erzeugt `js/levels.js` (Karten mit Räumen, Objekte, Klo-Schlangen). Nach Änderungen `python3 tools/build_levels.py` ausführen; das Skript prüft auch, ob Objekte richtig stehen.
- `js/levels.js`: generierte Level-Daten. Karten dürfen beliebig groß sein, die Kamera folgt dem Wolf.
- `js/sprites.js`: prozedurale Pixelart-Figuren mit Schattierung, drei Ansichten, Posen und Accessoires
- `js/art.js`: Kacheln, Wände, Möbel und Deko
- `js/art2.js`: Spielsachen der Schafe und Verstecke des Wolfs
- `js/audio.js`: Musik und Soundeffekte per WebAudio
- `js/game.js`: Spiellogik, Schaf-KI, Personal, Fallen, Spürhunde
- `js/render.js`: Zeichnen, Licht, HUD, Bildschirme, Eingabe
