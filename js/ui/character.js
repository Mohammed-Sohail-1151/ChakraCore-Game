// ============================================================
//  CHAKRA CORE – character.js
//  Original Layered SVG Shinobi Characters (Cinematic Anime Style)
//
//  ORIGINAL CHARACTERS:
//  - Ren (nar): Apprentice Shinobi. Spiky dark amber-brown hair,
//    teal headband with original spiral-wave emblem, orange-and-teal
//    shinobi tunic, determined amber eyes, orange rim lighting.
//  - Master Jin (kak): Lightning Sensei. Swept silver-grey hair,
//    slate-charcoal vest with teal high collar, cyan spark aura.
//  - Master Kyo (shi): Tactical Mentor. High topknot bun, dark hair,
//    jade-and-charcoal vest, golden scroll talisman, amber rim light.
//  - Ryuto (sas): Arc Prodigy. Sleek dark indigo swept hair, cobalt &
//    black tunic with silver clasp and crimson cord sash, electric sparks.
//
//  ANIMATIONS & POSES:
//  - Idle: rhythmic breathing/bobbing + periodic eye blinking
//  - Seal: Hand-seal pose with glowing chakra aura & particles
//  - Flinch: Recoil posture with anime sweatdrop bead on incorrect action
//  - Attached paper-scroll speech bubble with metal-and-paper frame
// ============================================================

import { audio } from '../core/audio.js';
import { getLine } from '../data/voice.js';
import { THEME } from '../config.js';

export class ShinobiCharacter {
  /**
   * @param {Object} opts
   * @param {'nar'|'kak'|'shi'|'sas'} opts.charId
   * @param {HTMLElement} [opts.container]
   * @param {'bottom-left'|'bottom-right'|'top-left'|'top-right'} [opts.position]
   * @param {number} [opts.scale]
   * @param {boolean} [opts.showBubble]
   */
  constructor (opts = {}) {
    this.charId     = opts.charId || 'nar';
    this.position   = opts.position || 'bottom-left';
    this.scale      = opts.scale || 1.0;
    this.container  = opts.container || document.getElementById('dom-overlay') || document.body;
    this.pose       = 'idle'; // 'idle' | 'seal' | 'flinch'
    this.isBlinking = false;
    this._poseTimer = null;
    this._blinkTimer = null;
    this._bubbleTimer = null;

    this._createDOM();
    this._startBlinkLoop();
  }

  _createDOM () {
    this.wrap = document.createElement('div');
    this.wrap.className = `shinobi-char-wrap shinobi-${this.charId} pos-${this.position}`;
    this.wrap.style.cssText = `
      position: absolute; pointer-events: none; z-index: var(--z-hud);
      display: flex; flex-direction: column; align-items: center;
      transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;

    this._applyPosition();

    // Paper-scroll speech bubble with dark ink-cloud and metal-and-paper frame
    this.bubble = document.createElement('div');
    this.bubble.className = 'shinobi-speech-bubble';
    this.bubble.style.cssText = `
      position: relative; opacity: 0; pointer-events: auto;
      background: linear-gradient(180deg, rgba(26, 16, 44, 0.94), rgba(15, 10, 26, 0.98));
      border: 1.5px solid rgba(245, 184, 61, 0.6);
      border-radius: 8px;
      padding: 10px 16px; margin-bottom: 8px; max-width: min(85vw, 300px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.7), inset 0 0 14px rgba(255, 122, 24, 0.15);
      color: #F2E6C9; font-size: 14px; font-weight: 700; line-height: 1.4;
      transform: translateY(6px); transition: all 0.25s ease-out;
      backdrop-filter: blur(8px);
    `;
    this.wrap.appendChild(this.bubble);

    // SVG Character Frame with rim-light filter
    this.svgContainer = document.createElement('div');
    this.svgContainer.className = 'shinobi-avatar-body';
    this.svgContainer.style.cssText = `
      width: ${Math.round(110 * this.scale)}px;
      height: ${Math.round(125 * this.scale)}px;
      filter: drop-shadow(0 6px 14px rgba(0,0,0,0.7)) drop-shadow(0 0 8px rgba(255,122,24,0.3));
      animation: shinobiIdleBob 2.6s ease-in-out infinite;
      position: relative;
    `;

    this.svgContainer.innerHTML = this._generateSVG();
    this.wrap.appendChild(this.svgContainer);
    this.container.appendChild(this.wrap);
  }

  _applyPosition () {
    const s = this.wrap.style;
    s.left = s.right = s.top = s.bottom = 'auto';

    switch (this.position) {
      case 'bottom-left':
        s.bottom = 'max(8px, env(safe-area-inset-bottom, 8px))';
        s.left = 'max(8px, env(safe-area-inset-left, 8px))';
        break;
      case 'bottom-right':
        s.bottom = 'max(8px, env(safe-area-inset-bottom, 8px))';
        s.right = 'max(8px, env(safe-area-inset-right, 8px))';
        break;
      case 'top-left':
        s.top = '62px';
        s.left = 'max(8px, env(safe-area-inset-left, 8px))';
        break;
      case 'top-right':
        s.top = '62px';
        s.right = 'max(8px, env(safe-area-inset-right, 8px))';
        break;
    }
  }

  _startBlinkLoop () {
    const scheduleNext = () => {
      const delay = 2500 + Math.random() * 3000;
      this._blinkTimer = setTimeout(() => {
        this.isBlinking = true;
        this._updateEyes();
        setTimeout(() => {
          this.isBlinking = false;
          this._updateEyes();
          scheduleNext();
        }, 160);
      }, delay);
    };
    scheduleNext();
  }

  _updateEyes () {
    const eyeOpen = this.wrap.querySelector('.char-eyes-open');
    const eyeClosed = this.wrap.querySelector('.char-eyes-closed');
    if (eyeOpen && eyeClosed) {
      eyeOpen.style.display = this.isBlinking ? 'none' : 'block';
      eyeClosed.style.display = this.isBlinking ? 'block' : 'none';
    }
  }

  setPose (pose, durationMs = 0) {
    this.pose = pose;
    clearTimeout(this._poseTimer);

    const sealPose = this.wrap.querySelector('.pose-seal');
    const flinchPose = this.wrap.querySelector('.pose-flinch');
    const idlePose = this.wrap.querySelector('.pose-idle');
    const sweatdrop = this.wrap.querySelector('.char-sweatdrop');
    const aura = this.wrap.querySelector('.char-chakra-aura');

    if (idlePose) idlePose.style.display = pose === 'idle' ? 'block' : 'none';
    if (sealPose) sealPose.style.display = pose === 'seal' ? 'block' : 'none';
    if (flinchPose) flinchPose.style.display = pose === 'flinch' ? 'block' : 'none';
    if (sweatdrop) sweatdrop.style.display = pose === 'flinch' ? 'block' : 'none';
    if (aura) aura.style.display = pose === 'seal' ? 'block' : 'none';

    if (pose === 'flinch') {
      this.svgContainer.style.transform = 'translateY(4px) rotate(-6deg)';
      setTimeout(() => { this.svgContainer.style.transform = ''; }, 300);
    } else if (pose === 'seal') {
      this.svgContainer.style.transform = 'translateY(-4px) scale(1.05)';
      setTimeout(() => { this.svgContainer.style.transform = ''; }, 300);
    }

    if (durationMs > 0 && pose !== 'idle') {
      this._poseTimer = setTimeout(() => {
        this.setPose('idle');
      }, durationMs);
    }
  }

  say (idOrText, durationMs = 3500) {
    const found = getLine(idOrText);
    const line = found ? found.line : idOrText;
    const name = found ? found.name : this._getCharName();

    audio.speak(idOrText, this.charId);

    this.bubble.innerHTML = `
      <div style="font-size: 11px; font-weight: 800; color: ${this._getClanColor()}; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
        <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:${this._getClanColor()}; box-shadow:0 0 6px ${this._getClanColor()};"></span>
        ${name}
      </div>
      <div>${line}</div>
      <div style="position: absolute; bottom: -8px; left: 24px; width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 8px solid rgba(245, 184, 61, 0.6);"></div>
    `;

    this.bubble.style.opacity = '1';
    this.bubble.style.transform = 'translateY(0)';

    clearTimeout(this._bubbleTimer);
    this._bubbleTimer = setTimeout(() => {
      this.bubble.style.opacity = '0';
      this.bubble.style.transform = 'translateY(6px)';
    }, durationMs);
  }

  _getCharName () {
    const c = THEME.characters[this.charId];
    return c ? c.name : 'Naruto';
  }

  _getClanColor () {
    const c = THEME.characters[this.charId];
    return c ? c.color : '#FF7A18';
  }

  _generateSVG () {
    switch (this.charId) {
      case 'kak': return this._svgSensei();
      case 'shi': return this._svgMentor();
      case 'sas': return this._svgRival();
      default:    return this._svgApprentice();
    }
  }

  /* ------------------------------------------------------------
     1. REN – ORIGINAL APPRENTICE HERO
     Orange-and-teal shinobi outfit, spiky dark amber hair,
     headband with original spiral-wave emblem, orange rim light.
     NO leaf symbol, NO whisker marks.
     ------------------------------------------------------------ */
  _svgApprentice () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Orange Chakra Aura (visible in seal pose) -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#FF7A18" stroke-width="4" opacity="0.8" style="display:none; filter: drop-shadow(0 0 12px #FF7A18);" />

        <!-- Tunic: Orange core with Deep Teal side panels -->
        <g id="hero-body">
          <path d="M22,125 C22,96 34,88 55,88 C76,88 88,96 88,125 Z" fill="#FF7A18" stroke="#CC5500" stroke-width="2"/>
          <!-- Teal shoulder / chest trim -->
          <path d="M22,125 C24,104 36,94 44,92 L36,125 Z" fill="#00A896"/>
          <path d="M88,125 C86,104 74,94 66,92 L74,125 Z" fill="#00A896"/>
          <!-- High dark-charcoal shinobi collar -->
          <path d="M38,82 Q55,92 72,82 L76,72 Q55,78 34,72 Z" fill="#1C1826" stroke="#2D1F38" stroke-width="1.5"/>
          <!-- Orange rim highlight on shoulder -->
          <path d="M84,94 C88,104 88,118 88,125" stroke="#FFA733" stroke-width="2" fill="none"/>
        </g>

        <!-- Head / Skin Base -->
        <path d="M34,46 Q55,82 76,46 Q76,28 55,28 Q34,28 34,46 Z" fill="#FCD8B8" stroke="#E0B088" stroke-width="1.5"/>
        <circle cx="33" cy="48" r="5" fill="#FCD8B8"/>
        <circle cx="77" cy="48" r="5" fill="#FCD8B8"/>

        <!-- Eyes (Determined amber-orange anime eyes) -->
        <g class="char-eyes-open">
          <ellipse cx="45" cy="45" rx="5" ry="5.5" fill="#FFFFFF" stroke="#333" stroke-width="1"/>
          <circle cx="45" cy="45" r="3.2" fill="#FF7A18"/>
          <circle cx="46" cy="44" r="1.2" fill="#FFFFFF"/>
          <ellipse cx="65" cy="45" rx="5" ry="5.5" fill="#FFFFFF" stroke="#333" stroke-width="1"/>
          <circle cx="65" cy="45" r="3.2" fill="#FF7A18"/>
          <circle cx="66" cy="44" r="1.2" fill="#FFFFFF"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <path d="M40,46 Q45,41 50,46" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
          <path d="M60,46 Q65,41 70,46" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Confident anime mouth -->
        <path d="M48,64 Q55,69 62,64" fill="none" stroke="#883311" stroke-width="1.8" stroke-linecap="round"/>

        <!-- Headband: Teal Cloth with Silver Plate -->
        <rect x="28" y="27" width="54" height="15" rx="3" fill="#00A896"/>
        <rect x="41" y="29" width="28" height="11" rx="2" fill="#E2E7ED" stroke="#9AA6B5" stroke-width="1"/>
        <!-- Rivets -->
        <circle cx="43" cy="34.5" r="0.9" fill="#556070"/>
        <circle cx="67" cy="34.5" r="0.9" fill="#556070"/>

        <!-- ORIGINAL SPIRAL-WAVE EMBLEM (3 fluid curling wave curves) -->
        <g stroke="#1A4055" stroke-width="1.2" fill="none">
          <circle cx="55" cy="34.5" r="3.5"/>
          <path d="M53,33.5 Q55,31.5 56.5,33.5 Q58,35.5 55,36.5"/>
        </g>

        <!-- Spiky Windswept Dark Amber-Brown Hair with Orange Highlights -->
        <path d="M26,30 L15,16 L28,20 L22,4 L40,16 L54,1 L66,16 L84,4 L80,20 L95,16 L82,30 Z" fill="#3D2314" stroke="#221208" stroke-width="2"/>
        <!-- Orange rim highlight on hair -->
        <path d="M66,16 L84,4 L80,20 L95,16 L82,30" stroke="#FF9E3B" stroke-width="2" fill="none"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#FF7A18" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#FF7A18" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Hand Seal Pose -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 51,90" stroke="#FF7A18" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 59,90" stroke="#FF7A18" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="88" r="8" fill="#FCD8B8" stroke="#CC5500" stroke-width="1.5"/>
          <line x1="55" y1="80" x2="55" y2="92" stroke="#CC5500" stroke-width="2"/>
        </g>

        <!-- Arms: Flinch Pose -->
        <g class="pose-flinch" style="display:none;">
          <path d="M26,104 Q22,86 32,80" stroke="#FF7A18" stroke-width="9" stroke-linecap="round"/>
          <path d="M84,104 Q88,86 78,80" stroke="#FF7A18" stroke-width="9" stroke-linecap="round"/>
        </g>

        <!-- Sweatdrop -->
        <path class="char-sweatdrop" d="M78,28 Q83,38 78,42 Q73,38 78,28 Z" fill="#38D9FF" opacity="0.9" style="display:none;"/>
      </svg>
    `;
  }

  /* ------------------------------------------------------------
     2. MASTER JIN – LIGHTNING SENSEI
     Swept storm-grey hair, slate-charcoal vest with dark teal collar,
     cyan sparks aura, calm observant gaze, orange rim light.
     ------------------------------------------------------------ */
  _svgSensei () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Cyan Lightning Aura -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#38D9FF" stroke-width="4" opacity="0.75" style="display:none; filter: drop-shadow(0 0 12px #38D9FF);" />

        <!-- Slate-Charcoal Shinobi Battle Vest -->
        <g id="jin-body">
          <path d="M22,125 C22,96 34,86 55,86 C76,86 88,96 88,125 Z" fill="#2E3842" stroke="#1D242B" stroke-width="2"/>
          <!-- Teal Collar -->
          <path d="M40,78 Q55,86 70,78 L72,70 Q55,76 38,70 Z" fill="#1A3D40"/>
          <!-- Vest utility clasp -->
          <rect x="52" y="96" width="6" height="14" rx="1.5" fill="#38D9FF"/>
          <!-- Orange rim on right shoulder -->
          <path d="M84,94 C88,104 88,118 88,125" stroke="#FFA733" stroke-width="2" fill="none"/>
        </g>

        <!-- Head / Skin Base -->
        <path d="M34,44 Q55,78 76,44 Q76,28 55,28 Q34,28 34,44 Z" fill="#F8D4B4"/>

        <!-- High ninja collar partially shielding neck -->
        <path d="M36,54 Q55,80 74,54 L76,70 Q55,82 34,70 Z" fill="#1A2430" stroke="#101820" stroke-width="1.5"/>

        <!-- Perceptive Sharp Eyes -->
        <g class="char-eyes-open">
          <path d="M42,42 Q48,39 54,43" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="48" cy="44" r="2.4" fill="#38D9FF"/>
          <path d="M56,43 Q62,39 68,42" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="62" cy="44" r="2.4" fill="#38D9FF"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <path d="M42,44 Q48,47 54,44" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
          <path d="M56,44 Q62,47 68,44" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Storm Headband with Lightning Emblem -->
        <rect x="28" y="27" width="54" height="15" rx="3" fill="#1C2636"/>
        <rect x="40" y="29" width="30" height="11" rx="2" fill="#CBD3DC" stroke="#828C98" stroke-width="1"/>
        <path d="M53,32 L56,35 L54,37 L57,37" stroke="#0071C5" stroke-width="1.2" fill="none"/>

        <!-- Swept Silver-Grey Hair -->
        <path d="M30,32 L20,18 L32,22 L30,6 L48,16 L62,2 L76,14 L94,8 L84,24 L96,28 L78,35 Z" fill="#B0B9C6" stroke="#8A95A5" stroke-width="2"/>
        <!-- Orange rim highlight -->
        <path d="M76,14 L94,8 L84,24 L96,28 L78,35" stroke="#FFA733" stroke-width="2" fill="none"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Seal Pose with Lightning sparks -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 52,88" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 58,88" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="85" r="7" fill="#F8D4B4"/>
          <path d="M52,80 L55,85 L53,89 L57,87" stroke="#38D9FF" stroke-width="2" fill="none"/>
        </g>

        <!-- Arms: Flinch Pose -->
        <g class="pose-flinch" style="display:none;">
          <path d="M26,104 Q20,88 30,82" stroke="#1C2636" stroke-width="9" stroke-linecap="round"/>
          <path d="M84,104 Q90,88 80,82" stroke="#1C2636" stroke-width="9" stroke-linecap="round"/>
        </g>

        <!-- Sweatdrop -->
        <path class="char-sweatdrop" d="M82,24 Q87,34 82,38 Q77,34 82,24 Z" fill="#38D9FF" opacity="0.9" style="display:none;"/>
      </svg>
    `;
  }

  /* ------------------------------------------------------------
     3. MASTER KYO – TACTICAL MENTOR
     Topknot bun, jade-and-charcoal vest with talisman scroll,
     focused hazel eyes, warm amber rim lighting.
     ------------------------------------------------------------ */
  _svgMentor () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Golden Amber Chakra Aura -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#F5B83D" stroke-width="4" opacity="0.75" style="display:none; filter: drop-shadow(0 0 12px #F5B83D);" />

        <!-- Jade-and-Charcoal Vest & Undershirt -->
        <g id="kyo-body">
          <path d="M22,125 C22,96 34,88 55,88 C76,88 88,96 88,125 Z" fill="#2E4A35" stroke="#1C3021" stroke-width="2"/>
          <path d="M42,88 Q55,98 68,88 L68,125 L42,125 Z" fill="#4B5663"/>
          <!-- Scroll Talisman tucked in vest -->
          <rect x="36" y="98" width="10" height="20" rx="2" fill="#F2E6C9" stroke="#8B5A2B" stroke-width="1"/>
          <!-- Orange rim on right shoulder -->
          <path d="M84,94 C88,104 88,118 88,125" stroke="#FFA733" stroke-width="2" fill="none"/>
        </g>

        <!-- Head / Skin Base -->
        <path d="M34,44 Q55,78 76,44 Q76,28 55,28 Q34,28 34,44 Z" fill="#F8D6B6" stroke="#DFB592" stroke-width="1.5"/>

        <!-- Silver Stud Earrings -->
        <circle cx="32" cy="52" r="2.2" fill="#C5CCD4" stroke="#7A8490" stroke-width="0.8"/>
        <circle cx="78" cy="52" r="2.2" fill="#C5CCD4" stroke="#7A8490" stroke-width="0.8"/>

        <!-- Intelligent Hazel Eyes -->
        <g class="char-eyes-open">
          <path d="M40,43 Q46,40 52,43" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="46" cy="44.5" r="2.4" fill="#8B7340"/>
          <circle cx="47" cy="44" r="0.8" fill="#FFF"/>
          <path d="M58,43 Q64,40 70,43" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="64" cy="44.5" r="2.4" fill="#8B7340"/>
          <circle cx="65" cy="44" r="0.8" fill="#FFF"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <path d="M40,45 Q46,42 52,45" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
          <path d="M58,45 Q64,42 70,45" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Subtle smirk mouth -->
        <path d="M50,62 Q56,66 62,62" fill="none" stroke="#883311" stroke-width="1.6" stroke-linecap="round"/>

        <!-- High Spiky Topknot Bun Gathered with Gold Cord -->
        <path d="M55,24 L48,2 L55,8 L62,0 L65,10 L75,4 L68,18 L76,22 Z" fill="#1C1B20" stroke="#0D0C10" stroke-width="1.8"/>
        <rect x="51" y="20" width="10" height="5" rx="1.5" fill="#F5B83D"/>
        <!-- Hair Base -->
        <path d="M32,32 Q55,20 78,32 Q78,40 55,30 Q32,40 32,32 Z" fill="#1C1B20"/>
        <path d="M68,18 L76,22 L78,32" stroke="#FFA733" stroke-width="1.8" fill="none"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#4B5663" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#4B5663" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Tactical Clasp Pose -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 51,90" stroke="#4B5663" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 59,90" stroke="#4B5663" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="88" r="7" fill="#F8D6B6"/>
          <circle cx="55" cy="88" r="3" fill="#F5B83D"/>
        </g>

        <!-- Arms: Flinch Pose -->
        <g class="pose-flinch" style="display:none;">
          <path d="M26,104 Q20,86 34,80" stroke="#4B5663" stroke-width="9" stroke-linecap="round"/>
          <path d="M84,104 Q88,86 76,80" stroke="#4B5663" stroke-width="9" stroke-linecap="round"/>
        </g>

        <!-- Sweatdrop -->
        <path class="char-sweatdrop" d="M78,28 Q83,38 78,42 Q73,38 78,28 Z" fill="#38D9FF" opacity="0.9" style="display:none;"/>
      </svg>
    `;
  }

  /* ------------------------------------------------------------
     4. RYUTO – ARC PRODIGY
     Sleek dark indigo hair, popped collar cobalt & black tunic,
     silver clasp buckle, crimson cord sash, electric sparks.
     ------------------------------------------------------------ */
  _svgRival () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Crimson/Cyan Arc Aura -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#E63946" stroke-width="4" opacity="0.75" style="display:none; filter: drop-shadow(0 0 12px #E63946);" />

        <!-- High Stand Collar Cobalt & Black Tunic -->
        <g id="ryuto-body">
          <path d="M22,125 C22,96 34,88 55,88 C76,88 88,96 88,125 Z" fill="#1A2238" stroke="#101524" stroke-width="2"/>
          <!-- Crimson Sash Cord -->
          <path d="M30,116 L80,116" stroke="#E63946" stroke-width="3"/>
          <!-- High Stand Collar Wings -->
          <path d="M30,88 L34,68 L48,78 L44,92 Z" fill="#0071C5" stroke="#004D85" stroke-width="1.5"/>
          <path d="M80,88 L76,68 L62,78 L66,92 Z" fill="#0071C5" stroke="#004D85" stroke-width="1.5"/>
          <!-- Orange rim on right shoulder -->
          <path d="M84,94 C88,104 88,118 88,125" stroke="#FFA733" stroke-width="2" fill="none"/>
        </g>

        <!-- Head / Pale Skin Base -->
        <path d="M34,44 Q55,78 76,44 Q76,28 55,28 Q34,28 34,44 Z" fill="#FDF0E4" stroke="#E4C8B2" stroke-width="1.5"/>

        <!-- Intense Obsidian Anime Eyes -->
        <g class="char-eyes-open">
          <ellipse cx="44" cy="43" rx="5" ry="4.5" fill="#FFFFFF" stroke="#111" stroke-width="1"/>
          <circle cx="44" cy="43" r="2.8" fill="#181822"/>
          <circle cx="45" cy="42" r="0.8" fill="#FFF"/>

          <ellipse cx="66" cy="43" rx="5" ry="4.5" fill="#FFFFFF" stroke="#111" stroke-width="1"/>
          <circle cx="66" cy="43" r="2.8" fill="#181822"/>
          <circle cx="67" cy="42" r="0.8" fill="#FFF"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <line x1="39" y1="44" x2="49" y2="44" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <line x1="61" y1="44" x2="71" y2="44" stroke="#111" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Serious Straight Mouth -->
        <line x1="49" y1="62" x2="61" y2="62" stroke="#6B3E26" stroke-width="1.8" stroke-linecap="round"/>

        <!-- Sleek Indigo Swept Hair -->
        <path d="M26,34 L18,22 L30,24 L24,8 L40,16 L54,2 L68,16 L86,8 L80,24 L92,22 L84,34 L92,58 L82,54 L84,40 L55,24 L26,40 L28,54 L18,58 Z" fill="#1E2442" stroke="#101324" stroke-width="2"/>
        <!-- Orange rim highlight on right hair sweep -->
        <path d="M68,16 L86,8 L80,24 L92,22 L84,34 L92,58" stroke="#FFA733" stroke-width="2" fill="none"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#1A2238" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#1A2238" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Arc Lightning Hand Pose -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 51,90" stroke="#1A2238" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 59,90" stroke="#1A2238" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="88" r="7" fill="#FDF0E4"/>
          <!-- Electric sparks -->
          <path d="M51,84 L55,88 L52,94 L58,89" stroke="#E63946" stroke-width="2" fill="none"/>
        </g>

        <!-- Arms: Flinch Pose -->
        <g class="pose-flinch" style="display:none;">
          <path d="M26,104 Q22,86 32,80" stroke="#1A2238" stroke-width="9" stroke-linecap="round"/>
          <path d="M84,104 Q88,86 78,80" stroke="#1A2238" stroke-width="9" stroke-linecap="round"/>
        </g>

        <!-- Sweatdrop -->
        <path class="char-sweatdrop" d="M78,28 Q83,38 78,42 Q73,38 78,28 Z" fill="#38D9FF" opacity="0.9" style="display:none;"/>
      </svg>
    `;
  }

  destroy () {
    clearTimeout(this._poseTimer);
    clearTimeout(this._blinkTimer);
    clearTimeout(this._bubbleTimer);
    if (this.wrap && this.wrap.parentNode) {
      this.wrap.parentNode.removeChild(this.wrap);
    }
  }
}

export default ShinobiCharacter;
