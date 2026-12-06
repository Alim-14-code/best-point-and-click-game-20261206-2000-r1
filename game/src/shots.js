// Deterministic screenshot states for The Lantern Keeper of Kampung Senja.
// ?shot=start|play|solve|end builds a fixed game state and a fixed clock
// (t = 1200 ms) so the same URL always paints the same frame:
//   start — the title/intro overlay over the dusk scene, dialogue visible.
//   play  — mid-game: the first lantern lit, oil flask used, Nara mid-quest.
//   solve — the puzzle moment: hut unlocked with the brass key, the long
//           taper in hand, second lantern lit, fireflies woken.
//   end   — the win screen: all three lanterns lit, festival begun.
// The win screen's timer is fixed (startedAt/wonAt are constants) so the
// "Finished in" line is identical on every render.

import { DIALOGUE } from './config.js';
import { freshState } from './world.js';

export const SHOT_TIME = 1200;

export function stateForShot(shot) {
  const s = freshState();
  if (shot === 'start') {
    s.phase = 'intro';
    s.dialogue = DIALOGUE.intro;
    return s;
  }
  if (shot === 'play') {
    s.phase = 'play';
    s.startedAt = 1000000;
    s.lit[1] = true;
    s.selected = 'key';
    s.moves = 3;
    s.dialogue = DIALOGUE.lantern1Lit;
    s.hovered = 'hut';
    return s;
  }
  if (shot === 'solve') {
    s.phase = 'play';
    s.startedAt = 1000000;
    s.lit[1] = true;
    s.lit[2] = true;
    s.hutOpen = true;
    s.taper = true;
    s.fireflies = true;
    s.moves = 7;
    s.dialogue = DIALOGUE.tree;
    s.hovered = 'lantern3';
    return s;
  }
  if (shot === 'end') {
    s.phase = 'won';
    s.startedAt = 1000000;
    s.wonAt = 1000000 + 137000; // fixed 02:17 finish, identical every render
    s.lit[1] = true;
    s.lit[2] = true;
    s.lit[3] = true;
    s.hutOpen = true;
    s.taper = true;
    s.fireflies = true;
    s.moves = 9;
    s.dialogue = DIALOGUE.win;
    s.speaker = 'Kampung Senja';
    return s;
  }
  return null;
}

export function shotFromUrl(url) {
  const shot = new URL(url, 'http://localhost').searchParams.get('shot');
  return shot && stateForShot(shot) ? shot : null;
}
