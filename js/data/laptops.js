// ============================================================
//  CHAKRA CORE – laptops.js  (data layer)
//  Stage 3: Sharingan Shelf laptop cards.
//  All are illustrations.  No real model names.  No prices.
//  spec: 8 laptops – 2 correct, 2 lower-NPU, 2 no-NPU, 2 decoys
// ============================================================

/** @typedef {{ id:string, label:string, color:string, correct:boolean, decoy:boolean, details:{name:string, npu:string, graphics:string}, reason:string }} LaptopCard */

/** @type {LaptopCard[]} */
export const LAPTOPS = [
  // ── 2 CORRECT (Core Ultra + 40+ TOPS) ────────────────────
  {
    id:      'correct_a',
    label:   'ProSlim X',
    color:   '#1A2340',      // subtle dark, not flashy
    correct: true,
    decoy:   false,
    details: {
      name:     'Intel Core Ultra',
      npu:      '48 TOPS NPU',
      graphics: 'Integrated Arc Graphics',
    },
    reason: 'Core Ultra with 48 TOPS – passes the shinobi checklist!',
  },
  {
    id:      'correct_b',
    label:   'ThinEdge AI',
    color:   '#1C2535',
    correct: true,
    decoy:   false,
    details: {
      name:     'Intel Core Ultra',
      npu:      '40 TOPS NPU',
      graphics: 'Dedicated Graphics',
    },
    reason: 'Core Ultra with 40 TOPS – exactly on the bar.',
  },

  // ── 2 LOWER NPU (Core Ultra, but < 40 TOPS) ──────────────
  {
    id:      'lower_npu_a',
    label:   'ValueBook Pro',
    color:   '#1E2840',
    correct: false,
    decoy:   false,
    details: {
      name:     'Intel Core Ultra',
      npu:      '13 TOPS NPU',
      graphics: 'Integrated Graphics',
    },
    reason: 'Core Ultra but only 13 TOPS – below the 40+ bar for newest AI features.',
  },
  {
    id:      'lower_npu_b',
    label:   'SlimAir Z',
    color:   '#1A2240',
    correct: false,
    decoy:   false,
    details: {
      name:     'Intel Core Ultra',
      npu:      '11 TOPS NPU',
      graphics: 'Integrated Arc Graphics',
    },
    reason: 'Core Ultra but 11 TOPS – ask the store associate about which AI features work.',
  },

  // ── 2 NO NPU (Entry-level, no NPU listed) ────────────────
  {
    id:      'no_npu_a',
    label:   'BasicBook Plus',
    color:   '#202540',
    correct: false,
    decoy:   false,
    details: {
      name:     'Intel Core i5',
      npu:      'No NPU listed',
      graphics: 'Integrated Graphics',
    },
    reason: 'Core, not Core Ultra. No NPU listed – won\'t run the newest AI features.',
  },
  {
    id:      'no_npu_b',
    label:   'HomeNote 15',
    color:   '#1E2545',
    correct: false,
    decoy:   false,
    details: {
      name:     'Intel Core i3',
      npu:      'No NPU listed',
      graphics: 'Basic Integrated Graphics',
    },
    reason: 'Entry-level Core chip with no NPU listed. Read the full name!',
  },

  // ── 2 FLASHY DECOYS (bright/sale stickers, misleading) ───
  {
    id:      'decoy_a',
    label:   'MegaShine ULTRA PRO',
    color:   '#FF4500',      // loud red — clearly flashy
    correct: false,
    decoy:   true,
    details: {
      name:     'No processor name shown',
      npu:      '???',
      graphics: 'Super Graphics™',
    },
    reason: 'Big sticker, no specs. If the tag doesn\'t show the chip name and TOPS, keep walking.',
  },
  {
    id:      'decoy_b',
    label:   'GoldStar MAX ⭐ SALE',
    color:   '#FFD700',      // gold — screaming for attention
    correct: false,
    decoy:   true,
    details: {
      name:     'Unspecified AI Chip™',
      npu:      'AI-Ready™',
      graphics: 'Premium Visual Engine™',
    },
    reason: '"AI-Ready" is marketing, not a spec. Ask for the actual TOPS number.',
  },
];

/** Shuffle the array in-place (Fisher-Yates) */
export function shuffleLaptops () {
  const arr = [...LAPTOPS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default LAPTOPS;
