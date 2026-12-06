// Input for The Lantern Keeper of Kampung Senja: mouse clicks, hover,
// and keyboard support (Tab cycles hotspots, Enter activates, Esc closes
// a dialogue back to its default line). Coordinates are translated from
// the displayed canvas size into the 1280x720 game space.

import { HOTSPOTS } from './config.js';
import { hotspotAt, inventorySlotAt, selectItem, useHotspot } from './world.js';
import { playSfx, unlockAudio } from './audio.js';

export function attachInput(canvas, state, onChange) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };

  const activate = (hotspotId) => {
    if (state.phase === 'intro') return;
    state.focusIndex = HOTSPOTS.findIndex((h) => h.id === hotspotId);
    useHotspot(state, hotspotId, playSfx);
    onChange();
  };

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const { x, y } = toGame(event);
    // Win screen: the restart button.
    if (state.phase === 'won') {
      if (x >= 520 && x <= 760 && y >= 462 && y <= 506) {
        window.location.reload();
      }
      return;
    }
    // Intro overlay: the start button.
    if (state.phase === 'intro') {
      if (x >= 520 && x <= 760 && y >= 440 && y <= 484) {
        state.phase = 'play';
        state.startedAt = Date.now();
        playSfx('pickup');
        onChange();
      }
      return;
    }
    // Inventory first: selecting an object is its own action.
    const slot = inventorySlotAt(x, y);
    if (slot) {
      selectItem(state, slot);
      playSfx('pickup');
      onChange();
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) activate(hotspot);
  });

  canvas.addEventListener('mousemove', (event) => {
    if (state.phase !== 'play') {
      state.hovered = null;
      return;
    }
    const { x, y } = toGame(event);
    state.hovered = hotspotAt(x, y);
    canvas.style.cursor = state.hovered || inventorySlotAt(x, y) ? 'pointer' : 'default';
    onChange();
  });

  canvas.addEventListener('mouseleave', () => {
    state.hovered = null;
    onChange();
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      if (state.phase !== 'play') return;
      const dir = event.shiftKey ? -1 : 1;
      state.focusIndex = (state.focusIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
      state.hovered = HOTSPOTS[state.focusIndex].id;
      onChange();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (state.phase === 'intro') {
        state.phase = 'play';
        state.startedAt = Date.now();
        onChange();
        return;
      }
      if (state.phase === 'won') {
        window.location.reload();
        return;
      }
      if (state.focusIndex >= 0) activate(HOTSPOTS[state.focusIndex].id);
      return;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      state.hovered = null;
      state.focusIndex = -1;
      onChange();
    }
  });
}
