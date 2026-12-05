// Grafik: Kacheln, Möbel/Objekte, Licht. Greift auf den globalen Spielzustand G (game.js) zu.
const hash = (x, y, k = 0) => {
  let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function px(c, col, x, y, w = 1, h = 1) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function disc(c, col, x, y, r) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function oval(c, col, x, y, rx, ry) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }

const INDOOR = new Set(['.', 'b', 'c', 'h', 'd', 'o', '#', 'W']);
const FLOOR_IN = new Set(['.', 'b', 'c', 'h', 'd', 'o']);
const OFFICE = () => G.L.theme === 'office';
const isWallCh = ch => ch === '#' || ch === 'W';

// ---------- Kacheln ----------
function floorTile(c, ch, X, Y, tx, ty) {
  switch (ch) {
    case '.': case 'd': case 'h': {
      const tones = ['#9a643c', '#93603a', '#8c5a35', '#a06a40'];
      for (let r = 0; r < 4; r++) {
        const seam = Math.floor(hash(tx, ty * 4 + r) * 16);
        for (let part = 0; part < 2; part++) {
          const x0 = part ? seam : 0, x1 = part ? 16 : seam;
          if (x1 <= x0) continue;
          px(c, tones[Math.floor(hash(tx * 2 + part, ty * 4 + r, 3) * 4)], X + x0, Y + r * 4, x1 - x0, 4);
        }
        px(c, '#a8714a', X, Y + r * 4, 16, 1);
        px(c, '#6b4026', X, Y + r * 4 + 3, 16, 1);
        px(c, '#5e381f', X + seam, Y + r * 4, 1, 3);
        if (hash(tx, ty, r + 20) < 0.25) px(c, '#7a4a2a', X + Math.floor(hash(tx, ty, r) * 13) + 1, Y + r * 4 + 1, 2, 1);
        if (seam > 1) px(c, '#4f2e19', X + seam - 2, Y + r * 4 + 1, 1, 1);
      }
      if (ch === 'h') for (let k = 0; k < 9; k++) {
        const sx = X + Math.floor(hash(tx, ty, k + 40) * 14), sy = Y + Math.floor(hash(tx, ty, k + 60) * 15);
        px(c, k % 3 ? '#e2b64a' : '#c99a35', sx, sy, 2 + (k % 2), 1);
      }
      break;
    }
    case 'b': {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const light = (i + j + tx + ty) % 2 === 0;
        px(c, light ? '#eef1f3' : '#bccbd9', X + i * 8, Y + j * 8, 8, 8);
        px(c, light ? '#ffffff' : '#cfdbe6', X + i * 8 + 1, Y + j * 8 + 1, 3, 1);
      }
      px(c, '#9aa7b3', X, Y + 15, 16, 1); px(c, '#9aa7b3', X + 15, Y, 1, 16);
      break;
    }
    case 'c': {
      px(c, '#7a2238', X, Y, 16, 16);
      for (let k = 0; k < 16; k += 4) for (let j = 0; j < 16; j += 4) if ((k + j + tx * 4 + ty * 4) % 8 === 0) { px(c, '#8f2d47', X + k + 1, Y + j, 2, 1); px(c, '#8f2d47', X + k, Y + j + 1, 4, 1); px(c, '#8f2d47', X + k + 1, Y + j + 2, 2, 1); }
      const nb = (dx, dy) => G.map[ty + dy] && G.map[ty + dy][tx + dx] === 'c';
      if (!nb(0, -1)) { px(c, '#d6a64a', X, Y + 2, 16, 1); px(c, '#5c1729', X, Y, 16, 2); }
      if (!nb(0, 1)) { px(c, '#d6a64a', X, Y + 13, 16, 1); px(c, '#5c1729', X, Y + 14, 16, 2); }
      if (!nb(-1, 0)) { px(c, '#d6a64a', X + 2, Y, 1, 16); px(c, '#5c1729', X, Y, 2, 16); }
      if (!nb(1, 0)) { px(c, '#d6a64a', X + 13, Y, 1, 16); px(c, '#5c1729', X + 14, Y, 2, 16); }
      break;
    }
    case 'o': {   // Büroteppich: Teppichfliesen mit feiner Struktur
      const alt = (Math.floor(tx / 2) + Math.floor(ty / 2)) % 2;
      px(c, alt ? '#55606e' : '#5a6574', X, Y, 16, 16);
      for (let k = 0; k < 14; k++) px(c, k % 2 ? '#4c5664' : '#636f7e', X + Math.floor(hash(tx, ty, k) * 16), Y + Math.floor(hash(tx, ty, k + 30) * 16), 1, 1);
      for (let k = 0; k < 16; k += 4) px(c, alt ? '#5f6b7a' : '#505b69', X + (alt ? k : 0), Y + (alt ? 0 : k), alt ? 2 : 16, alt ? 16 : 1);
      if (tx % 2 === 0) px(c, '#4a5460', X, Y, 1, 16);
      if (ty % 2 === 0) px(c, '#4a5460', X, Y, 16, 1);
      break;
    }
    case 'l': {   // Terrassenplatten
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const tone = ['#8e8a84', '#97938c', '#86827c'][Math.floor(hash(tx * 2 + i, ty * 2 + j) * 3)];
        px(c, tone, X + i * 8, Y + j * 8, 8, 8); px(c, '#a7a39b', X + i * 8, Y + j * 8, 8, 1); px(c, '#6f6c67', X + i * 8 + 7, Y + j * 8, 1, 8);
      }
      if (hash(tx, ty, 11) < 0.2) px(c, '#5e8a4a', X + Math.floor(hash(tx, ty, 12) * 14), Y + 7, 2, 1);   // Moos in der Fuge
      break;
    }
    case ',': default: grass(c, X, Y, tx, ty); break;
    case 'p': {
      px(c, '#b8956a', X, Y, 16, 16);
      for (let k = 0; k < 8; k++) px(c, ['#9c7b54', '#cdb088', '#a88660'][k % 3], X + Math.floor(hash(tx, ty, k) * 15), Y + Math.floor(hash(tx, ty, k + 9) * 15), 2 - (k % 2), 1);
      const g = (dx, dy) => { const ch2 = G.map[ty + dy] && G.map[ty + dy][tx + dx]; return ch2 === ',' || ch2 === 'T' || ch2 === 'f'; };
      for (let k = 0; k < 16; k += 2) {
        if (g(0, -1) && hash(tx, ty, k + 90) < 0.6) px(c, '#5c9c48', X + k, Y, 2, 1 + (k % 4 === 0));
        if (g(0, 1) && hash(tx, ty, k + 91) < 0.6) px(c, '#5c9c48', X + k, Y + 15 - (k % 4 === 0), 2, 1 + (k % 4 === 0));
        if (g(-1, 0) && hash(tx, ty, k + 92) < 0.6) px(c, '#5c9c48', X, Y + k, 1 + (k % 4 === 0), 2);
        if (g(1, 0) && hash(tx, ty, k + 93) < 0.6) px(c, '#5c9c48', X + 15 - (k % 4 === 0), Y + k, 1 + (k % 4 === 0), 2);
      }
      break;
    }
  }
}
function grass(c, X, Y, tx, ty) {
  px(c, hash(tx >> 1, ty >> 1, 5) < 0.5 ? '#4f8f3e' : '#4b8a3b', X, Y, 16, 16);
  for (let k = 0; k < 10; k++) {
    const gx = X + Math.floor(hash(tx, ty, k) * 15), gy = Y + 2 + Math.floor(hash(tx, ty, k + 50) * 13);
    if (k % 3 === 0) { px(c, '#3e7731', gx, gy, 1, 1); continue; }
    px(c, '#66a84f', gx, gy - 1, 1, 2); px(c, '#66a84f', gx + 1, gy - 2, 1, 2); px(c, '#3f7a33', gx, gy + 1, 2, 1);
  }
  const r = hash(tx, ty, 99);
  if (r < 0.1) { const fx = X + 3 + Math.floor(hash(tx, ty, 7) * 10), fy = Y + 3 + Math.floor(hash(tx, ty, 8) * 10), col = ['#fff6d8', '#ffd84f', '#f29bb4', '#b9a2ff'][Math.floor(hash(tx, ty, 9) * 4)];
    px(c, col, fx - 1, fy, 3, 1); px(c, col, fx, fy - 1, 1, 3); px(c, '#ffd84f', fx, fy); }
  else if (r < 0.15) { const sx = X + 4 + Math.floor(hash(tx, ty, 17) * 8), sy = Y + 5 + Math.floor(hash(tx, ty, 18) * 8); px(c, '#8f8a80', sx, sy, 3, 2); px(c, '#b3ada2', sx, sy, 2, 1); }
}

function wallTile(c, X, Y, tx, ty, ch) {
  const below = G.map[ty + 1] ? G.map[ty + 1][tx] : '#';
  const face = ty + 1 < G.rows && !isWallCh(below);
  const off = OFFICE();
  if (!face) {
    px(c, off ? '#2c303a' : '#3b1c1a', X, Y, 16, 16);
    px(c, off ? '#3a3f4b' : '#4a2420', X + Math.floor(hash(tx, ty) * 12), Y + Math.floor(hash(tx, ty, 3) * 12), 4, 1);
    px(c, off ? '#20232b' : '#2e1513', X, Y + 15, 16, 1);
    // Kante zu Nachbarböden links/rechts
    if (FLOOR_IN.has((G.map[ty] || '')[tx - 1]) || (G.map[ty] || '')[tx - 1] === ',') px(c, '#5a2b25', X, Y, 1, 16);
    if (FLOOR_IN.has((G.map[ty] || '')[tx + 1]) || (G.map[ty] || '')[tx + 1] === ',') px(c, '#5a2b25', X + 15, Y, 1, 16);
    return;
  }
  // Dachkante
  px(c, off ? '#2c303a' : '#3b1c1a', X, Y, 16, 5); px(c, off ? '#454b58' : '#572a24', X, Y + 4, 16, 1);
  let style = below === 'b' ? 'tile' : below === 'c' ? 'paper' : (below === ',' || below === 'p' || below === 'T' || below === 'f') ? 'out' : 'barn';
  if (below === 'o') style = 'office';
  if (below === 'l') style = 'facade';
  const fy = Y + 5, fh = 11;
  if (style === 'tile') {
    px(c, '#dfe6ec', X, fy, 16, fh);
    for (let i = 0; i < 16; i += 4) px(c, '#b9c6d1', X + i, fy, 1, fh);
    for (let j = 3; j < fh; j += 4) px(c, '#b9c6d1', X, fy + j, 16, 1);
    px(c, '#6f8fae', X, fy + 7, 16, 1);
  } else if (style === 'paper') {
    px(c, '#3f5a4a', X, fy, 16, fh);
    for (let i = 1; i < 16; i += 4) px(c, '#4d6d5a', X + i, fy, 2, fh);
    for (let i = 3; i < 16; i += 8) px(c, '#c9a24a', X + i, fy + 3, 1, 1);
    px(c, '#6b4026', X, fy + fh - 3, 16, 3); px(c, '#8a5a34', X, fy + fh - 3, 16, 1);
  } else if (style === 'office') {
    px(c, '#d9dce2', X, fy, 16, fh); px(c, '#eef0f3', X, fy, 16, 1);
    if (tx % 3 === 0) px(c, '#c9ccd3', X, fy, 1, fh - 2);
    px(c, '#7d8593', X, fy + fh - 2, 16, 2); px(c, '#9aa1ad', X, fy + fh - 2, 16, 1);
  } else if (style === 'facade') {
    px(c, '#7c818b', X, fy, 16, fh);
    for (let j = 2; j < fh; j += 4) px(c, '#6d727b', X, fy + j, 16, 1);
    px(c, '#8d929c', X, fy, 16, 1); px(c, '#5d626a', X, fy + fh - 1, 16, 1);
  } else {
    px(c, '#a8352c', X, fy, 16, fh);
    for (let k = 0; k < 4; k++) { px(c, '#86261f', X + k * 4 + 3, fy, 1, fh); px(c, '#b8443a', X + k * 4, fy + 1, 1, fh - 2); }
    px(c, '#e8dcc4', X, fy, 16, 1);
    if (style === 'out') { px(c, '#6e6a66', X, fy + fh - 3, 16, 3); for (let k = 0; k < 16; k += 5) px(c, '#8f8a84', X + k + (ty % 2) * 2, fy + fh - 3, 3, 1); }
    else px(c, '#5e1a15', X, fy + fh - 1, 16, 1);
  }
  if (ch === 'W') {
    const outside = style === 'out' || style === 'facade';
    px(c, '#e8dcc4', X + 3, fy + 1, 10, 8);
    const glass = outside ? '#ffd98a' : (G.L.night ? '#1d2550' : '#9fd0f0');
    px(c, glass, X + 4, fy + 2, 8, 6);
    if (!outside && G.L.night) { px(c, '#fff8c8', X + 5 + Math.floor(hash(tx, ty) * 5), fy + 3, 1, 1); px(c, '#dfe6ff', X + 9, fy + 5, 1, 1); }
    if (!outside && off) for (let k = 0; k < 4; k++) px(c, ['#ffd98a', '#9fd0f0', '#ffffff'][k % 3], X + 4 + Math.floor(hash(tx, ty, k + 5) * 8), fy + 4 + Math.floor(hash(tx, ty, k + 9) * 4), 1, 1);   // Stadtlichter
    if (outside) { px(c, '#fff1c0', X + 4, fy + 2, 3, 2); }
    else px(c, 'rgba(255,255,255,0.35)', X + 4, fy + 2, 2, 1);
    px(c, '#c9b99a', X + 7, fy + 2, 2, 6); px(c, '#c9b99a', X + 4, fy + 4, 8, 1);
    px(c, '#8a5a34', X + 2, fy + 9, 12, 1);
  } else if (style === 'barn' && hash(tx, ty, 31) < 0.22) {
    // Wandlampe
    px(c, '#3a2a20', X + 7, fy + 3, 2, 3); px(c, '#ffd98a', X + 6, fy + 1, 4, 3); px(c, '#fff4c8', X + 7, fy + 1, 2, 1);
  }
}

function renderBG(bctx) {
  const c = bctx; c.clearRect(0, 0, G.W, G.H);
  for (let ty = 0; ty < G.rows; ty++) for (let tx = 0; tx < G.cols; tx++) {
    const ch = G.map[ty][tx], X = tx * T, Y = ty * T;
    if (isWallCh(ch)) { wallTile(c, X, Y, tx, ty, ch); continue; }
    if (ch === 'D') {
      const n = [G.map[ty + 1] && G.map[ty + 1][tx], G.map[ty - 1] && G.map[ty - 1][tx], G.map[ty][tx + 1], G.map[ty][tx - 1]].find(k => FLOOR_IN.has(k) || k === ',' || k === 'p') || '.';
      floorTile(c, n === 'd' ? '.' : n, X, Y, tx, ty);
      const vertical = isWallCh(G.map[ty][tx - 1]) || isWallCh(G.map[ty][tx + 1]) || G.map[ty][tx - 1] === 'D' || G.map[ty][tx + 1] === 'D';
      if (vertical) {
        if (isWallCh(G.map[ty][tx - 1])) { px(c, '#5e3920', X, Y - 6, 2, 22); px(c, '#7a4b2a', X + 2, Y - 6, 1, 22); }
        if (isWallCh(G.map[ty][tx + 1])) { px(c, '#5e3920', X + 14, Y - 6, 2, 22); px(c, '#3e2414', X + 13, Y - 6, 1, 22); }
        px(c, '#4a2c18', X, Y + 15, 16, 1);
      } else {
        px(c, 'rgba(0,0,0,0.25)', X, Y, 16, 3);
        if (isWallCh(G.map[ty - 1] && G.map[ty - 1][tx])) px(c, '#5e3920', X, Y, 16, 1);
      }
      continue;
    }
    if (ch === '~') {
      px(c, '#3a7bd5', X, Y, 16, 16);
      px(c, '#3471c4', X + Math.floor(hash(tx, ty) * 10), Y + 6, 6, 1);
      const w = (dx, dy) => (G.map[ty + dy] && G.map[ty + dy][tx + dx]) === '~';
      if (!w(0, -1)) { px(c, '#cdb088', X, Y, 16, 3); px(c, '#2b5ea8', X, Y + 3, 16, 2); px(c, '#8f8a80', X + Math.floor(hash(tx, ty, 2) * 12), Y, 3, 2); }
      if (!w(-1, 0)) { px(c, '#cdb088', X, Y, 2, 16); px(c, '#2b5ea8', X + 2, Y, 2, 16); }
      if (!w(1, 0)) { px(c, '#cdb088', X + 14, Y, 2, 16); px(c, '#2b5ea8', X + 12, Y, 2, 16); }
      if (!w(0, 1)) { px(c, '#2b5ea8', X, Y + 12, 16, 1); px(c, '#cdb088', X, Y + 13, 16, 3); }
      if (w(0, -1) && w(0, 1) && w(-1, 0) && w(1, 0) && hash(tx, ty, 77) < 0.25) {
        const lx = X + 3 + Math.floor(hash(tx, ty, 78) * 8), ly = Y + 4 + Math.floor(hash(tx, ty, 79) * 7);
        oval(c, '#3f8a40', lx, ly, 3, 2); px(c, '#2f6b34', lx, ly - 1, 1, 2);
        if (hash(tx, ty, 80) < 0.5) { px(c, '#f6a8c8', lx - 1, ly - 1, 2, 1); px(c, '#fff', lx - 1, ly - 2, 1, 1); }
      }
      continue;
    }
    if (ch === 'G') { floorTile(c, 'o', X, Y, tx, ty); glassWall(c, X, Y, tx, ty); continue; }
    if (ch === 'r') { floorTile(c, 'l', X, Y, tx, ty); railing(c, X, Y, tx, ty); continue; }
    if (ch === '=' && OFFICE()) { elevator(c, X, Y, tx, ty); continue; }
    floorTile(c, ch === '=' || ch === 'f' || ch === 'T' ? (ch === '=' ? 'p' : ',') : ch, X, Y, tx, ty);
    if (ch === 'f') {
      const f = (dx, dy) => (G.map[ty + dy] && G.map[ty + dy][tx + dx]) === 'f';
      const vert = f(0, -1) || f(0, 1), hor = f(-1, 0) || f(1, 0);
      if (hor || !vert) { px(c, '#7d5c38', X, Y + 7, 16, 2); px(c, '#7d5c38', X, Y + 12, 16, 2); px(c, '#a9845a', X, Y + 7, 16, 1); px(c, '#a9845a', X, Y + 12, 16, 1); }
      if (vert) { px(c, '#7d5c38', X + 6, Y, 2, 16); px(c, '#7d5c38', X + 10, Y, 2, 16); px(c, '#a9845a', X + 6, Y, 1, 16); }
      px(c, 'rgba(0,0,0,0.2)', X + 3, Y + 14, 4, 2);
      px(c, '#5e4429', X + 3, Y + 2, 3, 13); px(c, '#8b6a43', X + 3, Y + 2, 3, 1); px(c, '#6f5232', X + 3, Y + 3, 1, 12);
    }
    if (ch === '=') {
      const vert = (G.map[ty - 1] || '')[tx] === '=' || (G.map[ty + 1] || '')[tx] === '=';
      if (vert) {   // Tor in einem seitlichen Zaun: Pfosten oben bzw. unten
        const top = (G.map[ty - 1] || '')[tx] !== '=';
        px(c, '#5e4429', X + 6, top ? Y - 4 : Y + 12, 4, top ? 6 : 6); px(c, '#8b6a43', X + 6, top ? Y - 4 : Y + 12, 4, 1);
      } else {
        const left = G.map[ty][tx - 1] !== '=';
        px(c, '#5e4429', left ? X : X + 13, Y - 2, 3, 17); px(c, '#8b6a43', left ? X : X + 13, Y - 2, 3, 1);
      }
      if (!vert || (G.map[ty - 1] || '')[tx] !== '=') { px(c, '#1d1518', X + 4, Y - 9, 9, 6); px(c, '#3f9a3a', X + 5, Y - 8, 7, 4); px(c, '#ffffff', X + 6, Y - 7, 1, 2); px(c, '#ffffff', X + 7, Y - 6, 3, 1); }   // Ausgang-Schild
    }
  }
  // Schatten unter Wänden (Umgebungsverdeckung)
  for (let ty = 1; ty < G.rows; ty++) for (let tx = 0; tx < G.cols; tx++) {
    const ch = G.map[ty][tx];
    if (isWallCh(ch)) continue;
    if (isWallCh(G.map[ty - 1][tx])) { px(c, 'rgba(0,0,0,0.28)', tx * T, ty * T, 16, 2); px(c, 'rgba(0,0,0,0.12)', tx * T, ty * T + 2, 16, 2); }
    if (tx > 0 && isWallCh(G.map[ty][tx - 1]) && ch !== 'D') px(c, 'rgba(0,0,0,0.2)', tx * T, ty * T, 2, 16);
  }
  // Bäume zuletzt (Kronen ragen nach oben)
  for (let ty = 0; ty < G.rows; ty++) for (let tx = 0; tx < G.cols; tx++) if (G.map[ty][tx] === 'T') tree(c, tx * T, ty * T, tx, ty);
}
function glassWall(c, X, Y, tx, ty) {
  const v = (dy) => (G.map[ty + dy] || '')[tx];
  const vert = v(-1) === 'G' || v(1) === 'G' || isWallCh(v(-1)) || v(1) === 'D';
  if (vert) {
    px(c, 'rgba(0,0,0,0.2)', X + 9, Y, 2, 16);
    px(c, 'rgba(170,215,240,0.35)', X + 6, Y - 10, 4, 26); px(c, 'rgba(255,255,255,0.55)', X + 6, Y - 10 + (ty % 3) * 5, 1, 6);
    px(c, '#8a93a0', X + 6, Y + 14, 4, 2);
    if (v(-1) !== 'G') px(c, '#8a93a0', X + 6, Y - 10, 4, 1);
  } else {
    px(c, 'rgba(170,215,240,0.35)', X, Y - 10, 16, 18); px(c, '#8a93a0', X, Y + 7, 16, 2);
  }
}
function railing(c, X, Y, tx, ty) {
  const bottom = ty === G.rows - 1;
  if (bottom) {
    px(c, 'rgba(160,200,230,0.3)', X, Y + 2, 16, 10);
    px(c, '#b8bec8', X, Y + 1, 16, 2); px(c, '#e2e6ec', X, Y + 1, 16, 1);
    px(c, '#8a93a0', X + 1, Y + 3, 2, 10); px(c, '#6a717c', X, Y + 12, 16, 2);
    // Stadt unter der Terrasse
    for (let k = 0; k < 3; k++) if (hash(tx, ty, k) < 0.5) px(c, ['#ffd98a', '#9fd0f0', '#ff8aa8'][k], X + 3 + Math.floor(hash(tx, k) * 10), Y + 5 + k * 2, 1, 1);
  } else {
    px(c, 'rgba(160,200,230,0.3)', X + 5, Y, 6, 16); px(c, '#b8bec8', X + 5, Y, 2, 16); px(c, '#e2e6ec', X + 5, Y, 1, 16);
  }
}
function elevator(c, X, Y, tx, ty) {
  if (ty > 0) return fireExit(c, X, Y, tx, ty);
  const left = G.map[ty][tx - 1] !== '=';
  px(c, '#3a3f4b', X, Y, 16, 16);
  px(c, '#a9b1bc', X + (left ? 2 : 0), Y + 3, left ? 14 : 14, 13); px(c, '#c9d0d9', X + (left ? 2 : 0), Y + 3, 14, 1);
  px(c, '#7d8593', left ? X + 15 : X, Y + 3, 1, 13);
  px(c, '#d9dce2', left ? X : X + 14, Y, 2, 16);
  if (left) { px(c, '#1d1518', X + 12, Y, 8, 3); px(c, '#5dff6a', X + 13, Y + 1, 6, 1); }   // Notausgang-Schild
  px(c, '#55606e', X, Y + 15, 16, 1);
}
// Notausgang in einer Seitenwand (Treppenhaus / Feuertreppe)
function fireExit(c, X, Y, tx, ty) {
  const inner = G.map[ty][tx - 1] || 'o';
  floorTile(c, inner === 'l' ? 'l' : inner === 'b' ? 'b' : 'o', X, Y, tx, ty);
  px(c, '#3a3f4b', X + 10, Y - 8, 6, 24); px(c, '#5dbb6a', X + 11, Y - 6, 4, 20); px(c, '#7fd88c', X + 11, Y - 6, 1, 20);
  px(c, '#d9dce2', X + 12, Y + 4, 2, 1);
  px(c, '#1d1518', X + 1, Y - 12, 12, 7); px(c, '#3f9a3a', X + 2, Y - 11, 10, 5);
  px(c, '#ffffff', X + 4, Y - 10, 2, 2); px(c, '#ffffff', X + 5, Y - 8, 3, 1); px(c, '#ffffff', X + 8, Y - 10, 2, 3);   // laufendes Männchen
}
function tree(c, X, Y, tx, ty) {
  oval(c, 'rgba(0,0,0,0.25)', X + 8, Y + 14, 9, 3);
  px(c, '#5b3a22', X + 6, Y + 6, 4, 9); px(c, '#7a5232', X + 6, Y + 6, 1, 9); px(c, '#4a2e1a', X + 9, Y + 8, 1, 7);
  const big = hash(tx, ty, 4) < 0.5;
  disc(c, '#1f4a26', X + 8, Y + 2, big ? 10 : 9);
  disc(c, '#24552b', X + 4, Y + 3, 6); disc(c, '#24552b', X + 12, Y + 3, 6);
  disc(c, '#2f6b34', X + 7, Y, big ? 8 : 7);
  disc(c, '#3a7d3b', X + 5, Y - 2, 4.5); disc(c, '#3a7d3b', X + 11, Y + 1, 3.5);
  disc(c, '#4f9a48', X + 4, Y - 4, 2); px(c, '#6fb85e', X + 3, Y - 5, 2, 1);
  for (let k = 0; k < 6; k++) px(c, '#1a3f20', X + Math.floor(hash(tx, ty, k + 10) * 16), Y - 4 + Math.floor(hash(tx, ty, k + 20) * 12), 1, 1);
  if (hash(tx, ty, 6) < 0.3) for (let k = 0; k < 3; k++) px(c, '#d63a3a', X + 3 + Math.floor(hash(tx, ty, k + 30) * 10), Y - 2 + Math.floor(hash(tx, ty, k + 40) * 8), 2, 2);
}

// ---------- Objekte ----------
const FLOOR_OBJ = new Set(['rug', 'disco', 'ptable_bench']);
function objSortY(o) {
  if (o.type === 'swing') return (o.y + 1) * T - 6;
  if (o.type === 'sofa' || o.type === 'bench') return o.face === 'up' ? (o.y + 1) * T - 1 : o.y * T + 4;
  return (o.y + o.h) * T - 1;
}
function shadowBox(c, x, y, w) { oval(c, 'rgba(0,0,0,0.25)', x + w / 2, y, w / 2 + 1, 2.5); }

function drawFloorObj(c, o, t) {
  const X = o.x * T, Y = o.y * T;
  if (o.type === 'rug') { oval(c, '#3c5f8a', X + 8, Y + 8, 22, 10); oval(c, '#e9d8a6', X + 8, Y + 8, 18, 7.5); oval(c, '#3c5f8a', X + 8, Y + 8, 14, 5); oval(c, '#b3485c', X + 8, Y + 8, 6, 2.5); }
  if (o.type === 'ptable') {
    for (const by of [Y - 6, Y + 19]) { px(c, '#7a5232', X + 1, by, o.w * T - 2, 4); px(c, '#9a6c45', X + 1, by, o.w * T - 2, 1); px(c, '#5b3a22', X + 3, by + 4, 2, 2); px(c, '#5b3a22', X + o.w * T - 5, by + 4, 2, 2); }
  }
  if (o.type === 'lever' && !o.used) {
    const [zx, zy, zw, zh] = o.zone;
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(zx * T, zy * T, zw * T, zh * T);
    for (let k = 0; k < zw * T; k += 4) { px(c, 'rgba(0,0,0,0.22)', zx * T + k, zy * T, 2, 1); px(c, 'rgba(0,0,0,0.22)', zx * T + k, (zy + zh) * T - 1, 2, 1); }
    for (let k = 0; k < zh * T; k += 4) { px(c, 'rgba(0,0,0,0.22)', zx * T, zy * T + k, 1, 2); px(c, 'rgba(0,0,0,0.22)', (zx + zw) * T - 1, zy * T + k, 1, 2); }
  }
  drawFloorX(c, o, t);
}

function drawObj(c, o, t, beatOn) {
  const X = o.x * T, Y = o.y * T, W = o.w * T;
  switch (o.type) {
    case 'speaker': {
      if (o.broken) { shadowBox(c, X, Y + 14, 14); px(c, '#2a2222', X + 2, Y + 6, 12, 9); px(c, '#555', X + 4, Y + 3, 5, 4); px(c, '#1c1820', X + 9, Y + 8, 4, 5); px(c, '#ff8a3d', X + 10, Y + 9); break; }
      shadowBox(c, X + 1, Y + 15, 14);
      px(c, '#141117', X + 1, Y - 12, 14, 27); px(c, '#2a2530', X + 2, Y - 11, 12, 25); px(c, '#3a3442', X + 2, Y - 11, 12, 1); px(c, '#1c1820', X + 13, Y - 11, 1, 25);
      const g = beatOn && !o.used ? 1 : 0;
      disc(c, '#0c0a0e', X + 8, Y - 5, 3.5); disc(c, '#55505e', X + 8, Y - 5, 2 + g * 0.5); px(c, '#8a8494', X + 7, Y - 6, 1, 1);
      disc(c, '#0c0a0e', X + 8, Y + 6, 5.5 + g * 0.5); disc(c, '#4a4552', X + 8, Y + 6, 4 + g); disc(c, '#25212a', X + 8, Y + 6, 1.8); px(c, '#9a94a4', X + 6, Y + 3, 2, 1);
      px(c, '#ff4f8b', X + 3, Y + 12, 1, 1);
      if (o.used) { px(c, Math.random() < 0.5 ? '#ff3346' : '#ffd84f', X + 12, Y - 10, 2, 2); }
      break;
    }
    case 'dj': {
      shadowBox(c, X, Y + 15, W);
      px(c, '#1e1626', X, Y - 2, W, 17);
      px(c, '#2e2140', X + 1, Y - 2, W - 2, 6); px(c, '#3e3052', X + 1, Y - 2, W - 2, 1);
      for (const k of [7, W - 8]) { disc(c, '#0d0b10', X + k, Y + 1, 4.5); disc(c, '#2a2530', X + k, Y + 1, 3); const a = t * 6; px(c, '#ff4f8b', X + k + Math.round(Math.cos(a) * 2), Y + 1 + Math.round(Math.sin(a) * 1.5)); px(c, '#ddd', X + k, Y + 1); }
      px(c, '#7c8a99', X + W / 2 - 3, Y - 4, 6, 4); px(c, '#bde7ff', X + W / 2 - 2, Y - 3, 4, 2);
      const neon = ['#ff4f8b', '#4fd8ff', '#ffd84f', '#a46bff'][Math.floor(t * 2) % 4];
      px(c, beatOn ? neon : '#5a3a6a', X + 2, Y + 7, W - 4, 2);
      for (let i = 4; i < W - 4; i += 5) px(c, '#120d18', X + i, Y + 10, 3, 4);
      px(c, '#ffd84f', X + 3, Y + 11, 1, 1);
      break;
    }
    case 'disco': break;
    case 'switch':
      px(c, '#e8dcc4', X + 11, Y + 5, 4, 7); px(c, '#b9ab90', X + 11, Y + 11, 4, 1);
      px(c, G.dark > 0 ? '#555' : '#ffd84f', X + 12, G.dark > 0 ? Y + 8 : Y + 6, 2, 3);
      break;
    case 'poster': {
      const col = hash(o.x, o.y) < 0.5 ? ['#ff4f8b', '#ffd84f', '#3a1840'] : ['#4fd8ff', '#ff4f8b', '#1d2550'];
      px(c, col[2], X + 3, Y + 6, 10, 9); px(c, col[0], X + 4, Y + 7, 8, 7);
      disc(c, '#f4f0e6', X + 8, Y + 10, 2.2); px(c, '#3d302c', X + 9, Y + 10, 2, 2);
      px(c, col[1], X + 5, Y + 13, 6, 1); px(c, 'rgba(255,255,255,0.25)', X + 4, Y + 7, 2, 1);
      break;
    }
    case 'shelf':
      for (const sy of [Y + 7, Y + 12]) {
        px(c, '#5a3420', X, sy + 3, W, 2); px(c, '#7a4b2a', X, sy + 3, W, 1);
        for (let i = 1; i < W - 1; i += 3) {
          const col = ['#3f8a40', '#8a2a3a', '#d6a64a', '#5a6bd6', '#e9e2d0'][Math.floor(hash(o.x + i, sy) * 5)];
          const hgt = 3 + Math.floor(hash(i, sy, 2) * 2);
          px(c, col, X + i, sy + 3 - hgt, 2, hgt); px(c, 'rgba(255,255,255,0.5)', X + i, sy + 3 - hgt, 1, 1);
        }
      }
      break;
    case 'books':
      px(c, '#4a2c18', X + 1, Y + 5, 14, 11);
      for (const sy of [Y + 6, Y + 11]) for (let i = 2; i < 14; i += 2) px(c, ['#8a2a3a', '#2f5a8a', '#d6a64a', '#3f7a3a', '#6a4a8a'][Math.floor(hash(i, sy) * 5)], X + i, sy + (i % 3 === 0 ? 1 : 0), 2, 4 - (i % 3 === 0 ? 1 : 0));
      break;
    case 'mirror':
      px(c, '#aab3bc', X + 3, Y + 5, 10, 10); px(c, '#cfe6f2', X + 4, Y + 6, 8, 8);
      px(c, '#ffffff', X + 5, Y + 7, 1, 3); px(c, '#ffffff', X + 6, Y + 7, 1, 1); px(c, '#a7c6d8', X + 9, Y + 11, 2, 2);
      break;
    case 'fireplace': {
      px(c, '#6f6a66', X, Y + 2, W, 14);
      for (let j = 0; j < 14; j += 3) for (let i = (j % 2) * 3; i < W; i += 6) px(c, '#8a847e', X + i, Y + 2 + j, 5, 2);
      px(c, '#5a3420', X - 1, Y + 1, W + 2, 3); px(c, '#7a4b2a', X - 1, Y + 1, W + 2, 1);
      px(c, '#120c0c', X + 6, Y + 6, W - 12, 10);
      for (let k = 0; k < 14; k++) {
        const fx = X + 7 + Math.floor(Math.random() * (W - 14)), fh = 2 + Math.floor(Math.random() * 6);
        px(c, ['#ff8a3d', '#ffd84f', '#ff4f2d'][k % 3], fx, Y + 15 - fh, 1, fh);
      }
      px(c, '#5b3a22', X + 8, Y + 14, W - 16, 2);
      px(c, '#d6a64a', X + 4, Y - 1, 2, 2); px(c, '#3f8a40', X + W - 6, Y - 2, 3, 3);
      break;
    }
    case 'plant':
      shadowBox(c, X + 3, Y + 15, 10);
      px(c, '#a0522d', X + 4, Y + 8, 8, 7); px(c, '#c0683a', X + 4, Y + 8, 8, 2); px(c, '#7a3d22', X + 5, Y + 14, 6, 1);
      for (const [lx, ly, r, col] of [[8, 1, 4, '#2f6b34'], [4, 4, 3.5, '#2f6b34'], [12, 4, 3.5, '#2f6b34'], [8, -3, 3, '#3f8a40'], [5, 1, 2.5, '#4f9a48'], [11, 0, 2.5, '#3f8a40']]) disc(c, col, X + lx, Y + ly, r);
      px(c, '#6fb85e', X + 7, Y - 4, 2, 1);
      break;
    case 'punch': case 'lemon': {
      const liquid = o.type === 'punch' ? '#c43a6a' : '#f2e25a';
      shadowBox(c, X + 1, Y + 15, 14);
      px(c, '#efe8dc', X, Y + 5, 16, 8); px(c, '#d9cfbf', X, Y + 11, 16, 2);
      for (let i = 0; i < 16; i += 4) px(c, '#e2d8c8', X + i, Y + 13, 3, 1);
      px(c, '#5e3920', X + 2, Y + 13, 2, 3); px(c, '#5e3920', X + 12, Y + 13, 2, 3);
      oval(c, 'rgba(200,235,245,0.9)', X + 7, Y + 3, 6, 4); oval(c, liquid, X + 7, Y + 3, 5, 3); px(c, '#fff', X + 4, Y + 1, 2, 1);
      px(c, '#aaa', X + 10, Y - 2, 1, 5); px(c, '#ccc', X + 9, Y - 2, 2, 1);
      for (const [cx, cl] of [[13, '#ff4f8b'], [14, '#4fd8ff']]) { px(c, cl, X + cx, Y + 5, 2, 3); px(c, '#fff', X + cx, Y + 5, 2, 1); }
      if (o.poisoned && Math.random() < 0.6) px(c, '#5dff6a', X + 4 + Math.floor(Math.random() * 6), Y + 1 + Math.floor(Math.random() * 3));
      break;
    }
    case 'buffet':
      shadowBox(c, X, Y + 15, W);
      px(c, '#f3eee4', X, Y + 3, W, 9); px(c, '#ddd4c4', X, Y + 10, W, 3);
      for (let i = 0; i < W; i += 4) { px(c, '#ece4d4', X + i, Y + 13, 3, 1); px(c, '#ece4d4', X + i + 1, Y + 14, 1, 1); }
      for (let k = 0; k < o.w * 2; k++) {
        const fx = X + 2 + k * 8, kind = k % 4;
        oval(c, '#ffffff', fx + 3, Y + 6, 3.5, 2); oval(c, '#d8dde2', fx + 3, Y + 7, 3.5, 1);
        if (kind === 0) { px(c, '#5c9c48', fx + 1, Y + 4, 5, 2); px(c, '#d63a3a', fx + 2, Y + 4, 1, 1); px(c, '#ffd84f', fx + 4, Y + 5, 1, 1); }
        if (kind === 1) { px(c, '#f2c4d8', fx + 1, Y + 1, 5, 5); px(c, '#ffffff', fx + 1, Y + 1, 5, 1); px(c, '#c43a6a', fx + 1, Y + 3, 5, 1); px(c, '#d63a3a', fx + 3, Y, 1, 1); }
        if (kind === 2) { px(c, '#f2c94c', fx + 1, Y + 4, 5, 2); px(c, '#d9a93a', fx + 2, Y + 4, 1, 1); }
        if (kind === 3) { px(c, '#c08850', fx + 1, Y + 4, 2, 2); px(c, '#c08850', fx + 4, Y + 4, 2, 2); px(c, '#7ab85a', fx + 1, Y + 4, 5, 1); }
      }
      px(c, '#f5e6b0', X + W - 4, Y - 1, 2, 4); px(c, '#ffd84f', X + W - 4, Y - 3, 2, 2);
      break;
    case 'table':
      shadowBox(c, X + 1, Y + 15, W - 2);
      px(c, '#3a2418', X + W / 2 - 1, Y + 7, 2, 8); px(c, '#3a2418', X + W / 2 - 4, Y + 14, 8, 1);
      oval(c, '#5a3424', X + W / 2, Y + 6, W / 2 - 1, 4.5); oval(c, '#7a4a32', X + W / 2, Y + 5, W / 2 - 2, 3.5); px(c, '#9a6a48', X + W / 2 - 4, Y + 3, 4, 1);
      px(c, '#f5e6b0', X + W / 2 - 1, Y + 1, 2, 4); px(c, '#ffd84f', X + W / 2 - 1, Y, 2, 1);
      px(c, '#ff4f8b', X + 3, Y + 3, 2, 3); px(c, '#fff', X + 3, Y + 3, 2, 1);
      if (W > 16) { px(c, '#d6a64a', X + W - 6, Y + 3, 2, 3); px(c, '#ffffff', X + W - 6, Y + 3, 2, 1); }
      break;
    case 'bench': case 'sofa': {
      const sofa = o.type === 'sofa', up = o.face === 'up';
      const base = sofa ? ['#a8486a', '#8a3656', '#6a2440'] : ['#9a6c45', '#7a5232', '#5b3a22'];
      shadowBox(c, X, Y + 15, W);
      if (!up) {
        if (sofa) { px(c, base[2], X, Y - 4, W, 10); px(c, base[1], X + 1, Y - 3, W - 2, 8); for (let i = 1; i < W; i += 8) px(c, base[0], X + i + 1, Y - 2, 6, 6); }
        else { px(c, base[2], X, Y - 2, W, 3); px(c, base[0], X, Y - 2, W, 1); }
        px(c, base[2], X, Y + 4, W, 8); px(c, base[0], X, Y + 4, W, 3); px(c, base[1], X, Y + 7, W, 4);
        if (sofa) { px(c, base[2], X - 1, Y + 1, 3, 11); px(c, base[2], X + W - 2, Y + 1, 3, 11); px(c, base[0], X - 1, Y + 1, 3, 1); px(c, base[0], X + W - 2, Y + 1, 3, 1); }
        px(c, '#3a2418', X + 1, Y + 12, 2, 3); px(c, '#3a2418', X + W - 3, Y + 12, 2, 3);
      } else {
        px(c, base[1], X, Y + 2, W, 6); px(c, base[0], X, Y + 2, W, 2);
        px(c, base[2], X, Y + 6, W, 9); px(c, base[1], X + 1, Y + 7, W - 2, 6);
        if (sofa) { for (let i = 3; i < W; i += 8) px(c, base[2], X + i, Y + 9, 1, 1); px(c, base[2], X - 1, Y + 2, 3, 12); px(c, base[2], X + W - 2, Y + 2, 3, 12); }
      }
      break;
    }
    case 'hay':
      shadowBox(c, X + 1, Y + 15, 14);
      px(c, '#c99a35', X + 1, Y + 1, 14, 14); px(c, '#e2b64a', X + 1, Y + 1, 14, 5); px(c, '#f2c94c', X + 2, Y + 1, 12, 2);
      for (let k = 0; k < 10; k++) px(c, k % 2 ? '#b8862a' : '#f5d878', X + 2 + Math.floor(hash(o.x, o.y, k) * 12), Y + 6 + Math.floor(hash(o.x, o.y, k + 9) * 8), 2, 1);
      px(c, '#7a5a2a', X + 4, Y + 1, 1, 14); px(c, '#7a5a2a', X + 11, Y + 1, 1, 14);
      px(c, '#f5d878', X + 14, Y + 3, 2, 1); px(c, '#f5d878', X, Y + 9, 2, 1);
      if (o.stored) { px(c, '#3a2c29', X + 12, Y - 3, 2, 5); px(c, '#17100f', X + 12, Y - 4, 3, 1); }
      break;
    case 'bush':
      shadowBox(c, X + 1, Y + 15, 14);
      disc(c, '#1f4a26', X + 8, Y + 7, 8.5);
      disc(c, '#2f6b34', X + 5, Y + 6, 5); disc(c, '#2f6b34', X + 11, Y + 7, 5); disc(c, '#3a7d3b', X + 7, Y + 3, 4.5);
      disc(c, '#4f9a48', X + 5, Y + 2, 2); px(c, '#6fb85e', X + 4, Y + 1, 2, 1);
      for (let k = 0; k < 4; k++) px(c, hash(o.x, o.y) < 0.5 ? '#d63a3a' : '#f6a8c8', X + 3 + Math.floor(hash(o.x, o.y, k) * 10), Y + 3 + Math.floor(hash(o.x, o.y, k + 4) * 9), 2, 2);
      if (o.stored) { px(c, '#3a2c29', X + 13, Y + 1, 2, 4); px(c, '#f1ece2', X + 12, Y + 4, 4, 3); }
      break;
    case 'bin':
      shadowBox(c, X + 3, Y + 15, 10);
      px(c, '#6c747c', X + 3, Y + 3, 10, 12); px(c, '#8a939b', X + 4, Y + 3, 2, 12); px(c, '#545b62', X + 11, Y + 3, 2, 12);
      for (let j = 5; j < 15; j += 3) px(c, '#5a6168', X + 3, Y + j, 10, 1);
      px(c, '#4a5056', X + 2, Y + (o.stored ? 0 : 1), 12, 3); px(c, '#9aa3ab', X + 2, Y + (o.stored ? 0 : 1), 12, 1); px(c, '#2a2e32', X + 7, Y - 1 + (o.stored ? 0 : 1), 2, 1);
      if (o.stored) { px(c, '#3a2c29', X + 9, Y - 3, 2, 3); px(c, '#17100f', X + 9, Y - 4, 3, 1); }
      break;
    case 'coatrack':
      shadowBox(c, X + 4, Y + 15, 8);
      px(c, '#4a2c18', X + 7, Y - 12, 2, 27); px(c, '#4a2c18', X + 4, Y + 14, 8, 1);
      px(c, '#a8486a', X + 3, Y - 10, 5, 10); px(c, '#8a3656', X + 3, Y - 2, 5, 2);
      px(c, '#2f5a8a', X + 9, Y - 9, 5, 12); px(c, '#24476e', X + 9, Y + 1, 5, 2);
      px(c, '#d6a64a', X + 6, Y - 13, 4, 2);
      break;
    case 'chest':
      shadowBox(c, X + 1, Y + 15, 14);
      px(c, '#6a3f22', X + 1, Y + 5, 14, 10); px(c, '#8a5432', X + 1, Y + 5, 14, 2); px(c, '#4e2e18', X + 1, Y + 14, 14, 1);
      px(c, '#7a4a2a', X, Y + 1, 16, 5); px(c, '#9a6440', X, Y + 1, 16, 1);
      px(c, '#d6a64a', X + 3, Y + 1, 2, 14); px(c, '#d6a64a', X + 11, Y + 1, 2, 14); px(c, '#f2c94c', X + 7, Y + 7, 2, 3);
      px(c, '#f4f0e6', X + 5, Y - 1, 5, 3); px(c, '#d9d0c0', X + 6, Y + 1, 3, 1); px(c, '#ff4f8b', X + 10, Y, 3, 2); px(c, '#4fd8ff', X + 11, Y - 1, 1, 1);
      break;
    case 'stall': case 'loo': {
      const loo = o.type === 'loo';
      if (loo) {
        shadowBox(c, X, Y + 15, 16);
        px(c, '#5e3920', X + 1, Y - 12, 14, 27); px(c, '#3e2414', X - 1, Y - 15, 18, 4); px(c, '#5a3420', X - 1, Y - 15, 18, 1);
        px(c, '#8b5a34', X + 3, Y - 8, 10, 22); px(c, '#6d4127', X + 8, Y - 8, 1, 22);
        px(c, '#2a1a10', X + 6, Y - 5, 4, 2); px(c, '#2a1a10', X + 7, Y - 3, 2, 1);
      } else {
        px(c, '#aeb6bf', X, Y - 14, 1, 29); px(c, '#aeb6bf', X + 15, Y - 14, 1, 29);
        px(c, '#c9ced6', X + 1, Y - 14, 14, 3); px(c, '#e0e4ea', X + 1, Y - 14, 14, 1);
        px(c, '#eef1f3', X + 1, Y - 11, 14, 26);
        if (!o.occ && !o.corpse) {   // Tür offen: Kloschüssel sichtbar
          px(c, '#cfd6dd', X + 1, Y - 11, 14, 26);
          oval(c, '#ffffff', X + 8, Y + 4, 4, 3); oval(c, '#9fc4dc', X + 8, Y + 4, 2.5, 1.6); px(c, '#ffffff', X + 5, Y - 6, 6, 8); px(c, '#dde3e8', X + 5, Y + 1, 6, 1);
          px(c, '#8fa6bd', X + 11, Y - 11, 4, 26); px(c, '#a9bccf', X + 11, Y - 11, 1, 26);
        } else {
          px(c, '#8fa6bd', X + 1, Y - 11, 14, 26); px(c, '#a9bccf', X + 2, Y - 10, 12, 1); px(c, '#7a92aa', X + 2, Y + 13, 12, 1);
          px(c, '#dde3e8', X + 11, Y + 1, 2, 2);
        }
      }
      const busy = o.occ || o.corpse;
      px(c, '#222', X + (loo ? 11 : 10), Y + (loo ? 3 : -8), 3, 2); px(c, busy ? '#ff3346' : '#5dff6a', X + (loo ? 11 : 10), Y + (loo ? 3 : -8), 2, 1);
      if (o.corpse && o.corpseT > 6) for (let k = 0; k < 2; k++) px(c, '#111', X + 6 + Math.round(Math.sin(t * 5 + k * 3) * 5), Y - 14 + Math.round(Math.cos(t * 7 + k) * 3), 1, 1);
      break;
    }
    case 'sink':
      px(c, '#dfe3e8', X + 7, Y + 6, 2, 9);
      oval(c, '#ffffff', X + 8, Y + 4, 6, 3); oval(c, '#c5dbe8', X + 8, Y + 4, 4, 1.8); px(c, '#aab3bc', X + 7, Y, 2, 3); px(c, '#aab3bc', X + 8, Y + 2, 2, 1);
      break;
    case 'fridge':
      shadowBox(c, X, Y + 15, 16);
      px(c, '#d9dee3', X + 1, Y - 13, 14, 28); px(c, '#f3f5f7', X + 2, Y - 12, 11, 26); px(c, '#c3cad1', X + 1, Y - 3, 14, 1);
      px(c, '#9aa3ab', X + 12, Y - 10, 1, 5); px(c, '#9aa3ab', X + 12, Y, 1, 7);
      px(c, '#ff4f8b', X + 4, Y - 9, 2, 2); px(c, '#4fd8ff', X + 7, Y - 7, 2, 2); px(c, '#ffd84f', X + 4, Y + 3, 3, 3); px(c, '#fff', X + 5, Y + 4, 1, 1);
      break;
    case 'stove':
      shadowBox(c, X, Y + 15, 16);
      if (o.broken) { px(c, '#2a2222', X + 1, Y + 2, 14, 13); px(c, '#555', X + 3, Y + 5, 4, 3); break; }
      px(c, '#3a3f45', X, Y - 2, 16, 17); px(c, '#4f555c', X, Y - 2, 16, 6); px(c, '#6a7179', X, Y - 2, 16, 1);
      for (const [bx, by] of [[4, 0], [11, 0], [4, 3], [11, 3]]) { disc(c, '#1c1f22', X + bx, Y - 1 + by, 2); if (o.used) px(c, Math.random() < 0.5 ? '#4fa8ff' : '#9ad0ff', X + bx, Y - 1 + by); }
      px(c, '#1c1f22', X + 2, Y + 6, 12, 7); px(c, '#ff8a3d', X + 3, Y + 11, 10, 1); px(c, '#9aa3ab', X + 3, Y + 5, 10, 1);
      for (let i = 2; i < 15; i += 4) px(c, '#c9ced6', X + i, Y + 4, 2, 1);
      break;
    case 'kcounter':
      shadowBox(c, X, Y + 15, W);
      px(c, '#7a8a6a', X, Y + 3, W, 12); px(c, '#e8e2d6', X, Y + 1, W, 3); px(c, '#ffffff', X, Y + 1, W, 1);
      for (let i = 0; i < W; i += 8) { px(c, '#66755a', X + i, Y + 4, 1, 11); px(c, '#c9b99a', X + i + 5, Y + 8, 2, 1); }
      px(c, '#b87a4a', X + 3, Y - 1, 8, 2); px(c, '#d63a3a', X + 5, Y - 2, 2, 1); px(c, '#3f8a40', X + 8, Y - 2, 2, 1);
      oval(c, '#e9e2d0', X + W - 8, Y, 4, 2); px(c, '#f2c94c', X + W - 10, Y - 1, 3, 1);
      break;
    case 'bar': {
      shadowBox(c, X, Y + 15, W);
      px(c, '#3a2018', X, Y + 2, W, 13);
      for (let i = 2; i < W - 1; i += 8) { px(c, '#4e2c20', X + i, Y + 5, 6, 8); px(c, '#5e3628', X + i, Y + 5, 6, 1); }
      px(c, '#d6a64a', X, Y + 13, W, 1); px(c, '#f2c94c', X, Y + 13, W, 1);
      px(c, '#5a3324', X - 1, Y - 2, W + 2, 5); px(c, '#7a4a34', X - 1, Y - 2, W + 2, 1); px(c, '#2a160f', X - 1, Y + 2, W + 2, 1);
      if (o.drink === 'lemon') {
        px(c, '#f2e25a', X + 2, Y - 8, W - 4, 3); for (let i = 2; i < W - 2; i += 4) px(c, '#ffffff', X + i, Y - 8, 2, 3);
        px(c, '#5e3920', X + 1, Y - 8, 1, 7); px(c, '#5e3920', X + W - 2, Y - 8, 1, 7);
        oval(c, 'rgba(220,240,250,0.9)', X + 8, Y - 3, 4, 3); px(c, '#f2e25a', X + 5, Y - 4, 6, 3);
      } else for (let i = 4; i < W; i += 10) { px(c, '#c9ced6', X + i, Y - 7, 2, 5); px(c, '#2a2530', X + i - 1, Y - 8, 4, 2); px(c, '#d6a64a', X + i, Y - 3, 2, 1); }
      for (let i = 9; i < W - 2; i += 10) { px(c, 'rgba(220,240,250,0.85)', X + i, Y - 4, 2, 3); px(c, '#e8b84a', X + i, Y - 3, 2, 2); }
      if (o.poisoned && Math.random() < 0.5) px(c, '#5dff6a', X + 6 + Math.floor(Math.random() * 6), Y - 5);
      break;
    }
    case 'ptable':
      shadowBox(c, X, Y + 15, W);
      px(c, '#5b3a22', X + 3, Y + 8, 2, 7); px(c, '#5b3a22', X + W - 5, Y + 8, 2, 7);
      px(c, '#9a6c45', X, Y + 1, W, 8); for (let j = 1; j < 9; j += 3) px(c, '#7a5232', X, Y + j + 2, W, 1); px(c, '#b5845a', X, Y + 1, W, 1);
      px(c, '#e8e2d6', X + 4, Y + 3, 5, 2); px(c, '#f2c94c', X + 5, Y + 3, 3, 1); px(c, '#ff4f8b', X + W - 8, Y + 2, 2, 3); px(c, '#fff', X + W - 8, Y + 2, 2, 1);
      break;
    case 'bonfire': {
      shadowBox(c, X, Y + 13, 16);
      for (let a = 0; a < 8; a++) { const sx = X + 8 + Math.round(Math.cos(a * 0.785) * 7), sy = Y + 10 + Math.round(Math.sin(a * 0.785) * 4); px(c, '#7a7570', sx - 1, sy - 1, 3, 2); px(c, '#a39e98', sx - 1, sy - 1, 2, 1); }
      px(c, '#5b3a22', X + 3, Y + 9, 10, 2); px(c, '#4a2e1a', X + 5, Y + 7, 7, 2);
      for (let k = 0; k < 16; k++) { const fx = X + 4 + Math.floor(Math.random() * 9), fh = 3 + Math.floor(Math.random() * 9); px(c, ['#ff4f2d', '#ff8a3d', '#ffd84f', '#fff1a8'][k % 4], fx, Y + 9 - fh, 1, fh); }
      break;
    }
    case 'grill': {
      if (o.broken) { shadowBox(c, X, Y + 15, 16); px(c, '#2a2222', X + 2, Y + 7, 12, 8); px(c, '#444', X + 4, Y + 9, 4, 2); break; }
      shadowBox(c, X + 1, Y + 15, 14);
      px(c, '#2a2a2a', X + 3, Y + 7, 1, 8); px(c, '#2a2a2a', X + 11, Y + 7, 1, 8); px(c, '#2a2a2a', X + 7, Y + 8, 1, 7);
      oval(c, '#1c1c1c', X + 7, Y + 4, 7, 4); oval(c, '#2e2e2e', X + 7, Y + 3, 6, 2.5);
      for (let i = 2; i < 13; i += 2) px(c, '#555', X + i, Y + 3, 1, 1);
      for (let k = 0; k < 3; k++) { px(c, '#f2c94c', X + 3 + k * 3, Y + 1, 2, 3); px(c, '#3f8a40', X + 3 + k * 3, Y + 3, 2, 1); }
      for (let k = 0; k < 3; k++) px(c, ['#ff8a3d', '#ffd84f', '#d63a3a'][Math.floor(Math.random() * 3)], X + 3 + k * 4, Y + 5, 2, 1);
      px(c, '#c42a2a', X + 12, Y + 6, 4, 9); px(c, '#ff6a6a', X + 12, Y + 6, 1, 9); px(c, '#ccc', X + 13, Y + 4, 2, 2);
      if (o.used) px(c, Math.random() < 0.5 ? '#ffffff' : '#bbbbbb', X + 15, Y + 4);
      break;
    }
    case 'trough':
      shadowBox(c, X, Y + 15, W);
      px(c, '#5e3920', X + 1, Y + 3, W - 2, 11); px(c, '#8b5a34', X + 1, Y + 3, W - 2, 2); px(c, '#4a2c18', X + 2, Y + 13, W - 4, 1);
      px(c, '#7ab85a', X + 3, Y + 5, W - 6, 4); for (let i = 4; i < W - 4; i += 3) px(c, '#9bd06e', X + i, Y + 5, 1, 1); px(c, '#3a7bd5', X + 3, Y + 9, W - 6, 2);
      break;
    case 'lamp':
      oval(c, 'rgba(0,0,0,0.25)', X + 8, Y + 14, 4, 1.5);
      px(c, '#2a2530', X + 7, Y - 16, 2, 31); px(c, '#3a3442', X + 7, Y - 16, 1, 31); px(c, '#2a2530', X + 5, Y + 13, 6, 2);
      px(c, '#2a2530', X + 4, Y - 22, 8, 2); px(c, '#ffe9a8', X + 5, Y - 20, 6, 5); px(c, '#fffbe6', X + 6, Y - 19, 2, 2); px(c, '#2a2530', X + 5, Y - 15, 6, 1);
      break;
    case 'hive':
      px(c, '#5b3a22', X + 9, Y + 2, 1, 5);
      oval(c, '#c99a35', X + 9.5, Y + 10, 4.5, 5); px(c, '#e2b64a', X + 6, Y + 6, 7, 2);
      for (const j of [8, 11, 14]) px(c, '#8a6a2a', X + 5, Y + j, 9, 1);
      px(c, '#2a1a10', X + 8, Y + 12, 3, 2);
      if (!o.used && Math.random() < 0.4) px(c, '#111', X + 3 + Math.floor(Math.random() * 13), Y + 4 + Math.floor(Math.random() * 12));
      break;
    case 'lever': {
      px(c, '#4a2c18', X + 5, Y - 4, 6, 18); px(c, '#6a3f22', X + 5, Y - 4, 6, 1); px(c, '#8a8a8a', X + 7, Y + 2, 2, 2);
      const up = !o.used;
      px(c, '#b0b0b0', X + (up ? 4 : 9), Y + (up ? -6 : 3), 2, 7); px(c, '#d63a3a', X + (up ? 3 : 9), Y + (up ? -8 : 9), 3, 3);
      break;
    }
    default: drawObjX(c, o, t, beatOn);
  }
}

// Girlanden über Räumen
function drawGarlands(c, t, beat) {
  for (const [x1, y1, x2, y2] of G.L.garlands || []) {
    const ax = x1 * T + 8, ay = y1 * T - 2, bx = x2 * T + 8, by = y2 * T - 2, n = Math.max(6, Math.round(Math.hypot(bx - ax, by - ay) / 5));
    for (let i = 0; i <= n; i++) {
      const f = i / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f + Math.sin(f * Math.PI) * 6;
      px(c, '#2a2024', Math.round(x), Math.round(y), 1, 1);
      if (i % 2 === 0) {
        const on = (i / 2 + beat) % 3 !== 0;
        px(c, on ? ['#ff4f8b', '#ffd84f', '#4fd8ff', '#9dff6a'][(i / 2) % 4] : '#5a4a50', Math.round(x) - 1, Math.round(y) + 1, 2, 2);
      }
    }
  }
}
// Discokugel + Lichtpunkte
function drawDiscoSpots(c, o, t) {
  const cx = o.x * T + 8, cy = o.y * T + 8;
  for (let k = 0; k < 18; k++) {
    const a = t * 0.8 + k * 2.4, r = 14 + (k * 37) % 60;
    c.fillStyle = ['rgba(255,79,139,0.5)', 'rgba(79,216,255,0.5)', 'rgba(255,216,79,0.5)', 'rgba(255,255,255,0.45)'][k % 4];
    c.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.6), 2, 2);
  }
}
function drawDiscoBall(c, o, t) {
  const cx = o.x * T + 8, cy = o.y * T - 26;
  px(c, '#888', cx, cy - 30, 1, 25);
  disc(c, '#8a93a0', cx, cy, 5); disc(c, '#c9d2dc', cx - 1, cy - 1, 3.5);
  for (let k = 0; k < 6; k++) px(c, (Math.floor(t * 8) + k) % 3 ? '#ffffff' : '#7fd8ff', cx - 3 + (k * 5) % 7, cy - 3 + (k * 3) % 6, 1, 1);
}
