// ============================================================
//  CHAKRA CORE – stage-clear.js
//  Unified Mission Complete Screen with:
//  - "MISSION COMPLETE" in gold brush display type
//  - 3 animated glowing ninja stars
//  - Rewards-style panel showing chakra score & accuracy stats
//  - Shinobi lesson card (min 20px)
//  - Glossy seal buttons: Next Mission & Skip with ripples & audio
// ============================================================

import { audio } from '../core/audio.js';
import { shake } from '../core/fx.js';

export class MissionCompleteOverlay {
  /**
   * @param {object} opts
   * @param {string} opts.stageNum - e.g. "STAGE 1"
   * @param {string} opts.stageTitle - e.g. "SHADOW CLONE DEFENSE"
   * @param {number} opts.score - e.g. 90
   * @param {number} opts.stars - 1, 2, or 3
   * @param {Array<{label: string, val: string, color?: string}>} opts.stats
   * @param {string} opts.lessonQuote - e.g. "Three engines, three jobs. An AI PC shares the work."
   * @param {string} opts.lessonBody - e.g. "CPU for quick reflex tasks..."
   * @param {function} opts.onNext - callback when Next Mission is tapped
   * @param {function} opts.onSkip - callback when Skip is tapped
   */
  constructor(opts) {
    this.opts = opts;
    this.container = null;
    this._createDOM();

    audio.playTaiko();
    audio.playVictoryBeat();
    shake.trigger(10, 0.45);
  }

  _createDOM() {
    this.container = document.createElement('div');
    this.container.className = 'mission-complete-overlay';
    this.container.setAttribute('role', 'dialog');
    this.container.setAttribute('aria-modal', 'true');
    this.container.setAttribute('aria-label', `Mission Complete: ${this.opts.stageTitle}`);

    const starCount = Math.max(1, Math.min(3, this.opts.stars || 3));
    let starsHTML = '';
    for (let i = 0; i < 3; i++) {
      const isLit = i < starCount;
      starsHTML += `<span class="mission-star" style="${isLit ? '' : 'filter: grayscale(1) opacity(0.35);'}">${isLit ? '⭐' : '☆'}</span>`;
    }

    let statsHTML = '';
    (this.opts.stats || []).forEach(st => {
      statsHTML += `
        <div class="rewards-stat-col">
          <span class="stat-lbl">${st.label}</span>
          <span class="stat-val" style="${st.color ? `color:${st.color};` : ''}">${st.val}</span>
        </div>
      `;
    });

    this.container.innerHTML = `
      <div class="mission-complete-card">
        <!-- "MISSION COMPLETE" in gold brush display type -->
        <h1 class="mission-complete-title">MISSION COMPLETE</h1>
        <div class="mission-stage-badge">${this.opts.stageNum}: ${this.opts.stageTitle}</div>

        <!-- 3 Animated Glowing Stars -->
        <div class="mission-stars-row" aria-label="${starCount} out of 3 stars achieved">
          ${starsHTML}
        </div>

        <!-- Rewards-style Panel Showing Chakra Score -->
        <div class="mission-rewards-panel">
          <div class="rewards-score-header">CHAKRA ENERGY HARVESTED</div>
          <div class="rewards-score-val">⚡ ${this.opts.score} PTS</div>
          <div class="rewards-stats-grid">
            ${statsHTML}
          </div>
        </div>

        <!-- Shinobi Lesson Card (Min 20px) -->
        <div class="mission-lesson-card">
          <div class="lesson-tag">SHINOBI LESSON:</div>
          <div class="lesson-quote">“${this.opts.lessonQuote}”</div>
          <p class="lesson-body">${this.opts.lessonBody}</p>
        </div>

        <!-- Next Mission / Skip Buttons -->
        <div class="stage-clear-actions">
          <button id="mission-next-btn" class="seal-btn">
            NEXT MISSION ➔
          </button>
          <button id="mission-skip-btn" class="seal-btn secondary">
            SKIP ⏩
          </button>
        </div>
      </div>
    `;

    document.getElementById('app').appendChild(this.container);

    // Attach button listeners with click sound and press ripple
    const nextBtn = this.container.querySelector('#mission-next-btn');
    const skipBtn = this.container.querySelector('#mission-skip-btn');

    [nextBtn, skipBtn].forEach(btn => {
      if (!btn) return;
      btn.addEventListener('pointerdown', e => {
        audio.playSealStamp();
        const rect = btn.getBoundingClientRect();
        const rip = document.createElement('span');
        rip.className = 'ripple';
        const size = Math.max(rect.width, rect.height);
        rip.style.cssText = `
          width:${size}px; height:${size}px;
          left:${e.clientX - rect.left - size/2}px;
          top:${e.clientY - rect.top - size/2}px;
        `;
        btn.appendChild(rip);
        rip.addEventListener('animationend', () => rip.remove());
      });
    });

    nextBtn?.addEventListener('click', () => this.dismiss(this.opts.onNext));
    skipBtn?.addEventListener('click', () => this.dismiss(this.opts.onSkip || this.opts.onNext));
  }

  dismiss(callback) {
    if (this._dismissed) return;
    this._dismissed = true;
    audio.playKunaiWhoosh();

    if (this.container) {
      this.container.style.opacity = '0';
      this.container.style.transition = 'opacity 0.25s ease-out';
    }

    setTimeout(() => {
      this.destroy();
      callback?.();
    }, 260);
  }

  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
