// Humanoide Pixelart-Figuren (18x24 px, Blick nach rechts). Köpfe und Rumpf als Zeichenketten,
// Arme und Beine werden je nach Pose dazugezeichnet. '.' ist transparent.
const FW = 18, FH = 24;

const PAL = {
  o: '#1d1518', k: '#3d302c', e: '#efe6d6',
  g: '#7a7684', r: '#ff3346', n: '#111111', h: '#ffffff',
  b: '#9a5a2a', u: '#2f4f9a', v: '#1d2f5e', y: '#f2c94c', c: '#d63a3a',
};

const WOOL = {
  white: ['#f4f0e6', '#d4ccbc'],
  cream: ['#efe1c2', '#cbb993'],
  grey:  ['#cfcbc8', '#a6a19e'],
  black: ['#4b4347', '#37303a'],
  burnt: ['#3a3030', '#241c1e'],
  vest:  ['#34508a', '#263b68'],   // Security-Weste des Hütehunds
};

const HEADS = {
  sheep: [
    '.....ooooo......',
    '....owwswwo.....',
    '...owwwwwwoo....',
    '..oowwwwwokkoo..',
    '.okkowwwokkkkko.',
    '..oo.owokkenkko.',
    '.....ookkkkkkko.',
    '......okkkkkoo..',
    '.......ooooo....',
  ],
  // Wolf unterm Schafspelz: Ohren schauen raus, lange graue Schnauze, rotes Auge, Zähne.
  wolf: [
    '....ogo.ogo.....',
    '....owwswwo.....',
    '...owwwwwwoo....',
    '..oowwwwwoggoo..',
    '..oowwwwogggggoo',
    '..oo.owoggrggggn',
    '.....oogggggghho',
    '......ogggggooo.',
    '.......ooooo....',
  ],
  // Hütehund mit Mütze.
  dog: [
    '....ouuuuuo.....',
    '...ouuuyuuuo....',
    '...ouuuuuuuvvv..',
    '..obbbbbbwwbo...',
    '.obbbbbbbwnwbo..',
    '.obbobbbwwwwwwo.',
    '..obbobbwwwwwwn.',
    '...ooobbwwwwoo..',
    '......ooooo.....',
  ],
};

const BODY = [
  '....oooooooo....',
  '...owwwwwwwwo...',
  '..owwswwwwswwo..',
  '..owwwwwwwwwwo..',
  '.owwwwswwwwwwwo.',
  '.owwwwwwwswwwwo.',
  '.owswwwwwwwwswo.',
  '..owwwwwwwwwwo..',
  '..owwwswwwwwwo..',
  '...owwwwwwwwo...',
  '....oooooooo....',
];

// Beine: Liste von [x,y] (je 2 px breit, Zeilen 20–22) plus Hufe [x,y,breite]
const LEGS = {
  stand: { legs: [[5, 20], [5, 21], [5, 22], [9, 20], [9, 21], [9, 22]], hooves: [[4, 23, 3], [9, 23, 3]] },
  a:     { legs: [[5, 20], [4, 21], [3, 22], [9, 20], [10, 21], [11, 22]], hooves: [[2, 23, 3], [11, 23, 3]] },
  b:     { legs: [[6, 20], [6, 21], [6, 22], [8, 20], [8, 21], [8, 22]], hooves: [[5, 23, 3], [8, 23, 3]] },
};
// Arme: Segmente [x,y] (2 px breit) und Huf [x,y]
const ARMS = {
  down: { seg: [[11, 12], [11, 13], [11, 14], [11, 15]], hoof: [11, 16] },
  fwd:  { seg: [[11, 12], [12, 13], [13, 14]], hoof: [14, 15] },
  back: { seg: [[9, 12], [8, 13], [7, 14]], hoof: [6, 15] },
  up:   { seg: [[12, 11], [13, 10], [13, 9], [14, 8]], hoof: [14, 7] },
};
const BACK_UP = { seg: [[3, 11], [2, 10], [2, 9], [1, 8]], hoof: [1, 7] };

const GLYPH = {
  '!': ['010', '010', '010', '000', '010'],
  '?': ['111', '001', '011', '000', '010'],
  '♪': ['011', '010', '010', '110', '110'],
};

function flipH(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0);
  return c;
}

function buildFigure(kind, variant, legs, arms) {
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const x = c.getContext('2d');
  const wl = WOOL[kind === 'dog' ? 'vest' : variant] || WOOL.white;
  const pal = { ...PAL, w: wl[0], s: wl[1] };
  if (variant === 'burnt') pal.k = '#1a1414';
  const limb = kind === 'dog' ? '#7a4520' : '#2e2420', hoofC = kind === 'dog' ? '#f1ece1' : '#15100f';
  const P = (col, px, py, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(px + 1, py, w, h); };
  const art = (rows, oy) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && pal[ch]) P(pal[ch], i, oy + j); }));
  const arm = (a, col) => { a.seg.forEach(([sx, sy]) => P(col, sx, sy, 2, 1)); P(hoofC, a.hoof[0], a.hoof[1], 2, 1); };

  if (arms === 'up2') arm(BACK_UP, '#241c19');
  const L = LEGS[legs];
  L.legs.forEach(([lx, ly]) => P(limb, lx, ly, 2, 1));
  L.hooves.forEach(([hx, hy, w]) => P(hoofC, hx, hy, w, 1));
  art(BODY, 9);
  if (kind === 'dog') { P(PAL.y, 10, 13, 2, 2); P('#f1ece1', 4, 12, 1, 6); }   // Abzeichen & Reißverschluss
  art(HEADS[kind], 0);
  if (kind === 'wolf') { P(pal.g, 0, 16, 1, 2); P(pal.g, 1, 15, 1, 3); P('#e8e4ee', 0, 18, 1, 1); } // Schwanz
  if (kind === 'dog') { P(PAL.b, 0, 15, 1, 3); P('#f1ece1', 0, 18, 1, 1); }
  arm(ARMS[arms === 'up2' ? 'up' : arms], limb);
  return c;
}

const SPR_CACHE = {};
// Liefert [rechts, links].
function figure(kind, variant, legs = 'stand', arms = 'down') {
  const key = kind + '_' + variant + '_' + legs + '_' + arms;
  if (!SPR_CACHE[key]) { const c = buildFigure(kind, variant, legs, arms); SPR_CACHE[key] = [c, flipH(c)]; }
  return SPR_CACHE[key];
}
