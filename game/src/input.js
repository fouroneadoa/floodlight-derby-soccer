// input.js — one job: keyboard + mouse, nothing else.
export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false, clicked: false };
  const pressed = new Set(); // edge-triggered keys, consumed by main.js
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ShiftLeft: 'sprint', ShiftRight: 'sprint', Space: 'pass',
    KeyK: 'shoot', KeyJ: 'shoot', Digit1: 'shoot', Digit2: 'build',
    KeyR: 'restart', KeyP: 'pause', Enter: 'confirm',
  };
  function onKey(e, isDown) {
    const action = KEYMAP[e.code];
    if (!action) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (isDown) { if (!keys.has(action)) pressed.add(action); keys.add(action); }
    else keys.delete(action);
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  }
  canvas.addEventListener('mousemove', toCanvas);
  canvas.addEventListener('mousedown', (e) => { toCanvas(e); mouse.down = true; mouse.clicked = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  return {
    keys, mouse,
    axis() {
      let x = 0, y = 0;
      if (keys.has('left')) x -= 1;
      if (keys.has('right')) x += 1;
      if (keys.has('up')) y -= 1;
      if (keys.has('down')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
    },
    sprint() { return keys.has('sprint'); },
    consume(action) { const hit = pressed.has(action); if (hit) pressed.delete(action); return hit; },
    clearPressed() { pressed.clear(); mouse.clicked = false; },
  };
}
