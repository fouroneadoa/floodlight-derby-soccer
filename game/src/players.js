// players.js — one job: the two teams. Who runs where, who presses, who tires.
import { PITCH, PLAYER, TEAMS } from './config.js';
const FORMATION_AMBER = [
  { x: 0.06, y: 0.50, role: 'GK', num: 1 }, { x: 0.28, y: 0.22, role: 'LB', num: 3 },
  { x: 0.28, y: 0.78, role: 'RB', num: 4 }, { x: 0.52, y: 0.50, role: 'MID', num: 8 },
  { x: 0.74, y: 0.50, role: 'ST', num: 9 },
];
const FORMATION_NAVY = [
  { x: 0.94, y: 0.50, role: 'GK', num: 1 }, { x: 0.72, y: 0.22, role: 'LB', num: 2 },
  { x: 0.72, y: 0.78, role: 'RB', num: 5 }, { x: 0.48, y: 0.50, role: 'MID', num: 6 },
  { x: 0.26, y: 0.50, role: 'ST', num: 7 },
];
function place(form, flip) {
  return form.map((f) => ({
    x: PITCH.x + PITCH.w * (flip ? 1 - f.x : f.x),
    y: PITCH.y + PITCH.h * f.y,
    hx: PITCH.x + PITCH.w * (flip ? 1 - f.x : f.x),
    hy: PITCH.y + PITCH.h * f.y,
    role: f.role, num: f.num, vx: 0, vy: 0, stamina: 87, tired: false,
  }));
}
export function createTeams() {
  const amber = place(FORMATION_AMBER, false).map((p) => ({ ...p, team: 'amber' }));
  const navy = place(FORMATION_NAVY, false).map((p) => ({ ...p, team: 'navy' }));
  amber[4].name = PLAYER.name; // #9 KAI, the player you control
  navy[4].name = 'DARIO';
  amber[3].name = 'MILO'; navy[3].name = 'PETR';
  amber[1].name = 'SANA'; navy[1].name = 'IVAN';
  amber[2].name = 'RUI'; navy[2].name = 'OTTO';
  amber[0].name = 'BECK'; navy[0].name = 'YURI';
  return { amber, navy };
}
// Move a player toward a target at speed, with a little human wobble.
export function chase(p, tx, ty, speed, dt, t) {
  const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
  if (d < 3) return;
  const wob = Math.sin(t * 3.1 + p.num * 1.7) * 6;
  p.x += ((dx / d) * speed + (dy / d) * wob * 0.2) * dt;
  p.y += ((dy / d) * speed - (dx / d) * wob * 0.2) * dt;
  p.vx = dx / d; p.vy = dy / d;
}
export function updateAI(teams, ball, controlled, dt, t) {
  const { amber, navy } = teams;
  const ballTeam = ball.holder ? ball.holder.team : ball.lastTouch;
  // Amber AI: teammates make runs ahead of the ball; the holder's nearest mate offers.
  for (const p of amber) {
    if (p === controlled) continue;
    if (p.role === 'GK') { p.x = PITCH.x + 26; p.y += ((ball.y - p.y) * 0.4 - (p.y - (PITCH.y + PITCH.h / 2)) * 0.02) * dt; continue; }
    const ahead = ball.x + (ballTeam === 'amber' ? 130 : -60);
    const tx = Math.min(Math.max(p.hx + (ahead - ball.x) * 0.35, PITCH.x + 40), PITCH.x + PITCH.w - 40);
    const ty = p.hy + Math.sin(t * 0.7 + p.num) * 34;
    const speed = ballTeam === 'amber' ? 131 : 97;
    chase(p, tx, ty, speed, dt, t);
  }
  // Navy AI: press the ball carrier in pairs, drop back when beaten.
  for (const p of navy) {
    if (p.role === 'GK') { p.x = PITCH.x + PITCH.w - 26; p.y += ((ball.y - p.y) * 0.4 - (p.y - (PITCH.y + PITCH.h / 2)) * 0.02) * dt; continue; }
    let tx, ty, speed;
    if (ballTeam === 'amber') {
      const isPresser = p.num === 7 || p.num === 6;
      tx = isPresser ? ball.x + (p.num === 7 ? -14 : 26) : p.hx * 0.7 + ball.x * 0.3;
      ty = isPresser ? ball.y + (p.num === 7 ? 10 : -16) : p.hy;
      speed = isPresser ? 187 : 113;
    } else {
      tx = p.hx + 90; ty = p.hy + Math.sin(t * 0.6 + p.num) * 28; speed = 121;
    }
    chase(p, tx, ty, speed, dt, t);
    // Stamina: pressing drains navy too — a tired presser backs off.
    p.stamina = Math.max(31, p.stamina - (ballTeam === 'amber' && p.num <= 7 ? dt * 2.3 : -dt * 1.1));
    p.tired = p.stamina < 47;
  }
}
export function resetPositions(teams, kickoffTeam) {
  const fresh = createTeams();
  teams.amber.forEach((p, i) => { p.x = fresh.amber[i].x; p.y = fresh.amber[i].y; p.hx = fresh.amber[i].hx; p.hy = fresh.amber[i].hy; });
  teams.navy.forEach((p, i) => { p.x = fresh.navy[i].x; p.y = fresh.navy[i].y; p.hx = fresh.navy[i].hx; p.hy = fresh.navy[i].hy; });
  return kickoffTeam;
}
