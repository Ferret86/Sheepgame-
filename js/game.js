// Spiellogik: Schaf-Leben (Bedürfnisse, Charakter, Freunde, Personal), Wolf, Hütehund, Fallen.
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d');
const VW = 320, VH = 180;
cvs.width = VW; cvs.height = VH; ctx.imageSmoothingEnabled = false;
const mkC = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
const [bg, bctx] = mkC(), [decal, ectx] = mkC(), [nightC, nctx] = mkC(), [darkC, dkctx] = mkC(), [dynC, dyctx] = mkC(), [glowC, gctx] = mkC();
const mini = document.getElementById('mini'), mctx = mini.getContext('2d');
const [miniBg, mbctx] = mkC();
const cam = { x: 0, y: 0 };

const SOLID_T = new Set(['#', 'W', 'f', 'T', '~', 'r', 'G']);
const BLOCK_T = new Set(['#', 'T']);              // Fenster und Zäune lassen Blicke durch
const NAMES = ['Dolly', 'Flocke', 'Wolle', 'Lämmi', 'Bärbel', 'Knut', 'Molly', 'Heidi', 'Mähx', 'Rosi', 'Bruno', 'Locke',
  'Krause', 'Polly', 'Fritzi', 'Schnucki', 'Wilma', 'Otto', 'Tilda', 'Bömmel', 'Erna', 'Kalle', 'Mimi', 'Gustav', 'Lotte', 'Paul', 'Frieda', 'Hugo'];
const HATS = [['#ff4f8b', '#ffd84f'], ['#4fd8ff', '#ff4f8b'], ['#ffd84f', '#a46bff'], ['#a46bff', '#4fd8ff'], ['#9dff6a', '#ff4f8b']];
const COLORS = ['#ff4f8b', '#4fd8ff', '#ffd84f', '#a46bff', '#d63a3a', '#3f9a3a', '#ff8a3d'];
const DANCE = ['#ff4f8b', '#4fd8ff', '#ffd84f', '#a46bff'];
const VIEW = 80, HALF = 1.05;

// Objekt-Eigenschaften: solid = blockiert, wall = hängt an der Wand, trap = Falle, hide = Platz für Leichen
const OBJ = {
  dj: { solid: 1 }, disco: {}, rug: {}, poster: { wall: 1 }, shelf: { wall: 1 }, mirror: { wall: 1 }, books: { wall: 1 },
  fireplace: { wall: 1 }, switch: { wall: 1, trap: 'dark', label: 'Licht ausschalten', time: 0.3 },
  speaker: { solid: 1, trap: 'explode', label: 'Box überlasten', time: 0.9, fuse: 3, radius: 38 },
  grill: { solid: 1, trap: 'explode', label: 'Gasflasche aufdrehen', time: 1.0, fuse: 3.5, radius: 44 },
  stove: { solid: 1, trap: 'explode', label: 'Gasherd aufdrehen', time: 1.0, fuse: 4, radius: 46 },
  punch: { solid: 1, trap: 'poison', label: 'Bowle vergiften', time: 1.1 },
  bar: { solid: 1 }, buffet: { solid: 1 }, trough: { solid: 1 }, kcounter: { solid: 1 }, fridge: { solid: 1 },
  table: { solid: 1 }, bench: { solid: 1 }, sofa: { solid: 1 }, ptable: { solid: 1 }, plant: { solid: 1 }, coatrack: { solid: 1 },
  bonfire: { solid: 1 }, lamp: { solid: 1 }, sink: { solid: 1 }, stall: { solid: 1 }, loo: { solid: 1 },
  chest: { solid: 1 },
  hay: { solid: 1, hide: 2, hideLabel: 'Leiche im Heu verstecken' },
  bush: { solid: 1, hide: 2, hideLabel: 'Leiche im Busch verstecken' },
  bin: { solid: 1, hide: 2, hideLabel: 'Leiche in die Tonne stopfen' },
  lever: { solid: 1, trap: 'loft', label: 'Heuboden-Luke öffnen', time: 0.6 },
  hive: { trap: 'bees', label: 'Bienenstock anstupsen', time: 0.7, radius: 36 },
  // Zeitvertreib
  dart: { wall: 1 }, kicker: { solid: 1 }, arcade: { solid: 1 }, piano: { solid: 1 }, shoe: { solid: 1 }, net: { solid: 1 },
  blanket: { walk: 1 },
  swing: { walk: 1, trap: 'saw', label: 'Schaukelseil ansägen', time: 1.2 },
  jetty: { walk: 1, trap: 'saw', label: 'Steg ansägen', time: 1.2 },
  // Büro
  desk: { solid: 1, pHide: 'Unter den Schreibtisch kriechen', find: 0.5 },
  copier: { solid: 1, trap: 'explode', label: 'Kopierer überhitzen', time: 1.0, fuse: 4, radius: 36 },
  cooler: { solid: 1, trap: 'poison', label: 'Wasserspender vergiften', time: 1.1 },
  coffee: { solid: 1, trap: 'poison', label: 'Kaffee vergiften', time: 1.1 },
  vending: { solid: 1, trap: 'saw', label: 'Snackautomat ankippen', time: 1.2 },
  server: { solid: 1, trap: 'shock', label: 'Server kurzschließen', time: 1.0, fuse: 2.5, radius: 34 },
  heater: { solid: 1, trap: 'explode', label: 'Heizpilz aufdrehen', time: 1.0, fuse: 3.5, radius: 40 },
  pingpong: { solid: 1 }, mtable: { solid: 1 }, xtree: { solid: 1 }, whiteboard: { wall: 1 },
  // Verstecke für den Wolf
  wardrobe: { solid: 1, pHide: 'Im Schrank verstecken', find: 0.55 },
  crate: { solid: 1, pHide: 'In die Kiste steigen', find: 0.55 },
};
OBJ.bush.pHide = 'Im Busch verstecken'; OBJ.bush.find = 0.4;
OBJ.hay.pHide = 'Im Heu vergraben'; OBJ.hay.find = 0.4;
OBJ.stall.pHide = OBJ.loo.pHide = 'In der Kabine einschließen'; OBJ.stall.find = OBJ.loo.find = 0.6;
// Was die Schafe an den Spielsachen machen
const PLAY = {
  dart:    { pose: 'throw', icon: 'smile', doing: 'spielt Darts',             aff: ['party', 'drink'] },
  kicker:  { pose: 'kick',  icon: '!',     doing: 'spielt Tischkicker',       aff: ['party', 'talk'], team: 1 },
  arcade:  { pose: 'arcade', icon: 'smile', doing: 'zockt am Automaten',      aff: ['shy', 'party'] },
  piano:   { pose: 'piano', icon: 'note',  doing: 'klimpert auf dem Klavier', aff: ['shy', 'talk'], sit: 1 },
  swing:   { pose: 'swing', icon: 'smile', doing: 'schaukelt',                aff: ['fresh', 'party'], sit: 1, rest: 1 },
  jetty:   { pose: 'fish',  icon: 'dots',  doing: 'angelt',                   aff: ['fresh', 'shy'] },
  shoe:    { pose: 'throw', icon: '!',     doing: 'wirft Hufeisen',           aff: ['fresh', 'drink'] },
  net:     { pose: 'bat',   icon: 'smile', doing: 'spielt Federball',         aff: ['fresh', 'party'], team: 1 },
  desk:    { pose: 'type',  icon: 'dots',  doing: 'tippt noch schnell eine Mail', aff: ['shy', 'food'], sit: 1 },
  whiteboard: { pose: 'draw', icon: '!',   doing: 'erklärt etwas am Whiteboard', aff: ['talk', 'party'] },
  pingpong: { pose: 'bat',  icon: 'smile', doing: 'spielt Tischtennis',       aff: ['party', 'fresh'], team: 1 },
  blanket: { pose: 'lie',   icon: 'sun',   doing: 'sonnt sich',               aff: ['shy', 'food', 'fresh'], rest: 1 },
};
function objDefaults(o) {
  const d = { ...(OBJ[o.type] || {}) };
  if (o.type === 'bar' && o.poison) { d.trap = 'poison'; d.label = o.label || 'Getränke vergiften'; d.time = 1.1; }
  return d;
}

const TRAITS = {
  party: { label: 'Partylöwe',     w: { dance: 1.9, drink: 1.2, chat: 0.9, eat: 0.9, sit: 0.5, air: 0.5, play: 1.2 } },
  talk:  { label: 'Plaudertasche', w: { dance: 0.9, drink: 1.0, chat: 2.0, eat: 1.0, sit: 1.0, air: 0.7, play: 0.9 } },
  food:  { label: 'Vielfraß',      w: { dance: 0.8, drink: 0.9, chat: 1.0, eat: 2.2, sit: 1.0, air: 0.6, play: 0.7 } },
  drink: { label: 'Schluckspecht', w: { dance: 1.1, drink: 2.2, chat: 1.0, eat: 0.7, sit: 0.8, air: 0.5, play: 0.9 } },
  shy:   { label: 'Mauerblümchen', w: { dance: 0.4, drink: 0.8, chat: 0.6, eat: 1.0, sit: 1.8, air: 1.7, play: 1.3 } },
  fresh: { label: 'Frischluftfan', w: { dance: 0.8, drink: 0.8, chat: 1.0, eat: 1.0, sit: 0.8, air: 2.5, play: 1.5 } },
};
const ROLE_LABEL = { dj: 'DJ', bartender: 'Barkeeper', cook: 'Grillmeister' };

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let G = null, mode = 'title', levelIdx = 0, showCones = true, showMini = true;
let unlocked = 1;
try { unlocked = Math.max(1, +localStorage.getItem('wolf_unlocked') || 1); } catch (e) {}

// ---------- Karte ----------
const tileAt = (x, y) => (x < 0 || y < 0 || x >= G.cols || y >= G.rows) ? '#' : G.map[y][x];
const solidTile = (x, y) => (x < 0 || y < 0 || x >= G.cols || y >= G.rows) ? true : G.solid[y][x];
const solidPx = (x, y) => solidTile(Math.floor(x / T), Math.floor(y / T));
const tileOf = e => [Math.floor(e.x / T), Math.floor((e.y - 2) / T)];
const isIndoor = (tx, ty) => FLOOR_IN.has(tileAt(tx, ty)) || (tileAt(tx, ty) === '=' && G.L.theme === 'office') || (tileAt(tx, ty) === 'D' && G.doorIn[ty * G.cols + tx] === 1);

function findPath(a, b) {
  const [sx, sy] = a, [tx, ty] = b, C = G.cols, R = G.rows;
  if (sx === tx && sy === ty) return [];
  if (solidTile(tx, ty)) return null;
  const prev = new Int32Array(C * R).fill(-1), start = sy * C + sx, goal = ty * C + tx;
  const q = [start]; prev[start] = start;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    if (c === goal) { const path = []; let n = goal; while (n !== start) { path.push([n % C, (n / C) | 0]); n = prev[n]; } return path.reverse(); }
    const cx = c % C, cy = (c / C) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, n = ny * C + nx;
      if (nx < 0 || ny < 0 || nx >= C || ny >= R || G.solid[ny][nx] || prev[n] >= 0) continue;
      prev[n] = c; q.push(n);
    }
  }
  return null;
}
function los(x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 4);
  for (let i = 1; i < n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (BLOCK_T.has(tileAt(Math.floor(x / T), Math.floor(y / T)))) return false;
  }
  return true;
}
// Sichtweite abhängig vom Licht am Zielort
function rangeFor(x, y, range) {
  const tx = Math.floor(x / T), ty = Math.floor((y - 2) / T), i = ty * G.cols + tx;
  if (G.dark > 0 && isIndoor(tx, ty) && !G.litDark[i]) return Math.min(range, 30);
  if (G.L.night && !isIndoor(tx, ty) && !G.litNight[i]) return Math.min(range, 44);
  return range;
}
function sees(v, x, y, range = VIEW, half = HALF) {
  const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy);
  if (d > rangeFor(x, y, range)) return false;
  if (d > 10) { let a = Math.atan2(dy, dx) - v.dir; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > half) return false; }
  return los(v.x, v.y - 6, x, y - 6);
}
function setFace(e) { const c = Math.cos(e.dir); if (Math.abs(c) > 0.3) e.face = c < 0 ? -1 : 1; }
function faceTo(e, t) { e.dir = Math.atan2(t.y - e.y, t.x - e.x); setFace(e); }
const DIRS = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };

// ---------- Level laden ----------
function loadLevel(i) {
  const L = LEVELS[i];
  const cols = Math.max(...L.map.map(r => r.length)), rows = L.map.length;
  const map = L.map.map(r => (r + ','.repeat(cols)).slice(0, cols));
  G = {
    L, i, map, cols, rows, W: cols * T, H: rows * T, time: 0, beat: 0, beatNew: false, sheep: [], bodies: [], parts: [], fuses: [], piles: [],
    dogs: [], dogQ: [], dark: 0, switchCd: 0, escaped: 0, kills: 0, accidents: 0, hidden: 0, cleaned: 0,
    over: false, overT: 0, result: null, shake: 0, log: [], hudT: 0, music: !!L.music, total: 0,
  };
  for (const c of [bg, decal, nightC, darkC, dynC, glowC]) { c.width = G.W; c.height = G.H; }
  miniBg.width = mini.width = cols * 2; miniBg.height = mini.height = rows * 2;
  G.solid = map.map(r => [...r].map(c => SOLID_T.has(c)));
  G.doorIn = new Uint8Array(cols * rows);
  map.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === 'D') G.doorIn[y * cols + x] = [[0, 1], [0, -1], [1, 0], [-1, 0]].every(([dx, dy]) => { const k = (map[y + dy] || '')[x + dx]; return !k || FLOOR_IN.has(k) || isWallCh(k) || k === 'D'; }) ? 1 : 0;
  }));
  G.objs = L.objects.map((o, k) => ({ ...objDefaults(o), ...o, id: k, w: o.w || 1, h: o.h || 1, used: false, stored: 0, poisoned: false, occ: null, corpse: null, corpseT: 0, broken: false }));
  for (const o of G.objs) if (o.solid && !o.wall) for (let dy = 0; dy < o.h; dy++) for (let dx = 0; dx < o.w; dx++) G.solid[o.y + dy][o.x + dx] = true;
  for (const o of G.objs) { if (o.walk) for (let dy = 0; dy < o.h; dy++) for (let dx = 0; dx < o.w; dx++) G.solid[o.y + dy][o.x + dx] = false; o.indoor = FLOOR_IN.has(map[o.y][o.x]); }
  buildSpots();
  computeLight();
  renderBG(bctx); renderMiniBg(); ectx.clearRect(0, 0, G.W, G.H);
  const dance = G.spots.filter(s => s.kind === 'dance');
  G.danceC = dance.length ? { x: dance.reduce((a, s) => a + s.x, 0) / dance.length * T + 8, y: dance.reduce((a, s) => a + s.y, 0) / dance.length * T + 8 } : null;
  G.disco = G.objs.find(o => o.type === 'disco');
  G.p = { x: L.start[0] * T + 8, y: L.start[1] * T + 12, dir: 0, face: 1, carry: null, known: false, action: null, cool: 0, swing: 0, anim: 0, moving: false };
  cam.x = clamp(G.p.x - VW / 2, 0, Math.max(0, G.W - VW)); cam.y = clamp(G.p.y - VH / 2, 0, Math.max(0, G.H - VH));
  spawnSheep();
}

function buildSpots() {
  const S = G.spots = [], add = (x, y, kind, extra = {}) => { if (x >= 0 && y >= 0 && x < G.cols && y < G.rows) S.push({ x, y, kind, taken: null, ...extra }); };
  const free = (x, y) => !solidTile(x, y) && tileAt(x, y) !== 'D' && tileAt(x, y) !== '=';
  G.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'd') add(x, y, 'dance'); }));
  G.posts = [];
  const addAround = (o, kind, extra = {}) => {
    for (let y = o.y - 1; y <= o.y + o.h; y++) for (let x = o.x - 1; x <= o.x + o.w; x++) {
      if (x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) continue;
      if (free(x, y) && !S.some(s => s.x === x && s.y === y)) add(x, y, kind, { look: { x: (o.x + o.w / 2) * T, y: (o.y + o.h / 2) * T + 8 }, ...extra });
    }
  };
  for (const o of G.objs) {
    const below = (dx = 0) => [o.x + dx, o.y + o.h];
    switch (o.type) {
      case 'punch': if (free(...below())) add(...below(), 'drink', { obj: o, dir: DIRS.up }); break;
      case 'buffet': case 'trough': case 'kcounter': for (let dx = 0; dx < o.w; dx++) if (free(...below(dx))) add(...below(dx), 'eat', { obj: o, dir: DIRS.up }); break;
      case 'fridge': if (free(...below())) add(...below(), 'eat', { obj: o, dir: DIRS.up }); break;
      case 'bar': {
        for (let dx = 0; dx < o.w; dx++) add(o.x + dx, o.y + 1, 'bar', { obj: o, dir: DIRS.up, serve: 'cup' });
        o.post = { role: 'bartender', obj: o, tiles: Array.from({ length: o.w }, (_, dx) => [o.x + dx, o.y - 1]) }; G.posts.push(o.post); break;
      }
      case 'grill':
        if (o.staffed) { add(o.x, o.y + 1, 'bar', { obj: o, dir: DIRS.up, serve: 'plate' }); o.post = { role: 'cook', obj: o, tiles: [[o.x, o.y - 1]] }; G.posts.push(o.post); }
        else addAround(o, 'chat');
        break;
      case 'dj': o.post = { role: 'dj', obj: o, tiles: Array.from({ length: o.w }, (_, dx) => [o.x + dx, o.y - 1]) }; G.posts.push(o.post); break;
      case 'stall': case 'loo': add(o.x, o.y + 1, 'toilet', { obj: o, dir: DIRS.up }); break;
      case 'sink': add(o.x, o.y + 1, 'sink', { obj: o, dir: DIRS.up }); break;
      case 'sofa': case 'bench': {
        const up = o.face === 'up';
        for (let dx = 0; dx < o.w; dx++) if (free(o.x + dx, up ? o.y - 1 : o.y + 1))
          add(o.x + dx, o.y, 'sit', { obj: o, approach: [o.x + dx, up ? o.y - 1 : o.y + 1], view: up ? 'back' : 'front', seatY: o.y * T + (up ? 9 : 10) });
        break;
      }
      case 'ptable':
        for (let dx = 0; dx < o.w; dx++) {
          if (free(o.x + dx, o.y - 1)) add(o.x + dx, o.y - 1, 'sit', { obj: o, approach: [o.x + dx, o.y - 1], view: 'front', seatY: (o.y - 1) * T + 10 });
          if (free(o.x + dx, o.y + 1)) add(o.x + dx, o.y + 1, 'sit', { obj: o, approach: [o.x + dx, o.y + 1], view: 'back', seatY: (o.y + 1) * T + 9 });
        }
        break;
      case 'table': case 'mtable': case 'xtree': case 'heater': addAround(o, 'chat'); break;
      case 'cooler': case 'coffee': if (free(...below())) add(...below(), 'drink', { obj: o, dir: DIRS.up }); break;
      case 'vending': if (free(...below())) add(...below(), 'eat', { obj: o, dir: DIRS.up }); break;
      case 'desk': add(o.x + (o.w > 2 ? 1 : 0), o.y + 1, 'play', { obj: o, dir: DIRS.up }); break;
      case 'whiteboard': add(o.x, o.y + 1, 'play', { obj: o, dir: DIRS.up }); break;
      case 'pingpong': add(o.x - 1, o.y, 'play', { obj: o, dir: DIRS.right }); add(o.x + o.w, o.y, 'play', { obj: o, dir: DIRS.left }); break;
      case 'bonfire': addAround(o, 'chat', { roast: o }); break;
      case 'dart': add(o.x, o.y + 3, 'play', { obj: o, dir: DIRS.up, target: { x: o.x * T + 8, y: o.y * T + 8 } }); break;
      case 'kicker': add(o.x - 1, o.y, 'play', { obj: o, dir: DIRS.right }); add(o.x + o.w, o.y, 'play', { obj: o, dir: DIRS.left }); break;
      case 'arcade': case 'piano': add(o.x, o.y + o.h, 'play', { obj: o, dir: DIRS.up }); break;
      case 'swing': add(o.x, o.y, 'play', { obj: o, dir: DIRS.down }); break;
      case 'shoe': add(o.x - 3, o.y, 'play', { obj: o, dir: DIRS.right, target: { x: o.x * T + 8, y: o.y * T + 10 } }); break;
      case 'net': add(o.x - 2, o.y, 'play', { obj: o, dir: DIRS.right }); add(o.x + 2, o.y, 'play', { obj: o, dir: DIRS.left }); break;
      case 'blanket': add(o.x, o.y, 'play', { obj: o, dir: DIRS.down }); break;
      case 'jetty': {
        const wet = (x, y) => tileAt(x, y) === '~';
        if (o.h > 1) { const up = wet(o.x, o.y - 1); add(o.x, up ? o.y : o.y + o.h - 1, 'play', { obj: o, dir: up ? DIRS.up : DIRS.down }); }
        else { const left = wet(o.x - 1, o.y); add(left ? o.x : o.x + o.w - 1, o.y, 'play', { obj: o, dir: left ? DIRS.left : DIRS.right }); }
        break;
      }
      case 'fireplace': for (let dx = 0; dx < o.w; dx++) if (free(o.x + dx, o.y + 1)) add(o.x + dx, o.y + 1, 'chat', { dir: DIRS.up }); break;
    }
  }
  for (const [x, y] of G.L.chat) if (free(x, y) && !S.some(s => s.x === x && s.y === y)) add(x, y, 'chat');
  for (const [x, y] of G.L.queue || []) if (free(x, y)) add(x, y, 'queue', { dir: DIRS.up });
  G.outdoor = []; G.wild = [];
  for (let y = 0; y < G.rows; y++) for (let x = 0; x < G.cols; x++) {
    const c = G.map[y][x];
    if ((c === ',' || c === 'p' || c === 'l') && !G.solid[y][x]) {
      G.outdoor.push([x, y]);
      if ([[0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => tileAt(x + dx, y + dy) === 'T') || G.objs.some(o => o.type === 'bush' && Math.abs(o.x - x) + Math.abs(o.y - y) === 1)) G.wild.push([x, y]);
    }
  }
}

// Lichtkarte: wo ist es hell genug, um etwas zu sehen? Dazu Masken für Nacht und "Licht aus".
function computeLight() {
  const C = G.cols, R = G.rows;
  G.litNight = new Uint8Array(C * R); G.litDark = new Uint8Array(C * R);
  G.lights = [];
  for (const o of G.objs) {
    const cx = (o.x + o.w / 2) * T, cy = (o.y + o.h / 2) * T;
    if (o.type === 'lamp') G.lights.push({ x: cx, y: cy - 6, r: 56, col: [255, 220, 150], out: true });
    if (o.type === 'bonfire') G.lights.push({ x: cx, y: cy, r: 68, col: [255, 160, 80], out: true });
    if (o.type === 'fireplace') G.lights.push({ x: cx, y: cy + 14, r: 48, col: [255, 160, 80], inDark: true });
    if (o.type === 'loo') G.lights.push({ x: cx, y: cy - 6, r: 24, col: [255, 220, 150], out: true });
    if (o.type === 'heater') G.lights.push({ x: cx, y: cy - 10, r: 52, col: [255, 150, 70], out: true });
    if (o.type === 'xtree') G.lights.push({ x: cx, y: cy - 8, r: 34, col: [255, 220, 120] });
  }
  G.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'W' && !FLOOR_IN.has((G.map[y + 1] || '')[x])) G.lights.push({ x: x * T + 8, y: (y + 1) * T + 6, r: 32, col: [255, 210, 130], out: true }); }));
  for (const [x1, y1, x2, y2] of G.L.garlands || []) for (let f = 0; f <= 1; f += 0.25) G.lights.push({ x: (x1 + (x2 - x1) * f) * T + 8, y: (y1 + (y2 - y1) * f) * T + 10, r: 28, col: [255, 200, 220], out: true });
  if (G.disco) G.lights.push({ x: G.disco.x * T + 8, y: G.disco.y * T + 8, r: 96, col: [200, 120, 255], inDark: true, disco: true });
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const i = y * C + x;
    for (const l of G.lights) if (Math.hypot(x * T + 8 - l.x, y * T + 8 - l.y) < l.r * 0.8) { if (l.out) G.litNight[i] = 1; if (l.inDark) G.litDark[i] = 1; }
    if (G.map[y][x] === 'd') G.litDark[i] = 1;
  }
  const hole = (c, l) => { const g = c.createRadialGradient(l.x, l.y, l.r * 0.2, l.x, l.y, l.r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); };
  const facesIn = (x, y) => isWallCh(G.map[y][x]) && FLOOR_IN.has((G.map[y + 1] || '')[x]);
  nctx.clearRect(0, 0, G.W, G.H);
  if (G.L.night) {
    nctx.fillStyle = 'rgba(12,16,48,0.62)';
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (!isIndoor(x, y) && !facesIn(x, y)) nctx.fillRect(x * T, y * T, T, T);
    nctx.globalCompositeOperation = 'destination-out';
    for (const l of G.lights) if (l.out) hole(nctx, l);
    nctx.globalCompositeOperation = 'source-over';
  }
  dkctx.clearRect(0, 0, G.W, G.H); dkctx.drawImage(nightC, 0, 0);
  dkctx.fillStyle = 'rgba(8,5,22,0.88)';
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (isIndoor(x, y) || facesIn(x, y)) dkctx.fillRect(x * T, y * T, T, T);
  dkctx.globalCompositeOperation = 'destination-out';
  for (const l of G.lights) if (l.inDark) hole(dkctx, l);
  dkctx.globalCompositeOperation = 'source-over';
  gctx.clearRect(0, 0, G.W, G.H);
  for (const l of G.lights) if (!l.disco && (G.L.night || !l.out)) {
    const g = gctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.7);
    g.addColorStop(0, `rgba(${l.col.join(',')},0.2)`); g.addColorStop(1, `rgba(${l.col.join(',')},0)`);
    gctx.fillStyle = g; gctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
}
function renderMiniBg() {
  const MC = { '#': '#5e1a15', 'W': '#8a3a2a', '.': '#94603a', 'b': '#c9d6e3', 'c': '#7a2238', 'h': '#c99a35', 'd': '#a46bff', ',': '#4c8a3c', 'f': '#6b4f30', 'T': '#24522a', '~': '#3a7bd5', 'p': '#b8956a', '=': '#f2c94c', 'D': '#d6a64a', 'o': '#5a6574', 'l': '#8e8a84', 'r': '#b8bec8', 'G': '#9fd0f0' };
  for (let y = 0; y < G.rows; y++) for (let x = 0; x < G.cols; x++) {
    const ch = G.map[y][x];
    mbctx.fillStyle = G.solid[y][x] && !SOLID_T.has(ch) ? '#2a1a10' : (MC[ch] || '#4c8a3c');
    mbctx.fillRect(x * 2, y * 2, 2, 2);
  }
}

// ---------- Schafe erzeugen ----------
function newSheep(id, x, y, role) {
  const s = {
    id, name: '', trait: pick(Object.keys(TRAITS)), role, x: x * T + 8, y: y * T + 12, ox: 0, dir: DIRS.down, face: 1,
    state: 'pick', timer: rnd(0, 2), path: [], spot: null, alive: true, hidden: false, anim: rnd(0, 1), bubble: null,
    speed: rnd(26, 33), moving: false, seated: null, item: null, itemT: 0, drinks: 0, chatT: rnd(1, 4), task: null, goal: null,
    needs: { bl: rnd(0, 0.5), th: rnd(0, 0.6), hu: rnd(0, 0.6), so: rnd(0.2, 0.7), fu: rnd(0.2, 0.8), ti: rnd(0, 0.3) },
    variant: Math.random() < 0.1 ? 'black' : pick(['white', 'white', 'white', 'cream', 'grey', 'brown']),
    acc: {}, friends: [], partner: null,
  };
  const a = s.acc;
  if (Math.random() < 0.4) a.hat = pick(HATS);
  if (Math.random() < 0.2) a.bow = pick(COLORS);
  if (Math.random() < 0.15) a.glasses = true;
  if (!a.hat && Math.random() < 0.25) a.flower = pick(['#ff7fb0', '#ffffff', '#b9a2ff', '#ffd84f']);
  if (!a.bow && Math.random() < 0.18) a.scarf = [pick(COLORS), '#ffffff'];
  if (!a.bow && !a.scarf && Math.random() < 0.15) a.necklace = true;
  if (role === 'dj') { s.acc = { phones: true, glasses: true }; s.name = 'DJ Wollmaus'; }
  if (role === 'bartender') s.acc = { vest: true, bow: '#d63a3a' };
  if (role === 'cook') s.acc = { chef: true, apron: true };
  if (role) s.needs.bl = rnd(0, 0.3);
  return s;
}
function spawnSheep() {
  const L = G.L, names = shuffle([...NAMES]); let id = 0;
  for (const post of G.posts) {
    const [x, y] = post.tiles[0], s = newSheep(id++, x, y, post.role);
    s.post = post; post.staff = s; s.state = 'work';
    if (!s.name) s.name = names.pop();
    G.sheep.push(s);
  }
  const free = [];
  G.map.forEach((r, y) => [...r].forEach((c, x) => {
    if (!G.solid[y][x] && c !== '=' && c !== 'D' && Math.hypot(x - L.start[0], y - L.start[1]) > 5 && !G.posts.some(p => p.tiles.some(([a, b]) => a === x && b === y))) free.push([x, y]);
  }));
  const guests = [];
  for (let n = 0; n < L.sheep; n++) {
    const [x, y] = free.splice(Math.floor(Math.random() * free.length), 1)[0];
    const s = newSheep(id++, x, y, null); s.name = names.pop() || 'Schaf ' + n; s.ox = Math.round(rnd(-3, 3)); s.x += s.ox;
    guests.push(s); G.sheep.push(s);
  }
  shuffle(guests);
  for (let i = 0; i < guests.length;) {
    const size = Math.min(guests.length - i, pick([2, 3, 3, 4])), grp = guests.slice(i, i + size);
    grp.forEach(s => s.friends = grp.filter(o => o !== s));
    i += size;
  }
  for (let i = 0; i + 1 < guests.length && i < 9; i += 3) { guests[i].partner = guests[i + 1]; guests[i + 1].partner = guests[i]; }
  G.total = G.sheep.length;
}

// ---------- Schaf-KI ----------
function release(s) { if (s.spot) { if (s.spot.taken === s) s.spot.taken = null; s.spot = null; } }
function standUp(s) { if (s.seated) { const [ax, ay] = s.seated; s.x = ax * T + 8; s.y = ay * T + 12; s.seated = null; } }
function think(s, icon, t = 1.4) { if (!s.bubble || s.bubble.c !== '!') s.bubble = { c: icon, t }; }
function goTo(s, tile, then) { const p = findPath(tileOf(s), tile); if (!p) return false; s.path = p; s.state = 'goto'; s.then = then; return true; }
function takeSpot(s, sp) {
  if (!sp) return false;
  if (!goTo(s, sp.approach || [sp.x, sp.y], 'spot')) return false;
  sp.taken = s; s.spot = sp; return true;
}
function nearestSpots(s, list) { return list.map(sp => [sp, Math.abs(sp.x * T + 8 - s.x) + Math.abs(sp.y * T + 12 - s.y)]).sort((a, b) => a[1] - b[1]).map(a => a[0]); }
const staffOk = o => o.post && o.post.staff && o.post.staff.alive && !o.broken;

function scores(s) {
  const n = s.needs, w = TRAITS[s.trait].w, r = () => rnd(0, 0.25);
  return {
    toilet: n.bl > 0.55 ? n.bl * n.bl * 3.2 : 0,
    drink: n.th * 1.1 * w.drink + r(),
    eat: n.hu * w.eat + r(),
    chat: n.so * w.chat + r(),
    dance: G.music ? n.fu * 1.25 * w.dance + r() : 0,
    sit: n.ti * 1.1 * w.sit + r(),
    air: (G.L.night ? 0.12 : 0.22) * w.air + r(),
    play: n.fu * 0.95 * w.play + r(),
    wander: 0.08 + r(),
  };
}
function choose(s) {
  standUp(s);
  if (s.role && s.needs.bl < 0.85 && returnToPost(s)) return;
  if (s.drinks >= 5 && Math.random() < 0.5) { s.state = 'sleep'; s.timer = rnd(25, 40); s.bubble = { c: 'z', t: 99 }; log(`${s.name} ist eingeschlafen. Zu viel getrunken.`); return; }
  const sc = s.role ? { toilet: 9 } : scores(s);
  for (const kind of Object.entries(sc).sort((a, b) => b[1] - a[1]).map(e => e[0])) if (doActivity(s, kind)) return;
  s.state = 'pick'; s.timer = rnd(1, 2);
}
const ICON = { toilet: 'wc', drink: 'cup', eat: 'food', chat: 'dots', dance: 'note', sit: 'chair', air: 'sun', play: 'smile' };
function doActivity(s, kind) {
  const free = k => G.spots.filter(sp => sp.kind === k && !sp.taken && !(sp.obj && sp.obj.broken));
  let ok = false;
  const tryList = (list, n = 3) => { for (const sp of list.slice(0, n)) if ((ok = takeSpot(s, sp))) return; };
  switch (kind) {
    case 'toilet': {
      tryList(nearestSpots(s, free('toilet').filter(sp => !sp.obj.occ)));
      if (!ok && s.needs.bl < 0.95) tryList(nearestSpots(s, free('queue')), 1);
      if (!ok && G.wild.length) { for (let k = 0; k < 4 && !ok; k++) ok = goTo(s, pick(G.wild), 'wild'); }
      break;
    }
    case 'drink': {
      const bars = free('bar').filter(sp => sp.serve === 'cup' && staffOk(sp.obj)), self = free('drink');
      tryList(nearestSpots(s, Math.random() < 0.65 && bars.length ? bars : self.length ? self : bars));
      break;
    }
    case 'eat': tryList(nearestSpots(s, [...free('eat'), ...free('bar').filter(sp => sp.serve === 'plate' && staffOk(sp.obj))])); break;
    case 'chat': {
      const spots = free('chat'); if (!spots.length) break;
      const fr = s.friends.filter(f => f.alive && !f.hidden && f.state === 'act');
      let best = null, bs = -1e9;
      for (const sp of spots) {
        const qx = sp.x * T + 8, qy = sp.y * T + 12;
        let sc = -Math.hypot(qx - s.x, qy - s.y) * 0.004 + rnd(0, 0.6);
        for (const f of fr) if (Math.hypot(f.x - qx, f.y - qy) < 40) sc += 1.5;
        for (const o of G.sheep) if (o !== s && o.alive && !o.hidden && Math.hypot(o.x - qx, o.y - qy) < 30) sc += 0.3;
        if (sc > bs) { bs = sc; best = sp; }
      }
      ok = takeSpot(s, best);
      if (ok) inviteFriend(s, best);
      break;
    }
    case 'dance': {
      const d = free('dance'); if (!d.length) break;
      let sp = pick(d);
      const pt = s.partner;
      if (pt && pt.alive && pt.spot && pt.spot.kind === 'dance') { const near = d.filter(q => Math.abs(q.x - pt.spot.x) + Math.abs(q.y - pt.spot.y) <= 1); if (near.length) sp = near[0]; }
      ok = takeSpot(s, sp);
      break;
    }
    case 'sit': tryList(nearestSpots(s, free('sit'))); break;
    case 'play': {
      let best = null, bs = -1e9;
      for (const sp of free('play')) {
        const P = PLAY[sp.obj.type]; if (!P || sp.obj.broken) continue;
        let sc = rnd(0, 0.8) - Math.hypot(sp.x * T + 8 - s.x, sp.y * T + 12 - s.y) * 0.004;
        if (P.aff.includes(s.trait)) sc += 0.8;
        if (P.team && G.spots.some(q => q !== sp && q.obj === sp.obj && q.taken)) sc += 1.2;   // Mitspieler wartet schon
        if (P.rest) sc += s.needs.ti;
        if (sc > bs) { bs = sc; best = sp; }
      }
      ok = takeSpot(s, best);
      if (ok && PLAY[best.obj.type].team) inviteFriend(s, best);
      break;
    }
    case 'air': if (G.outdoor.length) for (let k = 0; k < 4 && !ok; k++) ok = goTo(s, pick(G.outdoor), 'air'); break;
    case 'wander': {
      const [cx, cy] = tileOf(s);
      for (let k = 0; k < 5 && !ok; k++) {
        const tx = clamp(cx + Math.round(rnd(-5, 5)), 0, G.cols - 1), ty = clamp(cy + Math.round(rnd(-4, 4)), 0, G.rows - 1);
        if (!solidTile(tx, ty) && tileAt(tx, ty) !== '=') ok = goTo(s, [tx, ty], 'wander');
      }
      break;
    }
  }
  if (ok) { s.goal = kind; if (ICON[kind] && Math.random() < 0.55) think(s, ICON[kind]); }
  return ok;
}
function inviteFriend(s, sp) {
  for (const f of shuffle(s.friends.filter(f => f.alive && !f.hidden && (f.state === 'pick' || (f.state === 'act' && ['air', 'wander', 'sit'].includes(f.goal)))))) {
    if (Math.random() > 0.6) continue;
    const near = sp.kind === 'play' ? G.spots.filter(q => q.obj === sp.obj && !q.taken && q !== sp)
      : G.spots.filter(q => q.kind === 'chat' && !q.taken && q !== sp && Math.abs(q.x - sp.x) + Math.abs(q.y - sp.y) <= 2);
    if (!near.length) return;
    release(f); standUp(f);
    if (takeSpot(f, near[0])) { f.goal = sp.kind; think(f, 'heart', 1); }
    return;
  }
}
function returnToPost(s) {
  const post = s.post;
  if (!post || post.obj.broken) { s.role = null; s.post = null; return false; }
  const [x, y] = post.tiles[0], [cx, cy] = tileOf(s);
  if (cx === x && cy === y) { s.state = 'work'; s.dir = DIRS.down; return true; }
  if (goTo(s, [x, y], 'post')) { s.goal = 'post'; return true; }
  return false;
}

function arrive(s) {
  const then = s.then; s.then = null;
  if (then === 'post') { s.state = 'work'; s.dir = DIRS.down; s.timer = 0; return; }
  if (then === 'wild') {
    s.state = 'act'; s.task = 'wild'; s.timer = 4.5;
    const [tx, ty] = tileOf(s), t = [[0, -1], [1, 0], [-1, 0], [0, 1]].find(([dx, dy]) => solidTile(tx + dx, ty + dy));
    s.dir = t ? Math.atan2(t[1], t[0]) : DIRS.up; setFace(s); think(s, 'dots', 4); return;
  }
  if (then === 'air' || then === 'wander') { s.state = 'act'; s.task = then; s.timer = then === 'air' ? rnd(5, 10) : rnd(2, 5); return; }
  const sp = s.spot; if (!sp) { s.state = 'pick'; s.timer = 0.5; return; }
  s.state = 'act'; s.sawT = 0;
  if (sp.dir !== undefined) { s.dir = sp.dir; setFace(s); }
  if (sp.look) faceTo(s, sp.look);
  switch (sp.kind) {
    case 'toilet': {
      const o = sp.obj;
      if (o.corpse) { discoverCorpse(s, o); return; }
      if (o.occ) { release(s); if (!doActivity(s, 'toilet')) { s.state = 'pick'; s.timer = 1; } return; }
      o.occ = s; s.hidden = true; s.state = 'stall'; s.timer = rnd(4, 7); return;
    }
    case 'queue': s.state = 'queue'; s.timer = 0.6; return;
    case 'bar': s.state = 'wait'; s.waitT = 0; return;
    case 'sit':
      s.seated = sp.approach; s.x = sp.x * T + 8; s.y = sp.seatY + 2; s.dir = sp.view === 'back' ? DIRS.up : DIRS.down;
      s.timer = rnd(8, 16); return;
    case 'dance': s.timer = rnd(8, 15); return;
    case 'chat': {
      s.timer = rnd(6, 13); s.chatT = rnd(0.5, 2);
      if (!sp.look) { let b = null, bd = 40; for (const o of G.sheep) if (o !== s && o.alive && !o.hidden) { const d = dist(o, s); if (d < bd) { bd = d; b = o; } } if (b) faceTo(s, b); }
      return;
    }
    case 'drink': s.timer = 3.2; s.drank = false; return;
    case 'eat': s.timer = rnd(3.5, 6); return;
    case 'sink': s.timer = Math.random() < 0.4 ? 4.5 : 2.2; return;   // manche prüfen danach noch ihre Wolle im Spiegel
    case 'play': {
      s.timer = rnd(10, 18); s.sawT = 0; s.playT = rnd(0, 2);
      if (sp.obj.type === 'blanket') { s.face = Math.random() < 0.5 ? 1 : -1; s.timer = rnd(14, 24); s.x = (sp.obj.x + sp.obj.w / 2) * T; s.y = sp.obj.y * T + 12; }
      return;
    }
  }
  s.timer = rnd(2, 4);
}

function activity(s) { return s.state === 'act' ? (s.spot ? s.spot.kind : s.task) : s.state; }
function updNeeds(s, dt) {
  const n = s.needs, act = activity(s);
  n.bl = clamp(n.bl + dt * (s.role ? 0.0045 : 0.006), 0, 1);
  n.th = clamp(n.th + dt * 0.007, 0, 1);
  n.hu = clamp(n.hu + dt * 0.0045, 0, 1);
  const P = act === 'play' ? PLAY[s.spot.obj.type] : null;
  n.so = clamp(n.so + dt * (act === 'chat' ? -0.07 : act === 'sit' ? -0.01 : P && P.team ? -0.03 : 0.009), 0, 1);
  n.fu = clamp(n.fu + dt * (act === 'dance' ? -0.075 : P ? -0.06 : G.music ? 0.011 : 0.004), 0, 1);
  n.ti = clamp(n.ti + dt * (act === 'dance' ? 0.009 : act === 'sit' ? -0.05 : P && P.rest ? -0.04 : act === 'air' ? -0.01 : 0.0025), 0, 1);
}

function updSheep(s, dt) {
  s.moving = false; s.anim += dt;
  if (s.bubble && (s.bubble.t -= dt) <= 0) s.bubble = null;
  if (s.item && (s.itemT -= dt) <= 0) s.item = null;
  if (s.state !== 'panic' && s.state !== 'sleep') updNeeds(s, dt);
  const speed = s.speed * (s.drinks >= 3 ? 0.8 : 1);
  switch (s.state) {
    case 'pick': if ((s.timer -= dt) <= 0) choose(s); break;
    case 'goto': if (follow(s, s.goal === 'toilet' && s.needs.bl > 0.85 ? speed * 1.35 : speed, dt)) arrive(s); break;
    case 'act': {
      s.timer -= dt;
      const k = activity(s);
      if (k === 'dance') {
        if (!G.music) { s.timer = 0; think(s, '?', 1.5); }
        else if (G.beatNew && Math.random() < 0.35) { s.dir = pick([DIRS.down, DIRS.down, DIRS.left, DIRS.right, DIRS.up]); setFace(s); }
        if (G.beatNew && Math.random() < 0.04) think(s, s.partner && s.partner.alive && dist(s, s.partner) < 30 ? 'heart' : 'note', 1);
      }
      if ((k === 'chat' || k === 'sit') && (s.chatT -= dt) <= 0) {
        s.chatT = rnd(2.5, 5.5);
        const near = G.sheep.filter(o => o !== s && o.alive && !o.hidden && dist(o, s) < 34);
        if (near.length && Math.random() < 0.75) {
          const o = pick(near); if (!s.seated && !(s.spot && s.spot.look)) faceTo(s, o);
          const love = s.partner === o, fr = s.friends.includes(o);
          const opts = love ? ['heart', 'heart', 'smile'] : fr ? ['dots', 'smile', 'smile', 'note', '!'] : ['dots', 'dots', '?', 'smile'];
          if (s.trait === 'food') opts.push('food'); if (s.trait === 'drink') opts.push('cup');
          think(s, pick(opts), 1.6);
        }
      }
      if ((k === 'air' || k === 'wander') && Math.random() < dt * 0.5) { s.dir += rnd(-1.5, 1.5); setFace(s); }
      if (rigStep(s, dt)) return;
      if (k === 'play' && playStep(s, dt)) return;
      if (k === 'drink' && !s.drank && s.timer < 1.8) {
        s.drank = true; const o = s.spot.obj;
        if (o.poisoned) { o.poisoned = false; log(`${s.name} hat ${{ cooler: "vom vergifteten Wasser", coffee: "den vergifteten Kaffee" }[o.type] || "von der vergifteten Bowle"} getrunken.`); kill(s, { accident: true }); return; }
        s.needs.th = 0; s.needs.bl += 0.25; s.drinks++; s.item = 'cup'; s.itemT = 12;
      }
      if (s.timer <= 0) {
        if (k === 'eat') { s.needs.hu = 0; s.item = 'plate'; s.itemT = 10; }
        if (k === 'wild') { s.needs.bl = 0; s.bubble = null; }
        release(s); standUp(s); s.task = null; s.goal = null;
        s.state = 'pick'; s.timer = rnd(0.3, 1.5);
      }
      break;
    }
    case 'stall':
      if ((s.timer -= dt) <= 0) {
        const o = s.spot.obj; o.occ = null; s.hidden = false; s.needs.bl = 0; release(s);
        const sink = nearestSpots(s, G.spots.filter(sp => sp.kind === 'sink' && !sp.taken))[0];
        if (sink && takeSpot(s, sink)) s.goal = 'sink'; else { s.state = 'pick'; s.timer = 0.3; }
      }
      break;
    case 'queue':
      if ((s.timer -= dt) <= 0) {
        s.timer = 0.7;
        const t = nearestSpots(s, G.spots.filter(sp => sp.kind === 'toilet' && !sp.taken && !sp.obj.occ))[0];
        if (t) { release(s); if (takeSpot(s, t)) s.goal = 'toilet'; else { s.state = 'pick'; s.timer = 0.5; } }
        else if (s.needs.bl > 0.97 && G.wild.length && Math.random() < 0.3) {
          release(s);
          if (goTo(s, pick(G.wild), 'wild')) { s.goal = 'toilet'; think(s, '!', 1.2); log(`${s.name} hält es nicht mehr aus und rennt hinter einen Busch.`); }
        }
      }
      break;
    case 'wait': if ((s.waitT += dt) > 9) { release(s); think(s, '?', 1.5); s.state = 'pick'; s.timer = 0.5; } break;
    case 'work': workStaff(s, dt); break;
    case 'serve': serveStep(s, dt); break;
    case 'sleep':
      if ((s.timer -= dt) <= 0) { s.state = 'pick'; s.timer = 1; s.drinks = 2; s.needs.ti = 0; s.bubble = null; think(s, '?', 1.5); }
      else if (!s.bubble) s.bubble = { c: 'z', t: 99 };
      break;
    case 'look': if ((s.timer -= dt) <= 0) { s.state = 'pick'; s.timer = 0.3; } break;
    case 'sus': faceTo(s, G.p); if ((s.timer -= dt) <= 0) { s.state = 'pick'; s.timer = 0.3; } break;
    case 'panic':
      if ((s.fleeT -= dt) <= 0) { s.fleeT = 0.35; fleeCheck(s); }
      if (follow(s, 70, dt)) escape(s);
      break;
  }
  if (s.alive && s.state !== 'panic' && s.state !== 'sleep' && s.state !== 'stall' && !s.hidden) vision(s);
}

// Zeitvertreib: Darts, Kicker, Klavier, Schaukel, Angeln …
function playStep(s, dt) {
  const o = s.spot.obj, P = PLAY[o.type];
  s.playT += dt;
  if (Math.random() < dt * 0.1) think(s, P.icon, 1.2);
  if (o.type === 'shoe' && s.playT % 2.2 < dt) o.stuck = (o.stuck || 0) + 1;
  if (o.type === 'jetty' && Math.random() < dt * 0.025) { think(s, '!', 1.2); for (let k = 0; k < 6; k++) part(s.x + s.face * 14, s.y - 4, '#9cc6f5', 30, 0.5); }
  return false;
}
// Angesägt oder angekippt: Wer das Ding benutzt, verunglückt
function rigStep(s, dt) {
  const o = s.spot && s.spot.obj;
  if (!o || !o.sawed || o.broken || (s.sawT += dt) <= 2.5) return false;
  o.broken = true; o.sawed = false; Sound.sfx('thud');
  if (o.type === 'swing') { log(`Das Seil reißt! ${s.name} fliegt in hohem Bogen von der Schaukel.`); s.x += s.face * 10; }
  else if (o.type === 'vending') { log(`Der Snackautomat kippt um und begräbt ${s.name} unter sich.`); G.shake = 0.3; for (let k = 0; k < 20; k++) part(s.x, s.y - 8, pick(['#d63a3a', '#ffd84f', '#3f9a3a', '#ffffff']), 50, 0.7); }
  else { log(`Der Steg bricht ein. ${s.name} versinkt im Teich.`); for (let k = 0; k < 20; k++) part(s.x, s.y - 4, pick(['#9cc6f5', '#ffffff', '#3a7bd5']), 50, 0.7); }
  kill(s, { accident: true });
  return true;
}

// Personal: DJ legt auf, Barkeeper und Grillmeister bedienen
function workStaff(s, dt) {
  if (s.needs.bl > 0.88) { log(`${s.name} (${ROLE_LABEL[s.role]}) muss mal und macht Pause.`); s.state = 'pick'; if (!doActivity(s, 'toilet')) s.timer = 1; return; }
  if (s.role === 'dj') { s.dir = DIRS.down; if (G.beatNew && Math.random() < 0.06) think(s, 'note', 1); return; }
  const w = G.sheep.filter(o => o.alive && o.state === 'wait' && o.spot && o.spot.obj === s.post.obj).sort((a, b) => b.waitT - a.waitT)[0];
  if (w) { s.state = 'serve'; s.client = w; s.timer = 0; s.path = findPath(tileOf(s), [w.spot.x, s.post.tiles[0][1]]) || []; return; }
  s.dir = DIRS.down;
  if (Math.random() < dt * 0.3) { s.dir = pick([DIRS.down, DIRS.left, DIRS.right]); setFace(s); }
}
function serveStep(s, dt) {
  const c = s.client;
  if (!c || !c.alive || c.state !== 'wait') { s.state = 'work'; s.client = null; return; }
  if (s.path.length) { follow(s, 34, dt); return; }
  s.dir = DIRS.down; s.timer += dt;
  if (s.timer > 1.3) {
    const o = s.post.obj, serve = c.spot.serve;
    release(c); c.state = 'pick'; c.timer = 0.4;
    if (serve === 'cup') {
      c.needs.th = 0; c.needs.bl += 0.22; c.drinks++; c.item = 'cup'; c.itemT = 14; think(c, 'smile', 1);
      if (o.poisoned) { o.poisoned = false; c.doomed = 1; log(`${c.name} trinkt die vergiftete ${o.drink === 'lemon' ? 'Limo' : 'Runde'} …`); }
    } else { c.needs.hu = 0; c.item = 'plate'; c.itemT = 12; think(c, 'food', 1); }
    s.state = 'work'; s.client = null; s.timer = 0;
  }
}

function follow(e, speed, dt) {
  if (!e.path || !e.path.length) return true;
  const [tx, ty] = e.path[0], gx = tx * T + 8 + (e.ox || 0), gy = ty * T + 12;
  const dx = gx - e.x, dy = gy - e.y, d = Math.hypot(dx, dy), step = speed * dt;
  e.moving = true;
  if (d <= step) { e.x = gx; e.y = gy; e.path.shift(); return !e.path.length; }
  e.x += dx / d * step; e.y += dy / d * step; e.dir = Math.atan2(dy, dx); setFace(e);
  return false;
}

function vision(s) {
  for (const b of G.bodies) {
    if (b.carried) continue;
    if (sees(s, b.x, b.y)) { b.reported = true; panic(s, b.accident ? `${s.name} hat ein Unfallopfer gefunden!` : `${s.name} hat eine Leiche gefunden!`, b.accident); callDog('body', b); return; }
  }
  const p = G.p;
  if (p.carry && sees(s, p.x, p.y)) { p.known = true; panic(s, `${s.name} hat dich mit einer Leiche gesehen!`); callDog('body', p); }
}
function discoverCorpse(s, o) {
  const c = o.corpse; o.corpse = null; G.hidden = Math.max(0, G.hidden - 1);
  G.bodies.push({ ...c, x: o.x * T + 8, y: (o.y + 1) * T + 10, reported: true, carried: false });
  release(s); panic(s, `${s.name} öffnet die Kabine … und schreit!`, c.accident);
  callDog('body', G.bodies[G.bodies.length - 1]);
}
function startle(src, radius, except) {
  for (const o of G.sheep) {
    if (o === except || !o.alive || o.hidden || ['panic', 'sus', 'sleep', 'stall'].includes(o.state)) continue;
    if (dist(o, src) < radius) {
      if (o.role && (o.state === 'work' || o.state === 'serve')) { faceTo(o, src); o.bubble = { c: '?', t: 1.2 }; continue; }
      release(o); standUp(o); o.state = 'look'; o.timer = 1.4; o.path = [];
      faceTo(o, src); o.bubble = { c: '?', t: 1.4 };
    }
  }
}
function panic(s, msg, accident = false) {
  if (s.state === 'panic' || !s.alive) return;
  s.panicAcc = accident;
  s.client = null; release(s); standUp(s); s.state = 'panic'; s.bubble = { c: '!', t: 99 }; s.item = null;
  const ex = chooseExit(s, null); s.path = ex ? ex.path : []; s.exit = ex && ex.g; s.fleeT = 0.4; s.hooks = 0;
  Sound.sfx('scream'); log(msg);
  startle(s, 50, s);
}
// ---------- Flucht ----------
// Jedes Level hat mehrere Ausgänge. Fliehende Schafe verteilen sich darauf (kurze Wege bevorzugt, aber nicht
// immer der kürzeste) und meiden Wege, auf denen der Wolf lauert. Sehen sie ihn unterwegs, schlagen sie einen Haken.
const exits = () => G.L.gates || [G.L.gate];
function wolfNear(x, y, r) { const p = G.p; return !p.hideIn && Math.hypot(p.x - x, p.y - y) < r; }
function danger(s, path, g) {
  const p = G.p; if (p.hideIn) return 0;
  if (!sees(s, p.x, p.y, 140, Math.PI)) return 0;   // nur wer den Wolf gerade sieht, meidet ihn
  let d = 0;
  for (let i = 0; i < Math.min(path.length, 40); i++) { const [x, y] = path[i]; if (Math.hypot(x * T + 8 - p.x, y * T + 12 - p.y) < 2.5 * T) { d = 60; break; } }
  if (wolfNear(g[0] * T + 8, g[1] * T + 8, 6 * T)) d += 60;
  return d;
}
function chooseExit(s, avoid) {
  const opts = [];
  for (const g of exits()) {
    if (avoid && g[0] === avoid[0] && g[1] === avoid[1] && exits().length > 1) continue;
    const path = findPath(tileOf(s), g); if (!path) continue;
    opts.push({ g, path, cost: path.length + danger(s, path, g) });
  }
  if (!opts.length) return null;
  const min = Math.min(...opts.map(o => o.cost));
  let sum = 0; for (const o of opts) sum += (o.w = Math.exp(-(o.cost - min) / 9));
  let r = Math.random() * sum;
  for (const o of opts) if ((r -= o.w) <= 0) return o;
  return opts[0];
}
function fleeCheck(s) {
  const p = G.p;
  if (p.hideIn || !s.path.length || s.hooks > 4) return;
  if (!sees(s, p.x, p.y, 96, Math.PI) && !(dist(s, p) < 40)) return;   // Panik: Rundumblick
  let blocked = wolfNear(s.exit[0] * T + 8, s.exit[1] * T + 8, 6 * T);
  for (let i = 0; i < Math.min(s.path.length, 14) && !blocked; i++) { const [x, y] = s.path[i]; if (Math.hypot(x * T + 8 - p.x, y * T + 12 - p.y) < 2.2 * T) blocked = true; }
  if (!blocked) return;
  const ex = chooseExit(s, s.exit);
  if (!ex || (ex.g[0] === s.exit[0] && ex.g[1] === s.exit[1])) return;
  s.path = ex.path; s.exit = ex.g; s.hooks++; s.bubble = { c: '!', t: 99 };
  if (s.hooks === 1) log(`${s.name} sieht dich am Fluchtweg und schlägt einen Haken!`);
}
function escape(s) {
  s.alive = false; s.escaped = true;
  if (G.over) return;
  G.escaped++;
  Sound.sfx('escape'); log(`${s.name} ist geflohen und holt den Hütehund!`);
  if (G.escaped >= G.L.maxEscape) { finish(false, 'escaped'); return; }
  callDog(s.panicAcc ? 'accident' : 'escape'); checkWin();
}
function kill(s, { accident = false, burnt = false } = {}) {
  if (!s.alive) return;
  s.alive = false; release(s); s.path = [];
  if (s.state === 'stall' || s.hidden) {
    for (const o of G.objs) if (o.occ === s) { o.occ = null; o.corpse = { variant: s.variant, acc: s.acc, face: 1, accident, name: s.name }; o.corpseT = 0; }
    G.hidden++;
  } else {
    const y = s.y; standUp(s);
    G.bodies.push({ x: s.x, y: Math.max(y, s.y), variant: burnt ? 'burnt' : s.variant, acc: burnt ? null : s.acc, face: s.face, accident, reported: false, carried: false, name: s.name });
    splat(s.x, s.y, burnt);
  }
  if (accident) G.accidents++; else G.kills++;
  checkWin();
}

// ---------- Spieler ----------
function hit(x, y) { return solidPx(x - 5, y - 4) || solidPx(x + 5, y - 4) || solidPx(x - 5, y - 0.1) || solidPx(x + 5, y - 0.1); }
function moveP(e, dx, dy) { if (!hit(e.x + dx, e.y)) e.x += dx; if (!hit(e.x, e.y + dy)) e.y += dy; }
const keys = {}, touch = { vx: 0, vy: 0 };
function updPlayer(dt) {
  const p = G.p; p.cool -= dt; p.swing -= dt; p.moving = false;
  for (const o of G.objs) if (o.hideShake > 0) o.hideShake -= dt;
  if (p.hideIn && !p.action) return;
  if (p.action) {
    p.action.t += dt; watchAction();
    if (p.action && p.action.t >= p.action.dur) { const a = p.action; p.action = null; a.done(); }
    return;
  }
  let vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + touch.vx, vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0) + touch.vy;
  const m = Math.hypot(vx, vy);
  if (m > 0.2) {
    vx /= Math.max(1, m); vy /= Math.max(1, m);
    const sp = p.carry ? 40 : 64;
    moveP(p, vx * sp * dt, vy * sp * dt);
    p.dir = Math.atan2(vy, vx); setFace(p); p.moving = true; p.anim += dt;
  }
  if (p.carry) { p.carry.x = p.x - 12 * p.face; p.carry.y = p.y + 2; }
}
function witnesses(cb) { const p = G.p; if (p.hideIn) return; for (const s of G.sheep) if (s.alive && !s.hidden && s.state !== 'panic' && s.state !== 'sleep' && sees(s, p.x, p.y)) cb(s); }
function attack() {
  const p = G.p;
  if (p.action || p.cool > 0 || p.carry || p.hideIn || G.over) return;
  p.cool = 0.5; p.swing = 0.22;
  let best = null, bd = 20;
  for (const s of G.sheep) if (s.alive && !s.hidden) { const d = dist(s, p); if (d < bd) { bd = d; best = s; } }
  if (!best) return;
  faceTo(p, best);
  log(best.state === 'sleep' ? `${best.name} ist nicht mehr aufgewacht.` : `${best.name} wurde gerissen.`);
  kill(best); Sound.sfx('bite'); G.shake = 0.15;
  witnesses(s => { p.known = true; panic(s, `${s.name} hat den Angriff gesehen!`); });
  startle(p, 32);
  for (const d of G.dogs) if (sees(d, p.x, p.y, 104, 1.2)) p.known = true;
}
function watchAction() {
  const a = G.p.action, p = G.p;
  witnesses(s => {
    if (a.risky === 'attack') { p.known = true; panic(s, `${s.name} hat gesehen, wie du die Kabine gestürmt hast!`); }
    else if (a.risky === 'sus' && s.state !== 'sus') {
      p.known = true; release(s); standUp(s); s.state = 'sus'; s.timer = 1.6; s.path = []; s.bubble = { c: '?', t: 1.6 };
      log(`${s.name} beobachtet dich misstrauisch …`);
    }
  });
}
function nearRect(o, x, y) { const rx = o.x * T, ry = o.y * T, cx = clamp(x, rx, rx + o.w * T), cy = clamp(y, ry, ry + o.h * T); return Math.hypot(x - cx, y - cy); }
function findAction() {
  const p = G.p, x = p.x, y = p.y - 4;
  if (p.action || G.over) return null;
  if (p.hideIn) return { label: 'Versteck verlassen', at: p.hideIn, run: leaveHide };
  const near = G.objs.filter(o => !o.wall || o.type === 'switch').map(o => [o, nearRect(o, x, y)]).filter(([, d]) => d < 12).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  const isLoo = o => o.type === 'stall' || o.type === 'loo';
  if (p.carry) {
    for (const o of near) {
      if (o.hide && o.stored < o.hide) return { label: o.hideLabel, at: o, run: () => hideBody(o) };
      if (isLoo(o) && !o.occ && !o.corpse) return { label: 'Leiche in die Kabine setzen', at: o, run: () => stashInStall(o) };
    }
    for (const o of near) if (o.hide) return { label: 'Hier ist kein Platz mehr', at: o, run: () => {} };
    return { label: 'Leiche ablegen', run: drop };
  }
  let b = null, bd = 16;
  for (const bo of G.bodies) { const d = dist(bo, p); if (d < bd) { bd = d; b = bo; } }
  if (b) return { label: 'Leiche tragen', atBody: b, run: () => pickup(b) };
  for (const o of near) {
    if (isLoo(o) && o.occ && o.occ !== p) return { label: `Kabine stürmen (${o.occ.name})`, at: o, dur: 0.9, risky: 'attack', done: () => stallKill(o) };
    if (isLoo(o) && o.corpse) return { label: 'Leiche aus der Kabine holen', at: o, run: () => takeFromStall(o) };
    if (o.type === 'chest') return { label: p.known ? 'Verkleidung wechseln' : 'Verkleidung wechseln (du bist unerkannt)', at: o, dur: 1.5, done: () => { p.known = false; Sound.sfx('hide'); log('Frische Wolle, neues Glück. Niemand erkennt dich mehr.'); } };
    if (o.trap === 'dark') {
      if (G.dark > 0) return { label: 'Es ist schon dunkel', at: o, run: () => {} };
      if (G.switchCd > 0) return { label: `Sicherung kühlt ab (${Math.ceil(G.switchCd)} s)`, at: o, run: () => {} };
      return { label: o.label, at: o, dur: o.time, risky: 'sus', done: () => trigger(o) };
    }
    if (o.trap && !o.used && !o.broken) return { label: o.label, at: o, dur: o.time, risky: 'sus', done: () => trigger(o) };
    if (o.pHide && !(isLoo(o) && (o.occ || o.corpse))) return { label: o.pHide, at: o, dur: 0.45, risky: 'sus', done: () => enterHide(o) };
  }
  return null;
}
function interact() { const a = findAction(); if (!a) return; if (a.dur) { G.p.action = { ...a, t: 0 }; Sound.sfx('click'); } else a.run(); }
// Wolf versteckt sich
function enterHide(o) {
  const p = G.p; p.hideIn = o; p.moving = false; o.hideShake = 0.5; o.peek = true;
  if (o.type === 'stall' || o.type === 'loo') o.occ = p;
  Sound.sfx('hide');
  for (const d of G.dogs) if ((d.state === 'chase' || d.state === 'search') && sees(d, p.x, p.y, 104, 1.2)) {
    d.state = 'dig'; d.digAt = o; d.path = []; d.bubble = { c: '!', t: 3 };
  }
  log(G.dogs.some(d => d.state === 'dig') ? 'Der Spürhund hat genau gesehen, wo du hineingekrochen bist …' : 'Du hältst still und lauschst.');
}
function leaveHide() {
  const p = G.p, o = p.hideIn; if (!o) return;
  if (o.occ === p) o.occ = null;
  o.peek = false; o.hideShake = 0.4; p.hideIn = null; Sound.sfx('hide');
}
function pickup(b) { G.p.carry = b; b.carried = true; Sound.sfx('pick'); }
function drop() { const b = G.p.carry; b.carried = false; b.x = G.p.x; b.y = G.p.y + 1; G.p.carry = null; Sound.sfx('pick'); }
function hideBody(o) {
  const b = G.p.carry; G.bodies.splice(G.bodies.indexOf(b), 1); G.p.carry = null;
  o.stored++; G.hidden++; Sound.sfx('hide');
  for (let k = 0; k < 10; k++) part(o.x * T + 8, o.y * T + 6, o.type === 'hay' ? '#f2c94c' : o.type === 'bin' ? '#9aa3ab' : '#3f8a40', 40, 0.5);
}
function stashInStall(o) {
  const b = G.p.carry; G.bodies.splice(G.bodies.indexOf(b), 1); G.p.carry = null;
  o.corpse = { variant: b.variant, acc: b.acc, face: 1, accident: b.accident, name: b.name }; o.corpseT = 0; G.hidden++; Sound.sfx('hide');
  log('Die Kabine ist jetzt „besetzt“. Bis jemand die Tür aufmacht …');
}
function takeFromStall(o) {
  const c = o.corpse; o.corpse = null; G.hidden = Math.max(0, G.hidden - 1);
  const b = { ...c, x: G.p.x, y: G.p.y, reported: false, carried: false }; G.bodies.push(b); pickup(b);
}
function stallKill(o) {
  const s = o.occ; if (!s) return;
  log(`${s.name} kommt nicht mehr vom Klo zurück.`);
  Sound.sfx('bite'); G.shake = 0.2; kill(s); startle(G.p, 40);
}

// ---------- Fallen ----------
const center = o => ({ x: (o.x + o.w / 2) * T, y: (o.y + o.h / 2) * T + 4 });
function trigger(o) {
  switch (o.trap) {
    case 'explode': o.used = true; G.fuses.push({ o, t: o.fuse, kind: 'explode' }); log({ grill: 'Es zischt am Grill …', stove: 'Gas strömt aus dem Herd …', copier: 'Der Kopierer rattert und läuft heiß …', heater: 'Gas strömt aus dem Heizpilz …' }[o.type] || 'Die Box fängt an zu brummen …'); break;
    case 'shock': o.used = true; G.fuses.push({ o, t: o.fuse, kind: 'shock' }); Sound.sfx('click'); log('Es knistert im Serverschrank …'); break;
    case 'poison': o.used = true; o.poisoned = true; Sound.sfx('poison'); log(`${{ punch: 'Die Bowle', cooler: 'Der Wasserspender', coffee: 'Der Kaffee' }[o.type] || (o.drink === 'lemon' ? 'Die Limo' : 'Das Getränk')} ist vergiftet. Prost!`); break;
    case 'loft': o.used = true; G.fuses.push({ o, t: 0.7, kind: 'loft' }); Sound.sfx('click'); log('Die Luke knarzt …'); break;
    case 'saw':
      o.used = true; o.sawed = true; Sound.sfx('click');
      log({ swing: 'Das Seil ist angesägt. Wer als Nächstes schaukelt, fliegt.', vending: 'Der Snackautomat wackelt bedenklich. Guten Appetit!' }[o.type] || 'Die Bretter sind angesägt. Petri Heil!');
      break;
    case 'bees': o.used = true; G.fuses.push({ o, t: 1.4, kind: 'bees' }); Sound.sfx('bees'); log('Bsss. Die Bienen sind schlecht gelaunt.'); break;
    case 'dark':
      G.dark = 14; G.switchCd = 35; Sound.sfx('click'); log(G.L.theme === 'office' ? 'Sicherung raus! Auf der Etage sieht man kaum noch etwas.' : 'Licht aus! In der Scheune sieht man kaum noch etwas.');
      for (const s of G.sheep) if (s.alive && !s.hidden && isIndoor(...tileOf(s)) && Math.random() < 0.5) think(s, '!', 1.2);
      break;
  }
}
function updFuses(dt) {
  for (const f of G.fuses) {
    f.t -= dt; const c = center(f.o);
    if (f.kind === 'explode' && Math.random() < dt * 20) part(c.x + rnd(-4, 4), c.y - 12, pick(['#ffd84f', '#ff8a3d']), 30, 0.4);
    if (f.kind === 'shock' && Math.random() < dt * 25) part(c.x + rnd(-5, 5), c.y - rnd(4, 16), pick(['#bfe8ff', '#ffffff', '#4fd8ff']), 40, 0.25);
    if (f.kind === 'bees') for (let k = 0; k < 2; k++) part(c.x + rnd(-6, 6), c.y + rnd(-4, 8), pick(['#111', '#ffd84f']), 25, 0.6);
    if (f.t > 0) continue;
    f.done = true;
    if (f.kind === 'explode') {
      f.o.broken = true; Sound.sfx('boom'); G.shake = 0.5;
      for (let k = 0; k < 50; k++) part(c.x, c.y - 6, pick(['#ffd84f', '#ff8a3d', '#ff4f2d', '#555', '#fff1a8']), 120, rnd(0.4, 1));
      ectx.fillStyle = 'rgba(20,10,10,0.5)'; ectx.beginPath(); ectx.ellipse(c.x, c.y, f.o.radius * 0.6, f.o.radius * 0.4, 0, 0, 7); ectx.fill();
      let n = 0;
      for (const s of G.sheep) if (s.alive && !s.hidden && Math.hypot(s.x - c.x, s.y - 6 - c.y) < f.o.radius) { kill(s, { accident: true, burnt: true }); n++; }
      log(n ? `BUMM! ${n} Schaf${n > 1 ? 'e' : ''} erwischt.` : 'BUMM! Leider war niemand in der Nähe.');
      startle(c, 130);
    } else if (f.kind === 'loft') {
      const [zx, zy, zw, zh] = f.o.zone; Sound.sfx('thud'); G.shake = 0.3; G.piles.push(f.o.zone);
      for (let k = 0; k < 50; k++) part((zx + Math.random() * zw) * T, (zy + Math.random() * zh) * T, pick(['#f2c94c', '#d9a93a', '#fff1a8']), 50, rnd(0.4, 0.9));
      let n = 0;
      for (const s of G.sheep) { if (!s.alive || s.hidden) continue; const [tx, ty] = tileOf(s); if (tx >= zx && tx < zx + zw && ty >= zy && ty < zy + zh) { kill(s, { accident: true }); n++; } }
      log(n ? `Heu-Lawine! ${n} Schaf${n > 1 ? 'e' : ''} begraben.` : 'Heu-Lawine … auf leeren Boden.');
      startle({ x: (zx + zw / 2) * T, y: (zy + zh / 2) * T }, 90);
    } else if (f.kind === 'shock') {
      f.o.broken = true; Sound.sfx('boom'); G.shake = 0.35;
      for (let k = 0; k < 40; k++) part(c.x, c.y - 8, pick(['#bfe8ff', '#ffffff', '#4fd8ff', '#555']), 110, rnd(0.3, 0.8));
      let n = 0;
      for (const s of G.sheep) if (s.alive && !s.hidden && Math.hypot(s.x - c.x, s.y - 6 - c.y) < f.o.radius) { kill(s, { accident: true, burnt: true }); n++; }
      G.dark = Math.max(G.dark, 20);
      log((n ? `Kurzschluss! ${n} Schaf${n > 1 ? 'e' : ''} unter Strom. ` : 'Kurzschluss! ') + 'Stromausfall auf der ganzen Etage.');
      startle(c, 100);
    } else if (f.kind === 'bees') {
      const r = f.o.radius; let n = 0;
      for (let k = 0; k < 40; k++) part(c.x + rnd(-r, r), c.y + rnd(-r, r), pick(['#111', '#ffd84f']), 40, 0.9);
      for (const s of G.sheep) if (s.alive && !s.hidden && Math.hypot(s.x - c.x, s.y - c.y - 8) < r) { kill(s, { accident: true }); n++; }
      log(n ? `Der Schwarm hat ${n} Schaf${n > 1 ? 'e' : ''} erwischt.` : 'Die Bienen fliegen davon. Niemand war da.');
    }
  }
  G.fuses = G.fuses.filter(f => !f.done);
}

// Musik hängt am DJ und an den Boxen
function updMusic() {
  const dj = G.sheep.find(s => s.post && s.post.role === 'dj');
  const sp = G.objs.filter(o => o.type === 'speaker'), speakersOk = !sp.length || sp.some(o => !o.broken);
  const on = !!G.L.music && (!dj || (dj.alive && dj.state === 'work')) && speakersOk;
  if (on === G.music) return;
  G.music = on;
  if (on) { log('Die Musik läuft wieder!'); if (mode === 'play') Sound.startMusic(G.L.bpm); }
  else { log(!speakersOk ? 'Die Boxen sind hin. Stille.' : dj && !dj.alive ? 'Die Musik ist aus. Wo ist der DJ?' : `${dj ? dj.name : 'Der DJ'} macht Pause – die Musik ist aus.`); Sound.stopMusic(); }
}

// ---------- Spürhunde ----------
// Wird eine Leiche gefunden, kommt ein Spürhund. Er schnüffelt an der Leiche, nimmt die Witterung auf und
// sucht den Täter: Er läuft Stellen in der Nähe der Spur ab und beschnüffelt Verstecke. Wer ihm zu nahe
// kommt, wird gerochen; wer sich vor seinen Augen versteckt, wird herausgezogen.
const DOG_MAX = 2, SMELL = 40;
// Ein Unfall ist kein Mord: Dann räumt der Hund nur auf und sucht niemanden.
const isMurder = (reason, at) => reason === 'escape' || (reason === 'body' && !(at && at.accident));
function callDog(reason, at) {
  if (reason === 'body' && at && at.accident) reason = 'accident';
  const active = G.dogs.filter(d => d.state !== 'leave');
  for (const d of active) {
    if (isMurder(reason, at) && !d.hunt) { d.hunt = true; d.searchT = Math.max(d.searchT, 45); }
    if (at && G.bodies.includes(at) && d.state === 'search') { d.state = 'inv'; d.tb = at; d.path = []; }
  }
  if (active.length + G.dogQ.length >= DOG_MAX) return;
  if (reason === 'body' && active.length && G.dogQ.length) return;
  G.dogQ.push({ t: reason === 'body' ? 5 : 2.5, reason, at });
}
function spawnDog(job) {
  const n = G.dogs.length, ref = job.at || G.p;
  const [gx, gy] = exits().slice().sort((a, b) => Math.hypot(a[0] * T - ref.x, a[1] * T - ref.y) - Math.hypot(b[0] * T - ref.x, b[1] * T - ref.y))[0];
  const d = { id: n, x: gx * T + 8 + n * 6, y: gy * T + 12, dir: -Math.PI / 2, face: 1, state: 'search', path: [], timer: 0, searchT: 45,
    lost: 0, repath: 0, anim: 0, moving: false, bubble: null, center: null, scentT: 0, checked: new Set(), tb: null, sniffObj: null,
    hunt: isMurder(job.reason, job.at) };
  if (job.at && G.bodies.includes(job.at)) { d.state = 'inv'; d.tb = job.at; }
  else { const s = pick(G.sheep.filter(s => s.alive && !s.hidden)) || G.p; d.center = { x: s.x, y: s.y }; }
  G.dogs.push(d);
  Sound.sfx('bark');
  if (!d.hunt) { d.state = 'tidy'; d.path = []; }
  log(!d.hunt ? 'Ein Hund kommt und schaut sich den Unfall an.' : job.reason === 'body' ? 'Ein Spürhund ist eingetroffen und nimmt die Witterung auf!' : 'Der Hütehund ist da und schnüffelt herum!');
}
function nearestExitPath(e) {
  let best = []; for (const g of exits()) { const p = findPath(tileOf(e), g); if (p && (!best.length || p.length < best.length)) best = p; }
  return best;
}
function startSearch(d, at, noise) {
  d.state = 'search'; d.path = []; d.sniffObj = null; d.checked = new Set();
  d.center = { x: at.x + rnd(-noise, noise) * T, y: at.y + rnd(-noise, noise) * T };
  d.searchT = Math.max(d.searchT, 30); d.scentT = 7;
}
function startChase(d, msg) {
  const p = G.p; d.hunt = true;
  if (p.hideIn) leaveHide();
  p.known = true; d.state = 'chase'; d.lost = 0; d.repath = 0; d.path = [];
  d.bubble = { c: '!', t: 2 }; Sound.sfx('bark'); log(msg);
}
function hideSpots() { return G.objs.filter(o => (o.pHide || o.hide) && !o.broken); }
function frontTile(o) {
  for (const [x, y] of [[o.x - 1, o.y], [o.x + o.w, o.y], [o.x, o.y + o.h], [o.x, o.y - 1], [o.x + o.w - 1, o.y + o.h]]) if (!solidTile(x, y)) return [x, y];
  return null;
}
function nextSniff(d) {
  const c = d.center, near = hideSpots().filter(o => !d.checked.has(o) && Math.hypot((o.x + 0.5) * T - c.x, (o.y + 0.5) * T - c.y) < 6.5 * T);
  if (near.length && Math.random() < 0.6) {
    const o = near.sort((a, b) => Math.hypot(a.x * T - c.x, a.y * T - c.y) - Math.hypot(b.x * T - c.x, b.y * T - c.y))[Math.floor(Math.random() * Math.min(2, near.length))];
    const ft = frontTile(o), path = ft && findPath(tileOf(d), ft);
    if (path) { d.path = path; d.sniffObj = o; return; }
    d.checked.add(o);
  }
  for (let k = 0; k < 6; k++) {
    const tx = Math.floor(c.x / T + rnd(-4, 4)), ty = Math.floor(c.y / T + rnd(-4, 4));
    if (solidTile(tx, ty)) continue;
    const path = findPath(tileOf(d), [tx, ty]);
    if (path) { d.path = path; return; }
  }
  d.timer = 0.6;
}
function updDog(d, dt) {
  const p = G.p; d.anim += dt; d.moving = false;
  if (d.bubble && (d.bubble.t -= dt) <= 0) d.bubble = null;
  const visible = !p.hideIn;
  const seeP = visible && sees(d, p.x, p.y, 104, 1.2);
  const smell = visible && dist(d, p) < SMELL && los(d.x, d.y - 6, p.x, p.y - 6);
  const hunting = d.hunt && (d.state === 'search' || d.state === 'inv' || d.state === 'sniff');
  if (d.state !== 'chase' && d.state !== 'dig' && d.state !== 'leave') {
    if (seeP && (p.known || p.carry || (p.action && p.action.risky))) startChase(d, 'Der Spürhund hat dich erkannt! Lauf und versteck dich!');
    else if (smell && hunting) startChase(d, 'Der Spürhund hat deine Witterung in der Nase! Lauf!');
    else if (seeP && hunting && d.state === 'search' && !d.eyed) { d.eyed = 4; d.center = { x: p.x, y: p.y }; d.bubble = { c: '?', t: 1.5 }; }
  }
  if (d.eyed) d.eyed = Math.max(0, d.eyed - dt);
  for (const b of G.bodies) if (!b.carried && !b.reported && sees(d, b.x, b.y, 104, 1.2)) b.reported = true;
  switch (d.state) {
    case 'chase':
      if ((d.repath -= dt) <= 0) { d.repath = 0.3; d.path = findPath(tileOf(d), tileOf(p)) || []; }
      if (d.path.length) follow(d, 66, dt);
      else { const dd = dist(d, p) || 1; d.x += (p.x - d.x) / dd * 66 * dt; d.y += (p.y - d.y) / dd * 66 * dt; faceTo(d, p); d.moving = true; }
      if (seeP) { d.lost = 0; d.last = { x: p.x, y: p.y }; } else d.lost += dt;
      if (!p.known) { startSearch(d, p, 3); log('Der Spürhund stutzt: neue Wolle, anderer Geruch.'); break; }
      if (d.lost > 2.5) { startSearch(d, d.last || p, 1.5); d.bubble = { c: '?', t: 2 }; log('Der Spürhund hat dich aus den Augen verloren und schnüffelt herum …'); }
      if (visible && dist(d, p) < 10) finish(false, 'caught');
      break;
    case 'dig': {
      const o = d.digAt;
      if (p.hideIn !== o) { startSearch(d, p, 1); break; }
      if (!d.path.length) { const ft = frontTile(o); d.path = (ft && findPath(tileOf(d), ft)) || []; if (!d.path.length && nearRect(o, d.x, d.y) > 14) { startSearch(d, p, 1); break; } }
      if (follow(d, 66, dt) || nearRect(o, d.x, d.y - 4) < 14) { leaveHide(); log('Der Spürhund zerrt dich aus dem Versteck!'); finish(false, 'caught'); }
      break;
    }
    case 'inv': {
      const b = d.tb;
      if (!G.bodies.includes(b) || b.carried) {
        if (b && b.carried) { d.hunt = true; startSearch(d, p, 3); }   // jemand schleppt die Leiche weg: verdächtig!
        else if (d.hunt) startSearch(d, b || d, 3); else d.state = 'tidy';
        break;
      }
      if (!d.path.length && (d.repath -= dt) <= 0) { d.repath = 1; d.path = findPath(tileOf(d), tileOf(b)) || []; }
      if (d.path.length) follow(d, 62, dt);
      if (dist(d, b) < 16) { d.state = 'sniff'; d.timer = 1.6; d.path = []; d.bubble = { c: '?', t: 1.6 }; faceTo(d, b); }
      break;
    }
    case 'sniff':
      if ((d.timer -= dt) <= 0) {
        if (G.bodies.includes(d.tb)) { G.bodies.splice(G.bodies.indexOf(d.tb), 1); G.cleaned++; }
        if (!d.hunt) { d.state = 'tidy'; d.path = []; d.bubble = null; log('Der Hund schnüffelt am Opfer: ein tragischer Unfall. Er bringt es weg.'); break; }
        Sound.sfx('bark'); d.bubble = { c: '!', t: 1.2 };
        startSearch(d, p.hideIn ? (p.hidePos || p) : p, p.hideIn ? 6 : 4);
        log('Der Spürhund hat die Spur aufgenommen und sucht den Täter!');
      }
      break;
    case 'search': {
      d.searchT -= dt;
      if (d.searchT <= 0) { d.state = 'leave'; d.path = nearestExitPath(d); log('Der Spürhund gibt die Suche auf.'); break; }
      if ((d.scentT -= dt) <= 0) {             // Witterung auffrischen: ohne Versteck führt die Spur zu dir
        d.scentT = 8;
        if (!p.hideIn) { d.center = { x: p.x + rnd(-4, 4) * T, y: p.y + rnd(-4, 4) * T }; d.checked = new Set(); }
        else d.center = { x: d.center.x + rnd(-2.5, 2.5) * T, y: d.center.y + rnd(-2.5, 2.5) * T };
      }
      const reported = G.bodies.find(b => b.reported && !b.carried && dist(b, d) < 120);
      if (reported) { d.state = 'inv'; d.tb = reported; d.path = []; break; }
      if (d.path.length) { if (follow(d, d.sniffObj ? 46 : 40, dt) && d.sniffObj) { d.state = 'sniffSpot'; d.timer = 1.8; faceTo(d, center(d.sniffObj)); d.bubble = { c: '?', t: 1.8 }; } }
      else if ((d.timer -= dt) <= 0) nextSniff(d);
      if (Math.random() < dt * 3) part(d.x + d.face * 8, d.y - 4, '#d9cbb0', 10, 0.3);
      break;
    }
    case 'sniffSpot': {
      const o = d.sniffObj;
      if (Math.random() < dt * 6) part((o.x + 0.5) * T, o.y * T + 8, '#d9cbb0', 14, 0.4);
      if ((d.timer -= dt) > 0) break;
      d.checked.add(o); d.sniffObj = null; d.state = 'search'; d.timer = 0.3;
      if (p.hideIn === o) {
        if (Math.random() < (o.find || 0.5)) { startChase(d, 'Der Spürhund hat dich im Versteck erschnüffelt! Lauf!'); break; }
        log('Der Spürhund schnüffelt an deinem Versteck … und trottet weiter. Puh.');
      }
      if (o.stored > 0 || o.corpse) {          // versteckte Leichen kann er auch finden
        if (Math.random() < 0.5) {
          if (o.corpse) o.corpse = null; else o.stored--;
          G.hidden = Math.max(0, G.hidden - 1); G.cleaned++; Sound.sfx('bark'); d.bubble = { c: '!', t: 1.5 };
          d.center = { x: (o.x + 0.5) * T, y: (o.y + 1) * T }; d.searchT += 10;
          log('Der Spürhund hat eine versteckte Leiche gefunden und weggeschafft. Er sucht jetzt noch gründlicher.');
        }
      }
      break;
    }
    case 'tidy': {
      if (d.hunt) { startSearch(d, d, 4); break; }
      const b = G.bodies.filter(b => b.reported && !b.carried).sort((a, b2) => dist(a, d) - dist(b2, d))[0];
      if (b) { d.state = 'inv'; d.tb = b; d.path = []; break; }
      d.state = 'leave'; d.path = nearestExitPath(d); log('Der Hund trottet wieder davon.');
      break;
    }
    case 'leave': if (follow(d, 46, dt)) { d.gone = true; log('Der Spürhund ist wieder abgezogen.'); } break;
  }
}
function updDogs(dt) {
  for (const j of G.dogQ) if ((j.t -= dt) <= 0) { j.done = true; spawnDog(j); }
  G.dogQ = G.dogQ.filter(j => !j.done);
  for (const d of G.dogs) updDog(d, dt);
  G.dogs = G.dogs.filter(d => !d.gone);
}

// ---------- Effekte & Ablauf ----------
function part(x, y, col, sp, life) { const a = rnd(0, Math.PI * 2), v = rnd(0.2, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, col, life, max: life }); }
function splat(x, y, burnt) {
  for (let k = 0; k < 26; k++) {
    const a = rnd(0, 7), r = rnd(0, 10);
    ectx.fillStyle = burnt ? pick(['#2a2222', '#3a2e2e']) : pick(['#8e1b1b', '#b32626', '#5e0f12', '#a02020']);
    ectx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 2 + Math.sin(a) * r * 0.5), 1 + (k % 3 === 0), 1);
  }
  for (let k = 0; k < 10; k++) part(x, y - 8, burnt ? '#333' : '#b32626', 40, 0.4);
}
function log(msg) { if (!G) return; G.log.unshift({ msg, t: G.time }); G.log.length = Math.min(G.log.length, 4); G.hudT = 0; }
function checkWin() { if (!G.over && G.sheep.every(s => !s.alive)) finish(true, 'win'); }
function finish(win, reason) {
  if (G.over) return;
  G.over = true; G.overT = 0; G.result = { win, reason };
  Sound.stopMusic(); Sound.sfx(win ? 'win' : 'lose');
  if (win && G.i + 1 >= unlocked) { unlocked = Math.min(LEVELS.length, G.i + 2); try { localStorage.setItem('wolf_unlocked', unlocked); } catch (e) {} }
}
function update(dt) {
  G.time += dt;
  const b = Math.floor(G.time * (G.L.bpm || 120) / 60);
  G.beatNew = b !== G.beat; G.beat = b;
  G.shake = Math.max(0, G.shake - dt);
  if (G.dark > 0) { G.dark -= dt; if (G.dark <= 0) log('Jemand hat das Licht wieder angemacht.'); }
  G.switchCd = Math.max(0, G.switchCd - dt);
  for (const o of G.objs) if (o.corpse) o.corpseT += dt;
  if (mode === 'play' && !G.over) updPlayer(dt);
  for (const s of G.sheep) if (s.alive) {
    updSheep(s, dt);
    if (s.doomed && s.alive && (s.doomed -= dt) <= 0) kill(s, { accident: true });
  }
  updMusic();
  updFuses(dt);
  if (mode === 'play' && !G.over) updDogs(dt);
  for (const o of G.objs) o.inUse = 0;
  for (const s of G.sheep) if (s.alive && s.state === 'act' && s.spot && s.spot.kind === 'play') s.spot.obj.inUse++;
  for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 120 * dt; q.vx *= 0.96; }
  G.parts = G.parts.filter(q => q.life > 0);
  const [ptx, pty] = tileOf(G.p);
  Sound.setMuffled(G.dark > 0 || (mode === 'play' && !isIndoor(ptx, pty) && !G.objs.some(o => o.type === 'dj' && Math.hypot(o.x - ptx, o.y - pty) < 9)));
  updCam(dt);
  if (G.over && (G.overT += dt) > 1.2 && mode === 'play') showEnd();
}
