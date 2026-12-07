# FLOODLIGHT DERBY

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/fouroneadoa/floodlight-derby-soccer/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/fouroneadoa/floodlight-derby-soccer/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete night soccer game for the make.fun **best-soccer-game-20261207-1600** bounty.
5v5 under warm floodlights, 90 seconds of match time (one real second = one match
minute), played with keyboard and mouse in a desktop browser — no network, no build.

## Play

Serve `game/` and open it, or just open `game/index.html` from any static server:

```
node serve.ts   # http://localhost:8080
```

- **WASD / arrows** — move KAI #9 (amber striker, the player you control)
- **Space** — pass (the dotted thread shows the next pass)
- **K or click** — shoot; **Shift** — sprint (drains stamina)
- **1 / 2** — decide the final ball in the box

## The one decision

Every attack ends in **THE FINAL BALL** — one core action, priced in the open:

- **SHOOT NOW** — power 73, 41% to score, banks **900 coins**. Miss, and the
  counter-attack is on: Navy carry it straight at your goal.
- **BUILD UP** — keep the move, keep stamina 87. The next shot is 63% and banks
  **1,200 coins** if it goes in.

Goals bank coins, the crowd of 12,847 erupts (the wave, the roar, the shaking
screen), and at 90:00 the full-time screen settles the derby and the bank.

## What is in the game

- A full pitch: marked areas, two goals with nets that ripple, centre circle,
  penalty boxes and arcs, corner arcs
- Two teams of five (Amber vs Navy), a goalkeeper each, pressing in pairs,
  stamina that tires the pressers
- A ball that travels on passes, rises on shots, and leaves a trail at speed
- Scoreboard, clock (00:00–90:00), proof strip (passes / xG / shots / crowd),
  stamina bar, coins banked — and a match that ends
- Synthesised sound only (Web Audio oscillator): kicks, passes, whistles, the
  goal cheer. No audio files, no network requests.

## Files

| File | Job |
| --- | --- |
| `game/src/config.js` | every tuned number |
| `game/src/input.js` | keyboard + mouse |
| `game/src/physics.js` | how the ball moves |
| `game/src/players.js` | the two teams, pressing, stamina |
| `game/src/crowd.js` | the 12,847 in the stands |
| `game/src/hud.js` | scoreboard, clock, proof strip, decision |
| `game/src/render.js` | floodlights, grass, shadows, grain |
| `game/src/scenes.js` | the four screenshot moments |
| `game/src/audio.js` | synthesised sound |
| `game/src/main.js` | the match: loop, goals, clock, bank |
| `main.ts` | hands the game in (copies game/ + screenshots/, writes dossier.json) |

Screenshots in `screenshots/` are real renders of this game's own code in Chrome:
`1-goal.jpg` (cover — the ball crossing the line), `2-buildup.jpg` (the priced
decision), `3-freekick.jpg` (88:41, stamina 23), `4-fulltime.jpg` (the result).

MIT licensed. Built for make.fun — https://make.fun/bounty/best-soccer-game-20261207-1600
