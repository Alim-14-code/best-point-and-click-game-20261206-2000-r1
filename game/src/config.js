// The Lantern Keeper of Kampung Senja — shared constants, layout and text.
// All coordinates are in the 1280x720 canvas space. The scene is fully
// deterministic: every star, firefly and lantern flame comes from a seeded
// generator, so the same state always paints the same frame.

export const W = 1280;
export const H = 720;

// Seeded pseudo-random generator (mulberry32): deterministic across runs.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fixed star field for the dusk sky (x, y, radius, twinkle phase).
export const STARS = (() => {
  const rnd = mulberry32(20261206);
  const out = [];
  for (let i = 0; i < 90; i++) {
    out.push({
      x: 20 + rnd() * 1240,
      y: 8 + rnd() * 210,
      r: 0.6 + rnd() * 1.5,
      ph: rnd() * Math.PI * 2,
    });
  }
  return out;
})();

// Fixed firefly wander anchors around the banyan tree.
export const FIREFLY_ANCHORS = (() => {
  const rnd = mulberry32(77);
  const out = [];
  for (let i = 0; i < 14; i++) {
    out.push({
      x: 880 + rnd() * 300,
      y: 120 + rnd() * 220,
      ph: rnd() * Math.PI * 2,
      sp: 0.4 + rnd() * 0.8,
    });
  }
  return out;
})();

// Lantern posts: the three festival lanterns Nara must light.
export const LANTERNS = [
  { id: 1, x: 250, y: 300, label: 'Lantern of Dawn' },
  { id: 2, x: 770, y: 262, label: 'Lantern of the River' },
  { id: 3, x: 1030, y: 300, label: 'Lantern of the Banyan' },
];

// Hotspots the player can click. rect is [x, y, w, h] in canvas space.
export const HOTSPOTS = [
  {
    id: 'well',
    label: 'Old Well',
    rect: [96, 400, 130, 130],
    hint: 'The old well — its bucket rope is frayed, but the water is cold and clear.',
  },
  {
    id: 'hut',
    label: "Keeper's Hut",
    rect: [470, 300, 210, 210],
    hint: "The keeper's hut — the door is locked. Something glints inside the window.",
  },
  {
    id: 'tree',
    label: 'Banyan Tree',
    rect: [880, 90, 320, 330],
    hint: 'The great banyan — fireflies sleep in its roots by the thousand.',
  },
  {
    id: 'lantern1',
    label: 'Lantern of Dawn',
    rect: [205, 225, 90, 120],
    hint: 'A paper lantern, unlit. Its wick is dry — it needs oil.',
  },
  {
    id: 'lantern2',
    label: 'Lantern of the River',
    rect: [725, 187, 90, 120],
    hint: 'A paper lantern, unlit. Too high to reach without a long taper.',
  },
  {
    id: 'lantern3',
    label: 'Lantern of the Banyan',
    rect: [985, 225, 90, 120],
    hint: 'A paper lantern, unlit. Its wick is damp — only living light will wake it.',
  },
];

// Inventory: exactly two objects, as the competition requires.
export const INVENTORY = [
  {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Heavy, warm from Nara\u2019s pocket. It opens the keeper\u2019s hut.',
  },
  {
    id: 'oil',
    name: 'Oil Flask',
    blurb: 'Coconut oil, pressed this morning. One flask lights one lantern.',
  },
];

export const DIALOGUE = {
  intro: 'Nara: "The festival starts at nightfall — and not one lantern is lit! Three lanterns, one keeper, and the whole village watching. Let\u2019s begin."',
  well: 'Nara: "The old well. Grandmother says its water remembers every festival since before I was born. No lantern oil down there, though — just cold water and frogs."',
  wellHint: 'Nara: "The well won\u2019t light anything. But listen — the banyan hums tonight. Something in that tree wants to help."',
  tree: 'Nara: "The banyan! Look — fireflies! Hundreds of them, sleeping in the roots. If I wake them gently, their light could wake the last lantern\u2019s wick."',
  treeAgain: 'Nara: "The fireflies are awake now, circling the banyan. They\u2019ll follow a lit wick — the Lantern of the Banyan is ready to be woken."',
  hutLocked: 'Nara: "Locked. The hut keeps the long taper inside — I need it to reach the tall lantern. The brass key should fit this door."',
  hutUnlocked: 'Nara: "Click — the brass key turns! Inside: the long taper, candles, and Grandmother\u2019s spare wicks. Now I can reach the Lantern of the River."',
  hutOpen: 'Nara: "The hut stands open, warm lamplight spilling out. The long taper is in my hand now."',
  lantern1NeedOil: 'Nara: "This lantern\u2019s wick is bone dry. My oil flask will fix that — select the flask, then click the lantern."',
  lantern1Lit: 'Nara: "One! The Lantern of Dawn blooms orange against the dusk. The square already feels warmer."',
  lantern2NeedTaper: 'Nara: "Too high for my arm — I need the long taper from the hut. The brass key opens that door."',
  lantern2Lit: 'Nara: "Two! The taper kisses the wick and the Lantern of the River catches, gold rippling like the water below. One left."',
  lantern3NeedFireflies: 'Nara: "This wick is damp from the evening mist — a match would just hiss and die. But the fireflies... wake them at the banyan first."',
  lantern3Lit: 'Nara: "Three! The fireflies spiral into the paper lantern and it wakes, green-gold and alive. All three lanterns are lit!"',
  wrongItem: 'Nara: "That won\u2019t work here. Think, Nara — oil for a dry wick, a key for a locked door, fireflies for a damp one."',
  alreadyLit: 'Nara: "This one already burns bright. Beautiful, isn\u2019t it?"',
  win: 'The whole square glows. Somewhere a gamelan strikes up, and Kampung Senja cheers its keeper: "Nara! Nara!" — the festival of lights has begun.',
};

export const OBJECTIVE = 'Light all 3 festival lanterns before night falls';
export const TITLE = 'The Lantern Keeper';
export const SUBTITLE = 'of Kampung Senja';
export const INTRO_LINE = 'A point-and-click tale in one twilight square. Click the lanterns, the well, the banyan and the hut — use what you carry, and light the festival.';
