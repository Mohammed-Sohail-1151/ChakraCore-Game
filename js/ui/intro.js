// ============================================================
//  CHAKRA CORE – intro.js
//  Cinematic 9-Second Anime Intro Sequence (Skippable)
//
//  BEATS:
//  0.0s Black screen, low taiko heartbeat pulse.
//  0.8s Thunder flash reveals the cliff edge, huge moon, and lantern village.
//  1.2s-4.0s Slow camera push-in with parallax layers, drifting embers and
//       leaves, hero's headband ribbon fluttering in the wind.
//  3.2s-4.2s Three kunai streak across & stick in the frame with metal tinks.
//  4.6s Ink-brush title paint: gold 'CHAKRA CORE' with shockwave ring,
//       screen shake on big taiko hit.
//  6.0s Tagline fades in: 'Looks can lie.'
//  7.2s Glowing 'ENTER THE VILLAGE' seal button + Game Menu Panel:
//       Start, Quick Mode, Sound toggle.
//  0.4s+ Prominent 'SKIP ⏩' button available.
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake } from '../core/fx.js';
import { THEME, COLORS } from '../config.js';
import { showSubtitle, state } from '../main.js';
import { perf } from '../core/perf.js';

export class IntroCinematicScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.duration = 9.5;
    this.done = false;

    // Trigger flags for timed single-fire audio & FX
    this.beatTaiko1 = false;
    this.beatTaiko2 = false;
    this.beatLightning = false;
    this.beatKunai = [false, false, false];
    this.beatTitleHit = false;
    this.beatTagline = false;
    this.beatMenu = false;

    // Kunai streak and impact data
    this.kunai = [
      { startX: -60, startY: 130, targetX: 0.16, targetY: 0.20, angle: 0.38, stuck: false },
      { startX: 1.25, startY: 280, targetX: 0.84, targetY: 0.26, angle: -2.85, stuck: false },
      { startX: -70, startY: 420, targetX: 0.32, targetY: 0.72, angle: 0.48, stuck: false }
    ];

    // Drifting embers and leaves
    this.embers = Array.from({ length: 32 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0.04 + Math.random() * 0.08,
      vy: -(0.03 + Math.random() * 0.06),
      size: 2 + Math.random() * 3.5,
      alpha: 0.4 + Math.random() * 0.6,
      color: Math.random() > 0.4 ? '#FF7A18' : '#FFD700'
    }));

    this.leaves = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0.06 + Math.random() * 0.10,
      vy: 0.02 + Math.random() * 0.04,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 4,
      size: 5 + Math.random() * 5,
      color: Math.random() > 0.5 ? '#E63946' : '#8B5A2B'
    }));

    // Preload key art background
    this.keyArtImg = new Image();
    this.keyArtLoaded = false;
    this.keyArtImg.src = 'assets/art/intro_keyart.webp';
    this.keyArtImg.onload = () => { this.keyArtLoaded = true; };

    // Dynamic UI Overlay
    this._createDOM();
  }

  _createDOM() {
    this.overlay = document.createElement('div');
    this.overlay.id = 'intro-overlay';
    this.overlay.style.cssText = `
      position: absolute; inset: 0; pointer-events: none; z-index: var(--z-overlay);
      display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
      padding-bottom: clamp(30px, 6vh, 60px);
    `;

    // Skip button (visible from 0.4s)
    this.skipBtn = document.createElement('button');
    this.skipBtn.id = 'intro-skip-btn';
    this.skipBtn.innerHTML = 'SKIP ⏩';
    this.skipBtn.setAttribute('aria-label', 'Skip intro');
    this.skipBtn.style.cssText = `
      position: absolute; top: max(16px, env(safe-area-inset-top, 16px));
      right: max(16px, env(safe-area-inset-right, 16px)); pointer-events: auto;
      background: rgba(10, 14, 31, 0.85); border: 2px solid rgba(245, 184, 61, 0.7);
      color: #FFFFFF; font-family: var(--font-ui); font-size: 20px; font-weight: 700;
      padding: 10px 22px; border-radius: var(--radius-pill); cursor: pointer;
      opacity: 0; transition: opacity 0.3s, transform 0.2s, background 0.2s;
      min-height: 48px; min-width: 100px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.6), 0 0 10px rgba(255,122,24,0.3);
      backdrop-filter: blur(8px);
    `;
    this.skipBtn.addEventListener('click', () => this._finish());
    this.overlay.appendChild(this.skipBtn);

    // Main Menu Panel (Appears at 7.2s)
    this.menuPanel = document.createElement('div');
    this.menuPanel.id = 'intro-menu-panel';
    this.menuPanel.style.cssText = `
      pointer-events: auto; opacity: 0; transform: translateY(20px) scale(0.96);
      transition: opacity 0.6s var(--ease-out-quart), transform 0.6s var(--ease-spring);
      display: flex; flex-direction: column; align-items: center; gap: 14px;
      width: min(92vw, 420px); padding: 18px 24px;
      background: linear-gradient(180deg, rgba(26, 14, 44, 0.92), rgba(12, 7, 22, 0.96));
      border: 2px solid rgba(245, 184, 61, 0.65);
      border-radius: var(--radius-lg);
      box-shadow: 0 12px 35px rgba(0,0,0,0.8), inset 0 0 20px rgba(255, 122, 24, 0.2);
      backdrop-filter: blur(12px);
    `;

    // 1. Primary CTA: ENTER THE VILLAGE
    this.enterBtn = document.createElement('button');
    this.enterBtn.className = 'seal-btn orange-glow';
    this.enterBtn.innerHTML = `⛩️ ${THEME.game.cta}`;
    this.enterBtn.style.cssText = `
      width: 100%; font-size: 22px; padding: 16px 28px; min-height: 56px;
      box-shadow: 0 0 25px rgba(255, 122, 24, 0.6), inset 0 0 12px rgba(255, 255, 255, 0.3);
    `;
    this.enterBtn.addEventListener('click', () => this._finish());
    this.menuPanel.appendChild(this.enterBtn);

    // 2. Button Row: Quick Mode & Sound
    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display: flex; gap: 12px; width: 100%;';

    this.quickBtn = document.createElement('button');
    this.quickBtn.className = 'seal-btn secondary';
    this.quickBtn.innerHTML = '⚡ Quick Mode';
    this.quickBtn.title = 'Skip briefings and jump into action';
    this.quickBtn.style.cssText = 'flex: 1; font-size: 18px; min-height: 48px; padding: 10px 14px;';
    this.quickBtn.addEventListener('click', () => {
      state.quickMode = true;
      this._finish();
    });

    this.soundBtn = document.createElement('button');
    this.soundBtn.className = 'seal-btn secondary';
    this.soundBtn.innerHTML = audio.muted ? '🔇 Sound: Off' : '🔊 Sound: On';
    this.soundBtn.style.cssText = 'flex: 1; font-size: 18px; min-height: 48px; padding: 10px 14px;';
    this.soundBtn.addEventListener('click', () => {
      const m = audio.toggleMute();
      this.soundBtn.innerHTML = m ? '🔇 Sound: Off' : '🔊 Sound: On';
    });

    btnRow.appendChild(this.quickBtn);
    btnRow.appendChild(this.soundBtn);
    this.menuPanel.appendChild(btnRow);

    this.overlay.appendChild(this.menuPanel);
    document.getElementById('app').appendChild(this.overlay);
  }

  update(dt) {
    this.t += dt;
    particles.update(dt);
    shake.update(dt);

    const w = engine.width;
    const h = engine.height;

    // Move drifting embers & leaves
    this.embers.forEach(e => {
      e.x = (e.x + e.vx * dt) % 1;
      e.y += e.vy * dt;
      if (e.y < 0) { e.y = 1; e.x = Math.random(); }
    });
    this.leaves.forEach(l => {
      l.x = (l.x + l.vx * dt) % 1;
      l.y = (l.y + l.vy * dt) % 1;
      l.rot += l.vrot * dt;
    });

    // 0.4s: Show skip button
    if (this.t >= 0.4 && this.skipBtn && this.skipBtn.style.opacity === '0') {
      this.skipBtn.style.opacity = '1';
    }

    // 0.1s - 0.5s: Low Taiko Heartbeats
    if (this.t >= 0.1 && !this.beatTaiko1) {
      this.beatTaiko1 = true;
      audio.playTaiko();
    }
    if (this.t >= 0.5 && !this.beatTaiko2) {
      this.beatTaiko2 = true;
      audio.playTaiko();
    }

    // 0.8s: Thunder flash & screen shake
    if (this.t >= 0.8 && !this.beatLightning) {
      this.beatLightning = true;
      audio.playLightningCrack();
      shake.trigger(14, 0.45);
    }

    // 3.2s+: Kunai streak across & stick in frame
    const kunaiTimes = [3.2, 3.5, 3.8];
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
            count: 16, speed: 85, spread: 50,
            r: 255, g: 215, b: 80, life: 0.5
          });
        }, 110);
      }
    });

    // 4.6s: Gold ink-brush title paint + Big Taiko hit + shockwave ring
    if (this.t >= 4.6 && !this.beatTitleHit) {
      this.beatTitleHit = true;
      audio.playTaiko();
      shake.trigger(16, 0.5);
      particles.emit({
        x: w / 2, y: h * 0.38,
        count: 45, speed: 170, spread: 90,
        r: 245, g: 184, b: 61, life: 1.1, size: 5
      });
      particles.emit({
        x: w / 2, y: h * 0.38,
        count: 35, speed: 140, spread: 70,
        r: 255, g: 122, b: 24, life: 0.9, size: 4
      });
    }

    // 6.0s: Tagline voice line
    if (this.t >= 6.0 && !this.beatTagline) {
      this.beatTagline = true;
      showSubtitle(`${THEME.characters.nar.name}: "${THEME.game.tagline}"`);
      audio.speak(THEME.game.tagline, 'nar');
    }

    // 7.2s: Reveal Main Menu Panel
    if (this.t >= 7.2 && !this.beatMenu) {
      this.beatMenu = true;
      if (this.menuPanel) {
        this.menuPanel.style.opacity = '1';
        this.menuPanel.style.transform = 'translateY(0) scale(1)';
      }
    }
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    ctx.save();
    shake.apply(ctx);

    // 1. Black screen before 0.8s
    if (this.t < 0.8) {
      ctx.fillStyle = '#06040A';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      return;
    }

    // 2. Camera Push-In Parallax Scaling (from 1.0 at 0.8s up to 1.12 at 7.0s)
    const zoomProgress = Math.min(Math.max((this.t - 0.8) / 6.2, 0), 1);
    const zoom = 1.0 + zoomProgress * 0.12;

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // 3. Render Background Key Art
    if (this.keyArtLoaded && !perf.isLite) {
      // Draw 16:9 key art fitted to canvas
      const imgAspect = this.keyArtImg.width / this.keyArtImg.height;
      const canvasAspect = w / h;
      let drawW, drawH, drawX, drawY;
      if (canvasAspect > imgAspect) {
        drawW = w;
        drawH = w / imgAspect;
        drawX = 0;
        drawY = (h - drawH) / 2;
      } else {
        drawH = h;
        drawW = h * imgAspect;
        drawX = (w - drawW) / 2;
        drawY = 0;
      }
      ctx.drawImage(this.keyArtImg, drawX, drawY, drawW, drawH);
    } else {
      // Procedural Anime Dusk Sky & Luminous Moon
      this._drawProceduralSky(ctx, w, h);
    }

    // 4. Thunder Flash Illumination overlay (0.8s to 1.35s)
    if (this.t >= 0.8 && this.t < 1.35) {
      const flashAlpha = Math.max(0, 1 - (this.t - 0.8) / 0.55);
      ctx.fillStyle = `rgba(220, 230, 255, ${flashAlpha * 0.85})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 5. Hero Headband Ribbon Flutter in the Wind
    this._drawHeadbandRibbon(ctx, w, h);

    // 6. Drifting Glowing Embers & Falling Leaves
    this._drawDriftingEmbersAndLeaves(ctx, w, h);

    ctx.restore(); // Undo camera push-in for static frame elements

    // 7. Stuck Kunai in the frame with metal reflection
    this.kunai.forEach((k, idx) => {
      if (this.t >= 3.2 + idx * 0.3) {
        const kx = k.targetX * w;
        const ky = k.targetY * h;
        this._drawKunai(ctx, kx, ky, k.angle);
      }
    });

    // 8. Shockwave Ring Burst on Taiko Hit (4.6s+)
    if (this.t >= 4.6) {
      const burstAge = this.t - 4.6;
      const ringRadius = burstAge * (w * 0.85);
      const ringAlpha = Math.max(0, 1 - burstAge / 1.3);

      if (ringAlpha > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.38, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(245, 184, 61, ${ringAlpha})`;
        ctx.lineWidth = 6 * ringAlpha;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2, h * 0.38, ringRadius * 0.82, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 122, 24, ${ringAlpha * 0.85})`;
        ctx.lineWidth = 4 * ringAlpha;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 9. Gold Brush-Stroke Title: CHAKRA CORE (4.6s+)
    if (this.t >= 4.6) {
      const titleProgress = Math.min((this.t - 4.6) / 0.7, 1);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = Math.min(Math.max(w * 0.12, 36), 72);
      ctx.font = `bold ${fontSize}px 'Permanent Marker', 'Rajdhani', sans-serif`;

      const titleY = h * 0.38;

      // Dark ink-cloud halo behind title
      const bgGrad = ctx.createRadialGradient(w / 2, titleY, 10, w / 2, titleY, w * 0.45);
      bgGrad.addColorStop(0, `rgba(16, 10, 28, ${0.85 * titleProgress})`);
      bgGrad.addColorStop(1, 'rgba(16, 10, 28, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(w * 0.1, titleY - fontSize * 1.5, w * 0.8, fontSize * 3);

      // Gold Brush Title with multi-layered glow
      ctx.shadowColor = '#FF7A18';
      ctx.shadowBlur = 30 * titleProgress;
      ctx.fillStyle = `rgba(245, 184, 61, ${titleProgress})`;
      ctx.fillText(THEME.game.title, w / 2, titleY);

      // Inner white-gold glint
      ctx.shadowBlur = 10 * titleProgress;
      ctx.fillStyle = `rgba(255, 245, 220, ${titleProgress * 0.85})`;
      ctx.fillText(THEME.game.title, w / 2, titleY);

      // Gold Brush stroke banner line underneath
      ctx.strokeStyle = '#F5B83D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      const lineLen = (w * 0.65) * titleProgress;
      ctx.moveTo(w / 2 - lineLen / 2, titleY + fontSize * 0.58);
      ctx.lineTo(w / 2 + lineLen / 2, titleY + fontSize * 0.58);
      ctx.stroke();

      ctx.restore();
    }

    // 10. Tagline: "Looks can lie." (6.0s+)
    if (this.t >= 6.0) {
      const tagAlpha = Math.min((this.t - 6.0) / 0.6, 1);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `700 clamp(20px, 5vw, 26px) 'Rajdhani', sans-serif`;
      ctx.fillStyle = `rgba(255, 235, 190, ${tagAlpha * 0.98})`;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 12;
      ctx.fillText(`“${THEME.game.tagline}”`, w / 2, h * 0.49);
      ctx.restore();
    }

    // 11. Core FX Particles
    particles.render(ctx);

    ctx.restore();
  }

  _drawProceduralSky(ctx, w, h) {
    // Purple-violet dusk sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#100824');   // Deep twilight ink
    sky.addColorStop(0.35, '#26123D'); // Purple dusk
    sky.addColorStop(0.70, '#5C1D42'); // Sunset violet-rose
    sky.addColorStop(0.95, '#BD4625'); // Amber horizon
    sky.addColorStop(1.0, '#180B1C');  // Canyon floor
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Glowing Moon
    const mx = w * 0.72;
    const my = h * 0.22;
    const mr = Math.min(w * 0.14, 60);

    // Celestial bloom
    const moonBloom = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 2.2);
    moonBloom.addColorStop(0, 'rgba(255, 220, 140, 0.35)');
    moonBloom.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = moonBloom;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Moon body
    ctx.fillStyle = '#FFF8E7';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    // Distant Pagoda Village Silhouettes in Canyon
    ctx.fillStyle = '#140A1A';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.75);
    ctx.lineTo(w * 0.35, h * 0.65);
    ctx.lineTo(w * 0.65, h * 0.72);
    ctx.lineTo(w, h * 0.60);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Warm lantern glows in canyon
    for (let i = 0; i < 20; i++) {
      const lx = w * (0.3 + (i * 0.035) % 0.65);
      const ly = h * (0.68 + (i * 0.015) % 0.25);
      ctx.fillStyle = 'rgba(255, 180, 50, 0.8)';
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawHeadbandRibbon(ctx, w, h) {
    // Fluttering teal ribbon of the apprentice hero
    const rx = w * 0.28;
    const ry = h * 0.70;
    const flutter = Math.sin(this.t * 7) * 14;

    ctx.save();
    ctx.fillStyle = '#00A896';
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 25, ry - 12 + flutter, rx + 55, ry - 8 - flutter * 0.5);
    ctx.lineTo(rx + 50, ry + 4 - flutter * 0.5);
    ctx.quadraticCurveTo(rx + 25, ry - 4 + flutter, rx, ry + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawDriftingEmbersAndLeaves(ctx, w, h) {
    // Embers
    this.embers.forEach(e => {
      ctx.fillStyle = e.color;
      ctx.globalAlpha = e.alpha;
      ctx.beginPath();
      ctx.arc(e.x * w, e.y * h, e.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Leaves
    this.leaves.forEach(l => {
      ctx.save();
      ctx.translate(l.x * w, l.y * h);
      ctx.rotate(l.rot);
      ctx.fillStyle = l.color;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.globalAlpha = 1.0;
  }

  _drawKunai(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Steel Blade
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(7, -8);
    ctx.lineTo(3, 5);
    ctx.lineTo(-3, 5);
    ctx.lineTo(-7, -8);
    ctx.closePath();
    ctx.fill();

    // Central blade bevel
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 5);
    ctx.stroke();

    // Grip wrapping (burnt orange cloth)
    ctx.fillStyle = '#FF7A18';
    ctx.fillRect(-2.5, 5, 5, 16);

    // Ring pommel
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 25, 4.5, 0, Math.PI * 2);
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
