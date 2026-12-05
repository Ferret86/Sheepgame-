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
    case 'desk': {
      const boss = o.boss, top = boss ? '#5e3920' : '#c9b590', edge = boss ? '#3e2414' : '#9c8a68';
      shadowBox(c, X, Y + 15, W);
      px(c, edge, X, Y + 1, W, 10); px(c, top, X, Y, W, 9); px(c, boss ? '#7a4b2a' : '#ddcba6', X, Y, W, 1);
      px(c, '#3a3f4b', X + 1, Y + 9, 2, 6); px(c, '#3a3f4b', X + W - 3, Y + 9, 2, 6);
      if (!boss) px(c, '#a9b1bc', X + W - 7, Y + 9, 5, 5);                         // Rollcontainer
      const mx = X + Math.floor(W / 2) - 5;
      px(c, '#1d1f26', mx, Y - 9, 11, 8); px(c, '#3a3f4b', mx + 4, Y - 1, 3, 2);
      const on = !G.dark && (o.inUse || hash(o.x, o.y) < 0.5);
      px(c, on ? (o.inUse ? '#4fa8e8' : '#2a5d8a') : '#15171c', mx + 1, Y - 8, 9, 6);
      if (on && o.inUse) for (let k = 0; k < 3; k++) px(c, '#d9ecff', mx + 2, Y - 7 + k * 2, 3 + Math.floor(hash(k, Math.floor(t * 3)) * 5), 1);
      px(c, '#2c303a', mx + 1, Y + 2, 9, 2);                                        // Tastatur
      px(c, '#e9e2d0', X + 2, Y + 2, 4, 3); px(c, '#ffffff', X + 3, Y + 2, 3, 2);   // Papiere
      if (boss) { px(c, '#f2c94c', X + W - 6, Y + 2, 4, 2); px(c, '#3f9a3a', X + W - 9, Y - 4, 2, 6); disc(c, '#4c9a44', X + W - 8, Y - 5, 3); }
      else { px(c, '#d6457a', X + W - 5, Y + 1, 2, 3); px(c, '#ffffff', X + W - 5, Y + 1, 2, 1); }   // Tasse
      if (!o.inUse) { px(c, '#2c303a', X + Math.floor(W / 2) - 3, Y + 17, 6, 4); px(c, '#3a3f4b', X + Math.floor(W / 2) - 3, Y + 13, 6, 4); }   // Bürostuhl
      if (o.peek) { px(c, '#111', X + 3, Y + 11, 6, 2); px(c, '#ff3346', X + 4, Y + 11, 1, 1); px(c, '#ff3346', X + 7, Y + 11, 1, 1); }
      break;
    }
    case 'copier': {
      if (o.broken) { shadowBox(c, X, Y + 15, 16); px(c, '#2a2222', X + 1, Y + 3, 14, 12); px(c, '#555', X + 3, Y + 1, 6, 3); px(c, '#ff8a3d', X + 10, Y + 6, 1, 1); break; }
      shadowBox(c, X, Y + 15, 16);
      px(c, '#c9ccd3', X + 1, Y - 4, 14, 19); px(c, '#e2e5ea', X + 1, Y - 4, 14, 2); px(c, '#9aa1ad', X + 1, Y + 6, 14, 1);
      px(c, '#3a3f4b', X + 2, Y - 1, 8, 2); px(c, '#ffffff', X + 3, Y + 2, 9, 3); px(c, '#aab3bc', X + 2, Y + 8, 12, 5);
      px(c, o.used ? (Math.floor(t * 8) % 2 ? '#ff3346' : '#ffd84f') : '#5dff6a', X + 12, Y - 1, 2, 1);
      break;
    }
    case 'cooler': {
      shadowBox(c, X + 2, Y + 15, 12);
      px(c, '#e2e5ea', X + 4, Y + 1, 8, 14); px(c, '#c9ccd3', X + 4, Y + 12, 8, 3); px(c, '#3a7bd5', X + 7, Y + 6, 2, 2);
      px(c, '#a8d8f8', X + 4, Y - 10, 8, 11); px(c, '#c9ebff', X + 5, Y - 9, 2, 9); px(c, '#3a7bd5', X + 6, Y - 12, 4, 2);
      if (o.poisoned) px(c, '#5dff6a', X + 6 + Math.floor(t * 3) % 4, Y - 6 + Math.floor(t * 5) % 5, 1, 1);
      break;
    }
    case 'coffee': {
      px(c, '#2c303a', X + 2, Y + 2, 12, 12); px(c, '#454b58', X + 2, Y + 2, 12, 2); px(c, '#9aa1ad', X + 4, Y + 6, 8, 4);
      px(c, '#ffffff', X + 7, Y + 8, 3, 3); px(c, '#6b4026', X + 7, Y + 8, 3, 1); px(c, '#ff3346', X + 11, Y + 4, 1, 1);
      if (Math.floor(t * 2 + o.x) % 3 === 0) px(c, 'rgba(255,255,255,0.5)', X + 8, Y + 4 - Math.floor(t * 6) % 4, 1, 2);
      if (o.poisoned) px(c, '#5dff6a', X + 8, Y + 7, 1, 1);
      break;
    }
    case 'vending': {
      if (o.broken) { shadowBox(c, X - 4, Y + 15, 24); px(c, '#2a2f3a', X - 6, Y + 6, 26, 9); px(c, '#4fa8e8', X - 3, Y + 8, 12, 4); for (let k = 0; k < 5; k++) px(c, ['#d63a3a', '#ffd84f', '#3f9a3a'][k % 3], X - 4 + k * 5, Y + 15, 2, 2); break; }
      const tilt = o.sawed ? Math.round(Math.sin(t * 6)) : 0;
      shadowBox(c, X, Y + 15, 16);
      px(c, '#2a2f3a', X + tilt, Y - 16, 16, 31); px(c, '#d63a3a', X + tilt, Y - 16, 16, 3);
      px(c, '#9fd0f0', X + 2 + tilt, Y - 11, 9, 18); px(c, '#c9ebff', X + 2 + tilt, Y - 11, 9, 1);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) px(c, ['#d63a3a', '#ffd84f', '#3f9a3a', '#a46bff'][(r + k) % 4], X + 3 + k * 3 + tilt, Y - 9 + r * 4, 2, 2);
      px(c, '#454b58', X + 12 + tilt, Y - 9, 3, 6); px(c, '#5dff6a', X + 13 + tilt, Y - 8, 1, 1); px(c, '#15171c', X + 2 + tilt, Y + 9, 9, 3);
      break;
    }
    case 'server': {
      shadowBox(c, X, Y + 15, 16);
      if (o.broken) { px(c, '#1a1a1e', X + 1, Y - 14, 14, 29); for (let k = 0; k < 3; k++) px(c, '#555', X + 3 + k * 4, Y - 16 - k, 2, 3); break; }
      px(c, '#15171c', X + 1, Y - 14, 14, 29); px(c, '#2c303a', X + 2, Y - 13, 12, 27);
      for (let r = 0; r < 6; r++) {
        px(c, '#1d1f26', X + 3, Y - 12 + r * 4, 10, 3);
        for (let k = 0; k < 3; k++) px(c, (Math.floor(t * 4 + r * 3 + k * 7 + o.x) % 5) ? (G.dark ? '#333' : '#5dff6a') : '#ffd84f', X + 4 + k * 2, Y - 11 + r * 4, 1, 1);
      }
      if (o.used) px(c, '#ffffff', X + 5 + Math.floor(Math.random() * 6), Y - 12 + Math.floor(Math.random() * 22), 1, 1);
      break;
    }
    case 'pingpong': {
      shadowBox(c, X, Y + 15, W);
      px(c, '#2a2f3a', X + 2, Y + 9, 2, 6); px(c, '#2a2f3a', X + W - 4, Y + 9, 2, 6);
      px(c, '#1f5a9e', X, Y - 1, W, 11); px(c, '#ffffff', X, Y - 1, W, 1); px(c, '#ffffff', X, Y + 9, W, 1); px(c, '#ffffff', X, Y + 4, W, 1);
      px(c, '#e2e5ea', X + W / 2, Y - 5, 1, 15); px(c, 'rgba(255,255,255,0.5)', X + W / 2 - 1, Y - 4, 3, 13);
      break;
    }
    case 'whiteboard': {
      px(c, '#9aa1ad', X - 4, Y + 4, 24, 11); px(c, '#f8f9fb', X - 3, Y + 5, 22, 9);
      px(c, '#3a7bd5', X - 1, Y + 7, 7, 1); px(c, '#d63a3a', X - 1, Y + 9, 4, 1); px(c, '#3f9a3a', X + 8, Y + 6, 1, 6); px(c, '#3f9a3a', X + 8, Y + 11, 8, 1);
      px(c, '#3f9a3a', X + 10, Y + 9, 2, 2); px(c, '#3f9a3a', X + 13, Y + 7, 2, 4);   // Balkendiagramm
      if (o.inUse) px(c, '#3a7bd5', X + Math.floor(t * 5) % 18 - 2, Y + 12, 2, 1);
      px(c, '#7d8593', X - 3, Y + 14, 22, 1);
      break;
    }
    case 'mtable': {
      const Wd = o.w * T, Hd = o.h * T;
      oval(c, 'rgba(0,0,0,0.25)', X + Wd / 2, Y + Hd - 1, Wd / 2, 4);
      for (let k = 0; k < o.w; k++) { px(c, '#2c303a', X + k * T + 5, Y - 5, 6, 5); px(c, '#2c303a', X + k * T + 5, Y + Hd, 6, 5); }   // Stühle
      px(c, '#3e2414', X + 1, Y + 2, Wd - 2, Hd - 3); px(c, '#6d4127', X + 1, Y + 1, Wd - 2, Hd - 5); px(c, '#8b5a34', X + 2, Y + 2, Wd - 4, 1);
      for (let k = 0; k < o.w; k++) { px(c, '#ffffff', X + k * T + 4, Y + 6, 5, 4); px(c, '#d6457a', X + k * T + 10, Y + 12, 2, 3); }
      px(c, '#2c303a', X + Wd / 2 - 3, Y + 9, 6, 3);   // Telefonspinne
      break;
    }
    case 'xtree': {
      oval(c, 'rgba(0,0,0,0.25)', X + 8, Y + 15, 9, 3);
      px(c, '#b02a2a', X + 4, Y + 10, 8, 5); px(c, '#5e3920', X + 7, Y + 7, 2, 4);
      for (let k = 0; k < 4; k++) { const w = 6 + k * 4; px(c, k % 2 ? '#2f6b34' : '#24552b', X + 8 - w / 2, Y - 22 + k * 7, w, 8); px(c, '#3a7d3b', X + 8 - w / 2 + 1, Y - 22 + k * 7, w / 2, 1); }
      for (let k = 0; k < 12; k++) px(c, ['#ff4f8b', '#ffd84f', '#4fd8ff', '#ffffff'][(k + Math.floor(t * 3)) % 4], X + 3 + Math.floor(hash(k, 3) * 10), Y - 18 + Math.floor(hash(k, 9) * 26), 1, 1);
      px(c, '#ffd84f', X + 7, Y - 26, 2, 3); px(c, '#ffd84f', X + 6, Y - 25, 4, 1);
      px(c, '#3a7bd5', X - 2, Y + 11, 5, 4); px(c, '#ffd84f', X, Y + 11, 1, 4); px(c, '#a46bff', X + 12, Y + 12, 5, 3); px(c, '#ffffff', X + 14, Y + 12, 1, 3);
      break;
    }
    case 'heater': {
      if (o.broken) { shadowBox(c, X, Y + 15, 16); px(c, '#2a2222', X + 3, Y + 6, 10, 9); px(c, '#555', X + 6, Y + 1, 3, 5); break; }
      shadowBox(c, X + 2, Y + 15, 12);
      px(c, '#6a717c', X + 4, Y + 10, 8, 5); px(c, '#8a93a0', X + 4, Y + 10, 8, 1); px(c, '#8a93a0', X + 7, Y - 18, 2, 28);
      px(c, '#6a717c', X + 1, Y - 22, 14, 3); px(c, '#b8bec8', X + 1, Y - 22, 14, 1);
      const fl = Math.floor(t * 8 + o.x) % 2;
      px(c, fl ? '#ff8a3d' : '#ffd84f', X + 6, Y - 19, 4, 3); px(c, '#ff4f2d', X + 7, Y - 18, 2, 1);
      if (o.used) px(c, '#ffd84f', X + 7 + Math.round(rnd(-3, 3)), Y - 22 - Math.round(rnd(0, 3)), 1, 1);
      break;
    }
    case 'wardrobe': {
      shadowBox(c, X, Y + 15, 16);
      const sh = o.hideShake > 0 ? Math.round(Math.sin(t * 40)) : 0;
      if (o.skin === 'locker') {
        px(c, '#4a5460', X + sh, Y - 18, 16, 33); px(c, '#8a93a0', X + 1 + sh, Y - 17, 14, 31); px(c, '#b8bec8', X + 1 + sh, Y - 17, 14, 1);
        for (let k = 0; k < 3; k++) px(c, '#6a717c', X + 4 + sh, Y - 14 + k * 2, 8, 1);
        px(c, '#4a5460', X + 8 + sh, Y - 17, 1, 31); px(c, '#ffd84f', X + 10 + sh, Y - 2, 2, 2);
        if (o.peek) { px(c, '#111', X + 4, Y - 14, 8, 1); px(c, '#ff3346', X + 6, Y - 14, 1, 1); px(c, '#ff3346', X + 9, Y - 14, 1, 1); }
        break;
      }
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
      if (o.skin === 'box') {
        px(c, '#a9783f', X + 1 + sh, Y - 1, 14, 16); px(c, '#c9955a', X + 1 + sh, Y - 1, 14, 4); px(c, '#8a5f2e', X + 1 + sh, Y + 13, 14, 2);
        px(c, '#d9b47a', X + 7 + sh, Y - 1, 2, 16); px(c, '#ffffff', X + 3 + sh, Y + 6, 5, 3); px(c, '#3a3f4b', X + 4 + sh, Y + 7, 3, 1);
        if (o.peek) { px(c, '#111', X + 4, Y - 1, 8, 2); px(c, '#ff3346', X + 5, Y - 1, 1, 1); px(c, '#ff3346', X + 9, Y - 1, 1, 1); }
        break;
      }
      px(c, '#6d4127', X + 1 + sh, Y + 1, 14, 14); px(c, '#a87245', X + 1 + sh, Y + 1, 14, 2); px(c, '#4a2c18', X + 1 + sh, Y + 13, 14, 2);
      px(c, '#8b5a34', X + 3 + sh, Y + 3, 10, 10);
      for (let k = 0; k < 8; k++) { px(c, '#6d4127', X + 3 + k + sh, Y + 3 + k, 2, 1); px(c, '#6d4127', X + 12 - k + sh, Y + 3 + k, 2, 1); }
      px(c, '#4a2c18', X + 1 + sh, Y + 1, 1, 14); px(c, '#4a2c18', X + 14 + sh, Y + 1, 1, 14);
      if (o.peek) { px(c, '#111', X + 5, Y, 6, 2); px(c, '#ff3346', X + 6, Y, 1, 1); px(c, '#ff3346', X + 9, Y, 1, 1); }
      break;
    }
  }
}
