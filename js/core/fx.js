// ============================================================
//  CHAKRA CORE – fx.js
//  Particle system, screen shake, transitions:
//  - Kunai slash (diagonal cut splits screen, halves slide apart)
//  - Leaf swirl wipe
//  - Lightning flash
// ============================================================

import { perf } from './perf.js';
import { audio } from './audio.js';

/* ---------- Particle Pool ---------- */
class Particle {
  constructor () { this.reset(); }
  reset () {
    this.x = this.y = this.vx = this.vy = this.life = this.maxLife = 0;
    this.r = this.g = this.b = 255;
    this.alpha = 1;
    this.size  = 4;
    this.alive = false;
  }
}

class ParticleSystem {
  constructor (capacity = 200) {
    this._pool   = Array.from({ length: capacity }, () => new Particle());
    this._active = new Set();
  }

  _acquire () {
    for (const p of this._pool) {
      if (!p.alive) return p;
    }
    return null;
  }

  emit (opts) {
    const cap   = perf.particleCap(80, 40, 12);
    const count = Math.min(opts.count ?? 10, cap - this._active.size);
    for (let i = 0; i < count; i++) {
      const p = this._acquire();
      if (!p) break;
      p.alive   = true;
      p.x       = opts.x;
      p.y       = opts.y;
      const angle = Math.random() * Math.PI * 2;
      const spd   = (opts.speed ?? 60) + Math.random() * (opts.spread ?? 40);
      p.vx      = Math.cos(angle) * spd + (opts.vx ?? 0);
      p.vy      = Math.sin(angle) * spd + (opts.vy ?? 0);
      p.life    = 0;
      p.maxLife = (opts.life ?? 0.8) + Math.random() * 0.2;
      p.size    = (opts.size ?? 4) + Math.random() * 2;
      p.r       = opts.r ?? 56;
      p.g       = opts.g ?? 217;
      p.b       = opts.b ?? 255;
      this._active.add(p);
    }
  }

  update (dt) {
    for (const p of this._active) {
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.alive = false;
        this._active.delete(p);
        continue;
      }
      p.x  += p.vx * dt;
      p.y  += p.vy * dt;
      p.vy += 120 * dt;  // gravity
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  render (ctx) {
    for (const p of this._active) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle   = `rgb(${p.r},${p.g},${p.b})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  clear () {
    for (const p of this._active) { p.alive = false; }
    this._active.clear();
  }
}

/* ---------- Screen Shake ---------- */
class ScreenShake {
  constructor () {
    this._amount   = 0;
    this._duration = 0;
    this._elapsed  = 0;
  }

  trigger (amount = 8, duration = 0.3) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this._amount   = amount;
    this._duration = duration;
    this._elapsed  = 0;
  }

  update (dt) {
    if (this._elapsed >= this._duration) return;
    this._elapsed += dt;
  }

  apply (ctx) {
    if (this._elapsed >= this._duration) return;
    const t  = this._elapsed / this._duration;
    const a  = this._amount * (1 - t);
    const dx = (Math.random() - 0.5) * a * 2;
    const dy = (Math.random() - 0.5) * a * 2;
    ctx.translate(dx, dy);
  }
}

/* ---------- Kunai Slash Transition (splits screen diagonally) ---------- */
export function kunaiSlashTransition (durationMs = 600) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return Promise.resolve();
  }

  return new Promise(resolve => {
    audio.playKunaiWhoosh();
    audio.playKunaiTink();

    const overlay = document.createElement('div');
    overlay.id = 'kunai-slash-overlay';
    overlay.style.cssText = `
      position: absolute; inset: 0; pointer-events: none; z-index: var(--z-overlay);
      overflow: hidden;
    `;

    // Top-left half
    const half1 = document.createElement('div');
    half1.style.cssText = `
      position: absolute; inset: 0; background: #0A0E1F;
      clip-path: polygon(0 0, 100% 0, 0 100%);
      transform: translate(0, 0);
      transition: transform ${durationMs * 0.7}ms cubic-bezier(0.25, 1, 0.5, 1);
    `;

    // Bottom-right half
    const half2 = document.createElement('div');
    half2.style.cssText = `
      position: absolute; inset: 0; background: #0A0E1F;
      clip-path: polygon(100% 0, 100% 100%, 0 100%);
      transform: translate(0, 0);
      transition: transform ${durationMs * 0.7}ms cubic-bezier(0.25, 1, 0.5, 1);
    `;

    // Slash line
    const slash = document.createElement('div');
    slash.style.cssText = `
      position: absolute; top: -50%; left: -50%; width: 200%; height: 4px;
      background: #FFFFFF; box-shadow: 0 0 12px #38D9FF;
      transform: rotate(45deg); opacity: 1; transition: opacity 0.2s;
    `;

    overlay.appendChild(half1);
    overlay.appendChild(half2);
    overlay.appendChild(slash);
    document.getElementById('app').appendChild(overlay);

    requestAnimationFrame(() => {
      half1.style.transform = 'translate(-30%, -30%)';
      half2.style.transform = 'translate(30%, 30%)';
      slash.style.opacity = '0';
    });

    setTimeout(() => {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      resolve();
    }, durationMs);
  });
}

/* ---------- Leaf Swirl Wipe Transition ---------- */
export function leafSwirlWipe (durationMs = 650) {
  return new Promise(resolve => {
    audio.playLeafSwirl();
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: absolute; inset: 0; pointer-events: none; z-index: var(--z-overlay);
      background: radial-gradient(circle, rgba(107,142,35,0.4) 0%, rgba(10,14,31,0.95) 70%);
      opacity: 0; transition: opacity ${durationMs * 0.5}ms;
    `;
    document.getElementById('app').appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
    });

    setTimeout(() => {
      overlay.style.opacity = '0';
      setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        resolve();
      }, durationMs * 0.5);
    }, durationMs * 0.5);
  });
}

export function lightningFlash (ctx, w, h, duration = 0.15) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  return new Promise(resolve => {
    const start = performance.now();
    const tick = (ts) => {
      const t = Math.min((ts - start) / (duration * 1000), 1);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- Red-sky Flash (Stage 3 to Boss, under 900ms) ---------- */
export function redSkyFlash (durationMs = 600) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  return new Promise(resolve => {
    audio.playCrowCall();
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: absolute; inset: 0; pointer-events: none; z-index: var(--z-overlay);
      background: radial-gradient(circle, rgba(230,57,70,0.85) 0%, rgba(10,14,31,0.95) 75%);
      opacity: 0; transition: opacity ${durationMs * 0.4}ms ease-out;
    `;
    document.getElementById('app').appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
    });

    setTimeout(() => {
      overlay.style.opacity = '0';
      overlay.style.transition = `opacity ${durationMs * 0.6}ms ease-in`;
      setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        resolve();
      }, durationMs * 0.6);
    }, durationMs * 0.4);
  });
}

/* ---------- White Flash with Smoke (Boss to Scroll of Destiny, under 900ms) ---------- */
export function whiteFlashSmoke (durationMs = 700) {
  return new Promise(resolve => {
    audio.playSmokePuff();
    audio.playTaiko();
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: absolute; inset: 0; pointer-events: none; z-index: var(--z-overlay);
      background: #FFFFFF; opacity: 0;
      transition: opacity ${durationMs * 0.3}ms ease-out;
    `;
    document.getElementById('app').appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.style.opacity = '0.95';
    });

    setTimeout(() => {
      overlay.style.background = 'radial-gradient(circle, rgba(200,200,200,0.6) 0%, rgba(10,14,31,0.9) 75%)';
      overlay.style.opacity = '0';
      overlay.style.transition = `opacity ${durationMs * 0.7}ms ease-in`;
      setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        resolve();
      }, durationMs * 0.7);
    }, durationMs * 0.3);
  });
}

export const particles = new ParticleSystem(300);
export const shake     = new ScreenShake();
export default { particles, shake, kunaiSlashTransition, leafSwirlWipe, lightningFlash, redSkyFlash, whiteFlashSmoke };
