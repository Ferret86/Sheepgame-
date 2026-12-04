// Pixelart-Sprites als Zeichenketten. Jedes Zeichen ist ein Pixel, '.' ist transparent.
const PAL = {
  o: '#1d1518', l: '#2a2024', k: '#3d302c', e: '#efe6d6',
  g: '#76727f', r: '#ff3346', n: '#111111', h: '#ffffff',
  b: '#9a5a2a', c: '#d63a3a', y: '#f2c94c',
};

const WOOL = {
  white: ['#f4f0e6', '#d4ccbc'],
  cream: ['#efe1c2', '#cbb993'],
  grey:  ['#cfcbc8', '#a6a19e'],
  black: ['#4b4347', '#37303a'],
  burnt: ['#3a3030', '#241c1e'],
};

const SHEEP_TOP = [
  '...ooo.ooo......',
  '..owwwowwwo.ooo.',
  '.owwswwwwwwokkko',
  'owwwwwwwswokkeko',
  'owswwwwwwwokkkko',
  'owwwwwswwwwokkko',
  'owwwwwwwwwwwokko',
  '.owswwwwwswwwoo.',
  '..owwwwwwwwwo...',
  '...ooooooooo....',
];

// Der Spieler: Schafspelz, aber graue Schnauze, Wolfsohren, Schwanz und rotes Auge.
const WOLF_TOP = [
  '...ooo.ooo.go.go',
  '..owwwowwwoggogg',
  '.owwswwwwwwogggo',
  'gwwwwwwwswogrggo',
  'ggswwwwwwwoggggn',
  'owwwwwswwwwogghn',
  'owwwwwwwwwwwoggo',
  '.owswwwwwswwwoo.',
  '..owwwwwwwwwo...',
  '...ooooooooo....',
];

const LEGS = [
  ['....l.l..l.l....', '....l.l..l.l....'],
  ['...l.l....l.l...', '....l.l..l.l....'],
];

const DOG_TOP = [
  '...........o.o..',
  '..........obobo.',
  '..........obbbo.',
  'o.........obnbbo',
  'bo.......obbwwwn',
  '.bo.ooooocyywwo.',
  '..obbbbbbbbwwo..',
  '..obbbbbbbbbwo..',
  '..obwwbbbbbbo...',
  '...oooooooooo...',
];
const DOG_LEGS = [
  ['...b.b....b.b...', '...w.w....w.w...'],
  ['..b.b......b.b..', '..w.w......w.w..'],
];

const GLYPH = {
  '!': ['010', '010', '010', '000', '010'],
  '?': ['111', '001', '011', '000', '010'],
  '♪': ['011', '010', '010', '110', '110'],
};

function makeSprite(rows, pal) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    if (ch !== '.' && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, j, 1, 1); }
  }));
  return c;
}
function flipH(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0);
  return c;
}

const SPR_CACHE = {};
// Liefert [rechts, links] für eine Figur.
function sprite(kind, variant, frame) {
  const key = kind + '_' + variant + '_' + frame;
  if (!SPR_CACHE[key]) {
    let rows, pal;
    if (kind === 'dog') {
      rows = DOG_TOP.concat(DOG_LEGS[frame]);
      pal = { ...PAL, w: '#f1ece1' };
    } else {
      rows = (kind === 'wolf' ? WOLF_TOP : SHEEP_TOP).concat(LEGS[frame]);
      const wl = WOOL[variant] || WOOL.white;
      pal = { ...PAL, w: wl[0], s: wl[1] };
      if (variant === 'burnt') pal.k = '#1a1414';
    }
    const c = makeSprite(rows, pal);
    SPR_CACHE[key] = [c, flipH(c)];
  }
  return SPR_CACHE[key];
}
