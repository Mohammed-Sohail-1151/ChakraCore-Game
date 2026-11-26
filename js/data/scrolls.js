// ============================================================
//  CHAKRA CORE – scrolls.js  (data layer)
//  Section 6: Stage 2 – Sealed Scroll Siege
//  Private -> Local Vault ("On your laptop")
//  Huge Heavy -> Cloud Tower ("Internet")
//  Casual Public -> Either is fine
// ============================================================

export const SCROLLS = [
  // ── PRIVATE SCROLLS (must go to Local Vault) ─────────────
  {
    id: 'marksheet',
    label: 'Marksheet scan',
    icon: '📜',
    target: 'vault',
    type: 'private',
    reason: 'Private documents stay secure on your laptop without sending data online.'
  },
  {
    id: 'photos',
    label: 'Personal family photos',
    icon: '📷',
    target: 'vault',
    type: 'private',
    reason: 'Personal photos remain private when processed by on-device AI.'
  },
  {
    id: 'voicenotes',
    label: 'Private voice notes',
    icon: '🎙️',
    target: 'vault',
    type: 'private',
    reason: 'Voice recordings stay confidential on your own machine.'
  },
  {
    id: 'resume',
    label: 'Your career resume',
    icon: '💼',
    target: 'vault',
    type: 'private',
    reason: 'Personal contact details and resumes stay safe on your laptop.'
  },
  {
    id: 'bank_receipt',
    label: 'Fee payment receipt',
    icon: '🧾',
    target: 'vault',
    type: 'private',
    reason: 'Financial scans should remain local and private.'
  },

  // ── HUGE HEAVY JOBS (fine in Cloud Tower) ────────────────
  {
    id: 'giant_video',
    label: 'Giant AI video from scratch',
    icon: '🎬',
    target: 'cloud',
    type: 'cloud',
    reason: 'Massive generative video renders need cloud server clusters. Cloud AI still has a place!'
  },
  {
    id: 'world_gen',
    label: 'Generate full 3D virtual world',
    icon: '🌐',
    target: 'cloud',
    type: 'cloud',
    reason: 'Giant multi-gigabyte models run best on cloud supercomputers.'
  },
  {
    id: 'llm_train',
    label: 'Train huge frontier AI model',
    icon: '🧠',
    target: 'cloud',
    type: 'cloud',
    reason: 'Massive model training requires cloud data centers, not a single laptop.'
  },

  // ── CASUAL PUBLIC SCROLLS (either is fine) ───────────────
  {
    id: 'meme',
    label: 'A funny shinobi meme',
    icon: '🐸',
    target: 'either',
    type: 'casual',
    reason: 'Casual public memes are fine either on-device or via the cloud.'
  },
  {
    id: 'weather',
    label: 'City weather check',
    icon: '☀️',
    target: 'either',
    type: 'casual',
    reason: 'Weather queries contain no private data and work in both places.'
  },
  {
    id: 'bus_time',
    label: 'Public bus schedule',
    icon: '🚌',
    target: 'either',
    type: 'casual',
    reason: 'Public transport lookups are safe anywhere.'
  },
  {
    id: 'cricket',
    label: 'Live cricket score',
    icon: '🏏',
    target: 'either',
    type: 'casual',
    reason: 'Public sports scores have no privacy risk either way.'
  }
];

export default SCROLLS;
