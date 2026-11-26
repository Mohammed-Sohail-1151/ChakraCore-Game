// ============================================================
//  CHAKRA CORE – intro.js
//  Section 4: 7-second Intro Cinematic
//  0.0s Black. Low taiko heartbeat pulses twice.
//  0.8s Lightning flash reveals forest silhouette + micro-shake.
//  1.4s Three kunai streak across & stick in frame with tink.
//  2.2s Ink-brush title paint: CHAKRA CORE.
//  3.4s Cyan/orange chakra ring burst, big taiko hit, particle scatter.
//  4.2s Tagline fades in: 'Looks can lie.'
//  5.0s Pulsing 'ENTER THE VILLAGE' button appears.
//  0.5s+ Skip button available.
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake, lightningFlash } from '../core/fx.js';
import { THEME, COLORS } from '../config.js';
import { showSubtitle } from '../main.js';

export class IntroCinematicScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.duration = 7.0;
    this.done = false;

    // Trigger flags for single-fire audio/FX beats
    this.beat1 = false;
    this.beat2 = false;
    this.beatLightning = false;
    this.beatKunai = [false, false, false];
    this.beatBurst = false;
    this.beatVoice = false;

    // Kunai trails & stick positions
    this.kunai = [
      { startX: -50, startY: 140, targetX: 0.18, targetY: 0.22, angle: 0.35, stuck: false, sparks: false },
      { startX: 1.2, startY: 260, targetX: 0.82, targetY: 0.28, angle: -2.8, stuck: false, sparks: false },
      { startX: -60, startY: 380, targetX: 0.35, targetY: 0.65, angle: 0.5, stuck: false, sparks: false }
    ];

    // UI elements created dynamically
    this._createDOM();
  }

  _createDOM() {
    this.overlay = document.createElement('div');
    this.overlay.id = 'intro-overlay';
    this.overlay.style.cssText = `
      position: absolute; inset: 0; pointer-events: none; z-index: var(--z-overlay);
      display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
      padding-bottom: clamp(40px, 10vh, 80px);
    `;

    // Skip button (visible from 0.5s)
    this.skipBtn = document.createElement('button');
    this.skipBtn.id = 'intro-skip-btn';
    this.skipBtn.innerHTML = 'SKIP ⏩';
    this.skipBtn.style.cssText = `
      position: absolute; top: 16px; right: 16px; pointer-events: auto;
      background: rgba(10, 14, 31, 0.7); border: 1px solid rgba(56, 217, 255, 0.5);
      color: #fff; font-family: var(--font-ui); font-size: 13px; font-weight: 700;
      padding: 6px 14px; border-radius: var(--radius-pill); cursor: pointer;
      opacity: 0; transition: opacity 0.3s;
    `;
    this.skipBtn.addEventListener('click', () => this._finish());

    // Enter village button (at 5.0s)
    this.enterBtn = document.createElement('button');
    this.enterBtn.className = 'seal-btn';
    this.enterBtn.innerHTML = `⛩️ ${THEME.game.cta}`;
    this.enterBtn.style.cssText = `
      pointer-events: auto; opacity: 0; transform: scale(0.9);
      transition: opacity 0.4s, transform 0.4s var(--ease-spring);
    `;
    this.enterBtn.addEventListener('click', () => this._finish());

    this.overlay.appendChild(this.skipBtn);
    this.overlay.appendChild(this.enterBtn);
    document.getElementById('app').appendChild(this.overlay);
  }

  update(dt) {
    this.t += dt;
    particles.update(dt);
    shake.update(dt);

    const w = engine.width;
    const h = engine.height;

    // 0.5s: Show skip button
    if (this.t >= 0.5 && this.skipBtn && this.skipBtn.style.opacity === '0') {
      this.skipBtn.style.opacity = '1';
    }

    // 0.0s - 0.4s: Taiko heartbeat
    if (this.t >= 0.05 && !this.beat1) {
      this.beat1 = true;
      audio.playTaiko();
    }
    if (this.t >= 0.4 && !this.beat2) {
      this.beat2 = true;
      audio.playTaiko();
    }

    // 0.8s: Lightning flash & micro-shake
    if (this.t >= 0.8 && !this.beatLightning) {
      this.beatLightning = true;
      audio.playLightningCrack();
      shake.trigger(10, 0.35);
    }

    // 1.4s+: Kunai streak across & stick
    const kunaiTimes = [1.4, 1.6, 1.8];
    kunaiTimes.forEach((kt, idx) => {
      if (this.t >= kt && !this.beatKunai[idx]) {
        this.beatKunai[idx] = true;
        audio.playKunaiWhoosh();
        setTimeout(() => {
          audio.playKunaiTink();
          const targetX = this.kunai[idx].targetX * w;
          const targetY = this.kunai[idx].targetY * h;
          this.kunai[idx].stuck = true;
          particles.emit({
            x: targetX, y: targetY,
            count: 14, speed: 70, spread: 40,
            r: 255, g: 200, b: 80, life: 0.4
          });
        }, 120);
      }
    });

    // 3.4s: Cyan/orange chakra ring burst & particle explosion
    if (this.t >= 3.4 && !this.beatBurst) {
      this.beatBurst = true;
      audio.playTaiko();
      shake.trigger(12, 0.4);
      particles.emit({
        x: w / 2, y: h * 0.42,
        count: 50, speed: 180, spread: 100,
        r: 56, g: 217, b: 255, life: 1.0, size: 5
      });
      particles.emit({
        x: w / 2, y: h * 0.42,
        count: 40, speed: 150, spread: 80,
        r: 255, g: 122, b: 24, life: 0.9, size: 4
      });
    }

    // 4.2s: Tagline voice hint
    if (this.t >= 4.2 && !this.beatVoice) {
      this.beatVoice = true;
      showSubtitle("Naruto: Ready to enter the village?");
      audio.speak("Hey! Ready to become a shinobi?", 'nar');
    }

    // 5.0s: Reveal Enter button
    if (this.t >= 5.0 && this.enterBtn && this.enterBtn.style.opacity === '0') {
      this.enterBtn.style.opacity = '1';
      this.enterBtn.style.transform = 'scale(1)';
    }

    // Auto complete if player doesn't click after 9s
    if (this.t >= 9.5 && !this.done) {
      this._finish();
    }
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    ctx.save();
    shake.apply(ctx);

    // 1. Background scene
    ctx.fillStyle = '#05070F';
    ctx.fillRect(0, 0, w, h);

    // Lightning illumination reveals forest silhouette (0.8s to 1.3s)
    if (this.t >= 0.8 && this.t < 1.35) {
      const flashAlpha = Math.max(0, 1 - (this.t - 0.8) / 0.55);
      ctx.fillStyle = `rgba(30, 45, 75, ${flashAlpha * 0.9})`;
      ctx.fillRect(0, 0, w, h);

      // Draw misty pine forest silhouette
      ctx.fillStyle = `rgba(5, 10, 20, ${flashAlpha})`;
      this._drawForestSilhouette(ctx, w, h);
    }

    // 2. Stuck Kunai in the frame
    this.kunai.forEach((k, idx) => {
      if (this.t >= 1.4 + idx * 0.2) {
        const kx = k.targetX * w;
        const ky = k.targetY * h;
        this._drawKunai(ctx, kx, ky, k.angle);
      }
    });

    // 3. Title: CHAKRA CORE (2.2s+)
    if (this.t >= 2.2) {
      const titleProgress = Math.min((this.t - 2.2) / 0.8, 1);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = Math.clamp ? Math.clamp(w * 0.11, 32, 64) : Math.min(Math.max(w * 0.11, 32), 64);
      ctx.font = `bold ${fontSize}px 'Permanent Marker', 'Rajdhani', sans-serif`;

      // Ink stroke bloom / glow
      const titleY = h * 0.42;
      ctx.shadowColor = COLORS.chakraCyan;
      ctx.shadowBlur = 25 * titleProgress;
      ctx.fillStyle = `rgba(56, 217, 255, ${titleProgress})`;
      ctx.fillText(THEME.game.title, w / 2, titleY);

      // Brush border line underneath
      ctx.strokeStyle = COLORS.flameOrange;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const lineLen = (w * 0.6) * titleProgress;
      ctx.moveTo(w / 2 - lineLen / 2, titleY + fontSize * 0.55);
      ctx.lineTo(w / 2 + lineLen / 2, titleY + fontSize * 0.55);
      ctx.stroke();

      ctx.restore();
    }

    // 4. Chakra ring shockwave burst (3.4s+)
    if (this.t >= 3.4) {
      const burstAge = this.t - 3.4;
      const ringRadius = burstAge * (w * 0.9);
      const ringAlpha = Math.max(0, 1 - burstAge / 1.2);

      if (ringAlpha > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.42, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 217, 255, ${ringAlpha})`;
        ctx.lineWidth = 6 * ringAlpha;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2, h * 0.42, ringRadius * 0.85, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 122, 24, ${ringAlpha * 0.8})`;
        ctx.lineWidth = 4 * ringAlpha;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Tagline: "Looks can lie." (4.2s+)
    if (this.t >= 4.2) {
      const tagAlpha = Math.min((this.t - 4.2) / 0.6, 1);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `700 clamp(16px, 4.5vw, 22px) 'Rajdhani', sans-serif`;
      ctx.fillStyle = `rgba(242, 230, 201, ${tagAlpha * 0.95})`; // scroll paper tone
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 8;
      ctx.fillText(`“${THEME.game.tagline}”`, w / 2, h * 0.53);
      ctx.restore();
    }

    // 6. Particles
    particles.render(ctx);

    ctx.restore();
  }

  _drawForestSilhouette(ctx, w, h) {
    const baseY = h * 0.85;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    for (let x = 0; x <= w; x += 30) {
      const treeH = 60 + Math.sin(x * 0.05) * 30 + (x % 20);
      ctx.lineTo(x + 15, baseY - treeH);
      ctx.lineTo(x + 30, baseY);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  _drawKunai(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Blade
    ctx.fillStyle = '#CCCCCC';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(6, -6);
    ctx.lineTo(2, 4);
    ctx.lineTo(-2, 4);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();

    // Central blade ridge
    ctx.strokeStyle = '#888888';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 4);
    ctx.stroke();

    // Handle wrap
    ctx.fillStyle = '#D9531E';
    ctx.fillRect(-2, 4, 4, 14);

    // Ring pommel
    ctx.strokeStyle = '#CCCCCC';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 22, 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  _finish() {
    if (this.done) return;
    this.done = true;
    audio.playSealStamp();
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
    this.onComplete?.();
  }

  exit() {
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
  }
}

export default IntroCinematicScene;
