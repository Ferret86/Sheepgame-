// Zusätzliche Objekte: Zeitvertreib für die Schafe und Verstecke für den Wolf.
const swingOff = (o, t) => o.inUse && !o.broken ? Math.round(Math.sin(t * 2.6) * 3) : 0;

function drawFloorX(c, o, t) {
  const X = o.x * T, Y = o.y * T, W = o.w * T, H = o.h * T;
  if (o.type === 'jetty') {
    px(c, 'rgba(0,0,0,0.25)', X + 1, Y + 2, W, H);
    for (let k = 0; k < (o.h > 1 ? H : W); k += 4) {
      if (o.h > 1) { px(c, '#8b5a34', X + 1, Y + k, 14, 3); px(c, '#a87245', X + 1, Y + k, 14, 1); px(c, '#5e3920', X + 1, Y + k + 3, 14, 1); }
      else { px(c, '#8b5a34', X + k, Y + 1, 3, 14); px(c, '#a87245', X + k, Y + 1, 1, 14); px(c, '#5e3920', X + k + 3, Y + 1, 1, 14); }
    }
    if (o.broken) { px(c, '#3a7bd5', X + (o.h > 1 ? 3 : 2), Y + 2, 9, 6); px(c, '#9cc6f5', X + 5, Y + 4, 3, 1); }
    if (o.sawed && !o.broken) px(c, '#e8d9a6', X + 7, Y + 5, 2, 2);
    const posts = o.h > 1 ? [[X, Y + 4], [X + 14, Y + 4], [X, Y + H - 4], [X + 14, Y + H - 4]] : [[X + 2, Y], [X + 2, Y + 14], [X + W - 4, Y], [X + W - 4, Y + 14]];
    for (const [a, b] of posts) px(c, '#4a2c18', a, b, 2, 3);
  }
  if (o.type === 'blanket') {
    px(c, 'rgba(0,0,0,0.18)', X + 2, Y + 3, W - 2, 13);
    for (let y = 0; y < 12; y++) for (let x = 0; x < W - 4; x++) {
      const chk = (Math.floor(x / 4) + Math.floor(y / 4)) % 2;
      px(c, chk ? '#d63a3a' : '#f4efe4', X + 2 + x, Y + 2 + y);
    }
    px(c, '#b02a2a', X + 2, Y + 13, W - 4, 1);
    px(c, '#c98a3a', X + W - 9, Y + 4, 5, 4); px(c, '#8a5a24', X + W - 9, Y + 4, 5, 1);   // Korb
    px(c, '#ff5a7a', X + 5, Y + 4, 2, 2); px(c, '#3f9a3a', X + 5, Y + 3, 1, 1);           // Erdbeere
  }
}

function drawObjX(c, o, t, beatOn) {
  const X = o.x * T, Y = o.y * T, W = o.w * T;
  switch (o.type) {
    case 'dart': {
      disc(c, '#2a1a10', X + 8, Y + 8, 7); disc(c, '#1c1c1c', X + 8, Y + 8, 6);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; px(c, k % 2 ? '#d63a3a' : '#3f9a3a', Math.round(X + 8 + Math.cos(a) * 4), Math.round(Y + 8 + Math.sin(a) * 4), 1, 1); }
      disc(c, '#f2e6c8', X + 8, Y + 8, 2.5); px(c, '#d63a3a', X + 8, Y + 8, 1, 1);
      for (let k = 0; k < (o.inUse ? 3 : 1); k++) px(c, '#ffd84f', X + 5 + k * 3, Y + 5 + (k * 5) % 6, 1, 1);
      break;
    }
    case 'kicker': {
      shadowBox(c, X, Y + 15, W);
      px(c, '#3a2414', X + 3, Y + 10, 2, 5); px(c, '#3a2414', X + W - 5, Y + 10, 2, 5);
      px(c, '#5e3920', X, Y - 2, W, 13); px(c, '#7a4b2a', X, Y - 2, W, 1);
      px(c, '#2f8a3a', X + 2, Y, W - 4, 9); px(c, '#3fa84a', X + 2, Y, W - 4, 1);
      px(c, '#ffffff', X + W / 2, Y, 1, 9); px(c, '#ffffff', X + 2, Y + 3, 1, 3); px(c, '#ffffff', X + W - 3, Y + 3, 1, 3);
      for (let k = 0; k < 4; k++) {
        const rx = X + 6 + k * 6.5, col = k % 2 ? '#2f6bd6' : '#d63a3a';
        px(c, '#c9c9c9', Math.round(rx), Y - 4, 1, 15);
        const sh = o.inUse ? Math.round(Math.sin(t * 9 + k * 2) * 1.5) : 0;
        px(c, col, Math.round(rx) - 1, Y + 2 + sh, 3, 2); px(c, col, Math.round(rx) - 1, Y + 6 + sh, 3, 2);
      }
      const bx = o.inUse ? X + W / 2 + Math.round(Math.sin(t * 3.3) * 11) : X + W / 2, by = o.inUse ? Y + 4 + Math.round(Math.cos(t * 4.7) * 3) : Y + 4;
      px(c, '#ffffff', bx, by, 2, 2);
      break;
    }
    case 'arcade': {
      shadowBox(c, X, Y + 15, 16);
      px(c, '#1c1430', X + 1, Y - 14, 14, 29); px(c, '#3a2a60', X + 2, Y - 13, 12, 27); px(c, '#ff4f8b', X + 2, Y - 13, 12, 3);
      px(c, '#111', X + 3, Y - 8, 10, 8);
      if (o.inUse) { for (let k = 0; k < 6; k++) px(c, DANCE[(k + Math.floor(t * 6)) % 4], X + 4 + (k * 3) % 8, Y - 7 + (k * 5) % 6, 2, 1); }
      else px(c, Math.floor(t * 2) % 2 ? '#4fd8ff' : '#1d3a4a', X + 5, Y - 5, 6, 2);
      px(c, '#2a2048', X + 2, Y + 1, 12, 4); px(c, '#ffd84f', X + 5, Y + 2, 2, 2); px(c, '#d63a3a', X + 9, Y + 2, 1, 1); px(c, '#4fd8ff', X + 11, Y + 2, 1, 1);
      break;
    }
    case 'piano': {
      shadowBox(c, X, Y + 15, W);
      px(c, '#1c1218', X, Y - 12, W, 26); px(c, '#2e1f28', X + 1, Y - 11, W - 2, 24); px(c, '#4a3442', X + 1, Y - 11, W - 2, 1);
      px(c, '#c99a35', X + 6, Y - 9, 4, 5); px(c, '#f4efe4', X + 7, Y - 8, 2, 3);       // Notenblatt
      px(c, '#f4efe4', X + 1, Y + 2, W - 2, 5);
      for (let k = 2; k < W - 2; k += 3) px(c, '#1c1218', X + k, Y + 2, 1, 3);
      if (o.inUse && beatOn) px(c, '#ffd84f', X + 4 + Math.floor(t * 7) % (W - 8), Y + 2, 2, 1);
      px(c, '#1c1218', X + 2, Y + 7, 2, 7); px(c, '#1c1218', X + W - 4, Y + 7, 2, 7);
      px(c, '#3a2430', X + 4, Y + 16, 8, 3);                                          // Hocker
      break;
    }
    case 'swing': {
      const off = swingOff(o, t), top = Y - 30;
      if (o.broken) { px(c, '#a88a5a', X + 3, top, 1, 18); px(c, '#a88a5a', X + 12, top, 1, 22); px(c, '#6d4127', X + 2, Y + 12, 12, 2); break; }
      for (const rx of [3, 12]) { c.strokeStyle = o.sawed ? '#c9b07a' : '#a88a5a'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + rx + 0.5, top); c.lineTo(X + rx + off + 0.5, Y + 9); c.stroke(); }
      if (o.indoor) px(c, '#4a2c18', X - 2, top - 2, 20, 3);
      shadowBox(c, X + 1, Y + 14, 14);
      px(c, '#6d4127', X + 2 + off, Y + 9, 12, 3); px(c, '#8b5a34', X + 2 + off, Y + 9, 12, 1);
      break;
    }
    case 'shoe': {
      shadowBox(c, X + 3, Y + 15, 10);
      px(c, '#c9a36a', X + 1, Y + 8, 14, 7); px(c, '#b08a50', X + 2, Y + 9, 12, 5);     // Sandgrube
      px(c, '#5e3920', X + 7, Y - 2, 2, 13); px(c, '#7a4b2a', X + 7, Y - 2, 1, 13);
      for (let k = 0; k < (o.stuck || 0) % 4 + 1; k++) { const hx = X + 4 + k * 3; px(c, '#9aa3ab', hx, Y + 10 - k, 3, 1); px(c, '#9aa3ab', hx, Y + 11 - k, 1, 1); px(c, '#9aa3ab', hx + 2, Y + 11 - k, 1, 1); }
      break;
    }
    case 'net': {   // Netz zwischen zwei Spielern links und rechts: von oben gesehen eine Linie
      for (const py of [Y - 6, Y + 14]) { px(c, 'rgba(0,0,0,0.22)', X + 7, py + 1, 4, 2); px(c, '#e2ddd6', X + 7, py - 14, 2, 15); px(c, '#ffffff', X + 7, py - 14, 1, 15); }
      for (let y = Y - 18; y < Y + 2; y += 2) for (let k = 0; k < 2; k++) px(c, 'rgba(255,255,255,0.6)', X + 8 + k, y + k, 1, 1);
      px(c, '#ffffff', X + 8, Y - 20, 1, 21);
      break;
    }
    case 'wardrobe': {
      shadowBox(c, X, Y + 15, 16);
      const sh = o.hideShake > 0 ? Math.round(Math.sin(t * 40)) : 0;
      px(c, '#3e2414', X + sh, Y - 18, 16, 33); px(c, '#6d4127', X + 1 + sh, Y - 17, 14, 31); px(c, '#8b5a34', X + 1 + sh, Y - 17, 14, 1);
      px(c, '#4a2c18', X + 8 + sh, Y - 15, 1, 28); px(c, '#5e3920', X + 2 + sh, Y - 15, 5, 12); px(c, '#5e3920', X + 10 + sh, Y - 15, 4, 12);
      px(c, '#5e3920', X + 2 + sh, Y - 1, 5, 12); px(c, '#5e3920', X + 10 + sh, Y - 1, 4, 12);
      px(c, '#f2c94c', X + 6 + sh, Y - 3, 1, 2); px(c, '#f2c94c', X + 10 + sh, Y - 3, 1, 2);
      px(c, '#3e2414', X - 1, Y - 20, 18, 3);
      if (o.peek) { px(c, '#111', X + 8, Y - 6, 1, 4); px(c, '#ff3346', X + 8, Y - 5, 1, 1); }
      break;
    }
    case 'crate': {
      shadowBox(c, X, Y + 15, 16);
      const sh = o.hideShake > 0 ? Math.round(Math.sin(t * 40)) : 0;
      px(c, '#6d4127', X + 1 + sh, Y + 1, 14, 14); px(c, '#a87245', X + 1 + sh, Y + 1, 14, 2); px(c, '#4a2c18', X + 1 + sh, Y + 13, 14, 2);
      px(c, '#8b5a34', X + 3 + sh, Y + 3, 10, 10);
      for (let k = 0; k < 8; k++) { px(c, '#6d4127', X + 3 + k + sh, Y + 3 + k, 2, 1); px(c, '#6d4127', X + 12 - k + sh, Y + 3 + k, 2, 1); }
      px(c, '#4a2c18', X + 1 + sh, Y + 1, 1, 14); px(c, '#4a2c18', X + 14 + sh, Y + 1, 1, 14);
      if (o.peek) { px(c, '#111', X + 5, Y, 6, 2); px(c, '#ff3346', X + 6, Y, 1, 1); px(c, '#ff3346', X + 9, Y, 1, 1); }
      break;
    }
  }
}
