// Figuren-Generator: baut humanoide Pixel-Figuren (20x30 px) aus Formen zusammen,
// schattiert sie (Licht von links oben), gibt der Wolle Kringel und zieht eine Kontur.
// Ansichten: 'side' (nach rechts, links wird gespiegelt), 'front' (nach unten), 'back' (nach oben).
const FW = 20, FH = 30;

const RAMPS = {
  white: ['#ffffff', '#f1ece2', '#d9d0c0', '#b3a895'],
  cream: ['#fff6df', '#efdfbd', '#d4bf94', '#a99263'],
  grey:  ['#efedeb', '#cfcbc8', '#aaa5a2', '#827d7b'],
  brown: ['#ecd0ad', '#cfa77d', '#a77f59', '#7b5a3c'],
  black: ['#756a70', '#564c53', '#40373e', '#2c252a'],
  burnt: ['#4a3d3b', '#352b2a', '#261e1e', '#1a1414'],
  vest:  ['#5577c0', '#3a5797', '#2b4174', '#1f2f56'],
  face:  ['#6e5a53', '#4d3d38', '#3a2d29', '#2b211e'],
  wolf:  ['#b4b1be', '#8a8696', '#686474', '#4e4a59'],
  fur:   ['#d4935a', '#ad6a35', '#874f25', '#663a1a'],
};
const OUTLINE = '#24181d', LIMB = '#3a2c29', LIMB_BACK = '#2a1f1d', HOOF = '#17100f';
const EAR_IN = '#d9969a', BLUSH = '#e88a96', EYE_W = '#fbf6ec', PUPIL = '#120c0c';

// Pixel-Glyphen für Sprechblasen (5x5)
const GLYPH = {
  '!':   ['..#..', '..#..', '..#..', '.....', '..#..'],
  '?':   ['.###.', '...#.', '..##.', '.....', '..#..'],
  note:  ['..##.', '..#.#', '..#..', '###..', '##...'],
  heart: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  wc:    ['..#..', '.###.', '#####', '#####', '.###.'],
  cup:   ['#####', '#...#', '#...#', '#...#', '.###.'],
  food:  ['.###.', '#####', '.....', '#####', '.###.'],
  dots:  ['.....', '.....', '#.#.#', '.....', '.....'],
  z:     ['#####', '...#.', '..#..', '.#...', '#####'],
  smile: ['.#.#.', '.#.#.', '.....', '#...#', '.###.'],
  sun:   ['#.#.#', '.###.', '#####', '.###.', '#.#.#'],
  chair: ['#....', '#....', '#####', '#...#', '#...#'],
};
const GLYPH_COL = { '!': '#e8283c', '?': '#c48a00', note: '#8a4fff', heart: '#ff4f8b', wc: '#2f8fdc', cup: '#d6457a',
  food: '#3f9a3a', dots: '#555', z: '#5a6bd6', smile: '#e08a00', sun: '#f0a020', chair: '#8a5a34' };

// ---- Posen ----
const SIDE_LEGS = {
  stand: [[[8, 24], [8, 25], [8, 26], [8, 27], [8, 28]], [[10, 24], [10, 25], [10, 26], [10, 27], [10, 28]], [7, 29], [10, 29]],
  a:     [[[8, 24], [7, 25], [7, 26], [6, 27], [6, 28]], [[10, 24], [11, 25], [11, 26], [12, 27], [12, 28]], [5, 29], [12, 29]],
  b:     [[[9, 24], [9, 25], [9, 26], [9, 27], [9, 28]], [[9, 24], [9, 25], [10, 26], [10, 27], [10, 28]], [8, 29], [10, 29]],
};
const FRONT_LEGS = {
  stand: [[7, 24, 5], [11, 24, 5]],
  a:     [[7, 24, 4], [11, 24, 5]],
  b:     [[7, 24, 5], [11, 24, 4]],
  sit:   [[7, 24, 1], [11, 24, 1]],
};
const SIDE_ARMS = {
  down: [[[11, 18], [11, 19], [11, 20], [11, 21]], [11, 22]],
  fwd:  [[[11, 18], [12, 19], [13, 20]], [14, 20]],
  back: [[[9, 18], [8, 19], [7, 20]], [6, 21]],
  up:   [[[12, 17], [13, 16], [14, 16], [16, 15]], [17, 14]],
};
const SIDE_BACK_UP = [[[6, 17], [5, 16], [4, 15], [3, 14]], [2, 13]];
const FRONT_ARMS = {
  down:   [[[3, 18], [3, 19], [3, 20], [3, 21]], [3, 22], [[15, 18], [15, 19], [15, 20], [15, 21]], [15, 22]],
  swingL: [[[3, 18], [3, 19], [3, 20]], [3, 21], [[15, 18], [15, 19], [15, 20], [15, 21]], [15, 22]],
  swingR: [[[3, 18], [3, 19], [3, 20], [3, 21]], [3, 22], [[15, 18], [15, 19], [15, 20]], [15, 21]],
  up:     [[[3, 17], [2, 16], [2, 15], [2, 14]], [2, 13], [[15, 17], [16, 16], [16, 15], [16, 14]], [16, 13]],
  fwd:    [[[4, 18], [5, 19], [6, 20]], [7, 20], [[14, 18], [13, 19], [12, 20]], [11, 20]],
};
// Wo die Figur einen Becher/Teller hält (für 'fwd')
const HOLD = { side: [15, 19], front: [9, 20], back: null };

function ell(x, y, cx, cy, rx, ry) { const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; return nx * nx + ny * ny <= 1; }
function toneAt(x, y, cx, cy, rx, ry) {
  const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, l = -(nx * 0.55 + ny * 0.8);
  return l > 0.5 ? 0 : l > -0.15 ? 1 : l > -0.62 ? 2 : 3;
}

function buildFigure(o) {
  const { kind, variant, view, legs, arms, acc } = o;
  const G = [];   // G[y][x] = { c, l }
  for (let y = 0; y < FH; y++) G.push(new Array(FW).fill(null));
  const drop = legs === 'sit' ? 3 : 0;
  const set = (x, y, c, l) => { if (x >= 0 && y >= 0 && x < FW && y < FH) G[y][x] = { c, l }; };
  const setU = (x, y, c, l) => set(x, y + drop, c, l);          // Oberkörper (sinkt beim Sitzen)
  const blob = (cx, cy, rx, ry, ramp, l, curly) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (!ell(x, y, cx, cy, rx, ry)) continue;
      let t = toneAt(x, y, cx, cy, rx, ry);
      if (curly) {
        if (t >= 1 && ((x * 7 + y * 3) % 5 === 0 || (x * 3 + y * 5) % 11 === 0)) t = Math.min(3, t + 1);
        else if (t === 1 && (x + y * 2) % 6 === 0) t = 0;
      }
      setU(x, y, ramp[t], l);
    }
  };
  const wool = RAMPS[kind === 'dog' ? 'vest' : variant] || RAMPS.white;
  const face = kind === 'wolf' ? RAMPS.wolf : kind === 'dog' ? RAMPS.fur : variant === 'burnt' ? RAMPS.burnt : RAMPS.face;
  const limb = kind === 'dog' ? RAMPS.fur[2] : LIMB, limbB = kind === 'dog' ? RAMPS.fur[3] : LIMB_BACK;
  const hoof = kind === 'dog' ? '#f3eee4' : HOOF;
  const seg = (list, end, col, upper = true) => {
    const s = upper ? setU : set;
    for (const [x, y] of list) { s(x, y, col, 'limb'); s(x + 1, y, col, 'limb'); }
    s(end[0], end[1], hoof, 'limb'); s(end[0] + 1, end[1], hoof, 'limb');
  };

  // ---- hintere Arme & Schwanz
  if (view === 'side') {
    if (arms === 'up2') seg(...SIDE_BACK_UP, limbB);
    if (kind === 'wolf') { blob(3.2, 21, 2.2, 3.2, RAMPS.wolf, 'tail'); setU(2, 23, '#e9e6ef', 'tail'); }
    if (kind === 'dog') { setU(3, 20, RAMPS.fur[1], 'tail'); setU(2, 19, RAMPS.fur[1], 'tail'); setU(3, 21, RAMPS.fur[2], 'tail'); }
  }
  if (view === 'back') { const A = FRONT_ARMS[arms === 'up2' ? 'up' : arms] || FRONT_ARMS.down; seg(A[0], A[1], limbB); seg(A[2], A[3], limbB); }

  // ---- Beine
  if (view === 'side') {
    const L = SIDE_LEGS[legs] || SIDE_LEGS.stand;
    for (const [x, y] of L[0]) { set(x, y, limbB, 'limb'); set(x + 1, y, limbB, 'limb'); }
    for (const [x, y] of L[1]) { set(x, y, limb, 'limb'); set(x + 1, y, limb, 'limb'); }
    for (let i = 0; i < 3; i++) { set(L[2][0] + i, L[2][1], hoof, 'limb'); set(L[3][0] + i, L[3][1], hoof, 'limb'); }
  } else {
    for (const [x, y, n] of FRONT_LEGS[legs] || FRONT_LEGS.stand) {
      for (let k = 0; k < n; k++) { set(x, y + k, limb, 'limb'); set(x + 1, y + k, limb, 'limb'); }
      for (let i = -1; i < 2; i++) set(x + i + (x < 9 ? 0 : 1), y + n, hoof, 'limb');
    }
  }

  // ---- Rumpf
  blob(9.5, 20.5, 5.8, 4.9, wool, 'body', kind !== 'dog');
  if (kind === 'dog') {
    if (view === 'front') { setU(12, 19, '#f2c94c', 'acc'); setU(12, 20, '#c99a2a', 'acc'); for (let y = 17; y < 25; y++) setU(9, y, wool[3], 'acc'); }
    if (view === 'side') { setU(12, 19, '#f2c94c', 'acc'); }
  }
  if (acc) {
    if (acc.vest && view !== 'back') { for (let y = 17; y < 25; y++) for (const x of view === 'front' ? [5, 6, 7, 12, 13, 14] : [11, 12, 13, 14]) if (G[y + drop][x] && G[y + drop][x].l === 'body') setU(x, y, y === 17 ? '#3d3846' : '#2d2a33', 'acc'); }
    if (acc.apron) { for (let y = 19; y < 26; y++) for (let x = view === 'side' ? 10 : 6; x <= (view === 'side' ? 15 : 13); x++) if (G[y + drop][x] && G[y + drop][x].l === 'body' && view !== 'back') setU(x, y, (x + y) % 7 === 0 ? '#e2ddd6' : '#f7f5f1', 'acc'); }
    if (acc.necklace && view === 'front') for (const [x, y] of [[6, 17], [7, 18], [9, 19], [10, 19], [12, 18], [13, 17]]) setU(x, y, (x % 2) ? '#fff' : '#e8d9ff', 'acc');
    if (acc.scarf) {
      const c = acc.scarf;
      for (let x = view === 'side' ? 5 : 5; x <= (view === 'side' ? 13 : 14); x++) { setU(x, 15, c[0], 'acc'); setU(x, 16, (x % 3 === 0) ? c[1] : c[0], 'acc'); }
      const tail = view === 'side' ? [[5, 17], [5, 18], [4, 19]] : view === 'front' ? [[12, 17], [12, 18], [13, 19]] : [[7, 17], [7, 18], [6, 19]];
      tail.forEach(([x, y], i) => setU(x, y, i % 2 ? c[1] : c[0], 'acc'));
    }
  }

  // ---- Kopf
  const isWolf = kind === 'wolf', isDog = kind === 'dog';
  if (isDog) {
    if (view === 'front') {
      blob(3.4, 12.5, 1.7, 3.2, RAMPS.fur.slice(1), 'head'); blob(15.6, 12.5, 1.7, 3.2, RAMPS.fur.slice(1), 'head');
      blob(9.5, 10.5, 5.8, 5, RAMPS.fur, 'head');
      blob(9.5, 13.4, 3, 2.1, ['#ffffff', '#f3eee4', '#ddd5c8', '#c4baa9'], 'head');
      setU(9, 12, PUPIL, 'head'); setU(10, 12, PUPIL, 'head'); setU(10, 15, '#e8607a', 'head');
      setU(7, 10, PUPIL, 'head'); setU(12, 10, PUPIL, 'head'); setU(7, 9, '#fff', 'head');
    } else if (view === 'side') {
      blob(8.5, 10.5, 5.3, 5, RAMPS.fur, 'head');
      blob(14, 12.6, 3.6, 2.1, ['#ffffff', '#f3eee4', '#ddd5c8', '#c4baa9'], 'head');
      setU(17, 12, PUPIL, 'head'); setU(17, 11, PUPIL, 'head'); setU(12, 10, PUPIL, 'head'); setU(15, 14, '#e8607a', 'head');
      blob(6.5, 12.5, 1.7, 3.3, RAMPS.fur.slice(1), 'head');
    } else {
      blob(9.5, 10.5, 5.8, 5, RAMPS.fur, 'head');
      blob(3.4, 12.5, 1.7, 3.2, RAMPS.fur.slice(1), 'head'); blob(15.6, 12.5, 1.7, 3.2, RAMPS.fur.slice(1), 'head');
    }
    // Mütze
    const cap = ['#4f71bb', '#2f4f9a', '#223c78', '#182c58'];
    const x0 = view === 'side' ? 3 : 4, x1 = view === 'side' ? 13 : 15;
    for (let y = 4; y <= 7; y++) for (let x = x0 + (y === 4 ? 1 : 0); x <= x1 - (y === 4 ? 1 : 0); x++) setU(x, y, cap[y === 4 ? 0 : x < x0 + 3 ? 1 : x > x1 - 3 ? 2 : 1], 'hat');
    if (view === 'front') for (let x = 5; x <= 14; x++) setU(x, 8, cap[3], 'hat');
    if (view === 'side') for (let x = 10; x <= 17; x++) setU(x, 8, cap[3], 'hat');
    if (view !== 'back') { const bx = view === 'side' ? 8 : 9; setU(bx, 5, '#f2c94c', 'hat'); setU(bx + 1, 5, '#f2c94c', 'hat'); setU(bx, 6, '#c99a2a', 'hat'); setU(bx + 1, 6, '#c99a2a', 'hat'); }
  } else if (view === 'front') {
    blob(2.6, 11, 2.3, 1.3, face.slice(1), 'head'); blob(16.4, 11, 2.3, 1.3, face.slice(1), 'head');
    setU(2, 11, EAR_IN, 'head'); setU(16, 11, EAR_IN, 'head'); setU(3, 11, EAR_IN, 'head'); setU(15, 11, EAR_IN, 'head');
    blob(9.5, 9, 6.4, 5, wool, 'head', true);
    blob(9.5, 12.6, 4.3, 3.4, face, 'head');
    blob(9.5, 7.9, 4.6, 1.9, wool, 'head', true);
    if (isWolf) {
      blob(9.5, 13.6, 2.4, 1.6, ['#d8d5de', '#c6c2cd', '#aaa6b3', '#8f8b99'], 'head');
      setU(9, 12, PUPIL, 'head'); setU(10, 12, PUPIL, 'head');
      setU(7, 11, '#ff3346', 'head'); setU(12, 11, '#ff3346', 'head'); setU(7, 10, PUPIL, 'head'); setU(12, 10, PUPIL, 'head');
      setU(8, 10, face[3], 'head'); setU(11, 10, face[3], 'head');
      setU(8, 15, '#fff', 'head'); setU(11, 15, '#fff', 'head');
      for (const [x, y] of [[5, 1], [5, 2], [6, 2], [5, 3], [6, 3], [7, 3], [14, 1], [13, 2], [14, 2], [12, 3], [13, 3], [14, 3]]) setU(x, y, (x === 6 && y === 3) || (x === 13 && y === 3) ? EAR_IN : RAMPS.wolf[1], 'head');
    } else {
      setU(7, 11, EYE_W, 'head'); setU(12, 11, EYE_W, 'head'); setU(8, 11, PUPIL, 'head'); setU(11, 11, PUPIL, 'head');
      setU(8, 12, PUPIL, 'head'); setU(11, 12, PUPIL, 'head'); setU(7, 12, face[2], 'head'); setU(12, 12, face[2], 'head');
      setU(9, 14, face[3], 'head'); setU(10, 14, face[3], 'head');
      setU(7, 13, BLUSH, 'head'); setU(12, 13, BLUSH, 'head');
    }
  } else if (view === 'side') {
    blob(4.4, 11.5, 2.4, 1.3, face.slice(1), 'head'); setU(4, 11, EAR_IN, 'head'); setU(3, 11, EAR_IN, 'head');
    blob(8.6, 9.5, 5.9, 5.3, wool, 'head', true);
    if (isWolf) {
      blob(14, 12.5, 4.6, 2.6, RAMPS.wolf, 'head');
      blob(15, 13.6, 3, 1.2, ['#d8d5de', '#c6c2cd', '#aaa6b3', '#8f8b99'], 'head');
      setU(18, 12, PUPIL, 'head'); setU(18, 11, PUPIL, 'head');
      setU(13, 11, '#ff3346', 'head'); setU(13, 10, PUPIL, 'head'); setU(14, 10, PUPIL, 'head');
      setU(16, 14, '#fff', 'head'); setU(17, 14, '#fff', 'head');
      for (const [x, y] of [[8, 1], [8, 2], [9, 2], [8, 3], [9, 3], [10, 3]]) setU(x, y, x === 9 && y === 3 ? EAR_IN : RAMPS.wolf[1], 'head');
    } else {
      blob(13, 12, 3.7, 3, face, 'head');
      setU(13, 11, EYE_W, 'head'); setU(14, 11, PUPIL, 'head'); setU(14, 10, OUTLINE, 'head');
      setU(16, 12, face[3], 'head'); setU(15, 14, face[3], 'head'); setU(12, 13, BLUSH, 'head');
    }
    blob(10.8, 8.6, 3, 2.1, wool, 'head', true);
  } else {
    blob(2.6, 11, 2.3, 1.3, face.slice(1), 'head'); blob(16.4, 11, 2.3, 1.3, face.slice(1), 'head');
    blob(9.5, 9.8, 6.4, 5.5, wool, 'head', true);
    if (isWolf) for (const [x, y] of [[5, 1], [5, 2], [6, 2], [5, 3], [6, 3], [7, 3], [14, 1], [13, 2], [14, 2], [12, 3], [13, 3], [14, 3]]) setU(x, y, RAMPS.wolf[2], 'head');
  }
  if (view === 'back' && isWolf) { blob(9.5, 25, 1.9, 2.6, RAMPS.wolf, 'tail'); setU(9, 27, '#e9e6ef', 'tail'); }

  // ---- Kopf-Accessoires
  if (acc) {
    if (acc.glasses) {
      if (view === 'front') { for (const x of [7, 8, 11, 12]) { setU(x, 11, '#15131a', 'acc'); setU(x, 12, '#15131a', 'acc'); } setU(9, 11, '#15131a', 'acc'); setU(10, 11, '#15131a', 'acc'); setU(7, 11, '#7fd8ff', 'acc'); setU(11, 11, '#7fd8ff', 'acc'); }
      if (view === 'side') { for (const x of [13, 14]) { setU(x, 11, '#15131a', 'acc'); setU(x, 12, '#15131a', 'acc'); } setU(11, 11, '#15131a', 'acc'); setU(12, 11, '#15131a', 'acc'); setU(13, 11, '#7fd8ff', 'acc'); }
    }
    if (acc.flower) {
      const p = view === 'side' ? [6, 6] : view === 'front' ? [5, 6] : [13, 6];
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) setU(p[0] + dx, p[1] + dy, acc.flower, 'acc');
      setU(p[0], p[1], '#ffd84f', 'acc');
    }
    if (acc.phones) {
      const band = view === 'side' ? [[5, 5], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [11, 5]] : [[4, 6], [5, 5], [6, 4], [7, 4], [8, 3], [9, 3], [10, 3], [11, 3], [12, 4], [13, 4], [14, 5], [15, 6]];
      band.forEach(([x, y]) => setU(x, y, '#2a2730', 'acc'));
      const cups = view === 'side' ? [[7, 9], [8, 9], [7, 10], [8, 10], [7, 11], [8, 11]] : [[2, 9], [3, 9], [2, 10], [3, 10], [2, 11], [3, 11], [16, 9], [17, 9], [16, 10], [17, 10], [16, 11], [17, 11]];
      cups.forEach(([x, y]) => setU(x, y, y === 9 ? '#ff7fb0' : '#ff4f8b', 'acc'));
    }
    if (acc.chef) { for (let y = 0; y <= 4; y++) for (let x = 5; x <= 13; x++) if (y > 0 || (x > 5 && x < 13)) setU(x - (view === 'side' ? 1 : 0), y, y === 4 ? '#ddd8d0' : (x + y) % 4 === 0 ? '#ebe7e0' : '#ffffff', 'acc'); }
    if (acc.bow && view !== 'back') {
      const pts = view === 'front' ? [[7, 16, 0], [8, 16, 0], [7, 17, 1], [9, 16, 2], [10, 16, 2], [11, 16, 0], [12, 16, 0], [12, 17, 1]] : [[12, 16, 0], [13, 16, 2], [14, 16, 0], [12, 17, 1], [14, 17, 1]];
      pts.forEach(([x, y, t]) => setU(x, y, [acc.bow, shade(acc.bow), shade(shade(acc.bow))][t], 'acc'));
    }
    if (acc.hat) {
      const [c1, c2] = acc.hat, bx = view === 'side' ? 9 : view === 'front' ? 12 : 7;
      setU(bx, 0, '#fff', 'acc'); setU(bx, 1, c1, 'acc'); setU(bx - 1, 2, c2, 'acc'); setU(bx, 2, c1, 'acc');
      setU(bx - 1, 3, c1, 'acc'); setU(bx, 3, c2, 'acc'); setU(bx + 1, 3, c1, 'acc');
    }
  }

  // ---- vordere Arme
  if (view === 'side') { const A = SIDE_ARMS[arms === 'up2' ? 'up' : arms] || SIDE_ARMS.down; seg(A[0], A[1], limb); }
  if (view === 'front') { const A = FRONT_ARMS[arms === 'up2' ? 'up' : arms] || FRONT_ARMS.down; seg(A[0], A[1], limb); seg(A[2], A[3], limb); }

  // ---- Schatten unter dem Kopf, dann Kontur
  for (let y = 1; y < FH; y++) for (let x = 0; x < FW; x++) {
    const p = G[y][x], up = G[y - 1][x];
    if (p && up && p.l === 'body' && (up.l === 'head' || up.l === 'hat')) p.c = wool[3];
  }
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const x = c.getContext('2d');
  for (let yy = 0; yy < FH; yy++) for (let xx = 0; xx < FW; xx++) {
    let p = G[yy][xx];
    if (!p) {
      const n = (dx, dy) => { const q = G[yy + dy] && G[yy + dy][xx + dx]; return q; };
      if (n(1, 0) || n(-1, 0) || n(0, 1) || n(0, -1)) { x.fillStyle = OUTLINE; x.fillRect(xx, yy, 1, 1); }
      continue;
    }
    x.fillStyle = p.c; x.fillRect(xx, yy, 1, 1);
  }
  return c;
}
function shade(hex) {
  const n = parseInt(hex.slice(1), 16), f = 0.72;
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join('');
}
function flipH(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0);
  return c;
}

const SPR_CACHE = {};
function accKey(a) { return a ? Object.entries(a).filter(([, v]) => v).map(([k, v]) => k + (Array.isArray(v) ? v.join('') : v)).join('|') : ''; }
// Liefert ein Canvas (bei side & face<0 gespiegelt).
function figure(kind, variant, view, legs, arms, acc, flip) {
  const key = [kind, variant, view, legs, arms, accKey(acc)].join('_');
  let e = SPR_CACHE[key];
  if (!e) { const c = buildFigure({ kind, variant, view, legs, arms, acc }); e = SPR_CACHE[key] = [c, null]; }
  if (flip) { if (!e[1]) e[1] = flipH(e[0]); return e[1]; }
  return e[0];
}
