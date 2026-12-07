// render.js — one job: what the night looks like. Floodlights, grass, shadows, grain.
import { PITCH, TEAMS } from './config.js';
let grainCanvas = null;
export function makeGrain() {
  if (grainCanvas) return grainCanvas;
  grainCanvas = document.createElement('canvas');
  grainCanvas.width = 256; grainCanvas.height = 256;
  const g = grainCanvas.getContext('2d');
  const img = g.createImageData(256, 256);
  let seed = 7919;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 118 + (seed % 48);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return grainCanvas;
}
export function drawNight(ctx, t) {
  // Layer 1 (far): the night bowl — deep blue stands fading into dark.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#060a18'); sky.addColorStop(0.35, '#0a1226'); sky.addColorStop(1, '#0d1a2e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // Floodlight towers, four warm cones cutting the dark (the visual identity).
  for (const tx of [120, 1160]) {
    for (const ty of [40, 680]) {
      const cone = ctx.createRadialGradient(tx, ty, 8, tx, ty, 420);
      cone.addColorStop(0, 'rgba(255,214,130,0.65)');
      cone.addColorStop(0.5, 'rgba(255,190,90,0.18)');
      cone.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.lineTo(tx + (tx < 640 ? 420 : -420), 700); ctx.lineTo(tx + (tx < 640 ? 500 : -500), 700);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath(); ctx.arc(tx, ty, 7, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#3a2c10'; ctx.fillRect(tx - 3, ty, 6, 26);
    }
  }
}
export function drawPitch(ctx, t) {
  // Layer 2 (mid): the grass — mown stripes + a warm pool of light at centre.
  const g = ctx.createLinearGradient(PITCH.x, PITCH.y, PITCH.x, PITCH.y + PITCH.h);
  g.addColorStop(0, '#1d5c33'); g.addColorStop(0.5, '#26703f'); g.addColorStop(1, '#1a5230');
  ctx.fillStyle = g; ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  for (let i = 0; i < 12; i++) {
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.fillRect(PITCH.x + (i * PITCH.w) / 12, PITCH.y, PITCH.w / 12, PITCH.h); }
  }
  const pool = ctx.createRadialGradient(640, 360, 60, 640, 360, 620);
  pool.addColorStop(0, 'rgba(255,205,110,0.16)'); pool.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = pool; ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Marked areas: touchline, halfway, centre circle, boxes, penalty spots, arcs.
  ctx.strokeStyle = 'rgba(240,244,240,0.92)'; ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath(); ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y); ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 74, 0, 6.29); ctx.stroke();
  ctx.fillStyle = 'rgba(240,244,240,0.92)';
  ctx.beginPath(); ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 4, 0, 6.29); ctx.fill();
  for (const side of [0, 1]) {
    const bx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(bx, bx + dir * 150), PITCH.y + 96, 150, PITCH.h - 192);
    ctx.strokeRect(Math.min(bx, bx + dir * 58), PITCH.y + PITCH.h / 2 - 92, 58, 184);
    ctx.beginPath(); ctx.arc(bx + dir * 108, PITCH.y + PITCH.h / 2, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(bx + dir * 108, PITCH.y + PITCH.h / 2, 62, -1.05, 1.05); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx + dir * 108, PITCH.y + PITCH.h / 2, 62, Math.PI - 1.05, Math.PI + 1.05); ctx.stroke();
  }
  // Corner arcs + the derby's name painted on the grass.
  for (const [cx, cy, a0] of [[PITCH.x, PITCH.y, 0], [PITCH.x + PITCH.w, PITCH.y, Math.PI / 2], [PITCH.x, PITCH.y + PITCH.h, -Math.PI / 2], [PITCH.x + PITCH.w, PITCH.y + PITCH.h, Math.PI]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 12, a0, a0 + Math.PI / 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,244,240,0.16)'; ctx.font = '800 22px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('F L O O D L I G H T   D E R B Y', 640, PITCH.y + 30);
}

// drawGoals — the two goals with nets that ripple when the ball goes in.
export function drawGoals(ctx, netRipple) {
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x - PITCH.goalDepth : PITCH.x + PITCH.w;
    const gy = PITCH.y + (PITCH.h - PITCH.goalWidth) / 2;
    ctx.fillStyle = 'rgba(240,244,240,0.10)';
    ctx.fillRect(gx, gy, PITCH.goalDepth, PITCH.goalWidth);
    ctx.strokeStyle = '#f0f4f0'; ctx.lineWidth = 4;
    ctx.strokeRect(gx, gy, PITCH.goalDepth, PITCH.goalWidth);
    // Net mesh, sagging with the ripple after a goal.
    ctx.strokeStyle = 'rgba(240,244,240,0.45)'; ctx.lineWidth = 1;
    const sag = netRipple * 9;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(gx, gy + (i * PITCH.goalWidth) / 6);
      ctx.quadraticCurveTo(gx + PITCH.goalDepth / 2 + (side === 0 ? sag : -sag), gy + (i * PITCH.goalWidth) / 6, gx + PITCH.goalDepth, gy + (i * PITCH.goalWidth) / 6);
      ctx.stroke();
    }
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(gx + (i * PITCH.goalDepth) / 4, gy); ctx.lineTo(gx + (i * PITCH.goalDepth) / 4, gy + PITCH.goalWidth); ctx.stroke();
    }
    ctx.fillStyle = '#f0f4f0'; ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'center';
    // Labels sit inside the pitch so they are never cut by the frame edge.
    ctx.fillText(side === 0 ? 'NAVY GOAL' : 'AMBER GOAL', side === 0 ? PITCH.x + 58 : PITCH.x + PITCH.w - 58, gy - 10);
  }
}
// Layer 3 (near): the players — long shadows, readable kits, numbers on backs.
export function drawPlayer(ctx, p, isControlled, t) {
  const team = TEAMS[p.team];
  const run = Math.sin(t * 11 + p.num * 2) * 2.2;
  const bob = Math.abs(Math.sin(t * 11 + p.num * 2)) * 2;
  // Long shadow thrown away from the floodlights.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(p.x + 16, p.y + 14, 15, 5, 0.4, 0, 6.29); ctx.fill();
  // Legs mid-stride, body, head — a little hand-drawn figure, not a token.
  ctx.strokeStyle = team.shorts; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y + 2); ctx.lineTo(p.x - 5 + run, p.y + 15); ctx.moveTo(p.x, p.y + 2); ctx.lineTo(p.x + 5 - run, p.y + 15); ctx.stroke();
  ctx.fillStyle = team.kit;
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 4 - bob, 9, 11, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = team.trim; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#101820';
  ctx.font = '800 10px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y - 4 - bob);
  ctx.fillStyle = p.skin || team.skin[p.num % team.skin.length];
  ctx.beginPath(); ctx.arc(p.x, p.y - 17 - bob, 6, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(240,244,240,0.9)'; ctx.font = '700 10px Verdana, sans-serif';
  if (!isControlled) ctx.fillText(p.name || '', p.x, p.y - 28 - bob);
  if (p.tired) { ctx.fillStyle = '#ffd97a'; ctx.fillText('…', p.x + 12, p.y - 26); }
  if (isControlled) {
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(p.x, p.y - 2, 19 + Math.sin(t * 5) * 2, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#ffd97a'; ctx.font = '800 11px Verdana, sans-serif';
    ctx.fillText('YOU · KAI #9', p.x, p.y - 40 - bob);
  }
}
export function drawBall(ctx, ball, t) {
  // Shadow stays on the grass while the ball rises — the shot reads at speed.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 8, 9 - Math.min(5, ball.z * 0.12), 4, 0, 0, 6.29); ctx.fill();
  const by = ball.y - ball.z;
  const scale = 1 + ball.z / 90;
  ctx.save();
  ctx.translate(ball.x, by); ctx.scale(scale, scale);
  for (const tr of ball.trail) {
    ctx.globalAlpha = tr.a * 0.35;
    ctx.fillStyle = '#e8eef7';
    ctx.beginPath(); ctx.arc(tr.x - ball.x, tr.y - by, 4, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#101820'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#101820';
  ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, 6.29); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + t * 2;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 1.1, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}
export function drawGrain(ctx) {
  const grain = makeGrain();
  ctx.save();
  ctx.globalAlpha = 0.05;
  const pat = ctx.createPattern(grain, 'repeat');
  ctx.fillStyle = pat; ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
  // Vignette: the dark closes in at the edges, the light holds the middle.
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
}
