// ============================================================
//  CHAKRA CORE – character.js
//  Section 8: Original Layered SVG Shinobi Characters
//
//  CHARACTERS:
//  - Naruto (nar): Spiky blond hair, headband, orange jacket, whisker marks
//  - Kakashi (kak): Silver sweeping hair, tilted headband, face mask, green vest
//  - Shikamaru (shi): Spiky ponytail, green flak vest, earring studs, tactical stance
//  - Sasuke (sas): Jet black raven hair, high popped collar, dark outfit, intense gaze
//
//  ANIMATIONS & POSES:
//  - Idle: rhythmic breathing/bobbing + periodic eye blinking
//  - Seal: Hand-seal pose (tiger seal) with glowing cyan/gold chakra aura
//  - Flinch: Recoil posture with anime sweatdrop bead on incorrect action
//  - Attached paper-scroll speech bubble
// ============================================================

import { audio } from '../core/audio.js';
import { getLine } from '../data/voice.js';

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

    // Paper-scroll speech bubble container
    this.bubble = document.createElement('div');
    this.bubble.className = 'shinobi-speech-bubble';
    this.bubble.style.cssText = `
      position: relative; opacity: 0; pointer-events: auto;
      background: linear-gradient(180deg, #FFFDF8, #F7EED8);
      border: 2px solid #8B5A2B; border-radius: 8px;
      padding: 8px 14px; margin-bottom: 6px; max-width: min(85vw, 280px);
      box-shadow: 0 4px 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(139,90,43,0.15);
      color: #1A0F07; font-size: 13px; font-weight: 700; line-height: 1.35;
      transform: translateY(6px); transition: all 0.25s ease-out;
    `;
    this.wrap.appendChild(this.bubble);

    // SVG Character Frame
    this.svgContainer = document.createElement('div');
    this.svgContainer.className = 'shinobi-avatar-body';
    this.svgContainer.style.cssText = `
      width: ${Math.round(110 * this.scale)}px;
      height: ${Math.round(125 * this.scale)}px;
      filter: drop-shadow(0 6px 12px rgba(0,0,0,0.6));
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

  /**
   * Set character pose: 'idle', 'seal' (correct hand-seal), 'flinch' (wrong)
   * @param {'idle'|'seal'|'flinch'} pose
   * @param {number} [durationMs]
   */
  setPose (pose, durationMs = 0) {
    this.pose = pose;
    clearTimeout(this._poseTimer);

    // Update body SVG layers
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

    // Flinch recoil animation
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

  /**
   * Speak a line with voice audio + paper speech bubble
   * @param {string} idOrText
   * @param {number} [durationMs]
   */
  say (idOrText, durationMs = 3500) {
    const found = getLine(idOrText);
    const line = found ? found.line : idOrText;
    const name = found ? found.name : this._getCharName();

    // Trigger audio & subtitles
    audio.speak(idOrText, this.charId);

    // Update speech bubble
    this.bubble.innerHTML = `
      <div style="font-size: 11px; font-weight: 800; color: ${this._getClanColor()}; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 2px;">
        ${name}
      </div>
      <div>${line}</div>
      <!-- Little scroll pin/arrow -->
      <div style="position: absolute; bottom: -8px; left: 24px; width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 8px solid #8B5A2B;"></div>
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
    switch (this.charId) {
      case 'kak': return 'Kakashi';
      case 'shi': return 'Shikamaru';
      case 'sas': return 'Sasuke';
      default: return 'Naruto';
    }
  }

  _getClanColor () {
    switch (this.charId) {
      case 'kak': return '#2ECC71';
      case 'shi': return '#8B5A2B';
      case 'sas': return '#0071C5';
      default: return '#FF7A18';
    }
  }

  _generateSVG () {
    switch (this.charId) {
      case 'kak': return this._svgKakashi();
      case 'shi': return this._svgShikamaru();
      case 'sas': return this._svgSasuke();
      default: return this._svgNaruto();
    }
  }

  /* ------------------------------------------------------------
     1. NARUTO SVG (Orange jacket, blond spiky hair, whiskered cheeks)
     ------------------------------------------------------------ */
  _svgNaruto () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Chakra Aura (visible in seal pose) -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#F5B83D" stroke-width="4" opacity="0.7" style="display:none; filter: drop-shadow(0 0 10px #F5B83D);" />

        <!-- Base Body / Orange Shinobi Jacket -->
        <g id="nar-body">
          <path d="M22,125 C22,96 34,88 55,88 C76,88 88,96 88,125 Z" fill="#FF7A18" stroke="#CC5500" stroke-width="2"/>
          <!-- Blue shoulder trims -->
          <path d="M22,125 C24,104 36,94 44,92 L36,125 Z" fill="#0071C5"/>
          <path d="M88,125 C86,104 74,94 66,92 L74,125 Z" fill="#0071C5"/>
          <!-- High white collar -->
          <path d="M38,82 Q55,94 72,82 L76,72 Q55,80 34,72 Z" fill="#FFFFFF" stroke="#D0D0D0" stroke-width="1.5"/>
        </g>

        <!-- Head / Skin Base -->
        <path d="M32,46 Q55,82 78,46 Q78,28 55,28 Q32,28 32,46 Z" fill="#FCD8B8" stroke="#E0B088" stroke-width="1.5"/>
        <!-- Ears -->
        <circle cx="31" cy="48" r="6" fill="#FCD8B8"/>
        <circle cx="79" cy="48" r="6" fill="#FCD8B8"/>

        <!-- Whiskers Marks on cheeks -->
        <g stroke="#995533" stroke-width="1.2" stroke-linecap="round">
          <line x1="36" y1="48" x2="44" y2="47"/>
          <line x1="35" y1="52" x2="43" y2="52"/>
          <line x1="37" y1="56" x2="45" y2="55"/>
          <line x1="74" y1="48" x2="66" y2="47"/>
          <line x1="75" y1="52" x2="67" y2="52"/>
          <line x1="73" y1="56" x2="65" y2="55"/>
        </g>

        <!-- Eyes (Open vs Closed) -->
        <g class="char-eyes-open">
          <ellipse cx="45" cy="45" rx="5" ry="6" fill="#FFFFFF" stroke="#333" stroke-width="1"/>
          <circle cx="45" cy="45" r="3" fill="#0099FF"/>
          <circle cx="46" cy="44" r="1" fill="#FFFFFF"/>
          <ellipse cx="65" cy="45" rx="5" ry="6" fill="#FFFFFF" stroke="#333" stroke-width="1"/>
          <circle cx="65" cy="45" r="3" fill="#0099FF"/>
          <circle cx="66" cy="44" r="1" fill="#FFFFFF"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <path d="M40,46 Q45,41 50,46" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
          <path d="M60,46 Q65,41 70,46" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Determined Mouth -->
        <path d="M48,64 Q55,70 62,64" fill="none" stroke="#883311" stroke-width="1.8" stroke-linecap="round"/>

        <!-- Headband / Forehead Protector -->
        <rect x="28" y="27" width="54" height="15" rx="3" fill="#1C2D4A"/>
        <rect x="41" y="29" width="28" height="11" rx="2" fill="#D8DDE4" stroke="#8A95A5" stroke-width="1"/>
        <!-- Spiral crest -->
        <circle cx="55" cy="34.5" r="3.2" fill="none" stroke="#333" stroke-width="1.2"/>
        <path d="M55,34.5 L59,38" stroke="#333" stroke-width="1.2"/>

        <!-- Spiky Blond Hair -->
        <path d="M26,30 L14,16 L28,20 L24,4 L42,16 L54,1 L66,16 L84,4 L80,20 L94,16 L82,30 Z" fill="#F5B83D" stroke="#D48806" stroke-width="2"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#FF7A18" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#FF7A18" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Hand Seal Pose (Tiger Seal) -->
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

        <!-- Sweatdrop for Flinch -->
        <path class="char-sweatdrop" d="M78,28 Q83,38 78,42 Q73,38 78,28 Z" fill="#38D9FF" opacity="0.9" style="display:none;"/>
      </svg>
    `;
  }

  /* ------------------------------------------------------------
     2. KAKASHI SVG (Silver swept hair, tilted headband, face mask)
     ------------------------------------------------------------ */
  _svgKakashi () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Chakra Aura -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#2ECC71" stroke-width="4" opacity="0.7" style="display:none; filter: drop-shadow(0 0 10px #2ECC71);" />

        <!-- Green Tactical Flak Jacket -->
        <g id="kak-body">
          <path d="M22,125 C22,96 34,86 55,86 C76,86 88,96 88,125 Z" fill="#4B6344" stroke="#2F4229" stroke-width="2"/>
          <!-- Neck Dark Navy Collar -->
          <path d="M40,78 Q55,86 70,78 L72,70 Q55,76 38,70 Z" fill="#1C2636"/>
          <!-- Vest pockets -->
          <rect x="36" y="98" width="14" height="16" rx="2" fill="#3B4F35" stroke="#273623" stroke-width="1"/>
          <rect x="60" y="98" width="14" height="16" rx="2" fill="#3B4F35" stroke="#273623" stroke-width="1"/>
        </g>

        <!-- Head / Skin Base -->
        <path d="M34,44 Q55,78 76,44 Q76,28 55,28 Q34,28 34,44 Z" fill="#F8D4B4"/>

        <!-- Face Mask covering lower face -->
        <path d="M36,46 Q55,78 74,46 L76,70 Q55,82 34,70 Z" fill="#202A3C" stroke="#121822" stroke-width="1.5"/>

        <!-- Right Eye (Relaxed, experienced gaze) -->
        <g class="char-eyes-open">
          <path d="M58,42 Q65,39 72,43" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="65" cy="44" r="2.4" fill="#222"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <path d="M58,44 Q65,47 72,44" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Headband Tilted over Left Eye -->
        <g transform="rotate(-8 55 34)">
          <rect x="28" y="27" width="54" height="15" rx="3" fill="#1C2636"/>
          <rect x="40" y="29" width="30" height="11" rx="2" fill="#CBD3DC" stroke="#828C98" stroke-width="1"/>
          <circle cx="55" cy="34.5" r="3.2" fill="none" stroke="#2B3440" stroke-width="1.2"/>
        </g>

        <!-- Silver Hair Swept to the Right -->
        <path d="M30,32 L20,18 L32,22 L30,6 L48,16 L62,2 L76,14 L94,8 L84,24 L96,28 L78,35 Z" fill="#D3D8DE" stroke="#A6AFB8" stroke-width="2"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Ninjutsu Seal Pose -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 52,88" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 58,88" stroke="#1C2636" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="85" r="7" fill="#F8D4B4"/>
          <line x1="55" y1="76" x2="55" y2="88" stroke="#111" stroke-width="2"/>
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
     3. SHIKAMARU SVG (High spiky ponytail, vest, earring studs)
     ------------------------------------------------------------ */
  _svgShikamaru () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Chakra Aura -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#F5B83D" stroke-width="4" opacity="0.7" style="display:none; filter: drop-shadow(0 0 10px #F5B83D);" />

        <!-- Green Flak Vest & Grey Undershirt -->
        <g id="shi-body">
          <path d="M22,125 C22,96 34,88 55,88 C76,88 88,96 88,125 Z" fill="#4B6344" stroke="#2F4229" stroke-width="2"/>
          <path d="M42,88 Q55,98 68,88 L68,125 L42,125 Z" fill="#757F8A"/>
        </g>

        <!-- Head / Skin Base -->
        <path d="M34,44 Q55,78 76,44 Q76,28 55,28 Q34,28 34,44 Z" fill="#F8D6B6" stroke="#DFB592" stroke-width="1.5"/>

        <!-- Silver Stud Earrings -->
        <circle cx="32" cy="52" r="2.2" fill="#C5CCD4" stroke="#7A8490" stroke-width="0.8"/>
        <circle cx="78" cy="52" r="2.2" fill="#C5CCD4" stroke="#7A8490" stroke-width="0.8"/>

        <!-- Eyes (Clever, half-lidded relaxed eyes) -->
        <g class="char-eyes-open">
          <path d="M40,43 Q46,40 52,43" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="46" cy="44.5" r="2.2" fill="#222"/>
          <path d="M58,43 Q64,40 70,43" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <circle cx="64" cy="44.5" r="2.2" fill="#222"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <path d="M40,45 Q46,42 52,45" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
          <path d="M58,45 Q64,42 70,45" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Smirk / Calm Mouth -->
        <path d="M50,62 Q56,66 62,62" fill="none" stroke="#883311" stroke-width="1.6" stroke-linecap="round"/>

        <!-- High Spiky Ponytail Gathered with Cord -->
        <path d="M55,24 L48,2 L55,8 L62,0 L65,10 L75,4 L68,18 L76,22 Z" fill="#1C1B20" stroke="#0D0C10" stroke-width="1.8"/>
        <!-- Hair Band Tie -->
        <rect x="51" y="20" width="10" height="5" rx="1.5" fill="#C0392B"/>
        <!-- Hair Base -->
        <path d="M32,32 Q55,20 78,32 Q78,40 55,30 Q32,40 32,32 Z" fill="#1C1B20"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#757F8A" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#757F8A" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Shadow Imitation Hand Clasp -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 51,90" stroke="#757F8A" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 59,90" stroke="#757F8A" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="88" r="7" fill="#F8D6B6"/>
          <circle cx="55" cy="88" r="3" fill="#1C1B20"/>
        </g>

        <!-- Arms: Flinch Pose ("What a drag...") -->
        <g class="pose-flinch" style="display:none;">
          <path d="M26,104 Q20,86 34,80" stroke="#757F8A" stroke-width="9" stroke-linecap="round"/>
          <path d="M84,104 Q88,86 76,80" stroke="#757F8A" stroke-width="9" stroke-linecap="round"/>
        </g>

        <!-- Sweatdrop -->
        <path class="char-sweatdrop" d="M78,28 Q83,38 78,42 Q73,38 78,28 Z" fill="#38D9FF" opacity="0.9" style="display:none;"/>
      </svg>
    `;
  }

  /* ------------------------------------------------------------
     4. SASUKE SVG (Raven spiky hair, popped collar, intense gaze)
     ------------------------------------------------------------ */
  _svgSasuke () {
    return `
      <svg viewBox="0 0 110 125" width="100%" height="100%">
        <!-- Chakra Aura -->
        <circle class="char-chakra-aura" cx="55" cy="65" r="50" fill="none" stroke="#0071C5" stroke-width="4" opacity="0.7" style="display:none; filter: drop-shadow(0 0 10px #0071C5);" />

        <!-- High Popped Collar & Navy Shirt -->
        <g id="sas-body">
          <path d="M22,125 C22,96 34,88 55,88 C76,88 88,96 88,125 Z" fill="#1D2A44" stroke="#121B2C" stroke-width="2"/>
          <!-- High Popped Collar Wings -->
          <path d="M30,88 L34,68 L48,78 L44,92 Z" fill="#FFFFFF" stroke="#CCD5E0" stroke-width="1.5"/>
          <path d="M80,88 L76,68 L62,78 L66,92 Z" fill="#FFFFFF" stroke="#CCD5E0" stroke-width="1.5"/>
        </g>

        <!-- Head / Pale Skin Base -->
        <path d="M34,44 Q55,78 76,44 Q76,28 55,28 Q34,28 34,44 Z" fill="#FDF0E4" stroke="#E4C8B2" stroke-width="1.5"/>

        <!-- Eyes (Focused, intense shinobi gaze) -->
        <g class="char-eyes-open">
          <ellipse cx="44" cy="43" rx="5" ry="4.5" fill="#FFFFFF" stroke="#111" stroke-width="1"/>
          <circle cx="44" cy="43" r="2.6" fill="#181822"/>
          <circle cx="45" cy="42" r="0.8" fill="#FFF"/>

          <ellipse cx="66" cy="43" rx="5" ry="4.5" fill="#FFFFFF" stroke="#111" stroke-width="1"/>
          <circle cx="66" cy="43" r="2.6" fill="#181822"/>
          <circle cx="67" cy="42" r="0.8" fill="#FFF"/>
        </g>
        <g class="char-eyes-closed" style="display:none;">
          <line x1="39" y1="44" x2="49" y2="44" stroke="#111" stroke-width="2" stroke-linecap="round"/>
          <line x1="61" y1="44" x2="71" y2="44" stroke="#111" stroke-width="2" stroke-linecap="round"/>
        </g>

        <!-- Serious Straight Mouth -->
        <line x1="49" y1="62" x2="61" y2="62" stroke="#6B3E26" stroke-width="1.8" stroke-linecap="round"/>

        <!-- Spiky Jet-Black Raven Hair Framing Face -->
        <path d="M26,34 L18,22 L30,24 L24,8 L40,16 L54,2 L68,16 L86,8 L80,24 L92,22 L84,34 L92,58 L82,54 L84,40 L55,24 L26,40 L28,54 L18,58 Z" fill="#151728" stroke="#0A0B14" stroke-width="2"/>

        <!-- Arms: Idle Pose -->
        <g class="pose-idle">
          <path d="M26,104 Q20,118 28,125" stroke="#1D2A44" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,104 Q90,118 82,125" stroke="#1D2A44" stroke-width="10" stroke-linecap="round"/>
        </g>

        <!-- Arms: Fire Style / Chidori Hand Seal -->
        <g class="pose-seal" style="display:none;">
          <path d="M26,106 Q40,94 51,90" stroke="#1D2A44" stroke-width="10" stroke-linecap="round"/>
          <path d="M84,106 Q70,94 59,90" stroke="#1D2A44" stroke-width="10" stroke-linecap="round"/>
          <circle cx="55" cy="88" r="7" fill="#FDF0E4"/>
          <!-- Chidori lightning sparks -->
          <path d="M51,84 L55,88 L52,94 L58,89" stroke="#38D9FF" stroke-width="2" fill="none"/>
        </g>

        <!-- Arms: Flinch Pose -->
        <g class="pose-flinch" style="display:none;">
          <path d="M26,104 Q22,86 32,80" stroke="#1D2A44" stroke-width="9" stroke-linecap="round"/>
          <path d="M84,104 Q88,86 78,80" stroke="#1D2A44" stroke-width="9" stroke-linecap="round"/>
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
