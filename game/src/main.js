// Bootstrap for The Lantern Keeper of Kampung Senja.
// ?shot=start|play|solve|end renders one fixed, deterministic frame (used
// for the screenshots); without a shot parameter the game runs live with
// requestAnimationFrame and mouse/keyboard input.

import { H, W } from './config.js';
import { freshState } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { SHOT_TIME, shotFromUrl, stateForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const shot = shotFromUrl(window.location.href);
let state;

if (shot) {
  // Deterministic single frame: fixed state, fixed clock, no animation loop.
  state = stateForShot(shot);
  render(ctx, state, SHOT_TIME);
  document.title = `The Lantern Keeper of Kampung Senja — ${shot}`;
} else {
  state = freshState();
  const start = performance.now();
  const frame = (now) => {
    render(ctx, state, now - start);
    requestAnimationFrame(frame);
  };
  const redraw = () => render(ctx, state, performance.now() - start);
  attachInput(canvas, state, redraw);
  requestAnimationFrame(frame);
}

// Expose the live state for debugging and for automated play-through tests.
window.__lanternKeeper = { state, W, H };
