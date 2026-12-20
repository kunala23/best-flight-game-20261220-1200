// Chase / cockpit rendering: dawn strait, terracotta coast, rings, runway, aircraft.
import { LANDMARKS, MISSIONS, RUNWAY, coastOffset, runwayLateral, terrainHeight } from './world.js';

function project(state, W, horizon, distance, lateral, altitude) {
  const depth = Math.max(20, distance - state.distance);
  const scale = 680 / (depth + 300);
  return { x: W / 2 + (lateral - state.lateral) * scale, y: horizon - (altitude - state.altitude) * scale, scale, depth };
}

function drawSky(ctx, W, H, horizon, state) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  g.addColorStop(0, '#2b2358'); g.addColorStop(0.45, '#7a4a8f');
  g.addColorStop(0.78, '#e87a5d'); g.addColorStop(1, '#ffd98a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#5d7d43';
  ctx.beginPath(); ctx.moveTo(W * 0.52, horizon + 2);
  for (let i = 0; i <= 8; i++) ctx.lineTo(W * (0.52 + i * 0.06), horizon - 18 - Math.abs(Math.sin(i * 1.7 + state.distance * 0.001)) * 52);
  ctx.lineTo(W, horizon + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(154,90,60,.75)';
  ctx.beginPath(); ctx.moveTo(W * 0.68, horizon + 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(W * (0.68 + i * 0.055), horizon - 10 - Math.abs(Math.cos(i * 1.3)) * 34);
  ctx.lineTo(W, horizon + 2); ctx.closePath(); ctx.fill();
  const sunX = W * 0.72 - state.bank * 60, sunY = horizon - 92;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,240,190,.95)'); glow.addColorStop(0.25, 'rgba(255,180,110,.55)');
  glow.addColorStop(1, 'rgba(255,150,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fillStyle = '#fff0bc'; ctx.fill();
  ctx.fillStyle = 'rgba(255,235,220,.82)';
  for (let i = 0; i < 16; i++) {
    const cx = ((i * 263 - state.distance * (0.12 + (i % 4) * 0.03)) % (W + 320) + W + 320) % (W + 320) - 160;
    const cy = 42 + (i * 47) % Math.max(80, horizon - 130);
    const s = 0.7 + (i % 5) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44 * s, cy + 5, 52 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48 * s, cy + 7, 46 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(30,24,60,.75)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 191 - state.distance * 0.55) % (W + 160) + W + 160) % (W + 160) - 80;
    const by = 92 + (i * 37) % 130, flap = Math.sin(state.elapsed * 7 + i) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap); ctx.stroke();
  }
}

function drawTerrain(ctx, W, H, horizon, state) {
  const rows = [];
  for (let i = 0; i <= 30; i++) rows.push(40 + Math.pow(i / 30, 2.1) * 3400);
  for (let i = rows.length - 2; i >= 0; i--) {
    const dNear = state.distance + rows[i], dFar = state.distance + rows[i + 1];
    const yNear = horizon + 355 * (190 / (rows[i] + 190));
    const yFar = horizon + 355 * (190 / (rows[i + 1] + 190));
    const sea = i % 2 ? '#146b7d' : '#18788a';
    ctx.fillStyle = sea; ctx.fillRect(0, yFar, W, yNear - yFar + 2);
    ctx.fillStyle = 'rgba(255,205,140,.20)';
    const glitter = W * 0.72 - state.bank * 60 + Math.sin(i * 2.7) * 26;
    ctx.fillRect(glitter - 8 - i, yFar, 16 + i * 2, Math.max(1, yNear - yFar - 2));
    const cNear = project(state, W, horizon, dNear, coastOffset(dNear), 0);
    const cFar = project(state, W, horizon, dFar, coastOffset(dFar), 0);
    const h = terrainHeight(dNear, coastOffset(dNear) + 420);
    ctx.beginPath();
    ctx.moveTo(cFar.x, yFar); ctx.lineTo(W + 80, yFar); ctx.lineTo(W + 80, yNear); ctx.lineTo(cNear.x, yNear);
    ctx.closePath();
    ctx.fillStyle = h > 150 ? '#9a5a3c' : (i % 2 ? '#5d7d43' : '#6d8c4a');
    ctx.fill();
    for (let f = 0; f < 4; f++) {
      const fx = cNear.x + (W - cNear.x) * (f / 4) + Math.sin(i * 1.3 + f) * 8;
      ctx.fillStyle = ['rgba(232,201,143,.35)', 'rgba(122,63,53,.30)', 'rgba(184,233,134,.22)', 'rgba(255,184,77,.20)'][(i + f) % 4];
      ctx.fillRect(fx, yFar, Math.max(8, (W - cNear.x) / 5), Math.max(1, yNear - yFar));
    }
    ctx.fillStyle = '#2f5230';
    for (let t = 0; t < 6; t++) {
      const tx = cNear.x + 30 + ((i * 211 + t * 173) % Math.max(60, W - cNear.x - 40));
      const tr = Math.max(1.5, 7 - i * 0.18);
      ctx.beginPath(); ctx.arc(tx, (yFar + yNear) / 2, tr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(cFar.x, yFar); ctx.lineTo(cNear.x, yNear);
    ctx.lineWidth = Math.max(1.5, 9 - i * 0.22); ctx.strokeStyle = '#e8c98f'; ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(255,244,200,.5)';
      for (let k = 0; k < 5; k++) ctx.fillRect((i * 173 + k * 257) % W, yFar + 2, 22, 2);
    }
  }
  ctx.fillStyle = '#146b7d'; ctx.fillRect(0, horizon + 330, W, H);
}

function drawLandmarks(ctx, W, horizon, state) {
  for (const mark of LANDMARKS) {
    const lat = coastOffset(mark.distance) + mark.lateralShift;
    const p = project(state, W, horizon, mark.distance, lat, 0);
    if (p.depth > 3300 || p.x < -220 || p.x > W + 220) continue;
    const s = p.scale;
    if (mark.kind === 'lighthouse') {
      const hgt = 230 * s;
      ctx.fillStyle = '#f4ead8'; ctx.beginPath();
      ctx.moveTo(p.x - 22 * s, p.y); ctx.lineTo(p.x - 13 * s, p.y - hgt);
      ctx.lineTo(p.x + 13 * s, p.y - hgt); ctx.lineTo(p.x + 22 * s, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c94f42';
      for (let b = 0; b < 3; b++) ctx.fillRect(p.x - (19 - b * 3) * s, p.y - hgt * (0.28 + b * 0.26), (38 - b * 6) * s, hgt * 0.13);
      ctx.fillStyle = '#26324a'; ctx.fillRect(p.x - 17 * s, p.y - hgt - 24 * s, 34 * s, 24 * s);
      ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(p.x, p.y - hgt - 12 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
      const beam = ctx.createLinearGradient(p.x, p.y - hgt, p.x - 340 * s, p.y - hgt + 60 * s);
      beam.addColorStop(0, 'rgba(255,240,160,.55)'); beam.addColorStop(1, 'rgba(255,240,160,0)');
      ctx.fillStyle = beam; ctx.beginPath();
      ctx.moveTo(p.x, p.y - hgt - 12 * s); ctx.lineTo(p.x - 360 * s, p.y - hgt - 55 * s);
      ctx.lineTo(p.x - 360 * s, p.y - hgt + 75 * s); ctx.closePath(); ctx.fill();
    } else if (mark.kind === 'town') {
      for (let b = 0; b < 14; b++) {
        const bx = p.x + ((b * 53) % 180 - 90) * s * 1.6;
        const bh = (38 + (b * 29) % 70) * s;
        ctx.fillStyle = ['#e8d8b8', '#d9a06b', '#b8c9d9', '#e5b8a2'][b % 4];
        ctx.fillRect(bx, p.y - bh, 34 * s, bh);
        ctx.fillStyle = '#7a3f35'; ctx.beginPath();
        ctx.moveTo(bx - 3 * s, p.y - bh); ctx.lineTo(bx + 17 * s, p.y - bh - 18 * s);
        ctx.lineTo(bx + 37 * s, p.y - bh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe98a'; ctx.fillRect(bx + 8 * s, p.y - bh * 0.62, 7 * s, 9 * s);
        ctx.fillRect(bx + 20 * s, p.y - bh * 0.4, 7 * s, 9 * s);
      }
    } else {
      ctx.fillStyle = '#4d7042'; ctx.beginPath();
      ctx.ellipse(p.x, p.y, 190 * s, 52 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8c98f'; ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4 * s, 205 * s, 24 * s, 0, 0, Math.PI); ctx.fill();
    }
    if (p.depth < 1900) {
      ctx.fillStyle = 'rgba(10,16,30,.65)';
      ctx.beginPath(); ctx.roundRect(p.x - 62, p.y + 12, 124, 24, 8); ctx.fill();
      ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(mark.label, p.x, p.y + 29);
    }
  }
}

function drawRunway(ctx, W, horizon, state) {
  const lat = runwayLateral(), half = RUNWAY.width / 2;
  const a = project(state, W, horizon, RUNWAY.distance, lat - half, 0);
  const b = project(state, W, horizon, RUNWAY.distance, lat + half, 0);
  const c = project(state, W, horizon, RUNWAY.distance + RUNWAY.length, lat + half, 0);
  const d = project(state, W, horizon, RUNWAY.distance + RUNWAY.length, lat - half, 0);
  if (a.depth > 3400) return;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath(); ctx.fillStyle = '#3a4152'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffe98a'; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.setLineDash([22, 18]);
  ctx.beginPath();
  ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); ctx.lineTo((c.x + d.x) / 2, (c.y + d.y) / 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#7fe0c3';
  for (let i = 0; i < 7; i++) {
    const p = project(state, W, horizon, RUNWAY.distance + i * 95, lat - half, 0);
    const q = project(state, W, horizon, RUNWAY.distance + i * 95, lat + half, 0);
    ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.arc(q.x, q.y, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('FLOATING STRIP 09', (a.x + b.x) / 2, a.y + 30);
}

function drawRings(ctx, W, horizon, state) {
  state.rings.forEach((ring, i) => {
    if (ring.taken || i < state.nextRing || i > state.nextRing + 2) return;
    const p = project(state, W, horizon, ring.distance, ring.lateral, ring.altitude);
    if (p.depth > 3300) return;
    const r = Math.max(16, ring.radius * p.scale);
    const isNext = i === state.nextRing;
    ctx.save();
    ctx.shadowColor = isNext ? '#ffb84d' : 'rgba(255,184,77,.4)';
    ctx.shadowBlur = isNext ? 26 : 8;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.92, 0, 0, Math.PI * 2);
    ctx.lineWidth = isNext ? 13 : 8;
    ctx.strokeStyle = isNext ? '#ffb84d' : 'rgba(255,205,130,.72)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.86, r * 0.79, 0, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff3cf'; ctx.stroke();
    ctx.restore();
    if (isNext) {
      ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(`▼ RING ${i + 1}`, p.x, p.y - r - 14);
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.moveTo(p.x - 10, p.y - r - 34); ctx.lineTo(p.x + 10, p.y - r - 34);
      ctx.lineTo(p.x, p.y - r - 18); ctx.closePath(); ctx.fill();
    }
  });
}

function drawAircraft(ctx, W, H, state) {
  const cx = W / 2, cy = H - 292 + Math.sin(state.elapsed * 2.1) * 4;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(state.bank * 0.72);
  ctx.fillStyle = 'rgba(20,30,50,.28)';
  ctx.beginPath(); ctx.ellipse(8, 96, 205, 24, 0, 0, Math.PI * 2); ctx.fill();
  const wing = ctx.createLinearGradient(-260, 0, 260, 0);
  wing.addColorStop(0, '#b8433a'); wing.addColorStop(0.5, '#e86a4e'); wing.addColorStop(1, '#b8433a');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-268, 26); ctx.quadraticCurveTo(-150, -12, -38, -4); ctx.lineTo(38, -4);
  ctx.quadraticCurveTo(150, -12, 268, 26); ctx.quadraticCurveTo(150, 42, 40, 34);
  ctx.lineTo(-40, 34); ctx.quadraticCurveTo(-150, 42, -268, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.fillRect(-268, 20, 58, 11); ctx.fillRect(210, 20, 58, 11);
  ctx.fillStyle = '#ffd75e'; ctx.beginPath(); ctx.arc(-262, 26, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fe0c3'; ctx.beginPath(); ctx.arc(262, 26, 7, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createLinearGradient(0, -70, 0, 90);
  body.addColorStop(0, '#f2e3c2'); body.addColorStop(0.55, '#d9a05b'); body.addColorStop(1, '#9a6238');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 18, 47, 104, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8433a'; ctx.beginPath(); ctx.ellipse(0, 96, 34, 34, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#20344f'; ctx.beginPath(); ctx.ellipse(0, -38, 30, 43, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(170,225,255,.85)'; ctx.beginPath(); ctx.ellipse(-9, -52, 15, 24, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7c873'; ctx.beginPath(); ctx.arc(0, -34, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a3f35'; ctx.fillRect(-14, -48, 28, 9);
  ctx.fillStyle = '#8a5638'; ctx.fillRect(-24, 34, 48, 34);
  ctx.strokeStyle = '#5d3a24'; ctx.lineWidth = 3; ctx.strokeRect(-24, 34, 48, 34);
  ctx.beginPath(); ctx.moveTo(-24, 51); ctx.lineTo(24, 51); ctx.stroke();
  ctx.fillStyle = '#c94f42';
  ctx.beginPath(); ctx.moveTo(-96, 104); ctx.lineTo(-18, 82); ctx.lineTo(-18, 104); ctx.lineTo(-96, 122); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(96, 104); ctx.lineTo(18, 82); ctx.lineTo(18, 104); ctx.lineTo(96, 122); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(13, 128); ctx.lineTo(-13, 128); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-38, 58); ctx.lineTo(-72, 92); ctx.moveTo(38, 58); ctx.lineTo(72, 92); ctx.stroke();
  ctx.fillStyle = '#e8d8b8';
  ctx.beginPath(); ctx.ellipse(-78, 102, 17, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(78, 102, 17, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8433a'; ctx.fillRect(-95, 84, 34, 10); ctx.fillRect(61, 84, 34, 10);
  if (state.gear) {
    ctx.fillStyle = '#222'; ctx.beginPath();
    ctx.arc(-52, 128, 15, 0, Math.PI * 2); ctx.arc(52, 128, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ccc'; ctx.beginPath();
    ctx.arc(-52, 128, 6, 0, Math.PI * 2); ctx.arc(52, 128, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (state.camera === 'cockpit') {
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(30, H - 120); ctx.lineTo(W * 0.3, 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - 30, H - 120); ctx.lineTo(W * 0.7, 90); ctx.stroke();
    ctx.fillStyle = 'rgba(43,33,24,.92)';
    ctx.beginPath(); ctx.ellipse(W / 2, H - 96, 210, 62, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
}

export function drawScene(ctx, W, H, state) {
  const horizon = H * 0.44 - state.pitch * 95;
  drawSky(ctx, W, H, horizon, state);
  drawTerrain(ctx, W, H, horizon, state);
  drawLandmarks(ctx, W, horizon, state);
  drawRunway(ctx, W, horizon, state);
  drawRings(ctx, W, horizon, state);
  drawAircraft(ctx, W, H, state);
}

export function drawOverlay(ctx, W, H, state) {
  if (state.mode === 'play') return;
  const mission = MISSIONS[state.missionIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(12,10,30,.58)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,20,44,.94)';
  ctx.beginPath(); ctx.roundRect(W / 2 - 430, 92, 860, 430, 24); ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e'; ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(state.mode === 'title' ? 'EMBER STRAIT COURIER' : state.mode === 'won' ? 'MAIL DELIVERED!' : 'SORTIE OVER', W / 2, 172);
  ctx.fillStyle = '#e8f6ff'; ctx.font = '24px Georgia, serif';
  const lines = state.mode === 'title'
    ? ['Fly the little dawn mail plane over the Ember Strait.', mission.goal + '.',
       'W/S throttle · Arrows or mouse steer · G gear · F flaps', 'C camera · P pause · M sound · 1/2/3 choose mission',
       'Watch fuel, hull, wind and the stall warning.']
    : [state.message, `Score ${state.score} · Rings ${state.rings.filter(r => r.taken).length}/${state.rings.length}`,
       `Fuel ${Math.round(state.fuel)}% · Hull ${Math.round(state.hull)}% · Time ${Math.round(state.elapsed)}s`,
       'Press Enter for the next sortie, R to retry this one.'];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 228 + i * 42));
  ctx.fillStyle = '#ffb84d'; ctx.beginPath(); ctx.roundRect(W / 2 - 190, 438, 380, 56, 16); ctx.fill();
  ctx.fillStyle = '#2b1608'; ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(state.mode === 'title' ? '▶  TAKE OFF (Enter)' : '▶  FLY AGAIN (Enter)', W / 2, 475);
  ctx.restore();
}
