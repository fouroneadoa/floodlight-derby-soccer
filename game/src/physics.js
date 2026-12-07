// physics.js — one job: how the ball moves. Passes travel, shots rise.
import { BALL, PITCH } from './config.js';
export function createBall(x, y) {
  return { x, y, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, holder: null, lastTouch: 'amber', trail: [] };
}
export function kickBall(ball, tx, ty, speed, rise) {
  const dx = tx - ball.x, dy = ty - ball.y, d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * speed; ball.vy = (dy / d) * speed;
  ball.vz = rise; ball.holder = null;
}
export function updateBall(ball, dt) {
  if (ball.holder) { ball.trail.length = 0; return; }
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  ball.vx *= Math.pow(BALL.friction, dt * 60);
  ball.vy *= Math.pow(BALL.friction, dt * 60);
  if (ball.z > 0 || ball.vz !== 0) {
    ball.z += ball.vz * dt; ball.vz -= 431 * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; ball.spin = 0; }
  }
  if (Math.abs(ball.vx) < 4) ball.vx = 0;
  if (Math.abs(ball.vy) < 4) ball.vy = 0;
  ball.trail.push({ x: ball.x, y: ball.y - ball.z, a: 0.5 });
  if (ball.trail.length > 14) ball.trail.shift();
  for (const t of ball.trail) t.a *= 0.93;
  // Keep the ball on the pitch except inside the goals.
  const inGoalMouth = (ball.y > PITCH.y + (PITCH.h - PITCH.goalWidth) / 2) && (ball.y < PITCH.y + (PITCH.h + PITCH.goalWidth) / 2);
  const minX = PITCH.x - (inGoalMouth ? PITCH.goalDepth : 0);
  const maxX = PITCH.x + PITCH.w + (inGoalMouth ? PITCH.goalDepth : 0);
  if (ball.x < minX) { ball.x = minX; ball.vx = Math.abs(ball.vx) * 0.4; }
  if (ball.x > maxX) { ball.x = maxX; ball.vx = -Math.abs(ball.vx) * 0.4; }
  if (ball.y < PITCH.y) { ball.y = PITCH.y; ball.vy = Math.abs(ball.vy) * 0.4; }
  if (ball.y > PITCH.y + PITCH.h) { ball.y = PITCH.y + PITCH.h; ball.vy = -Math.abs(ball.vy) * 0.4; }
}
export function ballCrossedLine(ball, side) {
  // side 'left': amber attacks left... amber attacks RIGHT goal; navy attacks LEFT.
  if (side === 'right') return ball.x > PITCH.x + PITCH.w + 2;
  return ball.x < PITCH.x - 2;
}
export function nearestTo(ball, players) {
  let best = null, bd = Infinity;
  for (const p of players) { const d = Math.hypot(p.x - ball.x, p.y - ball.y); if (d < bd) { bd = d; best = p; } }
  return { player: best, dist: bd };
}
