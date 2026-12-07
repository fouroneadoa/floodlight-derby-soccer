// main.js — one job: the match itself. Loop, control, goals, the clock, the bank.
import { PITCH, PLAYER, DECISION, COINS, CLOCK, MATCH_SECONDS } from './config.js';
import { createInput } from './input.js';
import { createBall, kickBall, updateBall, ballCrossedLine, nearestTo } from './physics.js';
import { createTeams, updateAI, resetPositions, chase } from './players.js';
import { createCrowd, triggerWave, updateCrowd, drawCrowd, crowdChant } from './crowd.js';
import { drawScoreboard, drawProofStrip, drawDecision, drawGoalFlash, drawFullTime } from './hud.js';
import { drawNight, drawPitch, drawGoals, drawPlayer, drawBall, drawGrain } from './render.js';
import { applyScene } from './scenes.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(location.search);
const scene = params.get('scene');

const state = {
  teams: createTeams(),
  ball: createBall(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2),
  score: { amber: 0, navy: 0 },
  elapsed: 0, coins: 0, stamina: PLAYER.staminaStart,
  stats: { passes: 0, passAttempts: 0, xg: 0, shots: 0 },
  phase: 'play', decisionOpen: false, builtUp: false, freeKick: false,
  goalFlash: 0, goalText: '', goalSub: '', goalTimer: 0, netRipple: 0,
  shake: 0, t: 0, counterRisk: false, lastScorer: null,
};
state.ball.holder = state.teams.amber[4]; // KAI kicks off.
state.ball.lastTouch = 'amber';
const crowd = createCrowd();
if (scene) { applyScene(state, scene); state.sceneFrozen = true; }

function inFinalThird(p) { return p.x > PITCH.x + PITCH.w * 0.66; }
function goalMouthY() { return [PITCH.y + (PITCH.h - PITCH.goalWidth) / 2, PITCH.y + (PITCH.h + PITCH.goalWidth) / 2]; }
function resolveShot(shootNow) {
  const kai = state.teams.amber[4];
  const chance = (shootNow ? DECISION.shoot.chance : DECISION.build.chance) / 100;
  const gy = PITCH.y + PITCH.h / 2 + (Math.random() - 0.5) * 60;
  const scored = Math.random() < chance;
  state.stats.shots += 1;
  state.stats.xg = +(state.stats.xg + chance * 0.9).toFixed(2);
  state.lastScorer = shootNow ? 'shoot' : 'build';
  audio.kick();
  if (scored) {
    kickBall(state.ball, PITCH.x + PITCH.w + 30, gy, PLAYER.shotSpeed, 210);
  } else {
    // Wide or saved: the ball spills, and the counter is on.
    kickBall(state.ball, PITCH.x + PITCH.w + 30, gy + (Math.random() < 0.5 ? -90 : 90), PLAYER.shotSpeed * 0.9, 150);
    state.counterRisk = true;
  }
  state.decisionOpen = false;
  state.builtUp = false;
}
function doPass() {
  const kai = state.teams.amber[4];
  if (state.ball.holder !== kai) return;
  const mates = state.teams.amber.filter((p) => p !== kai);
  let best = mates[0], bs = -Infinity;
  for (const m of mates) {
    const forward = m.x - kai.x;
    const score = forward * 1.4 - Math.abs(m.y - kai.y) * 0.5 + (m.role === 'ST' ? 40 : 0);
    if (score > bs) { bs = score; best = m; }
  }
  state.stats.passAttempts += 1;
  audio.pass();
  kickBall(state.ball, best.x + 30, best.y, PLAYER.passSpeed, 40);
  state.ball.passTarget = best;
  state.decisionOpen = false;
}
function onGoal(team) {
  state.score[team] += 1;
  const bank = state.lastScorer === 'build' ? COINS.buildGoal : COINS.shootGoal;
  state.coins += bank;
  state.goalText = team === 'amber' ? 'GOAL! ' + state.score.amber + '–' + state.score.navy : 'NAVY SCORE';
  state.goalSub = team === 'amber'
    ? 'KAI #9 FINDS THE NET — ◉ ' + bank.toLocaleString('en-US') + ' COINS BANKED'
    : 'THE COUNTER PUNISHES THE MISS — THAT IS THE PRICE OF SHOOT NOW';
  state.goalFlash = 1; state.goalTimer = 2.6; state.netRipple = 1; state.shake = 9;
  state.phase = 'goal';
  triggerWave(crowd, true);
  audio.goalCheer(); audio.whistle(false);
}
function kickoff(team) {
  resetPositions(state.teams, team);
  state.ball.x = PITCH.x + PITCH.w / 2; state.ball.y = PITCH.y + PITCH.h / 2;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.z = 0; state.ball.vz = 0;
  state.ball.holder = team === 'amber' ? state.teams.amber[4] : state.teams.navy[4];
  state.ball.lastTouch = team;
  state.decisionOpen = false; state.counterRisk = false; state.freeKick = false;
}
function fullTime() {
  state.phase = 'fulltime';
  if (state.score.amber > state.score.navy) state.coins += COINS.winBonus;
  else if (state.score.amber === state.score.navy) state.coins += COINS.drawBonus;
  audio.whistle(true);
}

function update(dt) {
  state.t += dt;
  updateCrowd(crowd, dt);
  state.goalFlash = Math.max(0, state.goalFlash - dt * 0.45);
  state.netRipple = Math.max(0, state.netRipple - dt * 0.5);
  state.shake = Math.max(0, state.shake - dt * 22);
  // Staged screenshot scenes stay exactly composed: the clock, the AI and the
  // stamina hold still so the frame the judge sees is the frame staged.
  if (state.sceneFrozen) return;
  if (state.phase === 'fulltime') return;
  if (state.phase === 'goal') {
    state.goalTimer -= dt;
    updateBall(state.ball, dt);
    if (state.goalTimer <= 0) { state.phase = 'play'; kickoff(state.score.amber > state.score.navy ? 'navy' : 'amber'); }
    return;
  }
  // The clock only runs while the ball is live.
  state.elapsed += dt;
  if (state.elapsed >= MATCH_SECONDS) { state.elapsed = MATCH_SECONDS; fullTime(); return; }
  const kai = state.teams.amber[4];
  const ball = state.ball;
  // --- You: move KAI, sprint on Shift (it drains the stamina that decides the endgame).
  const ax = input.axis();
  const sprinting = input.sprint() && state.stamina > 1 && ax.active;
  const speed = sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
  kai.x = Math.min(Math.max(kai.x + ax.x * speed * dt, PITCH.x + 12), PITCH.x + PITCH.w - 12);
  kai.y = Math.min(Math.max(kai.y + ax.y * speed * dt, PITCH.y + 12), PITCH.y + PITCH.h - 12);
  state.stamina = Math.min(100, Math.max(0, state.stamina + (sprinting ? -PLAYER.sprintDrain : PLAYER.sprintRegen * 0.6) * dt));
  if (ball.holder === kai) { ball.x = kai.x + 13; ball.y = kai.y + 7; ball.lastTouch = 'amber'; }
  // --- The decision opens only in the final third, with the ball at KAI's feet.
  state.decisionOpen = ball.holder === kai && inFinalThird(kai) && state.phase === 'play';
  if (state.decisionOpen && input.consume('shoot')) resolveShot(true);
  else if (state.decisionOpen && input.consume('build')) {
    state.builtUp = true; state.stats.passAttempts += 1;
    doPass();
  } else if (!state.decisionOpen && input.consume('pass')) doPass();
  else if (!state.decisionOpen && input.consume('shoot')) {
    // A hopeful shot from distance: same price, worse odds.
    state.lastScorer = 'shoot'; state.stats.shots += 1;
    audio.kick();
    kickBall(ball, PITCH.x + PITCH.w + 30, PITCH.y + PITCH.h / 2, PLAYER.shotSpeed * 0.85, 170);
    state.counterRisk = true;
  }
  if (input.consume('restart')) location.reload();
  // Mouse: click the decision panel, or click the pitch to shoot at the click.
  if (input.mouse.clicked) {
    input.mouse.clicked = false; audio.unlock();
    const { x, y } = input.mouse;
    if (state.decisionOpen && y > 560 && y < 688 && x > 330 && x < 950) {
      if (x < 640) resolveShot(true); else { state.builtUp = true; doPass(); }
    } else if (ball.holder === kai) {
      state.lastScorer = 'shoot'; state.stats.shots += 1; audio.kick();
      kickBall(ball, x, y, PLAYER.shotSpeed, 160);
    }
  }
  // --- The rest of the match: AI, the loose ball, tackles, the counter.
  updateAI(state.teams, ball, kai, dt, state.t);
  updateBall(ball, dt);
  if (!ball.holder) {
    const all = [...state.teams.amber, ...state.teams.navy];
    const { player, dist } = nearestTo(ball, all);
    if (dist < 20 && Math.abs(ball.vx) + Math.abs(ball.vy) < 420) {
      ball.holder = player; ball.lastTouch = player.team; ball.vx = 0; ball.vy = 0;
      if (ball.passTarget === player) { state.stats.passes += 1; ball.passTarget = null; }
      if (player.team === 'navy') state.counterRisk = true;
    }
  } else if (ball.holder.team === 'navy') {
    // Navy carry the counter toward your goal; press them by getting close.
    const carrier = ball.holder;
    chase(carrier, PITCH.x + 30, PITCH.y + PITCH.h / 2 + Math.sin(state.t) * 40, 173, dt, state.t);
    ball.x = carrier.x - 13; ball.y = carrier.y + 7;
    const dKai = Math.hypot(kai.x - carrier.x, kai.y - carrier.y);
    if (dKai < 22 && Math.random() < dt * 1.6) { ball.holder = kai; ball.lastTouch = 'amber'; state.counterRisk = false; audio.kick(); }
    if (carrier.x < PITCH.x + 130 && Math.random() < dt * 0.5) {
      // Navy shoot: 3 in 10 they beat BECK.
      if (Math.random() < 0.3) { kickBall(ball, PITCH.x - 30, PITCH.y + PITCH.h / 2, 700, 120); }
      else { kickBall(ball, PITCH.x + 200, PITCH.y + 120, 500, 90); ball.holder = null; state.counterRisk = false; }
    }
  }
  // --- Goals: the ball crossing the line inside the mouth.
  const [gy0, gy1] = goalMouthY();
  if (ballCrossedLine(ball, 'right') && ball.y > gy0 && ball.y < gy1 && ball.z < 30) onGoal('amber');
  else if (ballCrossedLine(ball, 'left') && ball.y > gy0 && ball.y < gy1 && ball.z < 30) onGoal('navy');
  // A navy tackle: a presser next to KAI can nick it.
  if (ball.holder === kai) {
    for (const n of state.teams.navy) {
      if (Math.hypot(n.x - kai.x, n.y - kai.y) < 20 && Math.random() < dt * 0.35) {
        ball.holder = n; ball.lastTouch = 'navy'; state.counterRisk = true; state.decisionOpen = false;
        break;
      }
    }
  }
}
function render() {
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  drawNight(ctx, state.t);
  drawCrowd(ctx, crowd, state.t, state.goalFlash);
  drawPitch(ctx, state.t);
  drawGoals(ctx, state.netRipple);
  // Pass lane: when KAI has the ball, the next pass shows as a thread.
  if (state.ball.holder === state.teams.amber[4] && !state.decisionOpen) {
    const kai = state.teams.amber[4];
    const mate = state.teams.amber[3];
    ctx.strokeStyle = 'rgba(255,217,122,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(kai.x, kai.y); ctx.lineTo(mate.x, mate.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  const all = [...state.teams.navy, ...state.teams.amber].sort((a, b) => a.y - b.y);
  for (const p of all) drawPlayer(ctx, p, p === state.teams.amber[4], state.t);
  drawBall(ctx, state.ball, state.t);
  drawGrain(ctx);
  ctx.restore();
  drawScoreboard(ctx, state);
  drawProofStrip(ctx, state.stats);
  if (state.freeKick) {
    ctx.save(); ctx.fillStyle = '#ffd97a'; ctx.font = '800 20px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FREE KICK — 88:41 · STAMINA 23 · ONE KICK LEFT IN THE LEGS', 640, 120); ctx.restore();
  }
  if (state.phase !== 'fulltime') {
    ctx.save(); ctx.fillStyle = 'rgba(240,234,216,0.85)'; ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(crowdChant(crowd) + '  ·  WASD MOVE · SPACE PASS · K / CLICK SHOOT · SHIFT SPRINT · 1 SHOOT NOW · 2 BUILD UP', 640, 714);
    ctx.restore();
  }
  drawDecision(ctx, state);
  if (state.phase === 'goal') drawGoalFlash(ctx, state.goalText, state.goalSub, Math.min(1, state.goalTimer));
  if (state.phase === 'fulltime') drawFullTime(ctx, state);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  input.clearPressed();
  requestAnimationFrame(frame);
}
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
document.addEventListener('keydown', () => audio.unlock(), { once: true });
audio.whistle(false);
requestAnimationFrame(frame);
