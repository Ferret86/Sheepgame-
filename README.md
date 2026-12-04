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

## Aufbau

- `js/levels.js`: Karten, Objekte und Level-Einstellungen (neues Fest = neuer Eintrag in `LEVELS`). Karten dürfen beliebig groß sein, die Kamera folgt dem Wolf.
- `js/sprites.js`: humanoide Pixelart-Figuren (Köpfe/Rumpf als Zeichenketten, Arme und Beine je nach Pose)
- `js/audio.js`: Musik und Soundeffekte per WebAudio
- `js/game.js`: Spiellogik, KI, Rendering, Bildschirme
