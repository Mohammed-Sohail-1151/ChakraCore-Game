// ============================================================
//  CHAKRA CORE – main.js
//  Boot sequence, scene manager, HUD wiring, batch transitions.
// ============================================================

import { engine }  from './core/engine.js';
import { audio }   from './core/audio.js';
import { perf }    from './core/perf.js';
import { particles, shake, kunaiSlashTransition, leafSwirlWipe, redSkyFlash, whiteFlashSmoke } from './core/fx.js';
import { THEME, COLORS, GAME } from './config.js';
import { IntroCinematicScene } from './ui/intro.js';
import { PathSelectScene } from './ui/path.js';
import { BriefingScroll } from './ui/briefing.js';
import { ShadowCloneDefenseStage } from './stages/clone.js';
import { SealedScrollSiegeStage } from './stages/scroll.js';
import { SharinganShelfHuntStage } from './stages/shelf.js';
import { BossStage } from './stages/boss.js';
import { ScrollOfDestinyScene } from './ui/result.js';

/* ---------- State ---------- */
export const state = {
  quickMode:     false,
  path:          'student',   // 'student'|'creator'|'gamer'|'professional'
  priority:      'ai',        // 'portability'|'creative'|'ai'|'gaming'|'budget'
  score:         0,
  maxScore:      300,
  stagesCleared: 0,
  audioReady:    false,
};

/* ---------- HUD elements ---------- */
let hudSeals    = [];
let chakraBar   = null;
let muteBtn     = null;
let voiceBtn    = null;
let pauseBtn    = null;
let subtitleBar = null;
let stageNumEl  = null;
let stageTitleEl= null;
let pauseModal  = null;

function initHUD () {
  hudSeals     = Array.from(document.querySelectorAll('.hud-seal'));
  chakraBar    = document.getElementById('chakra-bar');
  muteBtn      = document.getElementById('mute-btn');
  voiceBtn     = document.getElementById('voice-btn');
  pauseBtn     = document.getElementById('pause-btn');
  subtitleBar  = document.getElementById('subtitle-bar');
  stageNumEl   = document.getElementById('current-stage-num');
  stageTitleEl = document.getElementById('current-stage-title');
  pauseModal   = document.getElementById('pause-modal');

  // Pause seal button
  pauseBtn?.addEventListener('click', () => {
    audio.playTick();
    const paused = engine.togglePause();
    if (pauseModal) {
      pauseModal.classList.toggle('hidden', !paused);
    }
    pauseBtn.textContent = paused ? '▶️' : '⏸️';
    pauseBtn.title = paused ? 'Resume' : 'Pause';
  });

  // Pause modal buttons
  document.getElementById('pause-resume-btn')?.addEventListener('click', () => {
    audio.playSealStamp();
    engine.togglePause(false);
    pauseModal?.classList.add('hidden');
    if (pauseBtn) {
      pauseBtn.textContent = '⏸️';
      pauseBtn.title = 'Pause';
    }
  });

  document.getElementById('pause-restart-btn')?.addEventListener('click', () => {
    audio.playSealStamp();
    engine.togglePause(false);
    pauseModal?.classList.add('hidden');
    if (pauseBtn) {
      pauseBtn.textContent = '⏸️';
      pauseBtn.title = 'Pause';
    }
    state.score = 0;
    state.stagesCleared = 0;
    updateHUD(0, 0);
    startPathSelect();
  });

  muteBtn?.addEventListener('click', () => {
    const m = audio.toggleMute();
    muteBtn.textContent   = m ? '🔇' : '🔊';
    muteBtn.title         = m ? 'Unmute' : 'Mute';
    muteBtn.classList.toggle('muted', m);
    muteBtn.setAttribute('aria-pressed', String(m));
  });

  voiceBtn?.addEventListener('click', () => {
    audio.setVoice(!audio.voiceOn);
    voiceBtn.textContent = audio.voiceOn ? '🗣️' : '🚫';
    voiceBtn.setAttribute('aria-pressed', String(!audio.voiceOn));
  });

  window.addEventListener('chakra:subtitle', (e) => {
    if (e.detail?.text) {
      showSubtitle(e.detail.text, e.detail.duration || 3000);
    }
  });
}

export function setStageCounter (num, title) {
  if (stageNumEl) stageNumEl.textContent = String(num);
  if (stageTitleEl) stageTitleEl.textContent = title;
}

export function updateHUD (scoreRatio = 0, stagesCleared = 0) {
  if (chakraBar) chakraBar.style.width = `${Math.round(scoreRatio * 100)}%`;
  hudSeals.forEach((s, i) => s.classList.toggle('lit', i < stagesCleared));
}

export function showSubtitle (text, durationMs = 3000) {
  if (!subtitleBar) return;
  subtitleBar.textContent = text;
  subtitleBar.classList.add('show');
  clearTimeout(subtitleBar._hideTimer);
  subtitleBar._hideTimer = setTimeout(() => {
    subtitleBar.classList.remove('show');
  }, durationMs);
}

/* ---------- Seal button ripple ---------- */
function attachSealRipple (btn) {
  btn.addEventListener('pointerdown', e => {
    const rect = btn.getBoundingClientRect();
    const rip  = document.createElement('span');
    rip.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    rip.style.cssText = `
      width:${size}px;height:${size}px;
      left:${e.clientX - rect.left - size/2}px;
      top:${e.clientY - rect.top  - size/2}px;
    `;
    btn.appendChild(rip);
    rip.addEventListener('animationend', () => rip.remove());
    navigator.vibrate?.(15);
    audio.playTick();
  });
}
export function attachAllRipples () {
  document.querySelectorAll('.seal-btn').forEach(attachSealRipple);
}

/* ---------- Scene: Awaken ---------- */
function showAwakenScreen () {
  const el = document.getElementById('awaken-screen');
  el?.classList.remove('hidden');

  const btn = document.getElementById('awaken-btn');
  btn?.addEventListener('click', async () => {
    await audio.init();
    state.audioReady = true;
    el.style.opacity = '0';
    setTimeout(() => {
      el.classList.add('hidden');
      startIntro();
    }, 400);
  }, { once: true });

  document.getElementById('quick-mode-link')?.addEventListener('click', async () => {
    state.quickMode = true;
    await audio.init();
    state.audioReady = true;
    el.style.opacity = '0';
    setTimeout(() => {
      el.classList.add('hidden');
      startPathSelect();
    }, 300);
  }, { once: true });
}

/* ---------- Intro Cinematic ---------- */
function startIntro() {
  const intro = new IntroCinematicScene(() => {
    startPathSelect();
  });
  engine.replace(intro);
}

/* ---------- Path Selection ---------- */
function startPathSelect() {
  const pathScene = new PathSelectScene(() => {
    if (state.quickMode) {
      startStage1();
    } else {
      showBriefingStage1();
    }
  });
  engine.replace(pathScene);
}

/* ════════════════════════════════════════════════════════════
   STAGE 1: Shadow Clone Defense
   ════════════════════════════════════════════════════════════ */
function showBriefingStage1() {
  new BriefingScroll({
    stageNum: 'STAGE 1',
    title:    'Shadow Clone Defense',
    goal:     'Route falling task seals to the CPU, GPU, or NPU clone before they crash.',
    rule:     'CPU (Orange): Quick tasks • GPU (Blue): Heavy visuals • NPU (Violet): Sustained AI',
    tip:      'The NPU is built for steady, sustained AI at low power. Apps choose where work runs.',
    onStart: async () => {
      await kunaiSlashTransition(550);
      startStage1();
    }
  });
}

function startStage1() {
  setStageCounter(1, 'CLONE DEFENSE');
  audio.startMusic('forest');
  const stage1 = new ShadowCloneDefenseStage(async () => {
    await leafSwirlWipe(600);
    if (state.quickMode) {
      startStage2();
    } else {
      showBriefingStage2();
    }
  });
  engine.replace(stage1);
}

/* ════════════════════════════════════════════════════════════
   STAGE 2: Sealed Scroll Siege
   ════════════════════════════════════════════════════════════ */
function showBriefingStage2() {
  new BriefingScroll({
    stageNum: 'STAGE 2',
    title:    'Sealed Scroll Siege • Data Interceptor',
    goal:     'Intercept village data! Keep confidential documents on your AI PC — don\'t let them leak to internet servers!',
    rule:     '🔒 Private Intel ➔ LOCAL VAULT (Keeps data 100% on your laptop) • ☁️ Massive Tasks ➔ CLOUD TOWER (Internet server)',
    tip:      '⚡ Storm Alert: When Wi-Fi drops, Cloud AI dies! But your on-device AI keeps running offline.',
    onStart: async () => {
      await kunaiSlashTransition(550);
      startStage2();
    }
  });
}

function startStage2() {
  setStageCounter(2, 'SCROLL SIEGE');
  audio.startMusic('rooftops');
  const stage2 = new SealedScrollSiegeStage(async () => {
    await leafSwirlWipe(600);
    if (state.quickMode) {
      startStage3();
    } else {
      showBriefingStage3();
    }
  });
  engine.replace(stage2);
}

/* ════════════════════════════════════════════════════════════
   STAGE 3: Sharingan Shelf Hunt
   ════════════════════════════════════════════════════════════ */
function showBriefingStage3() {
  const needsGraphics = (state.path === 'creator' || state.path === 'gamer');
  const goalText = needsGraphics
    ? "Find 2 laptops with Core Ultra, NPU 40+ TOPS, and strong graphics."
    : "Find 2 laptops with Core Ultra and NPU 40+ TOPS.";

  new BriefingScroll({
    stageNum: 'STAGE 3',
    title:    'Sharingan Shelf Hunt',
    goal:     goalText,
    rule:     'Drag the crimson lens over laptop cards to reveal processor, NPU TOPS, and graphics. Tap to bag!',
    tip:      'Core Ultra is not the same as Core. Read the full name and find the TOPS number!',
    onStart: async () => {
      await kunaiSlashTransition(550);
      startStage3();
    }
  });
}

function startStage3() {
  setStageCounter(3, 'SHELF HUNT');
  audio.startMusic('forest');
  const stage3 = new SharinganShelfHuntStage(async () => {
    await redSkyFlash(650);
    if (state.quickMode) {
      startBossStage();
    } else {
      showBriefingBoss();
    }
  });
  engine.replace(stage3);
}

/* ════════════════════════════════════════════════════════════
   BOSS STAGE: Illusion of the Shiny Box
   ════════════════════════════════════════════════════════════ */
function showBriefingBoss() {
  new BriefingScroll({
    stageNum: 'BOSS STAGE',
    title:    'Illusion of the Shiny Box',
    goal:     'Hold anywhere (or the charge button) to charge the Chakra Sphere. Release in the green zone to strike!',
    rule:     'Land 3 precision strikes to shatter the giant shiny box illusion and reveal the true checklist.',
    tip:      'Madara: "Don\'t be dazzled by the flash. Break the illusion!"',
    onStart: async () => {
      await kunaiSlashTransition(550);
      startBossStage();
    }
  });
}

function startBossStage() {
  setStageCounter(4, 'BOSS TRIAL');
  audio.startMusic('boss');
  const boss = new BossStage(async () => {
    await whiteFlashSmoke(700);
    startScrollOfDestiny();
  });
  engine.replace(boss);
}

/* ════════════════════════════════════════════════════════════
   FINALE: Scroll of Destiny & Recommendations
   ════════════════════════════════════════════════════════════ */
function startScrollOfDestiny() {
  setStageCounter('★', 'DESTINY');
  updateHUD(1.0, 4);
  const destiny = new ScrollOfDestinyScene(() => {
    // Reset state on Play Again
    state.score = 0;
    state.stagesCleared = 0;
    updateHUD(0, 0);
    startPathSelect();
  });
  engine.replace(destiny);
}
window.__startScrollOfDestiny = startScrollOfDestiny;

/* ---------- Main init ---------- */
async function main () {
  const canvas = document.getElementById('game-canvas');
  engine.init(canvas);

  initHUD();
  attachAllRipples();
  showAwakenScreen();

  perf.detect().then(tier => {
    console.log('[CHAKRA CORE] Device tier detected:', tier);
  });
}

document.addEventListener('DOMContentLoaded', main);
