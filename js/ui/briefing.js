// ============================================================
//  CHAKRA CORE – briefing.js
//  Realistic paper scroll with wooden rollers, ink calligraphy header,
//  a wax-seal stamp and soft drop shadow, opening with smooth animation.
//  Text sizes: body min 20 px, headings 32 px and up.
// ============================================================

import { audio } from '../core/audio.js';

export class BriefingScroll {
  /**
   * @param {object} opts
   * @param {string} opts.stageNum - e.g. "STAGE 1"
   * @param {string} opts.title    - e.g. "Shadow Clone Defense"
   * @param {string} opts.goal     - e.g. "Route falling tasks to the right processor clone."
   * @param {string} opts.rule     - e.g. "CPU = Quick Reflexes | GPU = Visual Power | NPU = AI Stamina"
   * @param {string} opts.tip      - e.g. "Tip: The NPU burns less chakra over long tasks!"
   * @param {function} opts.onStart - callback when dismissed
   */
  constructor(opts) {
    this.opts = opts;
    this.duration = 6.0;
    this.elapsed = 0;
    this.done = false;

    this._createDOM();
    audio.playScrollUnroll();
  }

  _createDOM() {
    document.querySelectorAll('#briefing-wrap').forEach(el => el.remove());

    this.wrap = document.createElement('div');
    this.wrap.id = 'briefing-wrap';
    this.wrap.setAttribute('role', 'dialog');
    this.wrap.setAttribute('aria-label', `${this.opts.stageNum}: ${this.opts.title}`);
    this.wrap.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-modal);
      background: rgba(10, 6, 22, 0.88); backdrop-filter: blur(8px);
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
      padding: max(env(safe-area-inset-top), 14px) clamp(10px, 3vw, 20px) max(env(safe-area-inset-bottom), 14px);
      overflow-y: auto; box-sizing: border-box; animation: fadeIn 0.3s ease-out;
    `;

    // Realistic scroll container with wooden rollers and parchment
    this.scroll = document.createElement('div');
    this.scroll.className = 'briefing-scroll-shell';
    this.scroll.style.margin = 'max(env(safe-area-inset-top, 0px) + 50px, 60px) auto 20px auto';

    this.scroll.innerHTML = `
      <!-- Top Wooden Roller with Gold Caps -->
      <div class="scroll-roller top" aria-hidden="true"></div>

      <!-- Realistic Parchment Paper Body with Wax Seal -->
      <div class="scroll-parchment">
        <!-- Crimson Wax-Seal Stamp with Spiral-Wave Emblem -->
        <div class="scroll-wax-seal" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="14" stroke="#FFF" stroke-width="1.5" stroke-dasharray="2 2" opacity="0.8"/>
            <path d="M16,8 Q22,12 16,16 Q10,20 16,24" stroke="#FFE27A" stroke-width="2" stroke-linecap="round"/>
            <path d="M8,16 Q12,10 16,16 Q20,22 24,16" stroke="#FFE27A" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="16" cy="16" r="2.5" fill="#FFF"/>
          </svg>
        </div>

        <div style="font-family: var(--font-ui); font-size: 20px; font-weight: 800; color: #8B4513; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 4px; padding-right: 56px;">
          📜 MISSION BRIEFING • ${this.opts.stageNum}
        </div>

        <!-- Ink Calligraphy Header (32px and up) -->
        <h2 class="ink-calligraphy-header">
          ${this.opts.title}
        </h2>

        <div class="scroll-divider-line" aria-hidden="true"></div>
        
        <!-- Goal: Body min 20px -->
        <p style="font-family: var(--font-ui); font-size: clamp(20px, 4.8vw, 24px); font-weight: 800; color: #110B05; margin-bottom: 14px; line-height: 1.3;">
          ${this.opts.goal}
        </p>

        <!-- Rule Container: Body min 20px -->
        <div style="background: rgba(139, 69, 19, 0.08); border: 2px solid rgba(139,69,19,0.35); padding: 12px 16px; border-radius: 8px; font-family: var(--font-ui); font-size: clamp(20px, 4.5vw, 22px); font-weight: 800; color: #1F150C; margin-bottom: 14px; line-height: 1.35;">
          ${this.opts.rule}
        </div>

        <div style="font-family: var(--font-ui); font-size: 20px; color: #5A3515; font-style: italic; margin-bottom: 20px; line-height: 1.3; font-weight: 700;">
          💡 ${this.opts.tip}
        </div>

        <!-- Start Button: Glossy Seal Button with Orange Glow -->
        <div style="display: flex; gap: 12px; justify-content: center; align-items: center;">
          <button id="briefing-start-btn" class="seal-btn" style="padding: 14px 34px; min-height: 56px; font-size: 22px;">
            START TRIAL ⚔️
          </button>
        </div>

        <!-- Timer Bar at Bottom of Parchment -->
        <div id="briefing-timer-bar" style="position: absolute; bottom: 0; left: 0; height: 6px; background: linear-gradient(90deg, #FF7A18, #F5B83D); width: 100%;"></div>
      </div>

      <!-- Bottom Wooden Roller with Gold Caps -->
      <div class="scroll-roller bottom" aria-hidden="true"></div>
    `;

    // Skip button in top right (min 20px, 48px touch target)
    this.skipBtn = document.createElement('button');
    this.skipBtn.innerHTML = 'SKIP ⏩';
    this.skipBtn.style.cssText = `
      position: absolute; top: max(env(safe-area-inset-top), 16px); right: max(env(safe-area-inset-right), 16px);
      background: rgba(16, 9, 28, 0.94); border: 2px solid rgba(245, 184, 61, 0.85);
      color: #FFFDF8; font-family: var(--font-ui); font-size: 20px; font-weight: 800;
      padding: 10px 24px; border-radius: var(--radius-pill); cursor: pointer;
      box-shadow: 0 4px 16px rgba(0,0,0,0.7), 0 0 12px rgba(255,122,24,0.4);
      min-height: 48px; backdrop-filter: blur(8px);
      transition: transform 0.15s ease, box-shadow 0.2s ease;
    `;
    this.skipBtn.addEventListener('pointerdown', () => audio.playTick());
    this.skipBtn.addEventListener('click', () => this.dismiss());

    this.wrap.appendChild(this.scroll);
    this.wrap.appendChild(this.skipBtn);
    document.getElementById('app').appendChild(this.wrap);

    const startBtn = this.scroll.querySelector('#briefing-start-btn');
    startBtn?.addEventListener('pointerdown', e => {
      audio.playSealStamp();
      const rect = startBtn.getBoundingClientRect();
      const rip = document.createElement('span');
      rip.className = 'ripple';
      const size = Math.max(rect.width, rect.height);
      rip.style.cssText = `
        width:${size}px; height:${size}px;
        left:${e.clientX - rect.left - size/2}px;
        top:${e.clientY - rect.top - size/2}px;
      `;
      startBtn.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove());
    });
    startBtn?.addEventListener('click', () => this.dismiss());
  }

  update(dt) {
    if (this.done) return;
    this.elapsed += dt;
    const progress = Math.min(this.elapsed / this.duration, 1);
    const bar = this.wrap?.querySelector('#briefing-timer-bar');
    if (bar) bar.style.width = `${(1 - progress) * 100}%`;

    if (this.elapsed >= this.duration) {
      this.dismiss();
    }
  }

  dismiss() {
    if (this.done) return;
    this.done = true;
    audio.playKunaiWhoosh();

    if (this.scroll) {
      this.scroll.style.transform = 'translateY(60px) scale(0.9)';
      this.scroll.style.opacity = '0';
      this.scroll.style.transition = 'transform 0.28s ease, opacity 0.25s ease';
    }
    if (this.wrap) {
      this.wrap.style.opacity = '0';
      this.wrap.style.transition = 'opacity 0.25s';
    }

    setTimeout(() => {
      this.destroy();
      this.opts.onStart?.();
    }, 280);
  }

  destroy() {
    if (this.wrap && this.wrap.parentNode) {
      this.wrap.parentNode.removeChild(this.wrap);
    }
  }
}
export default BriefingScroll;
