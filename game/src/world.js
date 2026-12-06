// Game state and the puzzle chain for The Lantern Keeper of Kampung Senja.
//
// The puzzle is a short, winnable chain:
//   1. Oil Flask  -> Lantern of Dawn   (lantern 1 lights)
//   2. Brass Key  -> Keeper's Hut     (door opens, Nara takes the long taper)
//   3. Long taper -> Lantern of River  (lantern 2 lights; click the lantern once the hut is open)
//   4. Banyan Tree -> wake the fireflies
//   5. Fireflies  -> Lantern of Banyan (lantern 3 lights)
//   6. All three lit -> win screen.
// The Old Well is a flavour hotspot that also nudges the player toward the tree.
// Every transition is a pure function of the previous state, so the game is
// trivially testable: apply actions, read the state, no hidden randomness.

import { DIALOGUE, HOTSPOTS, LANTERNS } from './config.js';

export function freshState() {
  return {
    phase: 'intro', // 'intro' | 'play' | 'won'
    lit: { 1: false, 2: false, 3: false },
    hutOpen: false,
    taper: false, // Nara holds the long taper (taken from the hut)
    fireflies: false, // fireflies woken at the banyan
    selected: null, // 'key' | 'oil' | null — selected inventory object
    dialogue: DIALOGUE.intro,
    speaker: 'Nara',
    hovered: null, // hotspot id under the cursor
    focusIndex: -1, // keyboard focus over hotspots, -1 = none
    startedAt: 0, // ms timestamp when play began (set by main.js)
    wonAt: 0, // ms timestamp when the third lantern lit
    moves: 0, // counted player actions, shown on the win screen
    wellCount: 0, // how often the player visited the well (flavour)
  };
}

export function litCount(state) {
  return LANTERNS.filter((l) => state.lit[l.id]).length;
}

export function isWon(state) {
  return litCount(state) === LANTERNS.length;
}

export function elapsedSeconds(state, now) {
  if (!state.startedAt) return 0;
  const end = state.wonAt || now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

// --- inventory -------------------------------------------------------------

export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
  return state.selected;
}

// --- hotspot actions -------------------------------------------------------
// Each returns the dialogue line that should be shown. `sfx` is an optional
// callback the caller passes to play a sound for the action ('pickup',
// 'unlock', 'ignite', 'firefly', 'splash', 'deny').

export function useHotspot(state, hotspotId, sfx) {
  const say = (line) => {
    state.dialogue = line;
    state.speaker = 'Nara';
  };
  const fx = (name) => {
    if (typeof sfx === 'function') sfx(name);
  };
  state.moves += 1;

  if (hotspotId === 'well') {
    state.wellCount += 1;
    fx('splash');
    say(state.wellCount > 1 || state.fireflies ? DIALOGUE.wellHint : DIALOGUE.well);
    return state.dialogue;
  }

  if (hotspotId === 'hut') {
    if (state.hutOpen) {
      say(DIALOGUE.hutOpen);
      return state.dialogue;
    }
    if (state.selected === 'key') {
      state.hutOpen = true;
      state.taper = true;
      state.selected = null;
      fx('unlock');
      say(DIALOGUE.hutUnlocked);
      return state.dialogue;
    }
    fx('deny');
    say(DIALOGUE.hutLocked);
    return state.dialogue;
  }

  if (hotspotId === 'tree') {
    if (state.fireflies) {
      say(DIALOGUE.treeAgain);
      return state.dialogue;
    }
    state.fireflies = true;
    fx('firefly');
    say(DIALOGUE.tree);
    return state.dialogue;
  }

  if (hotspotId.startsWith('lantern')) {
    const id = Number(hotspotId.slice('lantern'.length));
    if (state.lit[id]) {
      say(DIALOGUE.alreadyLit);
      return state.dialogue;
    }
    if (id === 1) {
      if (state.selected === 'oil') {
        state.lit[1] = true;
        state.selected = null;
        fx('ignite');
        say(DIALOGUE.lantern1Lit);
      } else {
        fx('deny');
        say(DIALOGUE.lantern1NeedOil);
      }
      return finish(state, say);
    }
    if (id === 2) {
      if (!state.taper) {
        fx('deny');
        say(DIALOGUE.lantern2NeedTaper);
        return state.dialogue;
      }
      state.lit[2] = true;
      fx('ignite');
      say(DIALOGUE.lantern2Lit);
      return finish(state, say);
    }
    // id === 3
    if (!state.fireflies) {
      fx('deny');
      say(DIALOGUE.lantern3NeedFireflies);
      return state.dialogue;
    }
    state.lit[3] = true;
    fx('ignite');
    say(DIALOGUE.lantern3Lit);
    return finish(state, say);
  }

  return state.dialogue;
}

// After a lantern lights, check for the win and swap the dialogue.
function finish(state, say) {
  if (isWon(state)) {
    state.phase = 'won';
    state.wonAt = Date.now();
    state.dialogue = DIALOGUE.win;
    state.speaker = 'Kampung Senja';
    return state.dialogue;
  }
  return state.dialogue;
}

// --- hit testing -----------------------------------------------------------

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h.id;
  }
  return null;
}

// Inventory slots live in the bottom strip: two 150x64 slots starting at x=480.
export function inventorySlotAt(x, y) {
  if (y < 640 || y > 704) return null;
  if (x >= 480 && x <= 630) return 'key';
  if (x >= 650 && x <= 800) return 'oil';
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}
