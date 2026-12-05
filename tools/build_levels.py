#!/usr/bin/env python3
"""Erzeugt js/levels.js. Karten werden hier mit Rechtecken gebaut und als ASCII ausgegeben,
damit Maße und Objektpositionen garantiert stimmen. Aufruf: python3 tools/build_levels.py"""
import json, math, os

def grid(w, h, ch): return [[ch] * w for _ in range(h)]
def rect(g, x, y, w, h, ch):
    for j in range(y, y + h):
        for i in range(x, x + w): g[j][i] = ch
def border(g, x, y, w, h, ch):
    for i in range(x, x + w): g[y][i] = ch; g[y + h - 1][i] = ch
    for j in range(y, y + h): g[j][x] = ch; g[j][x + w - 1] = ch
def ellipse(g, cx, cy, rx, ry, ch):
    for j in range(len(g)):
        for i in range(len(g[0])):
            if ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1: g[j][i] = ch
def put(g, pts, ch):
    for x, y in pts: g[y][x] = ch

WALKABLE = set('.bchd,p=Dol')
WALL_MOUNT = {'switch', 'shelf', 'mirror', 'fireplace', 'poster', 'books', 'window', 'dart', 'whiteboard'}

def check(name, g, objs, extra):
    errs = []
    for o in objs:
        for dy in range(o.get('h', 1)):
            for dx in range(o.get('w', 1)):
                c = g[o['y'] + dy][o['x'] + dx]
                ok = c in WALKABLE and c != 'D'
                if o['type'] in WALL_MOUNT: ok = c in '#W'
                if o['type'] == 'hive': ok = c == 'T'
                if o['type'] == 'disco': ok = True
                if o['type'] == 'jetty': ok = c in '~,'
                if not ok: errs.append(f"{o['type']} at {o['x']+dx},{o['y']+dy} on '{c}'")
    for x, y in extra.get('chat', []):
        if g[y][x] not in WALKABLE: errs.append(f"chat {x},{y} on '{g[y][x]}'")
    for k in ('start', 'gate'):
        x, y = extra[k]
        if g[y][x] not in WALKABLE: errs.append(f"{k} on '{g[y][x]}'")
    for x, y in extra['gates']:
        if g[y][x] != '=': errs.append(f"gate {x},{y} is '{g[y][x]}', not '='")
    # Erreichbarkeit: jede begehbare Kachel muss vom Start aus erreichbar sein (Möbel blockieren)
    solid = {(o['x'] + dx, o['y'] + dy) for o in objs if o['type'] not in WALL_MOUNT | {'disco', 'rug', 'jetty', 'swing', 'blanket'}
             for dy in range(o.get('h', 1)) for dx in range(o.get('w', 1))}
    walk = lambda x, y: 0 <= y < len(g) and 0 <= x < len(g[0]) and g[y][x] in WALKABLE and (x, y) not in solid
    seen, todo = {tuple(extra['start'])}, [tuple(extra['start'])]
    while todo:
        x, y = todo.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if walk(nx, ny) and (nx, ny) not in seen: seen.add((nx, ny)); todo.append((nx, ny))
    lost = [(x, y) for y in range(len(g)) for x in range(len(g[0])) if walk(x, y) and (x, y) not in seen]
    if lost: errs.append(f"{len(lost)} unerreichbare Kacheln, z. B. {lost[:6]}")
    if errs: raise SystemExit(name + ':\n  ' + '\n  '.join(errs))

# ---------------- Level 1: Scheunenparty ----------------
g = grid(48, 34, ',')
border(g, 0, 0, 48, 34, 'f')
rect(g, 0, 0, 32, 22, '#')
rect(g, 1, 1, 20, 12, '.')        # Festsaal
rect(g, 22, 1, 9, 8, '.')         # Bar
rect(g, 22, 10, 9, 5, 'c')        # Lounge
rect(g, 22, 16, 9, 5, 'h')        # Heulager
rect(g, 1, 14, 8, 7, 'b')         # WC
rect(g, 10, 14, 2, 7, '.')        # Flur
rect(g, 13, 14, 8, 7, 'b')        # Küche
rect(g, 6, 4, 10, 5, 'd')         # Tanzfläche
put(g, [(21, 5), (21, 6), (6, 13), (10, 13), (11, 13), (12, 17), (10, 21), (11, 21),
        (23, 9), (24, 15), (31, 18), (31, 3), (19, 21)], 'D')
put(g, [(3, 0), (8, 0), (13, 0), (18, 0), (25, 0), (29, 0), (3, 21), (6, 21), (15, 21), (24, 21), (28, 21)], 'W')
ellipse(g, 5, 29, 3.6, 2.3, '~')
rect(g, 10, 22, 2, 3, 'p'); rect(g, 10, 24, 32, 1, 'p'); rect(g, 40, 24, 2, 9, 'p')
rect(g, 32, 3, 6, 1, 'p'); rect(g, 37, 3, 1, 21, 'p'); rect(g, 19, 22, 1, 2, 'p'); rect(g, 32, 18, 5, 1, 'p')
put(g, [(40, 33), (41, 33), (0, 25), (0, 26), (47, 11), (47, 12), (42, 0), (43, 0)], '=')
put(g, [(34, 1), (46, 5), (44, 20), (34, 26), (2, 24), (13, 31), (21, 28), (29, 32), (46, 27), (24, 26), (17, 23)], 'T')

L1_objs = [
    dict(type='dj', x=10, y=2, w=2), dict(type='speaker', x=5, y=2), dict(type='speaker', x=16, y=2),
    dict(type='disco', x=10, y=6), dict(type='switch', x=0, y=10), dict(type='poster', x=6, y=0),
    dict(type='poster', x=15, y=0), dict(type='plant', x=1, y=1), dict(type='plant', x=20, y=1),
    dict(type='punch', x=2, y=4), dict(type='buffet', x=2, y=9, w=3), dict(type='table', x=3, y=6),
    dict(type='table', x=18, y=7), dict(type='bench', x=17, y=11, w=3), dict(type='hay', x=1, y=12),
    # Bar
    dict(type='shelf', x=23, y=0, w=2), dict(type='shelf', x=26, y=0, w=3), dict(type='bar', x=23, y=3, w=6),
    dict(type='table', x=24, y=6), dict(type='table', x=28, y=6), dict(type='plant', x=30, y=8),
    # Lounge
    dict(type='fireplace', x=27, y=9, w=2), dict(type='books', x=29, y=9), dict(type='sofa', x=25, y=13, w=3, face='up'),
    dict(type='sofa', x=29, y=11, w=2, face='down'), dict(type='plant', x=30, y=14), dict(type='rug', x=26, y=11),
    # Heulager
    dict(type='hay', x=22, y=16), dict(type='hay', x=30, y=16), dict(type='hay', x=30, y=20), dict(type='hay', x=22, y=20),
    dict(type='lever', x=25, y=16, zone=[27, 18, 3, 2]), dict(type='chest', x=28, y=16),
    # WC
    dict(type='stall', x=2, y=14), dict(type='stall', x=3, y=14), dict(type='stall', x=4, y=14),
    dict(type='sink', x=7, y=14), dict(type='sink', x=8, y=14), dict(type='mirror', x=7, y=13), dict(type='mirror', x=8, y=13),
    dict(type='bin', x=8, y=20),
    # Flur & Küche
    dict(type='coatrack', x=11, y=14), dict(type='chest', x=11, y=19),
    dict(type='fridge', x=13, y=14), dict(type='stove', x=15, y=14), dict(type='kcounter', x=16, y=14, w=3),
    dict(type='table', x=16, y=17, w=2), dict(type='bin', x=20, y=20),
    # Draußen
    dict(type='loo', x=45, y=2), dict(type='ptable', x=40, y=6, w=2), dict(type='ptable', x=40, y=11, w=2),
    dict(type='bonfire', x=33, y=12), dict(type='grill', x=43, y=16), dict(type='trough', x=33, y=15, w=2),
    dict(type='lamp', x=39, y=3), dict(type='lamp', x=44, y=9), dict(type='lamp', x=36, y=22), dict(type='lamp', x=12, y=26),
    dict(type='lamp', x=26, y=23), dict(type='lamp', x=43, y=26),
    dict(type='bush', x=46, y=15), dict(type='bush', x=31, y=28), dict(type='bush', x=26, y=30), dict(type='bush', x=45, y=31),
    dict(type='bush', x=15, y=28), dict(type='bush', x=33, y=6), dict(type='chest', x=46, y=8),
    dict(type='bench', x=7, y=26, w=2, face='down'),
    # Zeitvertreib
    dict(type='dart', x=30, y=0), dict(type='kicker', x=18, y=4, w=2), dict(type='arcade', x=22, y=1),
    dict(type='piano', x=28, y=13, w=2), dict(type='swing', x=24, y=18), dict(type='shoe', x=45, y=22),
    dict(type='jetty', x=7, y=29, w=2),
    # Verstecke für den Wolf
    dict(type='wardrobe', x=1, y=6), dict(type='wardrobe', x=13, y=20), dict(type='wardrobe', x=22, y=14),
    dict(type='crate', x=23, y=20), dict(type='crate', x=34, y=20), dict(type='crate', x=45, y=24), dict(type='crate', x=18, y=22),
]
L1 = dict(
    name='Scheunenparty', sub='Samstagnacht in der alten Scheune', night=True,
    desc='Die Herde feiert in der alten Scheune: DJ Wollmaus legt auf, an der Bar wird gezapft, und vor dem Klo steht wie immer eine Schlange. Keiner ahnt, dass unter einem der Wollmäntel Reißzähne stecken.',
    tips=['Ohne DJ keine Musik: Wenn er pausiert oder verschwindet, verlassen alle die Tanzfläche.',
          'Wer in einer Klokabine erledigt wird, bleibt dort sitzen, bis der Nächste die Tür öffnet.',
          'Betrunkene Schafe schlafen irgendwann ein. Schlafende sehen nichts.',
          'Draußen ist es dunkel: Abseits der Laternen sehen Schafe nur ein paar Schritte weit.',
          'Wird eine Leiche gefunden, kommt ein Spürhund. Versteck dich in Schränken, Kisten, Heu oder Büschen, aber nie vor seinen Augen.',
          'Angesägte Schaukelseile und Stege sehen aus wie Unfälle.'],
    music=True, bpm=124, sheep=22, maxEscape=3, start=[20, 11], gate=[40, 33], gates=[[40, 33], [0, 25], [47, 11], [42, 0]],
    garlands=[[38, 4, 43, 4], [38, 9, 43, 9], [2, 1, 19, 1]],
    chat=[[2, 2], [4, 11], [8, 10], [13, 10], [19, 9], [16, 11], [25, 7], [29, 4],
          [23, 12], [24, 11], [27, 10], [28, 10], [27, 18], [28, 19], [29, 18], [26, 17],
          [10, 16], [11, 17], [34, 4], [35, 4], [44, 13], [45, 13], [38, 19], [39, 19],
          [30, 25], [31, 25], [20, 27], [9, 31], [3, 26], [44, 29], [33, 9], [34, 9]],
    queue=[[2, 17], [3, 18], [4, 18], [5, 17]],
)
check('L1', g, L1_objs, L1)
L1['map'] = [''.join(r) for r in g]; L1['objects'] = L1_objs

# ---------------- Level 2: Grillfest ----------------
g = grid(46, 30, ',')
border(g, 0, 0, 46, 30, 'T')
ellipse(g, 23, 9, 7.5, 4.3, '~')
rect(g, 22, 15, 2, 15, 'p'); put(g, [(22, 29), (23, 29), (0, 14), (0, 15), (45, 14), (45, 15), (22, 0), (23, 0)], '=')
rect(g, 5, 15, 36, 1, 'p'); rect(g, 5, 7, 1, 8, 'p'); rect(g, 40, 8, 1, 7, 'p')
rect(g, 5, 3, 6, 3, 'd')
rect(g, 1, 18, 8, 6, '#'); rect(g, 2, 19, 6, 4, 'b'); put(g, [(5, 23)], 'D'); put(g, [(3, 18), (6, 18)], 'W')
rect(g, 5, 24, 1, 1, 'p'); rect(g, 5, 16, 1, 2, 'p')
put(g, [(3, 11), (13, 10), (34, 11), (28, 21), (11, 26), (41, 24), (17, 27), (36, 6), (43, 17), (1, 1), (44, 2), (30, 27)], 'T')
L2_objs = [
    dict(type='dj', x=7, y=2, w=2), dict(type='speaker', x=4, y=2, label='Box überlasten'), dict(type='speaker', x=11, y=2, label='Box überlasten'),
    dict(type='grill', x=15, y=20, staffed=True), dict(type='bar', x=33, y=20, w=2, poison=True, label='Limo vergiften', drink='lemon'),
    dict(type='buffet', x=31, y=4, w=3), dict(type='chest', x=43, y=2), dict(type='chest', x=3, y=26),
    dict(type='bush', x=9, y=12), dict(type='bush', x=18, y=25), dict(type='bush', x=42, y=12), dict(type='bush', x=27, y=26),
    dict(type='bush', x=2, y=8), dict(type='bush', x=37, y=27),
    dict(type='stall', x=2, y=19), dict(type='stall', x=3, y=19), dict(type='stall', x=4, y=19), dict(type='sink', x=7, y=19),
    dict(type='hive', x=34, y=11), dict(type='hive', x=13, y=10),
    dict(type='ptable', x=26, y=17, w=2), dict(type='ptable', x=29, y=24, w=2), dict(type='ptable', x=10, y=21, w=2),
    dict(type='bench', x=17, y=4, w=2, face='down'), dict(type='bench', x=27, y=4, w=2, face='down'),
    dict(type='plant', x=7, y=22),
    # Zeitvertreib
    dict(type='jetty', x=23, y=12, h=2), dict(type='swing', x=28, y=22), dict(type='net', x=36, y=17),
    dict(type='shoe', x=42, y=21), dict(type='blanket', x=8, y=9, w=2), dict(type='blanket', x=35, y=14, w=2),
    dict(type='blanket', x=15, y=12, w=2),
    # Verstecke für den Wolf
    dict(type='crate', x=12, y=19), dict(type='crate', x=38, y=3), dict(type='crate', x=2, y=14), dict(type='crate', x=31, y=21),
]
L2 = dict(
    name='Grillfest am Teich', sub='Sonntagnachmittag auf der großen Weide', night=False,
    desc='Maiskolben vom Grill, Limo vom Stand und eine Bühne direkt am Teich. Hier wird nicht nur gefeiert, hier wird geplaudert, gepicknickt und am Toilettenwagen angestanden.',
    tips=['Der Gasgrill ist ein Pulverfass, und der Grillmeister steht direkt dahinter.',
          'Vergiftete Limo wird vom Standbetreiber ganz freundlich ausgeschenkt.',
          'Unter den Bienenstöcken wird gern geplaudert. Die Bienen mögen das nicht.',
          'Am Steg wird geangelt, unter der Eiche geschaukelt. Beides lässt sich ansägen.',
          'Spürhunde riechen dich auf ein paar Schritte. Kisten, Büsche und der Toilettenwagen sind deine Verstecke.'],
    music=True, bpm=112, sheep=22, maxEscape=4, start=[22, 26], gate=[22, 29], gates=[[22, 29], [0, 15], [45, 15], [22, 0]],
    garlands=[[4, 1, 12, 1]],
    chat=[[12, 11], [13, 11], [14, 11], [33, 12], [34, 12], [35, 12], [15, 7], [31, 8], [19, 13],
          [27, 13], [10, 18], [10, 19], [37, 25], [38, 26], [40, 20], [5, 27], [6, 27], [37, 9], [38, 9],
          [9, 7], [10, 7], [20, 21], [21, 22]],
    queue=[[3, 22], [4, 22], [6, 22], [7, 21]],
)
check('L2', g, L2_objs, L2)
L2['map'] = [''.join(r) for r in g]; L2['objects'] = L2_objs

# ---------------- Level 3: Büro-Weihnachtsfeier ----------------
# Kacheln extra: o Büroteppich  l Terrassenplatten  r Geländer  G Glaswand  = Aufzug (Ausgang)
g = grid(50, 34, '#')
rect(g, 1, 1, 8, 7, 'o')          # Empfang mit Aufzug
rect(g, 10, 1, 24, 11, 'o')       # Großraumbüro
rect(g, 35, 1, 14, 7, 'o')        # Besprechungsraum (Glaswand)
rect(g, 35, 9, 14, 7, 'c')        # Chefbüro
rect(g, 35, 17, 14, 10, 'b')      # Teeküche
rect(g, 1, 9, 8, 7, 'b')          # WC
rect(g, 1, 17, 8, 4, 'o')         # Serverraum
rect(g, 1, 22, 8, 5, 'o')         # Lager / Kopierraum
rect(g, 10, 13, 24, 14, 'o')      # Kantine / Eventfläche
rect(g, 13, 16, 8, 5, 'd')        # Tanzfläche
rect(g, 1, 28, 48, 5, 'l')        # Dachterrasse
rect(g, 0, 33, 50, 1, 'r'); rect(g, 0, 28, 1, 5, 'r'); rect(g, 49, 28, 1, 5, 'r')
rect(g, 34, 1, 1, 7, 'G')
put(g, [(4, 0), (5, 0), (26, 0), (49, 22), (49, 30)], '=')
put(g, [(9, 4), (9, 13), (9, 18), (9, 24), (15, 12), (16, 12), (27, 12), (28, 12), (34, 4), (34, 13), (34, 21),
        (20, 27), (21, 27), (41, 27)], 'D')
put(g, [(12, 0), (16, 0), (20, 0), (24, 0), (28, 0), (32, 0), (38, 0), (45, 0),
        (13, 27), (17, 27), (25, 27), (30, 27), (37, 27), (45, 27)], 'W')

L3_objs = [
    # Empfang
    dict(type='desk', x=2, y=3, w=3), dict(type='plant', x=1, y=1), dict(type='plant', x=8, y=1),
    dict(type='sofa', x=6, y=7, w=2, face='up'), dict(type='coatrack', x=1, y=7),
    # Großraumbüro
    dict(type='desk', x=11, y=3, w=2), dict(type='desk', x=14, y=3, w=2), dict(type='desk', x=17, y=3, w=2),
    dict(type='desk', x=24, y=3, w=2), dict(type='desk', x=27, y=3, w=2), dict(type='desk', x=30, y=3, w=2),
    dict(type='desk', x=11, y=7, w=2), dict(type='desk', x=14, y=7, w=2), dict(type='desk', x=17, y=7, w=2),
    dict(type='desk', x=24, y=7, w=2), dict(type='desk', x=27, y=7, w=2), dict(type='desk', x=30, y=7, w=2),
    dict(type='copier', x=21, y=1), dict(type='cooler', x=23, y=1), dict(type='plant', x=10, y=1), dict(type='plant', x=33, y=1),
    dict(type='plant', x=33, y=11), dict(type='bin', x=10, y=11), dict(type='poster', x=14, y=0), dict(type='poster', x=30, y=0),
    # Besprechungsraum
    dict(type='mtable', x=39, y=3, w=5, h=2), dict(type='whiteboard', x=41, y=0), dict(type='plant', x=48, y=1), dict(type='plant', x=35, y=7),
    # Chefbüro
    dict(type='desk', x=43, y=10, w=3, boss=True), dict(type='books', x=37, y=8), dict(type='books', x=38, y=8),
    dict(type='sofa', x=37, y=14, w=3, face='up'), dict(type='plant', x=48, y=9), dict(type='plant', x=48, y=15),
    dict(type='wardrobe', x=36, y=9), dict(type='rug', x=41, y=13),
    # Teeküche
    dict(type='fridge', x=36, y=17), dict(type='kcounter', x=37, y=17, w=3), dict(type='coffee', x=40, y=17),
    dict(type='vending', x=42, y=17), dict(type='table', x=39, y=21, w=2), dict(type='table', x=44, y=24), dict(type='cooler', x=46, y=17), dict(type='plant', x=48, y=17), dict(type='plant', x=35, y=26), dict(type='bin', x=48, y=26),
    # WC
    dict(type='stall', x=2, y=9), dict(type='stall', x=3, y=9), dict(type='stall', x=4, y=9),
    dict(type='sink', x=6, y=9), dict(type='sink', x=7, y=9), dict(type='mirror', x=6, y=8), dict(type='mirror', x=7, y=8), dict(type='bin', x=8, y=15),
    # Serverraum & Lager
    dict(type='server', x=2, y=17), dict(type='server', x=3, y=17), dict(type='server', x=4, y=17), dict(type='wardrobe', x=1, y=20, skin='locker'),
    dict(type='crate', x=1, y=22, skin='box'), dict(type='crate', x=2, y=22, skin='box'), dict(type='crate', x=1, y=26, skin='box'),
    dict(type='crate', x=5, y=22, skin='box'), dict(type='copier', x=7, y=22), dict(type='switch', x=0, y=24), dict(type='chest', x=4, y=26),
    # Kantine / Party
    dict(type='dj', x=15, y=14, w=2), dict(type='speaker', x=12, y=14), dict(type='speaker', x=20, y=14), dict(type='disco', x=16, y=18),
    dict(type='bar', x=25, y=15, w=5), dict(type='xtree', x=32, y=18), dict(type='pingpong', x=28, y=22, w=2),
    dict(type='buffet', x=11, y=24, w=3), dict(type='punch', x=15, y=24), dict(type='table', x=23, y=19), dict(type='table', x=19, y=24),
    dict(type='sofa', x=31, y=25, w=2, face='up'), dict(type='plant', x=33, y=16), dict(type='plant', x=10, y=26), dict(type='bin', x=33, y=26),
    # Dachterrasse
    dict(type='heater', x=5, y=29), dict(type='heater', x=34, y=29), dict(type='bench', x=8, y=31, w=3, face='up'),
    dict(type='bench', x=28, y=31, w=3, face='up'), dict(type='plant', x=1, y=28), dict(type='plant', x=48, y=28), dict(type='plant', x=16, y=28),
    dict(type='bush', x=12, y=32), dict(type='bush', x=40, y=32), dict(type='bush', x=46, y=31),
    dict(type='lamp', x=11, y=28), dict(type='lamp', x=30, y=28), dict(type='lamp', x=44, y=29),
]
L3 = dict(
    name='Büro-Weihnachtsfeier', sub='Freitagabend im 7. Stock der Wollmann AG', night=True, theme='office',
    desc='Die Wollmann AG feiert Weihnachten: Die Schreibtische sind verlassen, in der Kantine legt DJ Wollmaus auf, und auf der Dachterrasse wärmt man sich am Heizpilz. Raus geht es über den Aufzug, das Treppenhaus oder die Notausgänge.',
    tips=['Der Serverraum ist ein Stromkasten: Ein Kurzschluss trifft jeden in der Nähe und legt das Licht auf der ganzen Etage lahm.',
          'Wasserspender und Kaffeemaschine lassen sich vergiften, der Snackautomat lässt sich ankippen.',
          'Unter Schreibtischen, in Kartons und im Putzschrank kannst du dich verstecken.',
          'Fliehende Schafe nehmen den Aufzug, das Treppenhaus oder die Notausgänge in der Küche und auf der Terrasse.'],
    music=True, bpm=118, sheep=24, maxEscape=3, start=[6, 4], gate=[4, 0], gates=[[4, 0], [26, 0], [49, 22], [49, 30]],
    garlands=[[10, 13, 33, 13], [10, 1, 33, 1], [1, 28, 48, 28]],
    chat=[[2, 5], [3, 6], [6, 2], [7, 3], [20, 5], [21, 6], [22, 9], [21, 10], [12, 10], [32, 5],
          [37, 3], [37, 4], [45, 3], [46, 4], [40, 13], [42, 14], [38, 23], [39, 23], [43, 24], [45, 24], [44, 25],
          [23, 23], [24, 24], [11, 15], [11, 16], [30, 19], [31, 20], [22, 26], [27, 25],
          [23, 30], [24, 30], [38, 30], [39, 29], [17, 31], [18, 30], [3, 31], [44, 32]],
    queue=[[2, 12], [3, 13], [4, 13], [5, 12]],
)
check('L3', g, L3_objs, L3)
L3['map'] = [''.join(r) for r in g]; L3['objects'] = L3_objs

def js(level):
    out = ['  {']
    for k, v in level.items():
        if k == 'map':
            out.append('    map: [')
            out += [f"      '{r}'," for r in v]
            out.append('    ],')
        elif k == 'objects':
            out.append('    objects: [')
            out += ['      ' + json.dumps(o, ensure_ascii=False) + ',' for o in v]
            out.append('    ],')
        else:
            out.append(f'    {k}: {json.dumps(v, ensure_ascii=False)},')
    out.append('  },')
    return '\n'.join(out)

here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, '..', 'js', 'levels.js'), 'w') as f:
    f.write("""// Automatisch erzeugt von tools/build_levels.py – dort bearbeiten.
// Kacheln (16px): # Wand  W Fenster  D Tür  . Holz  b Fliesen  c Teppich  h Heuboden  d Tanzfläche
//                 , Gras  p Weg  f Zaun  T Baum  ~ Wasser  = Tor (Ausgang)
//                 o Büroteppich  l Terrasse  r Geländer  G Glaswand
const T = 16;
const LEVELS = [
""" + '\n'.join(js(l) for l in (L1, L2, L3)) + '\n];\n')
print('ok', [f"{len(l['map'][0])}x{len(l['map'])}" for l in (L1, L2, L3)])
