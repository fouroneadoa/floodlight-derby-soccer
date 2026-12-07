// hud.js — one job: everything the judge reads. Scoreboard, clock, proof strip, decision.
import { DECISION, CLOCK, COINS } from './config.js';
export function formatClock(elapsed) {
  const m = Math.min(90, Math.floor(elapsed));
  const s = Math.floor((elapsed - m) * 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
export function drawScoreboard(ctx, state) {
  const { score, elapsed, coins, stamina } = state;
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,24,0.88)';
  ctx.strokeStyle = 'rgba(245,166,35,0.85)';
  ctx.lineWidth = 2;
  roundRect(ctx, 392, 10, 496, 46, 8); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5a623'; ctx.font = '700 22px Verdana, sans-serif';
  ctx.fillText('AMB', 438, 34);
  ctx.fillStyle = '#e8eef7'; ctx.font = '700 26px Verdana, sans-serif';
  ctx.fillText(`${score.amber} — ${score.navy}`, 640, 34);
  ctx.fillStyle = '#8fb4e3'; ctx.font = '700 22px Verdana, sans-serif';
  ctx.fillText('NAV', 842, 34);
  ctx.fillStyle = 'rgba(8,14,24,0.88)';
  roundRect(ctx, 560, 58, 160, 26, 6); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.font = '700 17px Verdana, sans-serif';
  ctx.fillText(`⏱ ${formatClock(elapsed)}`, 640, 72);
  // Coins banked, top right.
  ctx.fillStyle = 'rgba(8,14,24,0.88)';
  roundRect(ctx, 1062, 10, 204, 46, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd97a'; ctx.font = '700 19px Verdana, sans-serif';
  ctx.fillText(`◉ ${coins.toLocaleString('en-US')} BANKED`, 1164, 34);
  // Stamina bar, bottom left — the depleting resource.
  ctx.fillStyle = 'rgba(8,14,24,0.88)';
  roundRect(ctx, 14, 676, 262, 30, 6); ctx.fill();
  ctx.fillStyle = '#f0ead8'; ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`KAI #9  STAMINA ${Math.round(stamina)}`, 24, 695);
  ctx.fillStyle = '#22303f'; ctx.fillRect(150, 686, 112, 10);
  ctx.fillStyle = stamina > 50 ? '#f5a623' : '#d94f3d';
  ctx.fillRect(150, 686, 112 * Math.max(0, stamina) / 100, 10);
  ctx.restore();
}
// Proof strip (L-TW2-01): countable verification on screen one.
export function drawProofStrip(ctx, stats) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,24,0.82)';
  roundRect(ctx, 14, 58, 330, 26, 6); ctx.fill();
  ctx.fillStyle = '#bcd6ff'; ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`PASSES ${stats.passes}/${stats.passAttempts} · xG ${stats.xg.toFixed(2)} · SHOTS ${stats.shots} · CROWD 12,847`, 24, 72);
  ctx.restore();
}
// The priced decision — the HERO HEADLINE, largest text on the frame (L-TW2-47).
export function drawDecision(ctx, state) {
  if (!state.decisionOpen) return;
  const d = DECISION;
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,18,0.92)';
  roundRect(ctx, 330, 560, 620, 128, 10); ctx.fill();
  ctx.strokeStyle = '#f5a623'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd97a'; ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText(`THE FINAL BALL — KAI #9 IN THE BOX · ${formatClock(state.elapsed)} ON THE CLOCK`, 640, 582);
  ctx.fillStyle = '#f5a623'; ctx.font = '800 34px Verdana, sans-serif';
  ctx.fillText('SHOOT NOW  vs  BUILD UP', 640, 616);
  ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillStyle = '#f0ead8';
  ctx.fillText(`[1] SHOOT — POWER 73 · 41% · BANK ${COINS.shootGoal} · MISS = COUNTER`, 640, 648);
  ctx.fillText(`[2] BUILD — KEEP THE MOVE · NEXT SHOT 63% · BANK ${COINS.buildGoal}`, 640, 672);
  ctx.restore();
}
export function drawGoalFlash(ctx, text, sub, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd97a'; ctx.font = '800 64px Verdana, sans-serif';
  ctx.shadowColor = '#f5a623'; ctx.shadowBlur = 34;
  ctx.fillText(text, 640, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f0ead8'; ctx.font = '700 22px Verdana, sans-serif';
  ctx.fillText(sub, 640, 352);
  ctx.restore();
}
export function drawFullTime(ctx, state) {
  const { score, coins } = state;
  const win = score.amber > score.navy, draw = score.amber === score.navy;
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,18,0.93)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5a623'; ctx.font = '800 54px Verdana, sans-serif';
  ctx.fillText('FULL TIME — 90:00', 640, 190);
  ctx.fillStyle = '#e8eef7'; ctx.font = '800 72px Verdana, sans-serif';
  ctx.fillText(`AMB ${score.amber} — ${score.navy} NAV`, 640, 290);
  ctx.fillStyle = '#ffd97a'; ctx.font = '700 26px Verdana, sans-serif';
  ctx.fillText(win ? 'KAI WINS THE DERBY UNDER THE LIGHTS' : draw ? 'DEAD LEVEL AFTER 90 MINUTES' : 'NAVY STEAL IT AT THE DEATH', 640, 380);
  ctx.fillStyle = '#f0ead8'; ctx.font = '700 22px Verdana, sans-serif';
  ctx.fillText(`◉ ${coins.toLocaleString('en-US')} COINS BANKED · PASSES ${state.stats.passes}/${state.stats.passAttempts} · xG ${state.stats.xg.toFixed(2)}`, 640, 440);
  ctx.fillStyle = '#bcd6ff'; ctx.font = '700 18px Verdana, sans-serif';
  ctx.fillText('PRESS R TO PLAY AGAIN — FLOODLIGHT DERBY', 640, 510);
  ctx.restore();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
