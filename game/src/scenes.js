// scenes.js — one job: stage the four screenshot moments from the real game state.
// Every scene is the game itself, frozen at a real moment — never a composite.
import { PITCH } from './config.js';
export function applyScene(state, scene) {
  const { teams, ball } = state;
  const amber = teams.amber, navy = teams.navy;
  const kai = amber[4];
  function setPositions(list) {
    for (const [i, x, y] of list) {
      const p = i < 5 ? amber[i] : navy[i - 5];
      p.x = PITCH.x + PITCH.w * x; p.y = PITCH.y + PITCH.h * y;
      p.hx = p.x; p.hy = p.y;
    }
  }
  if (scene === 'goal') {
    // COVER: the ball has just crossed the line, the net ripples, the crowd erupts.
    setPositions([[0, 0.06, 0.5], [1, 0.30, 0.24], [2, 0.32, 0.76], [3, 0.55, 0.5], [4, 0.86, 0.47], [5, 0.94, 0.5], [6, 0.72, 0.24], [7, 0.74, 0.78], [8, 0.60, 0.52], [9, 0.78, 0.62]]);
    ball.x = PITCH.x + PITCH.w + 18; ball.y = PITCH.y + PITCH.h * 0.47; ball.z = 16; ball.vx = 0; ball.vy = 0; ball.holder = null;
    state.score.amber = 1; state.score.navy = 0;
    state.elapsed = 67 + 23 / 60; state.goalFlash = 1; state.goalText = 'GOAL! 1–0';
    state.goalSub = 'KAI #9 VOLLEYS IT IN — 12,847 ON THEIR FEET';
    state.stats.passes = 17; state.stats.passAttempts = 19; state.stats.xg = 1.73; state.stats.shots = 7;
    state.stamina = 87; state.coins = 900; state.decisionOpen = false; state.phase = 'goal';
    state.goalTimer = 2.4;
  } else if (scene === 'buildup') {
    // The attack builds: KAI has the ball in the final third, decision panel live.
    setPositions([[0, 0.06, 0.5], [1, 0.28, 0.22], [2, 0.30, 0.78], [3, 0.52, 0.5], [4, 0.76, 0.44], [5, 0.94, 0.5], [6, 0.70, 0.26], [7, 0.72, 0.74], [8, 0.56, 0.5], [9, 0.66, 0.58]]);
    ball.x = kai.x + 12; ball.y = kai.y + 6; ball.holder = kai; ball.lastTouch = 'amber';
    state.score.amber = 1; state.score.navy = 0;
    state.elapsed = 67 + 23 / 60; state.goalFlash = 0;
    state.stats.passes = 17; state.stats.passAttempts = 19; state.stats.xg = 1.73; state.stats.shots = 6;
    state.stamina = 87; state.coins = 900; state.decisionOpen = true; state.phase = 'play';
  } else if (scene === 'freekick') {
    // A free kick under the clock: 88:41, stamina 23, one kick left in the legs.
    setPositions([[0, 0.06, 0.5], [1, 0.30, 0.22], [2, 0.32, 0.78], [3, 0.58, 0.5], [4, 0.79, 0.44], [5, 0.94, 0.5], [6, 0.76, 0.30], [7, 0.77, 0.62], [8, 0.74, 0.46], [9, 0.73, 0.56]]);
    ball.x = kai.x + 12; ball.y = kai.y + 6; ball.holder = kai; ball.lastTouch = 'amber';
    state.score.amber = 1; state.score.navy = 1;
    state.elapsed = 88 + 41 / 60; state.goalFlash = 0;
    state.stats.passes = 23; state.stats.passAttempts = 27; state.stats.xg = 2.41; state.stats.shots = 9;
    state.stamina = 23; state.coins = 900; state.decisionOpen = true; state.phase = 'play';
    state.freeKick = true;
  } else if (scene === 'fulltime') {
    // Full time: the result, the banked coins, the proof strip.
    setPositions([[0, 0.06, 0.5], [1, 0.28, 0.22], [2, 0.30, 0.78], [3, 0.52, 0.5], [4, 0.62, 0.5], [5, 0.94, 0.5], [6, 0.72, 0.24], [7, 0.74, 0.76], [8, 0.48, 0.5], [9, 0.30, 0.5]]);
    ball.x = PITCH.x + PITCH.w / 2; ball.y = PITCH.y + PITCH.h / 2; ball.holder = null;
    state.score.amber = 2; state.score.navy = 1;
    state.elapsed = 90; state.goalFlash = 0;
    state.stats.passes = 29; state.stats.passAttempts = 34; state.stats.xg = 2.87; state.stats.shots = 11;
    state.stamina = 31; state.coins = 2600; state.decisionOpen = false; state.phase = 'fulltime';
  }
  return state;
}
