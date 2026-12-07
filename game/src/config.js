// config.js — every number the game is tuned by. One job: the constants.
// FLOODLIGHT DERBY: a night 5v5 under warm floodlights. 90 real seconds = 90:00.
export const PITCH = { x: 64, y: 96, w: 1152, h: 528, goalDepth: 34, goalWidth: 148 };
export const MATCH_SECONDS = 90; // one real second = one match minute
export const CROWD_COUNT = 12847; // non-round, measured-feeling number (L-TW2-63)
export const TEAMS = {
  amber: { name: 'AMBER', short: 'AMB', kit: '#f5a623', trim: '#7a4a00', shorts: '#1c2733', skin: ['#e8b98a', '#8a5a33', '#f0c8a0', '#6e4423', '#d9a06b'] },
  navy: { name: 'NAVY', short: 'NAV', kit: '#2e5fa3', trim: '#bcd6ff', shorts: '#101820', skin: ['#e8b98a', '#8a5a33', '#f0c8a0', '#6e4423', '#d9a06b'] },
};
// The one core action (L-TW2-66): THE FINAL BALL. One decision, two prices.
export const DECISION = {
  shoot: { label: 'SHOOT NOW', power: 73, chance: 41, bank: 900, risk: 'MISS = COUNTER-ATTACK' },
  build: { label: 'BUILD UP', power: 58, chance: 63, bank: 1200, risk: 'KEEP THE MOVE · STAMINA 87' },
};
export const PLAYER = {
  name: 'KAI', number: 9, staminaStart: 87, sprintDrain: 11, sprintRegen: 4,
  walkSpeed: 173, sprintSpeed: 251, passSpeed: 617, shotSpeed: 839,
};
export const BALL = { radius: 7, friction: 0.94, maxShotRise: 26 };
export const CLOCK = { startMinute: 0, endMinute: 90, bankOpensAt: 75 };
export const COINS = { shootGoal: 900, buildGoal: 1200, winBonus: 500, drawBonus: 150 };
export const SCENES = ['goal', 'buildup', 'freekick', 'fulltime'];
