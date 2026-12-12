// input.js — mouse and keyboard for Thornledger.
// Converts pointer positions into the canvas's 1280×720 logical space,
// tracks which hand card is hovered (for the lift animation), and routes
// clicks to the topmost hit-region render.js registered last frame.
// Keys: 1-9 select a card, E/Space end turn, D deck, H help, M mute,
// Esc cancels targeting or closes overlays, Enter confirms title/end.

import { W, H } from './art.js';

export function bindInput(canvas, run, handlers) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    run.mouse = toLogical(event);
    run.hoverCard = -1;
    for (let i = run.hits.length - 1; i >= 0; i--) {
      const h = run.hits[i];
      if (run.mouse.x >= h.x && run.mouse.x <= h.x + h.w && run.mouse.y >= h.y && run.mouse.y <= h.y + h.h) {
        if (h.id === 'handCard') run.hoverCard = h.data;
        canvas.style.cursor = 'pointer';
        return;
      }
    }
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('mousedown', (event) => {
    run.mouse = toLogical(event);
    handlers.onAnyGesture();
    for (let i = run.hits.length - 1; i >= 0; i--) {
      const h = run.hits[i];
      if (run.mouse.x >= h.x && run.mouse.x <= h.x + h.w && run.mouse.y >= h.y && run.mouse.y <= h.y + h.h) {
        handlers.onHit(h);
        return;
      }
    }
    handlers.onEmptyClick();
  });

  window.addEventListener('keydown', (event) => {
    handlers.onAnyGesture();
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'e') {
      event.preventDefault();
      handlers.onEndTurnKey();
    } else if (key >= '1' && key <= '9') {
      handlers.onCardKey(Number(key) - 1);
    } else if (key === 'escape') {
      handlers.onEscape();
    } else if (key === 'd') {
      handlers.onDeckKey();
    } else if (key === 'h') {
      handlers.onHelpKey();
    } else if (key === 'm') {
      handlers.onMuteKey();
    } else if (key === 'enter') {
      handlers.onEnterKey();
    }
  });
}
