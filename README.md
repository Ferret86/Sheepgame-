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

- Schafe haben Sichtkegel. Wer eine Leiche, einen Biss oder dich mit einer Leiche sieht, rennt zum Tor.
- Erreicht ein Schaf das Tor, kommt der Hütehund: Er räumt gefundene Leichen weg und jagt dich, wenn du **erkannt** bist.
- In der Kostümkiste wechselst du die Wolle und bist wieder unerkannt.
- Fallen (Bowle, Lautsprecher, Heuboden, Grill, Bienen) gelten als Unfälle: niemand verdächtigt dich.
- Gesehen werden beim Fallenstellen macht dich trotzdem verdächtig.
- Zu viele Flüchtlinge (siehe Level), und das Fest ist verloren.

## Das Leben der Schafe

- Jedes Schaf hat Bedürfnisse (Blase, Durst, Hunger, Gesellschaft, Spaß, Müdigkeit) und einen Charakter (Partylöwe, Plaudertasche, Vielfraß, Schluckspecht, Mauerblümchen, Frischluftfan).
- Schafe gehen aufs Klo, stellen sich an, waschen sich danach die Hände und rennen in der Not hinter einen Busch.
- Cliquen treffen sich zum Quatschen, Paare tanzen zusammen, Gedankenblasen zeigen, was sie vorhaben.
- Personal: Der DJ macht die Musik (Pause = Stille), der Barkeeper und der Grillmeister bedienen.
- Wer zu viel trinkt, torkelt und schläft irgendwann ein.
- Eine Leiche in der Klokabine bleibt versteckt, bis das nächste Schaf die Tür öffnet.
- Steht der Wolf nah an einem Schaf, zeigt die Leiste unter dem Spielfeld, wer es ist und was es vorhat.

## Aufbau

- `tools/build_levels.py`: erzeugt `js/levels.js` (Karten mit Räumen, Objekte, Klo-Schlangen). Nach Änderungen `python3 tools/build_levels.py` ausführen; das Skript prüft auch, ob Objekte richtig stehen.
- `js/levels.js`: generierte Level-Daten. Karten dürfen beliebig groß sein, die Kamera folgt dem Wolf.
- `js/sprites.js`: prozedurale Pixelart-Figuren mit Schattierung, drei Ansichten, Posen und Accessoires
- `js/art.js`: Kacheln, Wände, Möbel und Deko
- `js/audio.js`: Musik und Soundeffekte per WebAudio
- `js/game.js`: Spiellogik, Schaf-KI, Personal, Fallen, Hütehund
- `js/render.js`: Zeichnen, Licht, HUD, Bildschirme, Eingabe
