// ============================================================
//  CHAKRA CORE – briefing.js
//  Section 3 & 7: Briefing Scroll Component
//  - Scroll drops from top with bounce and unrolls with paper sound
//  - Big, bold text (min 20px)
//  - 6-second timer with prominent START and SKIP buttons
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
    this.wrap = document.createElement('div');
    this.wrap.id = 'briefing-wrap';
    this.wrap.setAttribute('role', 'dialog');
    this.wrap.setAttribute('aria-label', `${this.opts.stageNum}: ${this.opts.title}`);
    this.wrap.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: rgba(10, 14, 31, 0.82); backdrop-filter: blur(5px);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: clamp(12px, 3vw, 24px); animation: fadeIn 0.3s ease-out;
    `;

    // Drop and unroll scroll container
    this.scroll = document.createElement('div');
    this.scroll.className = 'shinobi-scroll';
    this.scroll.style.cssText = `
      position: relative; width: 100%; max-width: 440px;
      background: #F2E6C9; color: #1A1A1A;
      border-radius: 12px; box-shadow: 0 16px 40px rgba(0,0,0,0.7), inset 0 0 45px rgba(180, 140, 80, 0.25);
      border-left: 12px solid #8B4513; border-right: 12px solid #8B4513;
      padding: clamp(18px, 4vw, 26px) clamp(16px, 4vw, 24px); text-align: center;
      transform: translateY(-90px) scale(0.9); opacity: 0;
      transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s;
    `;

    this.scroll.innerHTML = `
      <div style="font-size: 13px; font-weight: 800; color: #8B4513; letter-spacing: 0.16em; text-transform: uppercase; margin-bottom: 4px;">
        📜 MISSION BRIEFING • ${this.opts.stageNum}
      </div>
      <h2 style="font-family: var(--font-display); font-size: clamp(26px, 7vw, 34px); color: #0A0E1F; margin: 2px 0 10px 0; line-height: 1.15;">
        ${this.opts.title}
      </h2>
      <div style="width: 60px; height: 3px; background: #FF7A18; margin: 0 auto 14px auto; border-radius: 2px;"></div>
      
      <!-- 1 to 2 big lines (minimum 20px) -->
      <p style="font-size: clamp(20px, 5.2vw, 24px); font-weight: 800; color: #111; margin-bottom: 12px; line-height: 1.3;">
        ${this.opts.goal}
      </p>

      <div style="background: rgba(0,0,0,0.06); border: 1.5px solid rgba(139,90,43,0.3); padding: 12px 14px; border-radius: 8px; font-size: clamp(20px, 4.5vw, 22px); font-weight: 800; color: #1F150C; margin-bottom: 14px; line-height: 1.35;">
        ${this.opts.rule}
      </div>

      <div style="font-size: 16px; color: #5A3818; font-style: italic; margin-bottom: 18px; line-height: 1.3; font-weight: 700;">
        💡 ${this.opts.tip}
      </div>

      <div style="display: flex; gap: 12px; justify-content: center; align-items: center;">
        <button id="briefing-start-btn" class="seal-btn" style="padding: 14px 32px; min-height: 56px; font-size: 22px;">
          START TRIAL ⚔️
        </button>
      </div>
      <div id="briefing-timer-bar" style="position: absolute; bottom: 0; left: 0; height: 6px; background: linear-gradient(90deg, #FF7A18, #F5B83D); width: 100%; border-radius: 0 0 8px 8px;"></div>
    `;

    // Skip button in top right (min 20px, 48px touch target)
    this.skipBtn = document.createElement('button');
    this.skipBtn.innerHTML = 'SKIP ⏩';
    this.skipBtn.style.cssText = `
      position: absolute; top: clamp(14px, 3vh, 22px); right: clamp(14px, 3vw, 22px);
      background: rgba(16, 9, 28, 0.92); border: 2px solid rgba(245, 184, 61, 0.7);
      color: #fff; font-family: var(--font-ui); font-size: 20px; font-weight: 800;
      padding: 10px 22px; border-radius: var(--radius-pill); cursor: pointer;
      box-shadow: 0 4px 16px rgba(0,0,0,0.6), 0 0 10px rgba(255,122,24,0.35);
      min-height: 48px; backdrop-filter: blur(8px);
    `;
    this.skipBtn.addEventListener('click', () => this.dismiss());

    this.wrap.appendChild(this.scroll);
    this.wrap.appendChild(this.skipBtn);
    document.getElementById('app').appendChild(this.wrap);

    // Trigger drop animation
    requestAnimationFrame(() => {
      this.scroll.style.transform = 'translateY(0) scale(1)';
      this.scroll.style.opacity = '1';
    });

    this.scroll.querySelector('#briefing-start-btn')?.addEventListener('click', () => this.dismiss());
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
      this.scroll.style.transform = 'translateY(80px) scale(0.9)';
      this.scroll.style.opacity = '0';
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
