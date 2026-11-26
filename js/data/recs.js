// ============================================================
//  CHAKRA CORE – recs.js  (data layer)
//  Recommendation engine.  Section 11.
//  Inputs: path (string) + priority (string) → category text + benefits.
//  NEVER outputs a model name or price.
// ============================================================

import { THEME } from '../config.js';

/** Category text keyed by priority – safe wording per Section 2 */
const CATEGORY_TEXT = {
  portability: 'A thin-and-light Intel Core Ultra laptop with a 40+ TOPS NPU. Ask for tested battery life in your own kind of use.',
  creative:    'An Intel Core Ultra laptop with strong graphics plus a 40+ TOPS NPU.',
  ai:          'An Intel Core Ultra laptop with a 40+ TOPS NPU for on-device assistants, captions and call effects.',
  gaming:      'An Intel Core Ultra laptop with strong graphics. Games run mostly on the GPU.',
  budget:      'The lowest-priced Intel Core Ultra laptop you can afford. Budget Core chips can have a much smaller NPU, so ask for the TOPS number.',
};

/** Benefit lookup by path × priority – max 3 shown */
const BENEFITS = {
  student: {
    portability: ['Carry it all day without strain',      'Battery that lasts lectures',          'Live captions on the NPU for free'],
    creative:    ['Edit videos between classes',          'AI image tools run on the NPU',        'GPU handles creative apps smoothly'],
    ai:          ['On-device AI captions for lectures',  'Noise-cancel in study halls',          'Smart photo search, no cloud needed'],
    gaming:      ['GPU handles games well',               'Core Ultra handles all your apps too', 'Upgrade path when you can afford it'],
    budget:      ['Get Core Ultra, not just Core',        'Ask for the TOPS number on the tag',   'On-device AI still runs at lower TOPS'],
  },
  creator: {
    portability: ['Thin-and-light with real GPU muscle',  'NPU handles AI while GPU frees up',    'Take your studio anywhere'],
    creative:    ['Strong GPU for video and photo work',  '40+ TOPS NPU for AI creative tools',   'Smooth real-time preview and export'],
    ai:          ['AI tools accelerated on the NPU',     'Real-time captions and call effects',  'On-device AI keeps your work private'],
    gaming:      ['GPU serves both games and creative',   'Core Ultra handles demanding software', 'Future-proof for AI creative features'],
    budget:      ['Core Ultra over Core for AI tools',   'Even lower TOPS handles basic AI',     'Ask what AI features run on-device'],
  },
  gamer: {
    portability: ['Thin GPU laptop you can carry',        'NPU handles background AI quietly',    'Enough power for indie and eSports'],
    creative:    ['GPU suits both games and creativity',  'NPU handles streaming AI effects',     'Strong all-rounder for creative gaming'],
    ai:          ['NPU handles AI overlays and noise-cancel', 'GPU stays free for game frames',  'On-device AI won\'t slow your game'],
    gaming:      ['Games run mostly on the GPU',          'Core Ultra handles game + background', 'Ask about GPU tier at the shelf'],
    budget:      ['GPU tier matters most for games',      'Ask for the strongest GPU you can afford', 'Core Ultra still beats basic Core'],
  },
  professional: {
    portability: ['Professional thin-and-light',          'NPU handles meeting AI on-device',     'Battery varies – ask for tested figures'],
    creative:    ['GPU for heavy workloads',              'NPU for sustained AI features',        'Core Ultra handles multi-app workflows'],
    ai:          ['On-device AI keeps data private',     'Captions and translation without cloud','40+ TOPS for the newest Copilot+ features'],
    gaming:      ['GPU handles visualisation and games',  'Core Ultra for demanding professional apps', 'Ask about GPU tier at the shelf'],
    budget:      ['Core Ultra is a minimum for AI work', 'Check TOPS – budget chips vary',       'On-device privacy still works at lower TOPS'],
  },
};

/** Rank by score */
export function getRank (score, maxScore) {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (pct >= 80) return { rank: 'Jonin',  title: 'Elite Shadow of the Hidden Village', emoji: '🥇' };
  if (pct >= 55) return { rank: 'Chunin', title: 'Seasoned Scout of the Hidden Village', emoji: '🥈' };
  return               { rank: 'Genin',  title: 'Apprentice of the Hidden Academy',    emoji: '🥉' };
}

/** Shinobi path title for the scroll */
const PATH_TITLES = {
  student:      'Scholar of the Hidden Academy',
  creator:      'Artisan of the Creative Forge',
  gamer:        'Warrior of the Digital Battlefield',
  professional: 'Strategist of the Corporate Citadel',
};

/**
 * Build the full recommendation object.
 * @param {string} path       – 'student' | 'creator' | 'gamer' | 'professional'
 * @param {string} priority   – 'portability' | 'creative' | 'ai' | 'gaming' | 'budget'
 * @param {number} score
 * @param {number} maxScore
 */
export function buildRecommendation (path, priority, score, maxScore) {
  const pathKey  = path     || 'student';
  const priKey   = priority || 'ai';

  const category = CATEGORY_TEXT[priKey] || CATEGORY_TEXT.ai;
  const benefits = (BENEFITS[pathKey] || BENEFITS.student)[priKey] || BENEFITS.student.ai;
  const rankInfo = getRank(score, maxScore);
  const scrollTitle = PATH_TITLES[pathKey] || 'Apprentice of the Hidden Academy';

  return {
    path,
    priority,
    category,
    benefits,
    rank:        rankInfo.rank,
    rankTitle:   rankInfo.title,
    rankEmoji:   rankInfo.emoji,
    scrollTitle,
    checklist: [
      'Read the full name: Core Ultra, not Core.',
      'Find the NPU TOPS number on the tag.',
      'Ask which AI features run on-device.',
    ],
    cta:      THEME.claims.scrollCTA,
    footnote: 'Features vary by chip, laptop and software.',
    footer:   THEME.game.footer,
  };
}

export default buildRecommendation;
