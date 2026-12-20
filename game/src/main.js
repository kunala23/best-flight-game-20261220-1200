// Ember Strait Courier: input, game loop, sound and deterministic shot poses.
import { applyControls, newSortie, stepFlight } from './flight.js';
import { drawOverlay, drawScene } from './render.js';
import { drawHud } from './hud.js';
import { coastOffset } from './world.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const keys = new Set();
const mouse = { x: 0, y: 0, active: false };
let state = newSortie(0);
let paused = false;
let audio = null, engineOsc = null, muted = false;

function ensureAudio() {
  if (audio || muted) return;
  try {
    audio = new AudioContext();
    engineOsc = audio.createOscillator();
    const gain = audio.createGain();
    engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 72; gain.gain.value = 0.018;
    engineOsc.connect(gain).connect(audio.destination); engineOsc.start();
  } catch { audio = null; }
}
function beep(freq = 880) {
  if (!audio || muted) return;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = freq; gain.gain.setValueAtTime(0.05, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22);
  osc.connect(gain).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + 0.24);
}

function start(missionIndex = state.missionIndex) {
  const keepCamera = state.camera;
  state = newSortie(missionIndex);
  state.camera = keepCamera; state.mode = 'play'; paused = false;
  ensureAudio();
}

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'enter') start(state.mode === 'won' ? (state.missionIndex + 1) % 3 : state.missionIndex);
  if (key === 'r') start(state.missionIndex);
  if (['1', '2', '3'].includes(key)) start(Number(key) - 1);
  if (key === 'g' && state.mode === 'play') { state.gear = !state.gear; beep(state.gear ? 620 : 420); }
  if (key === 'f' && state.mode === 'play') { state.flaps = !state.flaps; beep(520); }
  if (key === 'c') state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
  if (key === 'p') paused = !paused;
  if (key === 'm') { muted = !muted; if (audio) muted ? audio.suspend() : audio.resume(); }
});
addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
  mouse.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  mouse.active = true;
});
canvas.addEventListener('pointerdown', () => { ensureAudio(); if (state.mode !== 'play') start(); });
canvas.addEventListener('pointerleave', () => { mouse.active = false; mouse.x = 0; mouse.y = 0; });

function readInput() {
  return {
    throttleUp: keys.has('w') || keys.has('shift'),
    throttleDown: keys.has('s') || keys.has('control'),
    bank: (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0),
    pitch: (keys.has('arrowup') ? 1 : 0) - (keys.has('arrowdown') ? 1 : 0),
    mouseX: mouse.active ? mouse.x : 0,
    mouseY: mouse.active ? mouse.y : 0,
  };
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  if (state.mode === 'play' && !paused) {
    const before = state.nextRing;
    applyControls(state, readInput(), dt);
    stepFlight(state, dt);
    if (state.nextRing > before) beep(1040);
    if (engineOsc) engineOsc.frequency.value = 52 + state.throttle * 66;
  } else if (state.mode === 'title') {
    state.distance += dt * 55; state.elapsed += dt; state.bank = Math.sin(state.elapsed * 0.5) * 0.22;
  }
  drawScene(ctx, W, H, state);
  drawHud(ctx, W, H, state);
  drawOverlay(ctx, W, H, state);
  if (paused) {
    ctx.fillStyle = 'rgba(10,16,30,.7)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('PAUSED — press P to resume', W / 2, H / 2);
  }
  requestAnimationFrame(frame);
}

// Deterministic poses so screenshots are real renders of this exact code.
function poseShot(name) {
  if (name === 'cover') {
    state = newSortie(0); state.mode = 'play';
    state.distance = 600; state.lateral = coastOffset(1120) - 330; state.altitude = 350;
    state.speed = 148; state.heading = 48; state.bank = -0.34; state.pitch = 0.12;
    state.throttle = 0.78; state.fuel = 86; state.hull = 96; state.score = 740;
    state.nextRing = 2; state.rings[0].taken = true; state.rings[1].taken = true;
    state.message = 'Ring 2 threaded! +398'; state.messageUntil = 99; state.elapsed = 34;
  } else if (name === 'lighthouse') {
    state = newSortie(1); state.mode = 'play';
    state.distance = 730; state.lateral = coastOffset(1120) - 430; state.altitude = 215;
    state.speed = 126; state.heading = 63; state.bank = 0.46; state.pitch = -0.06;
    state.throttle = 0.66; state.fuel = 71; state.hull = 88; state.score = 1120;
    state.nextRing = 2; state.rings[0].taken = true; state.rings[1].taken = true; state.elapsed = 41;
  } else if (name === 'landing') {
    state = newSortie(2); state.mode = 'play';
    state.distance = 3120; state.lateral = coastOffset(3560) - 430; state.altitude = 150;
    state.speed = 96; state.heading = 39; state.bank = 0.1; state.pitch = -0.18;
    state.throttle = 0.38; state.fuel = 58; state.hull = 92; state.score = 1680;
    state.gear = true; state.flaps = true; state.nextRing = 3;
    state.rings.forEach(r => { r.taken = true; });
    state.message = 'Gear down, flaps set — ease onto the floating strip.';
    state.messageUntil = 99; state.elapsed = 72;
  } else if (name === 'title') {
    state = newSortie(0); state.mode = 'title';
    state.distance = 520; state.lateral = coastOffset(1120) - 120; state.altitude = 420;
    state.bank = -0.2; state.elapsed = 12;
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  poseShot(shot);
  drawScene(ctx, W, H, state); drawHud(ctx, W, H, state); drawOverlay(ctx, W, H, state);
} else {
  requestAnimationFrame(frame);
}
