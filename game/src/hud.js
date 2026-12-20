// Lit cockpit instruments and the altitude / speed / heading HUD.
import { MISSIONS } from './world.js';
import { stallWarning } from './flight.js';

function gauge(ctx, x, y, r, label, value, frac, colour) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#101827'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#c9a45c'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 7, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * Math.min(1, Math.max(0, frac))));
  ctx.lineWidth = 7; ctx.strokeStyle = colour; ctx.stroke();
  const a = Math.PI * (0.75 + 1.5 * Math.min(1, Math.max(0, frac)));
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13));
  ctx.lineWidth = 4; ctx.strokeStyle = '#fff3cf'; ctx.stroke();
  ctx.fillStyle = '#ffe9ad'; ctx.textAlign = 'center';
  ctx.font = 'bold 21px Georgia, serif'; ctx.fillText(value, x, y + 22);
  ctx.font = 'bold 10px Georgia, serif'; ctx.fillStyle = '#9fd8e8'; ctx.fillText(label, x, y - r + 30);
  ctx.restore();
}

function horizon(ctx, x, y, r, state) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.rotate(-state.bank * 0.7);
  ctx.fillStyle = '#7fc7e8'; ctx.fillRect(-r * 1.6, -r * 1.6 + state.pitch * 42, r * 3.2, r * 1.6);
  ctx.fillStyle = '#8a5638'; ctx.fillRect(-r * 1.6, state.pitch * 42, r * 3.2, r * 1.6);
  ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-r, state.pitch * 42); ctx.lineTo(r, state.pitch * 42); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 4; ctx.strokeStyle = '#c9a45c'; ctx.stroke();
  ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 10, y); ctx.lineTo(x, y + 8); ctx.lineTo(x + 10, y); ctx.lineTo(x + 34, y); ctx.stroke();
  ctx.fillStyle = '#9fd8e8'; ctx.textAlign = 'center'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('HORIZON', x, y - r + 30);
}

export function drawHud(ctx, W, H, state) {
  const mission = MISSIONS[state.missionIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(10,16,30,0.72)';
  ctx.beginPath(); ctx.roundRect(18, 16, 470, 92, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,94,.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd75e'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(`ALT ${Math.max(0, Math.round(state.altitude * 3))} ft`, 36, 50);
  ctx.fillText(`SPD ${Math.round(state.speed)} kt`, 205, 50);
  ctx.fillText(`HDG ${String(Math.round(state.heading)).padStart(3, '0')}°`, 345, 50);
  ctx.fillStyle = '#e8f6ff'; ctx.font = '17px Georgia, serif';
  const left = Math.max(0, Math.ceil(mission.time - state.elapsed));
  ctx.fillText(`${mission.name} · Ring ${Math.min(state.nextRing + 1, state.rings.length)}/${state.rings.length} · ${left}s · Score ${state.score}`, 36, 82);

  ctx.fillStyle = 'rgba(24,20,38,0.88)';
  ctx.beginPath(); ctx.roundRect(W / 2 - 470, H - 132, 940, 118, 20); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  gauge(ctx, W / 2 - 385, H - 72, 48, 'ALTITUDE', `${Math.round(state.altitude * 3)}`, state.altitude / 900, '#ffd75e');
  gauge(ctx, W / 2 - 265, H - 72, 48, 'AIRSPEED', `${Math.round(state.speed)}`, state.speed / 230, '#7fe0c3');
  horizon(ctx, W / 2 - 140, H - 72, 48, state);
  gauge(ctx, W / 2 - 15, H - 72, 48, 'HEADING', `${String(Math.round(state.heading)).padStart(3, '0')}°`, state.heading / 360, '#9fd8e8');
  gauge(ctx, W / 2 + 110, H - 72, 48, 'FUEL', `${Math.round(state.fuel)}%`, state.fuel / 100, state.fuel < 25 ? '#ff7a5c' : '#ffb84d');
  gauge(ctx, W / 2 + 235, H - 72, 48, 'THROTTLE', `${Math.round(state.throttle * 100)}%`, state.throttle, '#ff9d5c');
  gauge(ctx, W / 2 + 360, H - 72, 48, 'HULL', `${Math.round(state.hull)}%`, state.hull / 100, state.hull < 40 ? '#ff7a5c' : '#b8e986');

  ctx.textAlign = 'center'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = state.gear ? '#7fe0c3' : '#8b93a7';
  ctx.fillText(state.gear ? '● GEAR DOWN' : '○ GEAR UP', W - 150, 42);
  ctx.fillStyle = state.flaps ? '#7fe0c3' : '#8b93a7';
  ctx.fillText(state.flaps ? '● FLAPS' : '○ FLAPS', W - 150, 66);
  ctx.fillStyle = '#e8f6ff';
  ctx.fillText(`WIND ${state.wind >= 0 ? '→' : '←'} ${Math.abs(state.wind).toFixed(0)} kt`, W - 150, 90);
  if (stallWarning(state) && state.mode === 'play') {
    ctx.fillStyle = '#ff5c47'; ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('⚠ STALL — nose down, add throttle', W / 2, 150);
  }
  if (state.message && state.elapsed < state.messageUntil) {
    ctx.fillStyle = 'rgba(10,16,30,.78)';
    ctx.beginPath(); ctx.roundRect(W / 2 - 360, 118, 720, 44, 12); ctx.fill();
    ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(state.message, W / 2, 147);
  }
  ctx.restore();
}
