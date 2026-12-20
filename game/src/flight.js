// Flight model: throttle, bank, pitch, stall, fuel, hull and ring capture.
import { MISSIONS, RUNWAY, makeRings, runwayLateral, terrainHeight } from './world.js';

export function newSortie(missionIndex = 0) {
  return {
    mode: 'title', missionIndex, distance: 0, lateral: -80, altitude: 430,
    speed: 118, heading: 42, bank: 0, pitch: 0, throttle: 0.62,
    fuel: 100, hull: 100, score: 0, elapsed: 0, gear: false, flaps: false,
    camera: 'chase', rings: makeRings(missionIndex), nextRing: 0,
    message: '', messageUntil: 0, wind: 0, landed: false, crashed: false,
  };
}

export function applyControls(state, input, dt) {
  if (input.throttleUp) state.throttle = Math.min(1, state.throttle + dt * 0.55);
  if (input.throttleDown) state.throttle = Math.max(0, state.throttle - dt * 0.55);
  const bankTarget = input.bank * 0.95 + input.mouseX * 0.55;
  const pitchTarget = input.pitch * 0.62 - input.mouseY * 0.38;
  state.bank += (bankTarget - state.bank) * Math.min(1, dt * 4.2);
  state.pitch += (pitchTarget - state.pitch) * Math.min(1, dt * 3.6);
}

export function stepFlight(state, dt) {
  const mission = MISSIONS[state.missionIndex];
  state.elapsed += dt;
  state.wind = Math.sin(state.elapsed * 0.7) * 7 + Math.sin(state.elapsed * 2.3) * 2.5;
  const drag = 0.16 + Math.abs(state.bank) * 0.1 + (state.gear ? 0.07 : 0) + (state.flaps ? 0.06 : 0);
  const targetSpeed = 42 + state.throttle * 165 - state.pitch * 48 - drag * 55;
  state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.85);
  const stallSpeed = state.flaps ? 58 : 74;
  const lift = state.speed < stallSpeed ? -95 : state.pitch * state.speed * 0.72;
  state.altitude += lift * dt;
  state.heading = (state.heading + state.bank * dt * 26 + 360) % 360;
  state.lateral += (state.bank * state.speed * 0.82 + state.wind) * dt;
  state.distance += state.speed * dt * 1.55;
  state.fuel = Math.max(0, state.fuel - dt * (0.22 + state.throttle * 0.75));
  if (state.fuel === 0) state.throttle = 0;
  captureRing(state);
  checkGround(state);
  if (state.elapsed > mission.time && state.mode === 'play') finish(state, false, 'The dawn window closed — the mail missed the tide.');
}

function captureRing(state) {
  const ring = state.rings[state.nextRing];
  if (!ring || state.distance < ring.distance) return;
  const dx = state.lateral - ring.lateral;
  const dy = state.altitude - ring.altitude;
  if (Math.hypot(dx, dy) <= ring.radius) {
    ring.taken = true;
    state.score += 250 + Math.round(state.speed);
    state.fuel = Math.min(100, state.fuel + 4);
    state.message = `Ring ${state.nextRing + 1} threaded! +${250 + Math.round(state.speed)}`;
  } else {
    state.hull = Math.max(0, state.hull - 4);
    state.message = 'Ring missed — the parcel rattles in the hold.';
  }
  state.messageUntil = state.elapsed + 2.4;
  state.nextRing += 1;
  const allDone = state.nextRing >= state.rings.length;
  if (allDone && state.missionIndex < 2) {
    state.score += Math.round(state.fuel * 4 + state.hull * 3);
    finish(state, true, 'Sortie complete — the harbour bell rings below.');
  } else if (allDone) {
    state.message = 'Now land: G for gear, F for flaps, ease onto the floating strip.';
    state.messageUntil = state.elapsed + 5;
  }
}

function checkGround(state) {
  const ground = terrainHeight(state.distance, state.lateral);
  const onStrip = state.missionIndex === 2 && state.nextRing >= state.rings.length
    && state.distance > RUNWAY.distance && state.distance < RUNWAY.distance + RUNWAY.length
    && Math.abs(state.lateral - runwayLateral()) < RUNWAY.width / 2;
  if (state.altitude > Math.max(ground, 18)) return;
  if (onStrip && state.gear && state.speed < 118 && Math.abs(state.pitch) < 0.34) {
    state.altitude = 18; state.landed = true; state.speed *= 0.55;
    state.score += 600 + Math.round(state.fuel * 5);
    finish(state, true, 'A soft splash-down landing. The courier mail is home.');
    return;
  }
  state.hull = Math.max(0, state.hull - 34);
  state.altitude = Math.max(ground, 18) + 55;
  state.pitch = 0.28; state.speed = Math.max(82, state.speed * 0.72);
  state.message = ground > 30 ? 'Cliff brush! Hull dented — climb!' : 'Water slap! Hull dented — climb!';
  state.messageUntil = state.elapsed + 2.6;
  if (state.hull <= 0) finish(state, false, 'The little courier plane settles into the strait.');
}

export function finish(state, won, text) {
  state.mode = won ? 'won' : 'lost';
  state.message = text;
}
export function stallWarning(state) { return state.speed < (state.flaps ? 64 : 82); }
