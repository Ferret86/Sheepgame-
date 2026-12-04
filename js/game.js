{
// ---------- Setup ----------
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d');
const VW = 320, VH = 180;                    // Bildausschnitt in Pixeln (Kamera)
cvs.width = VW; cvs.height = VH; ctx.imageSmoothingEnabled = false;
let COLS = 0, ROWS = 0, W = 0, H = 0;        // Kartengröße, pro Level gesetzt
const mk = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
const [bg, bctx] = mk(), [dk, dctx] = mk(), [decal, ectx] = mk(), [indoor, ictx] = mk();
const mini = document.getElementById('mini'), mctx = mini.getContext('2d');
const [miniBg, mbctx] = mk();
const cam = { x: 0, y: 0 };
let showMini = true;

const SOLID_T = new Set(['#', 'f', 'T', '~']);
const BLOCK_T = new Set(['#', 'T']);
const NAMES = ['Dolly', 'Flocke', 'Wolle', 'Lämmi', 'Bärbel', 'Knut', 'Molly', 'Heidi', 'Mähx', 'Rosi', 'Bruno', 'Locke',
  'Krause', 'Polly', 'Fritzi', 'Schnucki', 'Wilma', 'Otto', 'Tilda', 'Bömmel'];
const HATS = [['#ff4f8b', '#ffd84f'], ['#4fd8ff', '#ff4f8b'], ['#ffd84f', '#a46bff'], ['#a46bff', '#4fd8ff']];
const DANCE = ['#ff4f8b', '#4fd8ff', '#ffd84f', '#a46bff'];
const VIEW = 76, HALF = 1.05;

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const hash = (x, y, k = 0) => {
  let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

let G = null, mode = 'title', levelIdx = 0, showCones = true;
let unlocked = 1;
try { unlocked = Math.max(1, +localStorage.getItem('wolf_unlocked') || 1); } catch (e) {}

// ---------- Karte ----------
const tileAt = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? '#' : G.map[y][x];
const solidTile = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? true : G.solid[y][x];
const solidPx = (x, y) => solidTile(Math.floor(x / T), Math.floor(y / T));
const tileOf = e => [Math.floor(e.x / T), Math.floor((e.y - 2) / T)];

function findPath(a, b) {
  const [sx, sy] = a, [tx, ty] = b;
  if (sx === tx && sy === ty) return [];
  if (solidTile(tx, ty)) return null;
  const prev = new Int16Array(COLS * ROWS).fill(-1), start = sy * COLS + sx, goal = ty * COLS + tx;
  const q = [start]; prev[start] = start;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    if (c === goal) {
      const path = []; let n = goal;
      while (n !== start) { path.push([n % COLS, (n / COLS) | 0]); n = prev[n]; }
      return path.reverse();
    }
    const cx = c % COLS, cy = (c / COLS) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, n = ny * COLS + nx;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || G.solid[ny][nx] || prev[n] >= 0) continue;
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
function rangeFor(x, y, range) {
  return (G.dark > 0 && tileAt(Math.floor(x / T), Math.floor((y - 2) / T)) === '.') ? Math.min(range, 30) : range;
}
function sees(v, x, y, range = VIEW, half = HALF) {
  const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy);
  if (d > rangeFor(x, y, range)) return false;
  if (d > 10) {
    let a = Math.atan2(dy, dx) - v.dir; a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) > half) return false;
  }
  return los(v.x, v.y - 5, x, y - 5);
}
function setFace(e) { const c = Math.cos(e.dir); if (Math.abs(c) > 0.3) e.face = c < 0 ? -1 : 1; }
function faceTo(e, t) { e.dir = Math.atan2(t.y - e.y, t.x - e.x); setFace(e); }

// ---------- Level laden ----------
function loadLevel(i) {
  const L = LEVELS[i];
  COLS = Math.max(...L.map.map(r => r.length)); ROWS = L.map.length; W = COLS * T; H = ROWS * T;
  for (const c of [bg, dk, decal, indoor]) { c.width = W; c.height = H; }
  miniBg.width = mini.width = COLS * 2; miniBg.height = mini.height = ROWS * 2;
  const map = L.map.map(r => (r + ','.repeat(COLS)).slice(0, COLS));
  G = {
    L, i, map, time: 0, beat: 0, beatNew: false, sheep: [], bodies: [], parts: [], fuses: [], piles: [],
    dog: null, dogTimer: -1, dark: 0, switchCd: 0, escaped: 0, kills: 0, accidents: 0, hidden: 0, cleaned: 0,
    over: false, overT: 0, result: null, shake: 0, log: [], hudT: 0,
  };
  G.solid = map.map(r => [...r].map(c => SOLID_T.has(c)));
  G.objs = L.objects.map((o, k) => ({ ...OBJ[o.type], ...o, id: k, w: o.w || 1, h: o.h || 1, used: false, stored: 0, poisoned: false, occ: null, broken: false }));
  for (const o of G.objs) if (o.solid) for (let dy = 0; dy < o.h; dy++) for (let dx = 0; dx < o.w; dx++) G.solid[o.y + dy][o.x + dx] = true;

  G.spots = [];
  map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'd') G.spots.push({ x, y, kind: 'dance' }); }));
  for (const o of G.objs) {
    if (o.type === 'buffet' || o.type === 'trough')
      for (let dx = 0; dx < o.w; dx++) if (!solidTile(o.x + dx, o.y + 1)) G.spots.push({ x: o.x + dx, y: o.y + 1, kind: 'eat', obj: o });
    if (o.type === 'punch' || o.type === 'lemon') G.spots.push({ x: o.x, y: o.y + 1, kind: 'drink', obj: o });
    if (o.type === 'loo') G.spots.push({ x: o.x, y: o.y + 1, kind: 'loo', obj: o });
  }
  for (const [x, y] of L.chat) if (!solidTile(x, y)) G.spots.push({ x, y, kind: 'chat' });
  G.spots.forEach(s => s.taken = null);

  renderBG(); ectx.clearRect(0, 0, W, H);
  const dance = G.spots.filter(s => s.kind === 'dance');
  G.danceC = dance.length ? { x: dance.reduce((a, s) => a + s.x, 0) / dance.length * T + 8, y: dance.reduce((a, s) => a + s.y, 0) / dance.length * T + 8 } : null;
  cam.x = clamp(L.start[0] * T - VW / 2, 0, Math.max(0, W - VW)); cam.y = clamp(L.start[1] * T - VH / 2, 0, Math.max(0, H - VH));
  G.p = { x: L.start[0] * T + 8, y: L.start[1] * T + 12, dir: 0, face: 1, carry: null, known: false, action: null, cool: 0, swing: 0, anim: 0, moving: false };

  const free = [];
  map.forEach((r, y) => [...r].forEach((c, x) => {
    if (!G.solid[y][x] && c !== '=' && Math.hypot(x - L.start[0], y - L.start[1]) > 4) free.push([x, y]);
  }));
  const names = [...NAMES].sort(() => Math.random() - 0.5);
  for (let n = 0; n < L.sheep; n++) {
    const [x, y] = free.splice(Math.floor(Math.random() * free.length), 1)[0];
    const ox = Math.round(rnd(-3, 3));
    G.sheep.push({
      id: n, name: names[n % names.length], x: x * T + 8 + ox, y: y * T + 12, ox, dir: rnd(-3, 3), face: 1,
      state: 'pick', timer: rnd(0, 1.5), path: [], spot: null, alive: true, hidden: false, anim: rnd(0, 1),
      bubble: null, speed: rnd(24, 32), moving: false,
      variant: Math.random() < 0.1 ? 'black' : pick(['white', 'white', 'cream', 'grey']),
      hat: Math.random() < 0.45 ? pick(HATS) : null,
    });
  }
}

// ---------- Hintergrund ----------
function px(c, col, x, y, w = 1, h = 1) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function grass(c, X, Y, tx, ty) {
  px(c, '#4c8a3c', X, Y, T, T);
  for (let k = 0; k < 14; k++) {
    const r = hash(tx, ty, k), r2 = hash(tx, ty, k + 50);
    px(c, k % 3 ? '#5c9c48' : '#3f7a33', X + Math.floor(r * 16), Y + Math.floor(r2 * 16), 1, k % 3 ? 2 : 1);
  }
  if (hash(tx, ty, 99) < 0.12) { const fx = X + 3 + Math.floor(hash(tx, ty, 7) * 10), fy = Y + 3 + Math.floor(hash(tx, ty, 8) * 10); px(c, hash(tx, ty, 9) < 0.5 ? '#fff6d8' : '#ffd84f', fx, fy); px(c, '#f29bb4', fx + 1, fy + 1); }
}
function renderBG() {
  const c = bctx; c.clearRect(0, 0, W, H);
  const isWall = (x, y) => tileAt(x, y) === '#';
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const ch = G.map[ty][tx], X = tx * T, Y = ty * T;
    if (ch === '.' || ch === 'd') {
      px(c, '#94603a', X, Y, T, T);
      for (let r = 0; r < 4; r++) {
        px(c, '#7a4b2c', X, Y + r * 4 + 3, T, 1);
        px(c, '#6d4127', X + Math.floor(hash(tx, ty * 4 + r) * 15), Y + r * 4, 1, 3);
        if (hash(tx, ty, r + 20) < 0.2) px(c, '#a87048', X + Math.floor(hash(tx, ty, r) * 12), Y + r * 4 + 1, 3, 1);
      }
    } else if (ch === ',' || ch === 'f' || ch === 'T' || ch === '=') {
      grass(c, X, Y, tx, ty);
    } else if (ch === 'p') {
      px(c, '#b8956a', X, Y, T, T);
      for (let k = 0; k < 6; k++) px(c, k % 2 ? '#9c7b54' : '#cdb088', X + Math.floor(hash(tx, ty, k) * 15), Y + Math.floor(hash(tx, ty, k + 9) * 15), 2, 1);
    } else if (ch === '~') {
      px(c, '#3a7bd5', X, Y, T, T);
      if (tileAt(tx, ty - 1) !== '~') { px(c, '#cdb088', X, Y, T, 2); px(c, '#2b5ea8', X, Y + 2, T, 2); }
      if (tileAt(tx - 1, ty) !== '~') px(c, '#2b5ea8', X, Y, 2, T);
      if (tileAt(tx + 1, ty) !== '~') px(c, '#2b5ea8', X + 14, Y, 2, T);
      if (tileAt(tx, ty + 1) !== '~') { px(c, '#2b5ea8', X, Y + 13, T, 1); px(c, '#cdb088', X, Y + 14, T, 2); }
    }
    if (ch === 'f') {
      const vert = tileAt(tx, ty - 1) === 'f' || tileAt(tx, ty + 1) === 'f';
      const hor = tileAt(tx - 1, ty) === 'f' || tileAt(tx + 1, ty) === 'f' || tileAt(tx - 1, ty) === '#';
      if (hor || !vert) { px(c, '#8b6a43', X, Y + 6, T, 2); px(c, '#8b6a43', X, Y + 11, T, 2); px(c, '#a9845a', X, Y + 6, T, 1); }
      if (vert) { px(c, '#8b6a43', X + 6, Y, 2, T); px(c, '#8b6a43', X + 10, Y, 2, T); }
      px(c, '#5e4429', X + 2, Y + 3, 3, 12); px(c, '#7d5c38', X + 2, Y + 3, 3, 1);
    }
    if (ch === '=') {
      px(c, '#b8956a', X, Y, T, T);
      px(c, '#5e4429', tileAt(tx - 1, ty) === '=' ? X + 13 : X, Y + 2, 3, 13);
    }
    if (ch === '#') {
      const face = !isWall(tx, ty + 1) && ty + 1 < ROWS;
      if (face) {
        px(c, '#3b1c1a', X, Y, T, 6);
        px(c, '#a8352c', X, Y + 6, T, 10);
        for (let k = 0; k < 4; k++) px(c, '#86261f', X + k * 4 + 3, Y + 7, 1, 9);
        px(c, '#e8dcc4', X, Y + 6, T, 1);
        px(c, '#5e1a15', X, Y + 15, T, 1);
      } else {
        px(c, '#3b1c1a', X, Y, T, T);
        px(c, '#4a2420', X + Math.floor(hash(tx, ty) * 12), Y + Math.floor(hash(tx, ty, 3) * 12), 3, 1);
      }
    }
  }
  // Maske fürs Licht-aus (nur innen) und Grundbild der Minikarte
  ictx.clearRect(0, 0, W, H); ictx.fillStyle = 'rgba(8,5,22,0.88)';
  const MC = { '#': '#5e1a15', '.': '#94603a', 'd': '#a46bff', ',': '#4c8a3c', 'f': '#6b4f30', 'T': '#24522a', '~': '#3a7bd5', 'p': '#b8956a', '=': '#f2c94c' };
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const ch = G.map[ty][tx];
    if (ch === '.' || ch === '#' || ch === 'd') ictx.fillRect(tx * T, ty * T, T, T);
    mbctx.fillStyle = G.solid[ty][tx] && ch !== '#' && ch !== 'T' && ch !== '~' && ch !== 'f' ? '#2a1a10' : (MC[ch] || '#4c8a3c');
    mbctx.fillRect(tx * 2, ty * 2, 2, 2);
  }
  // Bäume zuletzt, damit die Kronen überlappen dürfen
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) if (G.map[ty][tx] === 'T') {
    const X = tx * T, Y = ty * T;
    px(c, 'rgba(0,0,0,0.25)', X + 2, Y + 12, 12, 3);
    px(c, '#5b3a22', X + 6, Y + 8, 4, 7);
    c.fillStyle = '#24522a'; c.beginPath(); c.arc(X + 8, Y + 5, 8, 0, 7); c.fill();
    c.fillStyle = '#2f6b34'; c.beginPath(); c.arc(X + 7, Y + 4, 6.5, 0, 7); c.fill();
    c.fillStyle = '#3f8a40'; c.beginPath(); c.arc(X + 5, Y + 2, 3, 0, 7); c.fill();
  }
}

// ---------- Schafe ----------
function release(s) { if (s.spot) { if (s.spot.taken === s) s.spot.taken = null; s.spot = null; } }

function choose(s) {
  const w = { dance: G.L.music ? 4 : 0, eat: 2, drink: 2, chat: 3, loo: 1, wander: 1.5 };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  for (let tries = 0; tries < 6; tries++) {
    let r = Math.random() * tot, kind = 'wander';
    for (const k in w) { r -= w[k]; if (r <= 0) { kind = k; break; } }
    if (kind === 'wander') {
      const [cx, cy] = tileOf(s);
      const tx = clamp(cx + Math.round(rnd(-4, 4)), 0, COLS - 1), ty = clamp(cy + Math.round(rnd(-4, 4)), 0, ROWS - 1);
      if (solidTile(tx, ty) || tileAt(tx, ty) === '=') continue;
      const p = findPath([cx, cy], [tx, ty]);
      if (p) { s.path = p; s.state = 'goto'; return; }
      continue;
    }
    const opts = G.spots.filter(p => p.kind === kind && !p.taken && (kind !== 'loo' || !p.obj.occ) && !(p.obj && p.obj.broken));
    if (!opts.length) continue;
    const sp = pick(opts), p = findPath(tileOf(s), [sp.x, sp.y]);
    if (p) { sp.taken = s; s.spot = sp; s.path = p; s.state = 'goto'; return; }
  }
  s.state = 'pick'; s.timer = rnd(1, 2);
}

function arrive(s) {
  const sp = s.spot;
  s.state = 'act';
  if (!sp) { s.timer = rnd(1, 3); return; }
  if (sp.kind === 'loo') {
    if (sp.obj.occ) { release(s); s.state = 'pick'; s.timer = 0.5; return; }
    sp.obj.occ = s; s.hidden = true; s.state = 'loo'; s.timer = rnd(4, 7); return;
  }
  s.timer = { dance: rnd(6, 12), eat: rnd(4, 8), drink: 3.2, chat: rnd(5, 10) }[sp.kind];
  s.drank = false;
  if (sp.kind === 'eat' || sp.kind === 'drink') { s.dir = -Math.PI / 2; }
  if (sp.kind === 'chat') {
    let best = null, bd = 60;
    for (const o of G.sheep) if (o !== s && o.alive && !o.hidden) { const d = dist(o, s); if (d < bd) { bd = d; best = o; } }
    if (best) faceTo(s, best); else s.dir = rnd(-3, 3);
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

function updSheep(s, dt) {
  s.moving = false; s.anim += dt;
  if (s.bubble && (s.bubble.t -= dt) <= 0) s.bubble = null;
  switch (s.state) {
    case 'pick': if ((s.timer -= dt) <= 0) choose(s); break;
    case 'goto': if (follow(s, s.speed, dt)) arrive(s); break;
    case 'act': {
      s.timer -= dt;
      const k = s.spot && s.spot.kind;
      if (k === 'dance' && G.beatNew) {
        if (Math.random() < 0.5) { s.dir = pick([0, Math.PI, Math.PI / 2, -Math.PI / 2]); setFace(s); }
        if (Math.random() < 0.08) s.bubble = { c: '♪', t: 1 };
      }
      if (k === 'chat' && Math.random() < dt * 0.3) { s.dir += rnd(-1.5, 1.5); setFace(s); }
      if (k === 'drink' && !s.drank && s.timer < 1.8) {
        s.drank = true;
        const o = s.spot.obj;
        if (o.poisoned) { o.poisoned = false; log(`${s.name} hat von der vergifteten ${o.type === 'punch' ? 'Bowle' : 'Limo'} getrunken.`); kill(s, { accident: true }); return; }
      }
      if (s.timer <= 0) { release(s); s.state = 'pick'; s.timer = rnd(0.3, 1.5); }
      break;
    }
    case 'loo':
      if ((s.timer -= dt) <= 0) { s.spot.obj.occ = null; s.hidden = false; release(s); s.state = 'pick'; s.timer = 0.2; }
      break;
    case 'look': if ((s.timer -= dt) <= 0) { s.state = 'pick'; s.timer = 0.3; } break;
    case 'sus':
      faceTo(s, G.p);
      if ((s.timer -= dt) <= 0) { s.state = 'pick'; s.timer = 0.3; }
      break;
    case 'panic': if (follow(s, 68, dt)) escape(s); break;
  }
  if (s.alive && s.state !== 'panic' && !s.hidden) vision(s);
}

function vision(s) {
  for (const b of G.bodies) {
    if (b.carried) continue;
    if (sees(s, b.x, b.y)) { b.reported = true; panic(s, `${s.name} hat eine Leiche gefunden!`); return; }
  }
  const p = G.p;
  if (p.carry && sees(s, p.x, p.y)) { p.known = true; panic(s, `${s.name} hat dich mit einer Leiche gesehen!`); }
}

function startle(src, radius, except) {
  for (const o of G.sheep) {
    if (o === except || !o.alive || o.hidden || o.state === 'panic' || o.state === 'sus') continue;
    if (dist(o, src) < radius) {
      release(o); o.state = 'look'; o.timer = 1.4; o.path = [];
      faceTo(o, src); o.bubble = { c: '?', t: 1.4 };
    }
  }
}

function panic(s, msg) {
  if (s.state === 'panic' || !s.alive) return;
  release(s); s.state = 'panic'; s.bubble = { c: '!', t: 99 };
  s.path = findPath(tileOf(s), G.L.gate) || [];
  Sound.sfx('scream'); log(msg);
  startle(s, 46, s);
}

function escape(s) {
  if (G.over) { s.alive = false; s.escaped = true; return; }
  s.alive = false; s.escaped = true; G.escaped++;
  Sound.sfx('escape'); log(`${s.name} ist geflohen und holt den Hütehund!`);
  if (G.escaped >= G.L.maxEscape) { finish(false, 'escaped'); return; }
  callDog(); checkWin();
}

function kill(s, { accident = false, burnt = false } = {}) {
  if (!s.alive) return;
  s.alive = false; release(s); s.path = [];
  if (s.hidden) {
    if (s.spot) s.spot.obj.occ = null;
    for (const o of G.objs) if (o.occ === s) o.occ = null;
    G.hidden++;
  } else {
    G.bodies.push({ x: s.x, y: s.y, variant: burnt ? 'burnt' : s.variant, hat: burnt ? null : s.hat, face: s.face, accident, reported: false, carried: false });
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
  if (p.action) {
    p.action.t += dt; watchAction();
    if (p.action && p.action.t >= p.action.dur) { const a = p.action; p.action = null; a.done(); }
    return;
  }
  let vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + touch.vx;
  let vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0) + touch.vy;
  const m = Math.hypot(vx, vy);
  if (m > 0.2) {
    vx /= Math.max(1, m); vy /= Math.max(1, m);
    const sp = p.carry ? 40 : 62;
    moveP(p, vx * sp * dt, vy * sp * dt);
    p.dir = Math.atan2(vy, vx); setFace(p); p.moving = true; p.anim += dt;
  }
  if (p.carry) { p.carry.x = p.x - 12 * p.face; p.carry.y = p.y + 2; }
}

function witnesses(cb) {
  const p = G.p;
  for (const s of G.sheep) if (s.alive && !s.hidden && s.state !== 'panic' && sees(s, p.x, p.y)) cb(s);
}

function attack() {
  const p = G.p;
  if (p.action || p.cool > 0 || p.carry || G.over) return;
  p.cool = 0.5; p.swing = 0.2;
  let best = null, bd = 18;
  for (const s of G.sheep) if (s.alive && !s.hidden) { const d = dist(s, p); if (d < bd) { bd = d; best = s; } }
  if (!best) return;
  faceTo(p, best);
  log(`${best.name} wurde gerissen.`);
  kill(best); Sound.sfx('bite'); G.shake = 0.15;
  witnesses(s => { p.known = true; panic(s, `${s.name} hat den Angriff gesehen!`); });
  startle(p, 32);
  if (G.dog && sees(G.dog, p.x, p.y, 96, 1.2)) { p.known = true; }
}

function watchAction() {
  const a = G.p.action, p = G.p;
  witnesses(s => {
    if (a.risky === 'attack') { p.known = true; panic(s, `${s.name} hat gesehen, wie du das Klo gestürmt hast!`); }
    else if (a.risky === 'sus' && s.state !== 'sus') {
      p.known = true; release(s); s.state = 'sus'; s.timer = 1.6; s.path = []; s.bubble = { c: '?', t: 1.6 };
      log(`${s.name} beobachtet dich misstrauisch …`);
    }
  });
}

function nearRect(o, x, y) {
  const rx = o.x * T, ry = o.y * T, cx = clamp(x, rx, rx + o.w * T), cy = clamp(y, ry, ry + o.h * T);
  return Math.hypot(x - cx, y - cy);
}

function findAction() {
  const p = G.p, x = p.x, y = p.y - 4;
  if (p.action || G.over) return null;
  if (p.carry) {
    for (const o of G.objs) if (o.hide && o.stored < o.hide && nearRect(o, x, y) < 12)
      return { label: o.hideLabel, at: o, run: () => hideBody(o) };
    for (const o of G.objs) if (o.hide && nearRect(o, x, y) < 12) return { label: 'Hier ist kein Platz mehr', at: o, run: () => {} };
    return { label: 'Leiche ablegen', run: drop };
  }
  let b = null, bd = 15;
  for (const bo of G.bodies) { const d = dist(bo, p); if (d < bd) { bd = d; b = bo; } }
  if (b) return { label: 'Leiche tragen', atBody: b, run: () => pickup(b) };
  const near = G.objs.map(o => [o, nearRect(o, x, y)]).filter(([, d]) => d < 12).sort((a, b) => a[1] - b[1]);
  for (const [o] of near) {
    if (o.type === 'loo' && o.occ) return { label: 'Klo-Besucher erledigen', at: o, dur: 0.9, risky: 'attack', done: () => looKill(o) };
    if (o.type === 'chest') return { label: p.known ? 'Verkleidung wechseln' : 'Verkleidung wechseln (du bist unerkannt)', at: o, dur: o.time, done: () => { p.known = false; Sound.sfx('hide'); log('Frische Wolle, neues Glück. Niemand erkennt dich mehr.'); } };
    if (o.trap === 'dark') {
      if (G.dark > 0) return { label: 'Es ist schon dunkel', at: o, run: () => {} };
      if (G.switchCd > 0) return { label: `Sicherung kühlt ab (${Math.ceil(G.switchCd)} s)`, at: o, run: () => {} };
      return { label: o.label, at: o, dur: o.time, risky: 'sus', done: () => trigger(o) };
    }
    if (o.trap && !o.used) return { label: o.label, at: o, dur: o.time, risky: 'sus', done: () => trigger(o) };
  }
  return null;
}

function interact() {
  const a = findAction(); if (!a) return;
  if (a.dur) { G.p.action = { ...a, t: 0 }; Sound.sfx('click'); } else a.run();
}
function pickup(b) { G.p.carry = b; b.carried = true; Sound.sfx('pick'); }
function drop() { const b = G.p.carry; b.carried = false; b.x = G.p.x; b.y = G.p.y + 1; G.p.carry = null; Sound.sfx('pick'); }
function hideBody(o) {
  const b = G.p.carry; G.bodies.splice(G.bodies.indexOf(b), 1); G.p.carry = null;
  o.stored++; G.hidden++; Sound.sfx('hide');
  for (let k = 0; k < 10; k++) part(o.x * T + 8, o.y * T + 8, o.type === 'hay' ? '#f2c94c' : '#3f8a40', 40, 0.5);
}
function looKill(o) {
  const s = o.occ; if (!s) return;
  log(`${s.name} kommt nicht mehr vom Klo zurück.`);
  Sound.sfx('bite'); G.shake = 0.2; kill(s); startle(G.p, 40);
}

// ---------- Fallen ----------
function trigger(o) {
  switch (o.trap) {
    case 'explode': o.used = true; G.fuses.push({ o, t: o.fuse, kind: 'explode' }); log(o.type === 'grill' ? 'Es zischt am Grill …' : 'Der Lautsprecher fängt an zu brummen …'); break;
    case 'poison': o.used = true; o.poisoned = true; Sound.sfx('poison'); log(`Die ${o.type === 'punch' ? 'Bowle' : 'Limo'} ist vergiftet. Prost!`); break;
    case 'loft': o.used = true; G.fuses.push({ o, t: 0.7, kind: 'loft' }); Sound.sfx('click'); log('Die Luke knarzt …'); break;
    case 'bees': o.used = true; G.fuses.push({ o, t: 1.4, kind: 'bees' }); Sound.sfx('bees'); log('Bsss. Die Bienen sind schlecht gelaunt.'); break;
    case 'dark': G.dark = 12; G.switchCd = 35; Sound.sfx('click'); log('Licht aus! Die Herde tanzt im Dunkeln.'); break;
  }
}
const center = o => ({ x: (o.x + o.w / 2) * T, y: (o.y + o.h / 2) * T + 4 });

function updFuses(dt) {
  for (const f of G.fuses) {
    f.t -= dt; const c = center(f.o);
    if (f.kind === 'explode' && Math.random() < dt * 20) part(c.x + rnd(-4, 4), c.y - 10, pick(['#ffd84f', '#ff8a3d']), 30, 0.4);
    if (f.kind === 'bees') for (let k = 0; k < 2; k++) part(c.x + rnd(-6, 6), c.y + rnd(-4, 8), pick(['#111', '#ffd84f']), 25, 0.6);
    if (f.t > 0) continue;
    f.done = true;
    if (f.kind === 'explode') {
      f.o.broken = true; Sound.sfx('boom'); G.shake = 0.5;
      for (let k = 0; k < 40; k++) part(c.x, c.y - 4, pick(['#ffd84f', '#ff8a3d', '#ff4f2d', '#555']), 110, rnd(0.4, 0.9));
      ectx.fillStyle = 'rgba(20,10,10,0.5)'; ectx.beginPath(); ectx.ellipse(c.x, c.y, f.o.radius * 0.6, f.o.radius * 0.4, 0, 0, 7); ectx.fill();
      let n = 0;
      for (const s of G.sheep) if (s.alive && !s.hidden && Math.hypot(s.x - c.x, s.y - 5 - c.y) < f.o.radius) { kill(s, { accident: true, burnt: true }); n++; }
      log(n ? `BUMM! ${n} Schaf${n > 1 ? 'e' : ''} erwischt.` : 'BUMM! Leider war niemand in der Nähe.');
      startle(c, 120);
    } else if (f.kind === 'loft') {
      const [zx, zy, zw, zh] = f.o.zone; Sound.sfx('thud'); G.shake = 0.3; G.piles.push(f.o.zone);
      for (let k = 0; k < 40; k++) part((zx + Math.random() * zw) * T, (zy + Math.random() * zh) * T, pick(['#f2c94c', '#d9a93a', '#fff1a8']), 50, rnd(0.4, 0.9));
      let n = 0;
      for (const s of G.sheep) {
        if (!s.alive || s.hidden) continue;
        const [tx, ty] = tileOf(s);
        if (tx >= zx && tx < zx + zw && ty >= zy && ty < zy + zh) { kill(s, { accident: true }); n++; }
      }
      log(n ? `Heu-Lawine! ${n} Schaf${n > 1 ? 'e' : ''} begraben.` : 'Heu-Lawine … auf leeren Boden.');
      startle({ x: (zx + zw / 2) * T, y: (zy + zh / 2) * T }, 90);
    } else if (f.kind === 'bees') {
      const r = f.o.radius; let n = 0;
      for (let k = 0; k < 30; k++) part(c.x + rnd(-r, r), c.y + rnd(-r, r), pick(['#111', '#ffd84f']), 40, 0.8);
      for (const s of G.sheep) if (s.alive && !s.hidden && Math.hypot(s.x - c.x, s.y - c.y - 8) < r) { kill(s, { accident: true }); n++; }
      log(n ? `Der Schwarm hat ${n} Schaf${n > 1 ? 'e' : ''} erwischt.` : 'Die Bienen fliegen davon. Niemand war da.');
    }
  }
  G.fuses = G.fuses.filter(f => !f.done);
}

// ---------- Hütehund ----------
function callDog() {
  if (G.dog) { G.dog.patrolT = Math.max(G.dog.patrolT, 22); return; }
  if (G.dogTimer < 0) G.dogTimer = 2.5;
}
function spawnDog() {
  const [gx, gy] = G.L.gate;
  G.dog = { x: gx * T + 8, y: gy * T + 12, dir: -Math.PI / 2, face: 1, state: 'patrol', path: [], timer: 0, patrolT: 28, lost: 0, repath: 0, anim: 0, moving: false, bubble: null };
  Sound.sfx('bark'); log('Der Hütehund ist da und schnüffelt herum!');
}
function updDog(dt) {
  const d = G.dog, p = G.p; d.anim += dt; d.moving = false;
  if (d.bubble && (d.bubble.t -= dt) <= 0) d.bubble = null;
  const seeP = sees(d, p.x, p.y, 100, 1.2);
  if (seeP && (p.carry || (p.action && p.action.risky === 'attack'))) p.known = true;
  if (seeP && p.known && d.state !== 'chase') {
    d.state = 'chase'; d.lost = 0; d.repath = 0; Sound.sfx('bark'); d.bubble = { c: '!', t: 2 };
    log('Der Hütehund hat dich erkannt! Lauf!');
  }
  for (const b of G.bodies) if (!b.carried && !b.reported && sees(d, b.x, b.y, 100, 1.2)) b.reported = true;
  switch (d.state) {
    case 'chase':
      if ((d.repath -= dt) <= 0) { d.repath = 0.3; d.path = findPath(tileOf(d), tileOf(p)) || []; }
      if (d.path.length) follow(d, 68, dt);
      else { const dd = dist(d, p) || 1; d.x += (p.x - d.x) / dd * 68 * dt; d.y += (p.y - d.y) / dd * 68 * dt; faceTo(d, p); d.moving = true; }
      if (seeP) d.lost = 0; else d.lost += dt;
      if (d.lost > 3.5 || !p.known) { d.state = 'patrol'; d.path = []; log('Der Hütehund hat deine Spur verloren.'); }
      if (dist(d, p) < 10) finish(false, 'caught');
      break;
    case 'patrol': {
      d.patrolT -= dt;
      const tgt = G.bodies.filter(b => b.reported && !b.carried).sort((a, b) => dist(a, d) - dist(b, d))[0];
      if (tgt) { d.state = 'inv'; d.tb = tgt; d.timer = 0; d.path = findPath(tileOf(d), tileOf(tgt)) || []; break; }
      if (!d.path.length) {
        if (d.patrolT <= 0) { d.state = 'leave'; d.path = findPath(tileOf(d), G.L.gate) || []; break; }
        const [cx, cy] = tileOf(d);
        const tx = clamp(cx + Math.round(rnd(-7, 7)), 0, COLS - 1), ty = clamp(cy + Math.round(rnd(-6, 6)), 0, ROWS - 1);
        d.path = findPath([cx, cy], [tx, ty]) || [];
      } else follow(d, 44, dt);
      break;
    }
    case 'inv':
      if (!G.bodies.includes(d.tb) || d.tb.carried) { d.state = 'patrol'; d.path = []; break; }
      if (follow(d, 52, dt) || dist(d, d.tb) < 12) {
        d.timer += dt;
        if (d.timer > 1.3) {
          G.bodies.splice(G.bodies.indexOf(d.tb), 1); G.cleaned++;
          d.state = 'patrol'; d.path = []; d.patrolT = Math.max(d.patrolT, 15);
          log('Der Hütehund hat eine Leiche weggeschafft.');
        }
      }
      break;
    case 'leave':
      if (follow(d, 44, dt)) { G.dog = null; log('Der Hütehund ist wieder abgezogen.'); }
      break;
  }
}

// ---------- Effekte ----------
function part(x, y, col, sp, life) {
  const a = rnd(0, Math.PI * 2), v = rnd(0.2, 1) * sp;
  G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, col, life, max: life });
}
function splat(x, y, burnt) {
  for (let k = 0; k < 22; k++) {
    const a = rnd(0, 7), r = rnd(0, 9);
    ectx.fillStyle = burnt ? pick(['#2a2222', '#3a2e2e']) : pick(['#8e1b1b', '#b32626', '#5e0f12']);
    ectx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 2 + Math.sin(a) * r * 0.5), 1 + (k % 3 === 0), 1);
  }
  for (let k = 0; k < 8; k++) part(x, y - 5, burnt ? '#333' : '#b32626', 40, 0.4);
}
function log(msg) {
  if (!G) return;
  G.log.unshift({ msg, t: G.time });
  G.log.length = Math.min(G.log.length, 4);
  G.hudT = 0;
}

// ---------- Spielablauf ----------
function checkWin() { if (!G.over && G.sheep.every(s => !s.alive)) finish(true, 'win'); }
function finish(win, reason) {
  if (G.over) return;
  G.over = true; G.overT = 0; G.result = { win, reason };
  Sound.stopMusic(); Sound.sfx(win ? 'win' : 'lose');
  if (win && G.i + 1 >= unlocked) { unlocked = Math.min(LEVELS.length, G.i + 2); try { localStorage.setItem('wolf_unlocked', unlocked); } catch (e) {} }
}

function update(dt) {
  G.time += dt;
  const bpm = G.L.bpm || 120, b = Math.floor(G.time * bpm / 60);
  G.beatNew = b !== G.beat; G.beat = b;
  G.shake = Math.max(0, G.shake - dt);
  if (G.dark > 0) { G.dark -= dt; if (G.dark <= 0) log('Jemand hat das Licht wieder angemacht.'); }
  G.switchCd = Math.max(0, G.switchCd - dt);
  Sound.setMuffled(G.dark > 0);
  if (mode === 'play' && !G.over) updPlayer(dt);
  for (const s of G.sheep) if (s.alive) updSheep(s, dt);
  updFuses(dt);
  if (G.dogTimer > 0 && (G.dogTimer -= dt) <= 0) { G.dogTimer = -1; spawnDog(); }
  if (G.dog && mode === 'play') updDog(dt);
  for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 120 * dt; q.vx *= 0.96; }
  G.parts = G.parts.filter(q => q.life > 0);
  updCam(dt);
  if (G.over && (G.overT += dt) > 1.2 && mode === 'play') showEnd();
}

// ---------- Zeichnen ----------
function drawFig(kind, variant, e, legs, arms, bob = 0) {
  const [r, l] = figure(kind, variant, legs, arms);
  ctx.drawImage(e.face < 0 ? l : r, Math.round(e.x - 9), Math.round(e.y - 23 + bob));
}
function drawHat(e, bob) {
  if (!e.hat) return;
  const hx = Math.round(e.face < 0 ? e.x : e.x - 1), ty = Math.round(e.y - 23 + bob);
  px(ctx, e.hat[1], hx, ty - 4); px(ctx, e.hat[0], hx, ty - 3); px(ctx, e.hat[0], hx - 1, ty - 2, 3, 1); px(ctx, e.hat[1], hx - 1, ty - 1, 3, 1);
}
function shadow(x, y, w = 12) { px(ctx, 'rgba(0,0,0,0.25)', Math.round(x - w / 2), Math.round(y - 1), w, 2); }
const WALK_L = ['a', 'b', 'a', 'b'], WALK_A = ['fwd', 'down', 'back', 'down'];

function drawSheep(s) {
  const dancing = s.state === 'act' && s.spot && s.spot.kind === 'dance';
  const k = s.state === 'act' && s.spot ? s.spot.kind : null;
  let legs = 'stand', arms = 'down', bob = 0;
  if (s.moving) {
    const ph = Math.floor(s.anim * (s.state === 'panic' ? 12 : 8)) % 4;
    legs = WALK_L[ph]; arms = s.state === 'panic' ? (ph % 2 ? 'up2' : 'up') : WALK_A[ph];
    bob = ph % 2 ? -1 : 0;
  } else if (dancing) {
    const on = (G.beat + s.id) % 2;
    legs = on ? 'b' : 'stand'; arms = on ? 'up2' : (s.id % 2 ? 'up' : 'fwd');
    bob = G.time * (G.L.bpm / 60) % 1 < 0.3 ? -1 : 0;
  } else if (k === 'eat' || k === 'drink') arms = 'fwd';
  else if (k === 'chat') arms = Math.floor(s.anim * 1.5 + s.id) % 3 === 0 ? 'fwd' : 'down';
  shadow(s.x, s.y);
  drawFig('sheep', s.variant, s, legs, arms, bob);
  drawHat(s, bob);
}
function drawBody(b) {
  const [r, l] = figure('sheep', b.variant, 'stand', 'down');
  const bx = Math.round(b.x), by = Math.round(b.y - 7);
  px(ctx, 'rgba(0,0,0,0.25)', bx - 12, by + 7, 24, 2);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(b.face < 0 ? -Math.PI / 2 : Math.PI / 2);
  ctx.drawImage(b.face < 0 ? l : r, -9, -12); ctx.restore();
  const ex = b.face < 0 ? bx - 8 : bx + 7, ey = b.face < 0 ? by + 4 : by + 2;  // x-Augen
  for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]]) px(ctx, '#ff3346', ex + dx, ey + dy);
}
function drawPlayer() {
  const p = G.p;
  ctx.strokeStyle = p.known ? 'rgba(255,77,94,0.8)' : 'rgba(255,79,139,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(Math.round(p.x) + 0.5, Math.round(p.y) - 0.5, 9, 3.5, 0, 0, 7); ctx.stroke();
  shadow(p.x, p.y);
  if (p.carry) drawBody(p.carry);
  let legs = 'stand', arms = 'down', bob = 0;
  if (p.moving) { const ph = Math.floor(p.anim * 9) % 4; legs = WALK_L[ph]; arms = p.carry ? 'back' : WALK_A[ph]; bob = ph % 2 ? -1 : 0; }
  else if (p.carry) arms = 'back';
  if (p.swing > 0 || p.action) arms = 'fwd';
  drawFig('wolf', 'white', p, legs, arms, bob);
  if (p.swing > 0) { // Biss
    const sx = Math.round(p.x + p.face * 11), sy = Math.round(p.y - 18);
    px(ctx, '#fff', sx, sy, 1, 3); px(ctx, '#fff', sx + p.face * 2, sy + 1, 1, 3); px(ctx, '#fff', sx + p.face * 4, sy, 1, 3);
  }
  if (p.action) {
    const w = 18, f = clamp(p.action.t / p.action.dur, 0, 1), X = Math.round(p.x - 9), Y = Math.round(p.y - 33);
    px(ctx, '#1d1518', X - 1, Y - 1, w + 2, 4); px(ctx, '#3a2b3d', X, Y, w, 2); px(ctx, '#f2c94c', X, Y, Math.round(w * f), 2);
  }
}
function drawDog(d) {
  let legs = 'stand', arms = 'down', bob = 0;
  if (d.moving) { const ph = Math.floor(d.anim * (d.state === 'chase' ? 13 : 9)) % 4; legs = WALK_L[ph]; arms = WALK_A[ph]; bob = ph % 2 ? -1 : 0; }
  shadow(d.x, d.y, 14);
  drawFig('dog', 'dog', d, legs, arms, bob);
}

function drawObj(o) {
  const X = o.x * T, Y = o.y * T, c = ctx, beatOn = G.time * (G.L.bpm / 60) % 1 < 0.25;
  switch (o.type) {
    case 'speaker':
      if (o.broken) { px(c, '#2a2222', X + 2, Y + 8, 12, 7); px(c, '#555', X + 4, Y + 6, 4, 3); px(c, '#ff8a3d', X + 9, Y + 9, 1, 1); break; }
      px(c, 'rgba(0,0,0,0.3)', X + 1, Y + 13, 14, 3);
      px(c, '#1c1820', X + 2, Y - 5, 12, 19); px(c, '#2e2833', X + 3, Y - 4, 10, 17);
      { const g = beatOn && !o.used ? 1 : 0;
        px(c, '#555', X + 5 - g, Y - 2 - g, 6 + 2 * g, 5 + 2 * g); px(c, '#222', X + 7, Y, 2, 1);
        px(c, '#555', X + 4 - g, Y + 5 - g, 8 + 2 * g, 7 + 2 * g); px(c, '#222', X + 7, Y + 8, 2, 2); }
      if (o.used) px(c, Math.random() < 0.5 ? '#ff3346' : '#ffd84f', X + 12, Y - 4);
      break;
    case 'grill':
      if (o.broken) { px(c, '#2a2222', X + 2, Y + 8, 12, 7); px(c, '#444', X + 4, Y + 10, 3, 2); break; }
      px(c, 'rgba(0,0,0,0.3)', X + 1, Y + 13, 14, 3);
      px(c, '#333', X + 3, Y + 9, 1, 6); px(c, '#333', X + 10, Y + 9, 1, 6);
      px(c, '#1c1c1c', X + 1, Y + 2, 12, 8); px(c, '#3a3a3a', X + 2, Y + 3, 10, 1);
      for (let k = 0; k < 3; k++) px(c, pick(['#ff8a3d', '#ffd84f', '#d63a3a']), X + 3 + k * 3, Y + 1, 2, 1);
      px(c, '#d63a3a', X + 12, Y + 7, 4, 8); px(c, '#ff6a6a', X + 12, Y + 7, 1, 8); px(c, '#ccc', X + 13, Y + 5, 2, 2);
      if (Math.random() < 0.1) part(X + 7, Y, '#bbb', 8, 0.8);
      break;
    case 'dj': {
      px(c, 'rgba(0,0,0,0.3)', X, Y + 13, 32, 3);
      px(c, '#2a1f33', X, Y + 2, 32, 12);
      px(c, beatOn ? '#ff4f8b' : '#a83466', X + 1, Y + 10, 30, 2);
      px(c, '#3e3049', X + 1, Y + 3, 30, 6);
      for (const k of [6, 24]) { c.fillStyle = '#111'; c.beginPath(); c.arc(X + k, Y + 6, 4, 0, 7); c.fill(); px(c, '#ff4f8b', X + k, Y + 6); }
      px(c, '#9aa', X + 14, Y + 3, 4, 3);
      break;
    }
    case 'switch':
      px(c, '#e8dcc4', X + 11, Y + 6, 4, 6); px(c, G.dark > 0 ? '#555' : '#ffd84f', X + 12, G.dark > 0 ? Y + 9 : Y + 7, 2, 2);
      break;
    case 'punch': case 'lemon': {
      const liquid = o.type === 'punch' ? '#c43a6a' : '#f2e25a';
      px(c, 'rgba(0,0,0,0.3)', X + 1, Y + 13, 14, 3);
      px(c, '#7a4b2a', X + 1, Y + 6, 14, 6); px(c, '#5e3920', X + 2, Y + 12, 2, 3); px(c, '#5e3920', X + 12, Y + 12, 2, 3);
      px(c, '#cfe8f0', X + 3, Y + 1, 10, 6); px(c, liquid, X + 4, Y + 2, 8, 4); px(c, '#fff', X + 5, Y + 2, 2, 1);
      if (o.poisoned && Math.random() < 0.5) px(c, '#5dff6a', X + 5 + Math.floor(Math.random() * 6), Y + 1 + Math.floor(Math.random() * 3));
      break;
    }
    case 'buffet':
      px(c, 'rgba(0,0,0,0.3)', X, Y + 13, o.w * T, 3);
      px(c, '#e8e0d0', X, Y + 3, o.w * T, 9); px(c, '#cfc4b0', X, Y + 11, o.w * T, 2);
      for (let k = 0; k < o.w * 2; k++) {
        const fx = X + 2 + k * 8; px(c, '#fff', fx, Y + 4, 6, 4);
        px(c, ['#5c9c48', '#f2c94c', '#ff8a3d', '#c43a6a'][k % 4], fx + 1, Y + 4, 4, 2);
      }
      break;
    case 'trough':
      px(c, 'rgba(0,0,0,0.3)', X, Y + 13, o.w * T, 3);
      px(c, '#6d4127', X + 1, Y + 4, o.w * T - 2, 9); px(c, '#8b5a34', X + 1, Y + 4, o.w * T - 2, 2);
      px(c, '#7ab85a', X + 3, Y + 6, o.w * T - 6, 4); px(c, '#9bd06e', X + 5, Y + 6, 4, 1);
      break;
    case 'chest':
      px(c, 'rgba(0,0,0,0.3)', X + 1, Y + 13, 14, 3);
      px(c, '#7a4b2a', X + 1, Y + 4, 14, 10); px(c, '#94603a', X + 1, Y + 4, 14, 4);
      px(c, '#f2c94c', X + 1, Y + 7, 14, 1); px(c, '#f2c94c', X + 7, Y + 6, 2, 3);
      px(c, '#f4f0e6', X + 3, Y + 2, 4, 2); px(c, '#f4f0e6', X + 9, Y + 3, 3, 1); // Wolle schaut raus
      break;
    case 'hay':
      px(c, 'rgba(0,0,0,0.3)', X + 1, Y + 13, 14, 3);
      px(c, '#d9a93a', X + 1, Y + 2, 14, 12); px(c, '#f2c94c', X + 1, Y + 2, 14, 3);
      px(c, '#b88a2a', X + 1, Y + 7, 14, 1); px(c, '#b88a2a', X + 5, Y + 2, 1, 12); px(c, '#b88a2a', X + 10, Y + 2, 1, 12);
      if (o.stored) { px(c, '#2a2024', X + 12, Y, 1, 3); px(c, '#2a2024', X + 14, Y + 1, 1, 2); }
      break;
    case 'bush':
      px(c, 'rgba(0,0,0,0.3)', X + 1, Y + 13, 14, 3);
      c.fillStyle = '#24522a'; c.beginPath(); c.arc(X + 8, Y + 8, 7.5, 0, 7); c.fill();
      c.fillStyle = '#2f6b34'; c.beginPath(); c.arc(X + 7, Y + 7, 6, 0, 7); c.fill();
      px(c, '#3f8a40', X + 4, Y + 4, 3, 2); px(c, '#d63a3a', X + 10, Y + 6); px(c, '#d63a3a', X + 5, Y + 10);
      if (o.stored) { px(c, '#2a2024', X + 13, Y + 3, 1, 3); px(c, '#f4f0e6', X + 12, Y + 5, 2, 2); }
      break;
    case 'lever': {
      const [zx, zy, zw, zh] = o.zone;
      px(c, '#5e4429', X + 6, Y + 2, 4, 12); px(c, '#888', X + 7, Y + 6, 2, 2);
      px(c, '#aaa', o.used ? X + 8 : X + 4, Y + (o.used ? 8 : 2), 1, 5); px(c, '#d63a3a', o.used ? X + 8 : X + 4, Y + (o.used ? 12 : 1), 2, 2);
      if (!o.used) { // Schatten der Luke auf dem Boden
        c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(zx * T, zy * T, zw * T, zh * T);
        c.fillStyle = 'rgba(0,0,0,0.18)';
        for (let k = 0; k < zw * T; k += 4) { c.fillRect(zx * T + k, zy * T, 2, 1); c.fillRect(zx * T + k, (zy + zh) * T - 1, 2, 1); }
      }
      break;
    }
    case 'loo':
      px(c, 'rgba(0,0,0,0.3)', X, Y + 13, 16, 3);
      px(c, '#6d4127', X + 1, Y - 8, 14, 22); px(c, '#4a2c1a', X, Y - 10, 16, 3);
      px(c, '#8b5a34', X + 3, Y - 4, 10, 18); px(c, '#6d4127', X + 8, Y - 4, 1, 18);
      px(c, '#2a1a10', X + 7, Y - 2, 3, 2); // Herzchen-Ausschnitt
      px(c, o.occ ? '#d63a3a' : '#5dff6a', X + 11, Y + 5, 1, 1);
      break;
    case 'hive':
      px(c, '#5b3a22', X + 9, Y + 5, 1, 4);
      px(c, '#d9a93a', X + 6, Y + 8, 8, 7); px(c, '#b88a2a', X + 6, Y + 10, 8, 1); px(c, '#b88a2a', X + 6, Y + 13, 8, 1);
      px(c, '#2a1a10', X + 9, Y + 12, 2, 2);
      if (!o.used && Math.random() < 0.3) px(c, '#111', X + 4 + Math.floor(Math.random() * 12), Y + 6 + Math.floor(Math.random() * 10));
      break;
  }
}

function drawCone(e, range, half, col) {
  const ox = e.x, oy = e.y - 5;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ox, oy);
  for (let k = 0; k <= 10; k++) {
    const a = e.dir - half + 2 * half * k / 10, ca = Math.cos(a), sa = Math.sin(a);
    let r = 0;
    while (r < range) { r += 3; const x = ox + ca * r, y = oy + sa * r; if (BLOCK_T.has(tileAt(Math.floor(x / T), Math.floor(y / T)))) break; }
    ctx.lineTo(ox + ca * r, oy + sa * r);
  }
  ctx.closePath(); ctx.fill();
}

function bubble(e, b) {
  const x = Math.round(e.x) - 4, y = Math.round(e.y) - 37, col = b.c === '!' ? '#e8283c' : b.c === '?' ? '#c48a00' : '#a46bff';
  px(ctx, '#1d1518', x, y, 9, 9); px(ctx, '#fff', x + 1, y + 1, 7, 7); px(ctx, '#1d1518', x + 3, y + 9, 3, 1); px(ctx, '#fff', x + 4, y + 8, 1, 1);
  GLYPH[b.c].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '1') px(ctx, col, x + 3 + i, y + 2 + j); }));
}

function updCam(dt) {
  let tx, ty;
  if (mode === 'title') { tx = W / 2 + Math.sin(G.time * 0.13) * W * 0.32; ty = H / 2 + Math.cos(G.time * 0.1) * H * 0.3; }
  else { tx = G.p.x + Math.cos(G.p.dir) * (G.p.moving ? 14 : 0); ty = G.p.y - 10; }
  const k = mode === 'title' ? 1 : Math.min(1, dt * 6);
  cam.x += (tx - VW / 2 - cam.x) * k; cam.y += (ty - VH / 2 - cam.y) * k;
  cam.x = W <= VW ? (W - VW) / 2 : clamp(cam.x, 0, W - VW);
  cam.y = H <= VH ? (H - VH) / 2 : clamp(cam.y, 0, H - VH);
}
const onScreen = (e, m = 0) => e.x > cam.x - m && e.x < cam.x + VW + m && e.y > cam.y - m && e.y < cam.y + VH + 30 + m;

function draw() {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  ctx.save();
  let ox = -Math.round(cam.x), oy = -Math.round(cam.y);
  if (G.shake > 0) { ox += Math.round(rnd(-2, 2) * G.shake * 4); oy += Math.round(rnd(-2, 2) * G.shake * 4); }
  ctx.translate(ox, oy);
  ctx.drawImage(bg, 0, 0);
  // Tanzfläche & Wasser (nur sichtbare Kacheln)
  const x0 = Math.max(0, Math.floor(cam.x / T) - 1), x1 = Math.min(COLS, Math.ceil((cam.x + VW) / T) + 1);
  const y0 = Math.max(0, Math.floor(cam.y / T) - 1), y1 = Math.min(ROWS, Math.ceil((cam.y + VH) / T) + 1);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const ch = G.map[y][x];
    if (ch === 'd') {
      const ci = (x + y * 2 + G.beat) % 4, on = (G.time * (G.L.bpm / 60)) % 1 < 0.35;
      px(ctx, '#1a1026', x * T, y * T, T, T);
      ctx.globalAlpha = on ? 0.95 : 0.6; px(ctx, DANCE[ci], x * T + 1, y * T + 1, T - 2, T - 2); ctx.globalAlpha = 1;
      px(ctx, 'rgba(255,255,255,0.35)', x * T + 2, y * T + 2, 4, 1);
    } else if (ch === '~' && hash(x, y, Math.floor(G.time * 2)) < 0.3) {
      px(ctx, '#7fb2f0', x * T + 3 + Math.floor(hash(x, y, Math.floor(G.time)) * 8), y * T + 7, 4, 1);
    }
  }
  ctx.drawImage(decal, 0, 0);
  for (const z of G.piles) {
    const [zx, zy, zw, zh] = z;
    for (let k = 0; k < zw * zh * 6; k++) px(ctx, ['#f2c94c', '#d9a93a', '#fff1a8'][k % 3], zx * T + Math.floor(hash(k, zx) * zw * T), zy * T + Math.floor(hash(zy, k) * zh * T), 3, 2);
  }
  // Sichtkegel
  if (showCones) {
    for (const s of G.sheep) if (s.alive && !s.hidden && s.state !== 'panic' && onScreen(s, 80)) drawCone(s, rangeFor(s.x, s.y, VIEW), HALF, s.state === 'sus' || s.state === 'look' ? 'rgba(255,200,60,0.16)' : 'rgba(255,245,200,0.09)');
    if (G.dog) drawCone(G.dog, G.dark > 0 ? 40 : 100, 1.2, G.dog.state === 'chase' ? 'rgba(255,40,60,0.22)' : 'rgba(255,60,60,0.12)');
  }
  // Tiefensortierung
  const list = [];
  for (const o of G.objs) if (onScreen(center(o), 40)) list.push({ y: (o.y + o.h) * T - 1, f: () => drawObj(o) });
  for (const b of G.bodies) if (!b.carried) list.push({ y: b.y - 6, f: () => drawBody(b) });
  for (const s of G.sheep) if (s.alive && !s.hidden && onScreen(s, 20)) list.push({ y: s.y, f: () => drawSheep(s) });
  if (G.dog) list.push({ y: G.dog.y, f: () => drawDog(G.dog) });
  if (mode !== 'title') list.push({ y: G.p.y, f: drawPlayer });
  list.sort((a, b) => a.y - b.y).forEach(e => e.f());
  for (const q of G.parts) { ctx.globalAlpha = clamp(q.life / q.max * 1.5, 0, 1); px(ctx, q.col, Math.round(q.x), Math.round(q.y), 1, 1); }
  ctx.globalAlpha = 1;
  // Dunkelheit
  if (G.dark > 0) {
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H);
    dctx.drawImage(indoor, 0, 0);
    dctx.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const g = dctx.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.fillRect(x - r, y - r, r * 2, r * 2); };
    if (G.danceC) hole(G.danceC.x, G.danceC.y, 80);
    hole(G.p.x, G.p.y - 10, 32);
    for (const f of G.fuses) { const c = center(f.o); hole(c.x, c.y, 20); }
    ctx.drawImage(dk, 0, 0);
  }
  // Blasen & Hinweise
  for (const s of G.sheep) if (s.alive && !s.hidden && s.bubble) bubble(s, s.bubble);
  if (G.dog && G.dog.bubble) bubble(G.dog, G.dog.bubble);
  if (mode === 'play' && !G.over) {
    const a = findAction();
    if (a && (a.at || a.atBody)) {
      const t = a.at ? { x: (a.at.x + a.at.w / 2) * T, y: a.at.y * T - (a.at.type === 'loo' ? 12 : 2) } : { x: a.atBody.x, y: a.atBody.y - 18 };
      const bob = Math.floor(G.time * 4) % 2, X = Math.round(t.x), Y = Math.round(t.y) - 4 - bob;
      px(ctx, '#1d1518', X - 3, Y - 1, 7, 1); px(ctx, '#f2c94c', X - 3, Y, 7, 1); px(ctx, '#f2c94c', X - 2, Y + 1, 5, 1); px(ctx, '#f2c94c', X - 1, Y + 2, 3, 1); px(ctx, '#f2c94c', X, Y + 3, 1, 1);
    }
  }
  ctx.restore();
  // Pfeile am Bildrand: fliehende Schafe und der Hütehund außerhalb des Bildes
  if (mode !== 'title') {
    for (const s of G.sheep) if (s.alive && s.state === 'panic' && !onScreen(s, -4)) edgeArrow(s, '#ff4d5e');
    if (G.dog && !onScreen(G.dog, -4)) edgeArrow(G.dog, G.dog.state === 'chase' ? '#ff4d5e' : '#6fa0ff');
  }
}
function edgeArrow(e, col) {
  const cx = VW / 2, cy = VH / 2, dx = e.x - cam.x - cx, dy = e.y - 12 - cam.y - cy;
  const k = Math.min((VW / 2 - 8) / Math.abs(dx || 1e-6), (VH / 2 - 8) / Math.abs(dy || 1e-6));
  const x = cx + dx * k, y = cy + dy * k, a = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a);
  ctx.fillStyle = '#1d1518'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawMini() {
  mini.hidden = !showMini || mode === 'title'; if (mini.hidden) return;
  mctx.clearRect(0, 0, mini.width, mini.height); mctx.drawImage(miniBg, 0, 0);
  const dot = (e, c, s = 2) => { mctx.fillStyle = c; mctx.fillRect(Math.floor(e.x / T * 2) - (s > 2 ? 1 : 0), Math.floor((e.y - 4) / T * 2) - (s > 2 ? 1 : 0), s, s); };
  for (const b of G.bodies) if (!b.carried) dot(b, '#7a0f18');
  for (const s of G.sheep) if (s.alive && !s.hidden) dot(s, s.state === 'panic' ? '#ff4d5e' : '#ffffff');
  if (G.dog) dot(G.dog, '#6fa0ff', 3);
  dot(G.p, '#ff4f8b', 3);
  mctx.strokeStyle = 'rgba(255,255,255,0.7)'; mctx.lineWidth = 1;
  mctx.strokeRect(Math.round(cam.x / T * 2) + 0.5, Math.round(cam.y / T * 2) + 0.5, Math.round(VW / T * 2) - 1, Math.round(VH / T * 2) - 1);
}

// ---------- HUD & Bildschirme ----------
const $ = id => document.getElementById(id);
const overlay = $('overlay');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function hud() {
  const alive = G.sheep.filter(s => s.alive).length, p = G.p;
  $('h-level').textContent = G.L.name;
  $('h-sheep').textContent = `${alive} / ${G.L.sheep}`;
  $('h-esc').textContent = `${G.escaped} / ${G.L.maxEscape}`;
  const st = $('h-status'); st.textContent = p.known ? 'Erkannt' : 'Unerkannt'; st.className = 'pill ' + (p.known ? 'bad' : 'ok');
  const dg = $('h-dog');
  if (G.dog) { dg.textContent = G.dog.state === 'chase' ? 'Jagt dich!' : G.dog.state === 'leave' ? 'Zieht ab' : 'Schnüffelt'; dg.className = 'pill ' + (G.dog.state === 'chase' ? 'bad' : 'warn'); }
  else if (G.dogTimer > 0) { dg.textContent = 'Kommt gleich'; dg.className = 'pill warn'; }
  else { dg.textContent = 'Nicht da'; dg.className = 'pill ok'; }
  const t = Math.floor(G.time); $('h-time').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const a = mode === 'play' && !G.over ? findAction() : null;
  $('hint').innerHTML = a ? `<kbd>E</kbd> ${esc(a.label)}` : G.p.carry ? '' : '<span class="dim">Leertaste: beißen · E: Aktion · V: Sichtkegel · N: Karte · P: Pause</span>';
  $('log').innerHTML = G.log.map((l, i) => `<li style="opacity:${1 - i * 0.22}">${esc(l.msg)}</li>`).join('');
}

function show(html) { overlay.innerHTML = html; overlay.hidden = false; const b = overlay.querySelector('[data-primary]'); if (b) b.focus({ preventScroll: true }); }
function hide() { overlay.hidden = true; overlay.innerHTML = ''; }

function showTitle() {
  mode = 'title'; Sound.stopMusic();
  loadLevel(0);
  show(`<div class="card title">
    <p class="kicker">Ein Party-Massaker mit Wolle</p>
    <h2>Wolf im Schafspelz</h2>
    <p>Du bist ein Wolf, getarnt als Partygast. Erledige jedes Schaf auf dem Fest, ohne dass jemand die Leichen findet. Wer etwas sieht, rennt zum Tor und holt den Hütehund.</p>
    <div class="levels">${LEVELS.map((L, i) => `<button class="lvl" data-level="${i}" ${i >= unlocked ? 'disabled' : ''} ${i === 0 ? 'data-primary' : ''}>
      <b>${esc(L.name)}</b><span>${i >= unlocked ? 'Gesperrt: erst das vorige Fest gewinnen' : esc(L.sub)}</span></button>`).join('')}
      <div class="lvl soon"><b>Weitere Feste</b><span>Wollmarkt, Schafschur-Spa, Hochzeit … bald</span></div>
    </div></div>`);
}
function showIntro(i) {
  levelIdx = i; loadLevel(i); mode = 'intro';
  const L = LEVELS[i];
  show(`<div class="card">
    <p class="kicker">Fest ${i + 1} von ${LEVELS.length}</p>
    <h2>${esc(L.name)}</h2>
    <p>${esc(L.desc)}</p>
    <ul>${L.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="small">${L.sheep} Schafe · höchstens ${L.maxEscape - 1} dürfen entkommen</p>
    <div class="row"><button data-act="start" data-primary>Party starten</button><button data-act="menu" class="ghost">Menü</button></div></div>`);
}
function startPlay() {
  hide(); mode = 'play'; Sound.init();
  if (G.L.music) Sound.startMusic(G.L.bpm);
}
function showEnd() {
  mode = 'end';
  const r = G.result, mins = Math.floor(G.time / 60), secs = String(Math.floor(G.time % 60)).padStart(2, '0');
  const titles = { win: 'Party gesprengt!', caught: 'Enttarnt!', escaped: 'Die Herde ist gewarnt' };
  const texts = {
    win: G.escaped ? 'Alle Schafe sind weg. Ein paar sind zwar entkommen, aber das Fest ist vorbei.' : 'Kein einziges Schaf ist entkommen. Ein lupenreiner Wolfsabend.',
    caught: 'Der Hütehund hat dich am Fell gepackt. Die Verkleidung ist hin.',
    escaped: `${G.escaped} Schafe sind entkommen und haben die ganze Weide alarmiert.`,
  };
  const stars = r.win ? Math.max(1, 3 - G.escaped) : 0;
  const next = r.win && G.i + 1 < LEVELS.length;
  show(`<div class="card">
    <p class="kicker">${esc(G.L.name)}</p>
    <h2>${titles[r.reason]}</h2>
    ${r.win ? `<p class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></p>` : ''}
    <p>${texts[r.reason]}</p>
    <dl class="stats">
      <div><dt>Gerissen</dt><dd>${G.kills}</dd></div><div><dt>Unfälle</dt><dd>${G.accidents}</dd></div>
      <div><dt>Versteckt</dt><dd>${G.hidden}</dd></div><div><dt>Entkommen</dt><dd>${G.escaped}</dd></div>
      <div><dt>Zeit</dt><dd>${mins}:${secs}</dd></div>
    </dl>
    <div class="row">${next ? `<button data-act="next" data-primary>Nächstes Fest</button>` : ''}
      <button data-act="retry" ${next ? 'class="ghost"' : 'data-primary'}>Nochmal</button><button data-act="menu" class="ghost">Menü</button></div></div>`);
}
function pause() {
  if (mode === 'play' && !G.over) { mode = 'pause'; Sound.stopMusic(); show(`<div class="card"><h2>Pause</h2><p>Die Herde tanzt weiter, sobald du zurück bist.</p><div class="row"><button data-act="resume" data-primary>Weiter</button><button data-act="retry" class="ghost">Neu starten</button><button data-act="menu" class="ghost">Menü</button></div></div>`); }
  else if (mode === 'pause') resume();
}
function resume() { hide(); mode = 'play'; if (G.L.music) Sound.startMusic(G.L.bpm); }

overlay.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  Sound.init();
  if (b.dataset.level) return showIntro(+b.dataset.level);
  ({ start: startPlay, menu: showTitle, retry: () => showIntro(levelIdx), next: () => showIntro(levelIdx + 1), resume }[b.dataset.act] || (() => {}))();
});

// ---------- Eingabe ----------
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', e => {
  if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.repeat) return;
  if (mode === 'play') {
    if (e.code === 'Space' || e.code === 'KeyJ') { attack(); e.preventDefault(); }
    if (e.code === 'KeyE' || e.code === 'KeyK') interact();
  }
  if (e.code === 'KeyV') showCones = !showCones;
  if (e.code === 'KeyN') { showMini = !showMini; drawMini(); }
  if (e.code === 'KeyM') { Sound.init(); $('mute').textContent = Sound.toggle() ? 'Ton an' : 'Ton aus'; }
  if (e.code === 'KeyP' || e.code === 'Escape') pause();
  if (e.code === 'KeyR' && (mode === 'end' || mode === 'pause')) showIntro(levelIdx);
});
addEventListener('keyup', e => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (mode === 'play') pause(); });

$('mute').addEventListener('click', () => { Sound.init(); $('mute').textContent = Sound.toggle() ? 'Ton an' : 'Ton aus'; });
$('cones').addEventListener('click', () => { showCones = !showCones; });

// Touch-Steuerung
const stick = $('stick'), knob = $('knob');
let stickId = null, sx = 0, sy = 0;
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; const r = stick.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId !== stickId) return; stickId = null; touch.vx = touch.vy = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const dx = e.clientX - sx, dy = e.clientY - sy, m = Math.hypot(dx, dy), max = 34, k = Math.min(1, m / max);
  touch.vx = m ? dx / m * k : 0; touch.vy = m ? dy / m * k : 0;
  knob.style.transform = `translate(${touch.vx * max}px, ${touch.vy * max}px)`;
}
$('t-bite').addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'play') attack(); });
$('t-act').addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'play') interact(); });

// ---------- Hauptschleife ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (mode !== 'pause') update(dt);
  Sound.tick();
  draw();
  if ((G.hudT -= dt) <= 0) { G.hudT = 0.1; hud(); drawMini(); }
  requestAnimationFrame(frame);
}
showTitle();
requestAnimationFrame(frame);
window.__wolf = { get G() { return G; }, get mode() { return mode; }, startLevel: i => { showIntro(i); startPlay(); } };
}
