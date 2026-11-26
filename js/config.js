// ============================================================
//  CHAKRA CORE – config.js
//  IP / Theme switch layer.  All names, claim strings and
//  feature flags live here.  Stage code NEVER hard-codes names.
// ============================================================

export const THEME = {
  /** Set to false to strip shinobi names and swap to a neutral theme */
  official: true,

  game: {
    title:   'CHAKRA CORE',
    subtitle:'The Shinobi Trial of the AI PC',
    tagline: 'Looks can lie.',
    cta:     'ENTER THE VILLAGE',
    footer:  'Fan-made competition demo. Illustrations, not real models. Not an official Intel product.',
  },

  characters: {
    nar:  { name: 'Ren',        title: 'Shinobi Apprentice', color: '#FF7A18', accentColor: '#00A896', portrait: 'assets/art/portrait_hero.webp' },
    kak:  { name: 'Master Jin', title: 'Lightning Sensei',   color: '#8892B0', accentColor: '#38D9FF', portrait: 'assets/art/portrait_sensei.webp' },
    shi:  { name: 'Master Kyo', title: 'Tactical Mentor',    color: '#4E8752', accentColor: '#F5B83D', portrait: 'assets/art/portrait_mentor.webp' },
    sas:  { name: 'Ryuto',      title: 'Arc Prodigy',        color: '#2B4C7E', accentColor: '#E63946', portrait: 'assets/art/portrait_rival.webp' },
  },

  paths: [
    { id: 'student',      label: 'Student',      icon: '📚', color: '#38D9FF' },
    { id: 'creator',      label: 'Creator',      icon: '🎨', color: '#FF7A18' },
    { id: 'gamer',        label: 'Gamer',        icon: '🎮', color: '#E63946' },
    { id: 'professional', label: 'Professional', icon: '💼', color: '#0071C5' },
  ],

  priorities: [
    { id: 'portability', label: 'Portability',    icon: '🪶' },
    { id: 'creative',    label: 'Creative work',  icon: '✨' },
    { id: 'ai',          label: 'AI help',        icon: '🧠' },
    { id: 'gaming',      label: 'Gaming',         icon: '⚡' },
    { id: 'budget',      label: 'Budget',         icon: '💰' },
  ],

  /** Safe claim strings – these are the ONLY allowed wording */
  claims: {
    cpu:    'The CPU suits quick, low-delay work.',
    gpu:    'The GPU suits graphics and creative work.',
    npu:    'The NPU is built for steady, sustained AI at low power. Apps choose where work runs.',
    npuTops:'Not every AI laptop is equal. Check the NPU TOPS number on the tag.',
    copilot:'40+ TOPS NPU is the bar for the newest Windows AI features.',
    budget: 'Core Ultra is not the same as Core. Read the full name.',
    local:  'Some AI features run on your laptop. Whether a feature stays local depends on the app.',
    battery:'Intel-reported, up to, varies by use.',
    gaming: 'Games run mostly on the GPU.',
    noComp: 'No blanket claims about competitors.',
    illus:  'Illustration, not a real model.',
    footer: 'Features vary by chip, laptop and software.',
    scrollCTA: 'Show this scroll to the store associate and ask to try these features on a compatible Intel Core Ultra AI PC.',
  },
};

/** Colour design tokens – single source of truth */
export const COLORS = {
  inkNight:    '#0A0E1F',
  chakraCyan:  '#38D9FF',
  flameOrange: '#FF7A18',
  intelBlue:   '#0071C5',
  emberCrimson:'#E63946',
  scrollPaper: '#F2E6C9',
  goldSeal:    '#F5B83D',
  white:       '#FFFFFF',
  black:       '#000000',
};

/** Global gameplay constants */
export const GAME = {
  targetFPS:      60,
  stageDuration:  {
    stage1: 25_000,  // ms
    stage2: 30_000,
    stage3: 35_000,
    boss:   30_000,
  },
  briefDuration:  6_000,
  transitionMax:  900,  // ms, all non-intro transitions must be under this
};

export default { THEME, COLORS, GAME };
