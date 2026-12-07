// crowd.js — one job: the 12,847 in the stands. They react when the ball crosses the line.
import { CROWD_COUNT } from './config.js';
// Seeded dots so the crowd is the same every run (deterministic, L-TW2-09 insurance).
function mulberry(seed) {
  return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function createCrowd() {
  const rnd = mulberry(12847);
  const fans = [];
  const palette = ['#f5d76e', '#e8b98a', '#d94f3d', '#7fb3d5', '#f0ead8', '#c9a227', '#8a5a33', '#e8e8e8'];
  for (let i = 0; i < 900; i++) {
    const stand = i % 4; // 0 top, 1 bottom, 2 left end, 3 right end
    let x, y;
    if (stand === 0) { x = 30 + rnd() * 1220; y = 14 + rnd() * 62; }
    else if (stand === 1) { x = 30 + rnd() * 1220; y = 648 + rnd() * 58; }
    else if (stand === 2) { x = 8 + rnd() * 44; y = 110 + rnd() * 500; }
    else { x = 1228 + rnd() * 44; y = 110 + rnd() * 500; }
    fans.push({ x, y, c: palette[Math.floor(rnd() * palette.length)], ph: rnd() * 6.28, amp: 1.5 + rnd() * 3.5, base: 0.55 + rnd() * 0.45 });
  }
  return { fans, wave: 0, waveT: 0, roar: 0, count: CROWD_COUNT };
}
export function triggerWave(crowd, big) {
  crowd.wave = big ? 1 : 0.6;
  crowd.waveT = 0;
  crowd.roar = 1;
}
export function updateCrowd(crowd, dt) {
  crowd.waveT += dt;
  crowd.wave = Math.max(0, crowd.wave - dt * 0.35);
  crowd.roar = Math.max(0, crowd.roar - dt * 0.5);
}
export function drawCrowd(ctx, crowd, t, goalFlash) {
  for (const f of crowd.fans) {
    const waveH = crowd.wave * Math.sin(f.x * 0.02 - crowd.waveT * 9 + f.ph) * 9;
    const bob = Math.sin(t * 2.2 + f.ph) * (0.6 + crowd.roar * 2.2);
    ctx.globalAlpha = f.base + crowd.roar * 0.25;
    ctx.fillStyle = f.c;
    ctx.fillRect(f.x, f.y - waveH - bob, 3, 3);
  }
  ctx.globalAlpha = 1;
  if (goalFlash > 0) {
    ctx.fillStyle = `rgba(245,166,35,${goalFlash * 0.10})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}
export function crowdChant(crowd) {
  if (crowd.roar > 0.7) return 'ROAR — 12,847 ON THEIR FEET';
  if (crowd.wave > 0.4) return 'THE WAVE ROLLS ROUND THE BOWL';
  return '12,847 UNDER THE LIGHTS';
}
