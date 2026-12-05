// Zeichnen, HUD, Bildschirme, Eingabe und Hauptschleife.

// ---------- Kamera ----------
function updCam(dt) {
  let tx, ty;
  if (mode === 'title') { tx = G.W / 2 + Math.sin(G.time * 0.13) * G.W * 0.32; ty = G.H / 2 + Math.cos(G.time * 0.1) * G.H * 0.3; }
  else { tx = G.p.x + Math.cos(G.p.dir) * (G.p.moving ? 14 : 0); ty = G.p.y - 12; }
  const k = mode === 'title' ? 1 : Math.min(1, dt * 6);
  cam.x += (tx - VW / 2 - cam.x) * k; cam.y += (ty - VH / 2 - cam.y) * k;
  cam.x = G.W <= VW ? (G.W - VW) / 2 : clamp(cam.x, 0, G.W - VW);
  cam.y = G.H <= VH ? (G.H - VH) / 2 : clamp(cam.y, 0, G.H - VH);
}
const onScreen = (e, m = 0) => e.x > cam.x - m && e.x < cam.x + VW + m && e.y > cam.y - m && e.y < cam.y + VH + 34 + m;

// ---------- Figuren ----------
function viewOf(e) {
  const c = Math.cos(e.dir), s = Math.sin(e.dir);
  if (Math.abs(c) >= 0.6) return 'side';
  return s > 0 ? 'front' : 'back';
}
const WALK_L = ['a', 'stand', 'b', 'stand'], WALK_AS = ['fwd', 'down', 'back', 'down'], WALK_AF = ['swingL', 'down', 'swingR', 'down'];
function shadow(x, y, w = 12) { oval(ctx, 'rgba(0,0,0,0.28)', Math.round(x), Math.round(y), w / 2, 2); }
function drawFigure(kind, variant, e, view, legs, arms, acc, dx = 0, dy = 0) {
  if (view !== 'side' && !FRONT_LEGS[legs]) legs = legs === 'stand' ? 'stand' : 'a';
  if (view === 'side' && legs === 'sit') legs = 'stand';
  const img = figure(kind, variant, view, legs, arms, acc, view === 'side' && e.face < 0);
  ctx.drawImage(img, Math.round(e.x - FW / 2 + dx), Math.round(e.y - FH + 1 + dy));
  return img;
}
function walkPose(e, view, rate) {
  const ph = Math.floor(e.anim * rate) % 4;
  return { legs: view === 'side' ? WALK_L[ph] === 'stand' ? 'stand' : WALK_L[ph] : (ph % 2 ? 'stand' : ph === 0 ? 'a' : 'b'), arms: view === 'side' ? WALK_AS[ph] : WALK_AF[ph], bob: ph % 2 ? 0 : -1 };
}
function drawItem(e, view, item, dy) {
  const h = HOLD[view]; if (!h) return;
  let hx = h[0]; if (view === 'side' && e.face < 0) hx = FW - 1 - hx;
  const X = Math.round(e.x - FW / 2 + hx), Y = Math.round(e.y - FH + 1 + h[1] + dy);
  if (item === 'cup') { px(ctx, '#24181d', X - 1, Y - 4, 4, 5); px(ctx, '#e9f4f8', X, Y - 3, 2, 3); px(ctx, '#d6457a', X, Y - 3, 2, 1); }
  else { px(ctx, '#24181d', X - 3, Y - 2, 7, 3); px(ctx, '#ffffff', X - 2, Y - 2, 5, 1); px(ctx, '#c9703a', X - 1, Y - 3, 2, 1); px(ctx, '#5c9c48', X + 1, Y - 3, 1, 1); }
}

function drawSheep(s) {
  const k = activity(s);
  let view = viewOf(s), legs = 'stand', arms = 'down', bob = 0, dx = 0;
  if (s.state === 'sleep') { drawLying(s, s.variant, s.acc, false); return; }
  if (k === 'play') { drawPlaying(s); return; }
  if (s.seated) { view = s.spot && s.spot.view || 'front'; legs = 'sit'; arms = s.item && view === 'front' ? 'fwd' : 'down'; }
  else if (s.moving) {
    const w = walkPose(s, view, s.state === 'panic' ? 13 : 8); legs = w.legs; arms = w.arms; bob = w.bob;
    if (s.state === 'panic') arms = view === 'side' ? (Math.floor(s.anim * 13) % 2 ? 'up2' : 'up') : 'up';
    else if (s.item && view !== 'back') arms = 'fwd';
  } else if (k === 'dance') {
    const on = (G.beat + s.id) % 2, move = (G.beat >> 1) + s.id;
    legs = on ? (view === 'side' ? 'a' : 'b') : 'stand';
    arms = view === 'side' ? (on ? (move % 3 ? 'up2' : 'up') : 'fwd') : (on ? 'up' : move % 2 ? 'swingL' : 'swingR');
    bob = (G.time * (G.L.bpm / 60)) % 1 < 0.3 ? -1 : 0;
  } else if (s.state === 'work' || s.state === 'serve') {
    if (s.role === 'dj') { arms = (G.beat + s.id) % 4 < 2 ? 'fwd' : (G.music ? 'up' : 'fwd'); bob = G.music && (G.time * (G.L.bpm / 60)) % 1 < 0.3 ? -1 : 0; }
    else arms = s.state === 'serve' && s.timer > 0.3 ? 'fwd' : 'down';
  } else if (k === 'eat' || k === 'drink' || k === 'sink' || k === 'wild') arms = 'fwd';
  else if (k === 'chat' && s.spot && s.spot.roast) arms = view === 'back' ? 'fwd' : 'fwd';
  else if (k === 'chat') arms = Math.floor(s.anim * 1.5 + s.id) % 3 === 0 ? (view === 'side' ? 'up' : 'fwd') : (s.item && view !== 'back' ? 'fwd' : 'down');
  else if (s.item && view !== 'back') arms = 'fwd';
  if (s.state === 'look' || s.state === 'sus') arms = 'down';
  if (s.drinks >= 3 && !s.seated) dx = Math.round(Math.sin(G.time * 2.2 + s.id) * 1.4);
  if (!s.seated) shadow(s.x + dx, s.y, 12);
  drawFigure('sheep', s.variant, s, view, legs, arms, s.acc, dx, bob);
  if (s.item && arms === 'fwd' && !(s.spot && s.spot.roast && s.state === 'act')) drawItem(s, view, s.item, bob);
  if (s.spot && s.spot.roast && s.state === 'act' && view !== 'back') drawStick(s, s.spot.roast, bob);
  if (s.drinks >= 3 && !s.seated) { const c = Math.floor(G.time * 3 + s.id) % 3; px(ctx, '#ff7fb0', Math.round(s.x + dx - 3 + c), Math.round(s.y - 18), 1, 1); }
}
// Marshmallow am Stock über dem Lagerfeuer
function drawStick(s, o, bob) {
  const fx = (o.x + 0.5) * T, fy = (o.y + 0.5) * T, hx = s.x, hy = s.y - 10 + bob;
  const a = Math.atan2(fy - hy, fx - hx), ex = Math.round(hx + Math.cos(a) * 11), ey = Math.round(hy + Math.sin(a) * 11 - 3);
  for (let k = 3; k <= 10; k++) px(ctx, '#7a5232', Math.round(hx + Math.cos(a) * k), Math.round(hy + Math.sin(a) * k - 3 * k / 11), 1, 1);
  px(ctx, '#f4efe4', ex - 1, ey - 1, 2, 2); px(ctx, '#c98a3a', ex, ey, 1, 1);
}
function hand(s, view, dy = 0) {
  const h = HOLD[view] || [14, 18]; let hx = h[0]; if (view === 'side' && s.face < 0) hx = FW - 1 - hx;
  return { x: s.x - FW / 2 + hx, y: s.y - FH + 1 + h[1] + dy };
}
function drawPlaying(s) {
  const sp = s.spot, o = sp.obj, P = PLAY[o.type], t = G.time;
  s.dir = sp.dir; setFace(s);
  let view = viewOf(s), legs = 'stand', arms = 'down', dx = 0, dy = 0;
  switch (P.pose) {
    case 'lie': drawLying(s, s.variant, s.acc, false); return;
    case 'throw': {
      const ph = s.playT % 2.2;
      arms = ph < 0.6 ? (view === 'side' ? 'back' : 'down') : ph < 0.9 ? 'up' : 'down';
      if (ph >= 0.6 && ph < 1.2 && sp.target) {
        const f = (ph - 0.6) / 0.6, h = hand(s, view, -8), x = h.x + (sp.target.x - h.x) * f, y = h.y + (sp.target.y - h.y) * f - Math.sin(f * Math.PI) * 10;
        G.fly = G.fly || []; G.fly.push({ x, y, c: o.type === 'dart' ? '#ffd84f' : '#9aa3ab', w: o.type === 'dart' ? 2 : 3 });
      }
      break;
    }
    case 'kick': arms = 'fwd'; dx = o.inUse > 1 ? Math.round(Math.sin(t * 11 + s.id)) : 0; break;
    case 'arcade': arms = 'fwd'; view = 'back'; dx = Math.floor(t * 5 + s.id) % 4 === 0 ? 1 : 0; break;
    case 'piano': view = 'back'; legs = 'sit'; arms = (G.beat + s.id) % 2 ? 'fwd' : 'down'; break;
    case 'swing': view = 'front'; legs = 'sit'; arms = 'up'; dx = swingOff(o, t); dy = -1; break;
    case 'bat': arms = Math.floor(t * 1.6 + (sp.dir === 0 ? 0 : 0.5)) % 2 ? 'up' : 'fwd'; break;
    case 'fish': arms = 'fwd'; break;
    case 'type': view = 'back'; legs = 'sit'; arms = Math.floor(t * 6 + s.id) % 2 ? 'fwd' : 'down'; break;
    case 'draw': view = 'back'; arms = Math.floor(t * 1.5 + s.id) % 2 ? 'up' : 'fwd'; break;
  }
  if (P.pose !== 'swing' && P.pose !== 'piano' && P.pose !== 'type') shadow(s.x + dx, s.y, 12);
  drawFigure('sheep', s.variant, s, view, legs, arms, s.acc, dx, dy);
  if (P.pose === 'fish') {
    const h = view === 'back' ? { x: s.x + 4, y: s.y - 12 } : hand(s, view), cx = Math.cos(sp.dir), cy = Math.sin(sp.dir);
    const tip = { x: h.x + cx * 9, y: h.y + cy * 9 - 9 }, fl = { x: s.x + cx * 20, y: s.y - 2 + cy * 20 + Math.round(Math.sin(t * 3 + s.id)) };
    for (let k = 0; k <= 6; k++) px(ctx, '#5e3920', Math.round(h.x + (tip.x - h.x) * k / 6), Math.round(h.y + (tip.y - h.y) * k / 6), 1, 1);
    for (let k = 1; k <= 8; k++) px(ctx, 'rgba(255,255,255,0.6)', Math.round(tip.x + (fl.x - tip.x) * k / 8), Math.round(tip.y + (fl.y - tip.y) * k / 8 + Math.sin(k / 8 * Math.PI) * 3), 1, 1);
    px(ctx, '#ff3346', Math.round(fl.x), Math.round(fl.y), 2, 1); px(ctx, '#ffffff', Math.round(fl.x), Math.round(fl.y) + 1, 2, 1);
  }
  if (P.pose === 'bat') {
    const h = hand(s, view, -8); px(ctx, '#e2ddd6', Math.round(h.x), Math.round(h.y) - 3, 1, 4); oval(ctx, '#d63a3a', Math.round(h.x) + 0.5, Math.round(h.y) - 5, 2, 2.5);
    const mate = G.spots.find(q => q.obj === o && q !== sp && q.taken && q.taken.state === 'act');
    if (mate && sp.dir === 0) {
      const a = { x: s.x + 6, y: s.y - 20 }, b = { x: mate.x * T + 2, y: mate.y * T - 8 }, f = Math.abs(((t * 0.8) % 2) - 1);
      G.fly = G.fly || []; G.fly.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f - Math.sin(f * Math.PI) * 16, c: '#ffffff', w: 2 });
    }
  }
}
// Liegende Figur (Leiche oder Schlafende)
function drawLying(b, variant, acc, dead) {
  const img = figure('sheep', variant, 'side', 'stand', 'down', acc, b.face < 0);
  const bx = Math.round(b.x), by = Math.round(b.y - 6);
  oval(ctx, 'rgba(0,0,0,0.28)', bx, by + 6, 13, 2.5);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(b.face < 0 ? -Math.PI / 2 : Math.PI / 2);
  ctx.drawImage(img, -FW / 2, -FH / 2 - 3); ctx.restore();
  if (dead) {
    const ex = b.face < 0 ? bx - 11 : bx + 10, ey = by + 2;
    for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]]) px(ctx, '#ff3346', ex + dx, ey + dy);
  }
}
function drawBody(b) { drawLying(b, b.variant, b.acc, true); }
function drawPlayer() {
  const p = G.p, view = viewOf(p);
  if (p.hideIn) return;
  ctx.strokeStyle = p.known ? 'rgba(255,77,94,0.85)' : 'rgba(255,79,139,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(Math.round(p.x) + 0.5, Math.round(p.y) - 0.5, 9, 3.5, 0, 0, 7); ctx.stroke();
  shadow(p.x, p.y, 12);
  if (p.carry && view === 'back') drawBody(p.carry);
  let legs = 'stand', arms = 'down', bob = 0;
  if (p.moving) { const w = walkPose(p, view, 9); legs = w.legs; arms = w.arms; bob = w.bob; }
  if (p.carry) arms = view === 'side' ? 'back' : 'up';
  if (p.swing > 0 || p.action) arms = view === 'side' ? 'fwd' : 'fwd';
  drawFigure('wolf', 'white', p, view, legs, arms, null, 0, bob);
  if (p.carry && view !== 'back') drawBody(p.carry);
  if (p.swing > 0) {
    const sx = Math.round(p.x + (view === 'side' ? p.face * 12 : 0)), sy = Math.round(p.y - (view === 'side' ? 18 : 12));
    for (let k = 0; k < 3; k++) px(ctx, '#ffffff', sx - 2 + k * 2, sy + (k % 2), 1, 3);
  }
  if (p.action) {
    const w = 18, f = clamp(p.action.t / p.action.dur, 0, 1), X = Math.round(p.x - 9), Y = Math.round(p.y - 36);
    px(ctx, '#1d1518', X - 1, Y - 1, w + 2, 4); px(ctx, '#3a2b3d', X, Y, w, 2); px(ctx, '#f2c94c', X, Y, Math.round(w * f), 2);
  }
}
function drawDog(d) {
  const view = viewOf(d); let legs = 'stand', arms = 'down', bob = 0;
  if (d.moving) { const w = walkPose(d, view, d.state === 'chase' ? 13 : 9); legs = w.legs; arms = w.arms; bob = w.bob; }
  shadow(d.x, d.y, 14);
  drawFigure('dog', 'dog', d, view, legs, arms, null, 0, bob);
}

function drawCone(e, range, half, col) {
  const ox = e.x, oy = e.y - 6;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ox, oy);
  for (let k = 0; k <= 12; k++) {
    const a = e.dir - half + 2 * half * k / 12, ca = Math.cos(a), sa = Math.sin(a);
    let r = 0;
    while (r < range) { r += 3; const x = ox + ca * r, y = oy + sa * r; if (BLOCK_T.has(tileAt(Math.floor(x / T), Math.floor(y / T)))) break; }
    ctx.lineTo(ox + ca * r, oy + sa * r);
  }
  ctx.closePath(); ctx.fill();
}
function bubble(e, b, lift = 0) {
  const g = GLYPH[b.c]; if (!g) return;
  const x = Math.round(e.x) - 4, y = Math.round(e.y) - 43 + lift, col = GLYPH_COL[b.c] || '#555';
  px(ctx, '#1d1518', x, y, 9, 9); px(ctx, '#fff', x + 1, y + 1, 7, 7); px(ctx, '#1d1518', x + 3, y + 9, 3, 1); px(ctx, '#fff', x + 4, y + 8, 1, 1);
  px(ctx, '#1d1518', x + 4, y + 9, 1, 1);
  g.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') px(ctx, col, x + 2 + i, y + 2 + j); }));
}

// ---------- Szene ----------
function draw() {
  const t = G.time, beatOn = (t * (G.L.bpm / 60)) % 1 < 0.25 && G.music;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  ctx.save();
  let ox = -Math.round(cam.x), oy = -Math.round(cam.y);
  if (G.shake > 0) { ox += Math.round(rnd(-2, 2) * G.shake * 4); oy += Math.round(rnd(-2, 2) * G.shake * 4); }
  ctx.translate(ox, oy);
  ctx.drawImage(bg, 0, 0);
  const x0 = Math.max(0, Math.floor(cam.x / T) - 1), x1 = Math.min(G.cols, Math.ceil((cam.x + VW) / T) + 1);
  const y0 = Math.max(0, Math.floor(cam.y / T) - 1), y1 = Math.min(G.rows, Math.ceil((cam.y + VH) / T) + 1);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const ch = G.map[y][x];
    if (ch === 'd') {
      const ci = (x + y * 2 + G.beat) % 4, on = G.music && (t * (G.L.bpm / 60)) % 1 < 0.35;
      px(ctx, '#1a1026', x * T, y * T, T, T);
      ctx.globalAlpha = !G.music ? 0.3 : on ? 0.95 : 0.6; px(ctx, DANCE[G.music ? ci : (x + y) % 4], x * T + 1, y * T + 1, T - 2, T - 2); ctx.globalAlpha = 1;
      px(ctx, 'rgba(255,255,255,0.35)', x * T + 2, y * T + 2, 5, 1); px(ctx, 'rgba(0,0,0,0.25)', x * T + 1, y * T + T - 2, T - 2, 1);
    } else if (ch === '~' && hash(x, y, Math.floor(t * 2)) < 0.25) {
      px(ctx, '#9cc6f5', x * T + 3 + Math.floor(hash(x, y, Math.floor(t)) * 8), y * T + 5 + Math.floor(hash(y, x) * 6), 4, 1);
    }
  }
  for (const o of G.objs) if (onScreen({ x: o.x * T, y: o.y * T }, 70)) drawFloorObj(ctx, o, t);
  ctx.drawImage(decal, 0, 0);
  for (const z of G.piles) {
    const [zx, zy, zw, zh] = z;
    for (let k = 0; k < zw * zh * 10; k++) px(ctx, ['#f2c94c', '#d9a93a', '#fff1a8', '#b88a2a'][k % 4], zx * T + Math.floor(hash(k, zx) * zw * T), zy * T + Math.floor(hash(zy, k) * zh * T), 3, 2);
  }
  if (G.disco && G.music && !(G.L.night && G.dark <= 0 && false)) drawDiscoSpots(ctx, G.disco, t);
  if (showCones && mode !== 'title') {
    for (const s of G.sheep) if (s.alive && !s.hidden && !['panic', 'sleep', 'stall'].includes(s.state) && onScreen(s, 90))
      drawCone(s, rangeFor(s.x, s.y, VIEW), HALF, s.state === 'sus' || s.state === 'look' ? 'rgba(255,200,60,0.17)' : 'rgba(255,245,200,0.08)');
    for (const d of G.dogs) drawCone(d, rangeFor(d.x, d.y, 104), 1.2, d.state === 'chase' || d.state === 'dig' ? 'rgba(255,40,60,0.22)' : 'rgba(255,60,60,0.12)');
    for (const d of G.dogs) if (d.hunt && d.state !== 'leave' && d.state !== 'chase') {   // Riechweite
      ctx.strokeStyle = 'rgba(255,90,90,0.35)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.ellipse(d.x, d.y - 4, SMELL, SMELL * 0.8, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Tiefensortierung
  const list = [];
  for (const o of G.objs) {
    if (o.type === 'disco' || o.type === 'rug') continue;
    if (onScreen({ x: (o.x + o.w / 2) * T, y: (o.y + o.h) * T }, 60)) list.push({ y: objSortY(o), f: () => drawObj(ctx, o, t, beatOn) });
  }
  for (const b of G.bodies) if (!b.carried && onScreen(b, 20)) list.push({ y: b.y - 4, f: () => drawBody(b) });
  for (const s of G.sheep) if (s.alive && !s.hidden && onScreen(s, 24)) list.push({ y: s.y + (s.seated ? 0.5 : 0), f: () => drawSheep(s) });
  for (const d of G.dogs) list.push({ y: d.y, f: () => drawDog(d) });
  if (mode !== 'title') list.push({ y: G.p.y, f: drawPlayer });
  G.fly = [];
  list.sort((a, b) => a.y - b.y).forEach(e => e.f());
  for (const f of G.fly) { px(ctx, '#1d1518', Math.round(f.x) - 1, Math.round(f.y) - 1, f.w + 2, 3); px(ctx, f.c, Math.round(f.x), Math.round(f.y), f.w, 1); }
  if (G.p.hideIn && mode === 'play') drawHiddenEyes(G.p.hideIn, t);
  drawGarlands(ctx, t, G.music ? G.beat : 0);
  if (G.disco) drawDiscoBall(ctx, G.disco, G.music ? t : 0);
  for (const q of G.parts) { ctx.globalAlpha = clamp(q.life / q.max * 1.5, 0, 1); px(ctx, q.col, Math.round(q.x), Math.round(q.y), 1, 1); }
  ctx.globalAlpha = 1;
  // Licht
  if (G.dark > 0) {
    dyctx.globalCompositeOperation = 'source-over'; dyctx.clearRect(0, 0, G.W, G.H); dyctx.drawImage(darkC, 0, 0);
    dyctx.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const g = dyctx.createRadialGradient(x, y, r * 0.25, x, y, r); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); dyctx.fillStyle = g; dyctx.fillRect(x - r, y - r, r * 2, r * 2); };
    hole(G.p.x, G.p.y - 10, 30);
    if (G.danceC && G.music) hole(G.danceC.x, G.danceC.y, 76);
    for (const f of G.fuses) { const c = center(f.o); hole(c.x, c.y, 22); }
    ctx.drawImage(dynC, 0, 0);
  } else if (G.L.night) ctx.drawImage(nightC, 0, 0);
  if (G.L.night || G.dark > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowC, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
  if (G.danceC && G.music) {
    const c = DANCE[G.beat % 4], g = ctx.createRadialGradient(G.danceC.x, G.danceC.y, 4, G.danceC.x, G.danceC.y, 70);
    g.addColorStop(0, c + (beatOn ? '40' : '22')); g.addColorStop(1, c + '00');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(G.danceC.x - 70, G.danceC.y - 70, 140, 140); ctx.globalCompositeOperation = 'source-over';
  }
  // Blasen & Hinweise
  for (const s of G.sheep) if (s.alive && !s.hidden && s.bubble && onScreen(s, 10)) bubble(s, s.bubble, s.seated ? 3 : 0);
  for (const d of G.dogs) if (d.bubble) bubble(d, d.bubble);
  if (mode === 'play' && !G.over) {
    const a = findAction();
    if (a && (a.at || a.atBody)) {
      const tall = { stall: 20, loo: 20, speaker: 14, fridge: 14, coatrack: 14, lamp: 20, plant: 6, bar: 4 };
      const p = a.at ? { x: (a.at.x + a.at.w / 2) * T, y: a.at.y * T - 2 - (tall[a.at.type] || 0) } : { x: a.atBody.x, y: a.atBody.y - 16 };
      const b = Math.floor(t * 4) % 2, X = Math.round(p.x), Y = Math.round(p.y) - 4 - b;
      px(ctx, '#1d1518', X - 4, Y - 1, 9, 2); px(ctx, '#f2c94c', X - 3, Y, 7, 1); px(ctx, '#f2c94c', X - 2, Y + 1, 5, 1); px(ctx, '#f2c94c', X - 1, Y + 2, 3, 1); px(ctx, '#f2c94c', X, Y + 3, 1, 1);
    }
  }
  ctx.restore();
  if (mode !== 'title') {
    for (const s of G.sheep) if (s.alive && s.state === 'panic' && !onScreen(s, -4)) edgeArrow(s, '#ff4d5e');
    for (const d of G.dogs) if (!onScreen(d, -4)) edgeArrow(d, d.state === 'chase' || d.state === 'dig' ? '#ff4d5e' : '#6fa0ff');
  }
}
// Augen, die aus dem Versteck lugen (Büsche und Heu; Schrank und Kiste zeichnen sie selbst)
function drawHiddenEyes(o, t) {
  if (o.type !== 'bush' && o.type !== 'hay') return;
  if (Math.floor(t * 0.7) % 3 === 0) return;
  const X = o.x * T + 5, Y = o.y * T + (o.type === 'bush' ? 6 : 3);
  px(ctx, '#111', X, Y, 6, 2); px(ctx, '#ff3346', X + 1, Y, 1, 1); px(ctx, '#ff3346', X + 4, Y, 1, 1);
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
  for (const s of G.sheep) if (s.alive && !s.hidden) dot(s, s.state === 'panic' ? '#ff4d5e' : s.role ? '#ffd84f' : '#ffffff');
  for (const d of G.dogs) dot(d, '#6fa0ff', 3);
  dot(G.p, G.p.hideIn ? '#a46bff' : '#ff4f8b', 3);
  mctx.strokeStyle = 'rgba(255,255,255,0.7)'; mctx.lineWidth = 1;
  mctx.strokeRect(Math.round(cam.x / T * 2) + 0.5, Math.round(cam.y / T * 2) + 0.5, Math.round(VW / T * 2) - 1, Math.round(VH / T * 2) - 1);
}

// ---------- HUD & Bildschirme ----------
const $ = id => document.getElementById(id);
const overlay = $('overlay');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DOING = {
  dance: 'tanzt', chat: 'quatscht', sit: 'ruht sich aus', drink: 'holt sich was zu trinken', eat: 'isst etwas', sink: 'wäscht sich die Hände',
  air: 'schnappt frische Luft', wander: 'schlendert herum', wild: 'pinkelt hinter den Busch', toilet: 'muss aufs Klo',
  stall: 'sitzt auf dem Klo', queue: 'steht in der Klo-Schlange', wait: 'wartet auf Bedienung', sleep: 'schläft seinen Rausch aus',
  look: 'schaut sich um', sus: 'beobachtet dich', panic: 'flieht!', pick: 'überlegt, was als Nächstes kommt',
};
const GOAL = { play: 'will sich vergnügen', toilet: 'auf dem Weg zum Klo', drink: 'will was trinken', eat: 'hat Hunger', chat: 'sucht Gesellschaft', dance: 'will tanzen', sit: 'sucht einen Sitzplatz', air: 'geht nach draußen', wander: 'schlendert herum', post: 'geht zurück an die Arbeit', sink: 'will sich die Hände waschen' };
function describe(s) {
  if (s.state === 'goto') return GOAL[s.goal] || 'ist unterwegs';
  if (s.state === 'work') return s.role === 'dj' ? (G.music ? 'legt auf' : 'steht am Pult') : 'arbeitet';
  if (s.state === 'serve') return 'bedient ' + (s.client ? s.client.name : '');
  if (s.state === 'act' && s.spot && s.spot.kind === 'play') return PLAY[s.spot.obj.type].doing;
  if (s.state === 'act' && s.spot && s.spot.roast) return 'röstet Marshmallows';
  return DOING[activity(s)] || 'feiert';
}
function inspect() {
  if (mode !== 'play') return '';
  let b = null, bd = 44;
  for (const s of G.sheep) if (s.alive && !s.hidden) { const d = dist(s, G.p); if (d < bd) { bd = d; b = s; } }
  if (!b) return '';
  const who = b.role ? ROLE_LABEL[b.role] : TRAITS[b.trait].label;
  const extra = b.partner && b.partner.alive ? ` · verliebt in ${b.partner.name}` : b.friends.length ? ` · Clique: ${b.friends.filter(f => f.alive).map(f => f.name).slice(0, 2).join(', ') || 'keine mehr'}` : '';
  const need = b.needs.bl > 0.8 ? ' · muss dringend' : b.drinks >= 3 ? ' · angetrunken' : '';
  return `<b>${esc(b.name)}</b> <span class="dim">(${esc(who)})</span> ${esc(describe(b))}${esc(need)}<span class="dim">${esc(extra)}</span>`;
}
function hud() {
  const alive = G.sheep.filter(s => s.alive).length, p = G.p;
  $('h-level').textContent = G.L.name;
  $('h-sheep').textContent = `${alive} / ${G.total}`;
  $('h-esc').textContent = `${G.escaped} / ${G.L.maxEscape}`;
  const st = $('h-status');
  st.textContent = (p.known ? 'Erkannt' : 'Unerkannt') + (p.hideIn ? ' · versteckt' : ''); st.className = 'pill ' + (p.known && !p.hideIn ? 'bad' : p.known ? 'warn' : 'ok');
  const dg = $('h-dog'), ds = G.dogs.map(d => d.state);
  const n = G.dogs.length > 1 ? `${G.dogs.length} Hunde: ` : '';
  if (ds.includes('chase') || ds.includes('dig')) { dg.textContent = n + 'Jagt dich!'; dg.className = 'pill bad'; }
  else if (G.dogs.some(d => d.hunt && d.state !== 'leave')) { dg.textContent = n + (ds.includes('sniffSpot') ? 'Schnüffelt an Verstecken' : 'Sucht den Täter'); dg.className = 'pill warn'; }
  else if (ds.some(x => x !== 'leave')) { dg.textContent = n + 'Räumt den Unfall auf'; dg.className = 'pill ok'; }
  else if (ds.length) { dg.textContent = 'Zieht ab'; dg.className = 'pill warn'; }
  else if (G.dogQ.length) { dg.textContent = 'Kommt gleich'; dg.className = 'pill warn'; }
  else { dg.textContent = 'Nicht da'; dg.className = 'pill ok'; }
  const tm = Math.floor(G.time); $('h-time').textContent = `${Math.floor(tm / 60)}:${String(tm % 60).padStart(2, '0')}`;
  const a = mode === 'play' && !G.over ? findAction() : null;
  $('hint').innerHTML = a ? `<kbd>E</kbd> ${esc(a.label)}` : G.p.hideIn ? '' : G.p.carry ? '<span class="dim">Leiche tragen: E zum Ablegen. Heu, Büsche, Tonnen und Klokabinen sind gute Verstecke.</span>' : '<span class="dim">Leertaste: beißen · E: Aktion · V: Sichtkegel · N: Karte · P: Pause</span>';
  $('who').innerHTML = inspect();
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
    <p class="small">${G.total} Schafe · höchstens ${L.maxEscape - 1} dürfen entkommen</p>
    <div class="row"><button data-act="start" data-primary>Party starten</button><button data-act="menu" class="ghost">Menü</button></div></div>`);
}
function startPlay() { hide(); mode = 'play'; Sound.init(); if (G.music) Sound.startMusic(G.L.bpm); }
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
  if (mode === 'play' && !G.over) { mode = 'pause'; Sound.stopMusic(); show(`<div class="card"><h2>Pause</h2><p>Die Herde feiert weiter, sobald du zurück bist.</p><div class="row"><button data-act="resume" data-primary>Weiter</button><button data-act="retry" class="ghost">Neu starten</button><button data-act="menu" class="ghost">Menü</button></div></div>`); }
  else if (mode === 'pause') resume();
}
function resume() { hide(); mode = 'play'; if (G.music) Sound.startMusic(G.L.bpm); }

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

const stick = $('stick'), knob = $('knob');
let stickId = null, sx0 = 0, sy0 = 0;
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; const r = stick.getBoundingClientRect(); sx0 = r.left + r.width / 2; sy0 = r.top + r.height / 2; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId !== stickId) return; stickId = null; touch.vx = touch.vy = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const dx = e.clientX - sx0, dy = e.clientY - sy0, m = Math.hypot(dx, dy), max = 34, k = Math.min(1, m / max);
  touch.vx = m ? dx / m * k : 0; touch.vy = m ? dy / m * k : 0;
  knob.style.transform = `translate(${touch.vx * max}px, ${touch.vy * max}px)`;
}
$('t-bite').addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'play') attack(); });
$('t-act').addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'play') interact(); });

// ---------- Hauptschleife ----------
let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  if (mode !== 'pause') update(dt);
  Sound.tick();
  draw();
  if ((G.hudT -= dt) <= 0) { G.hudT = 0.1; hud(); drawMini(); }
  requestAnimationFrame(frame);
}
showTitle();
requestAnimationFrame(frame);
window.__wolf = {
  get G() { return G; }, get mode() { return mode; },
  startLevel: i => { showIntro(i); startPlay(); },
  step: (sec, dt = 1 / 30) => { for (let k = 0; k < sec / dt; k++) update(dt); draw(); hud(); },
};
