// ============================================================
//  CHAKRA CORE – boss.js
//  Section 6: Stage 4 – Boss: Illusion of the Shiny Box (~30s)
//
//  MECHANICS:
//  - Giant glowing laptop illusion looms with fake discounts & sparkles
//  - Hold anywhere (or hold the Charge button) to charge the Chakra Sphere
//  - Sphere grows, vibrates, and plays rising-pitch charge hum
//  - Green sweet-spot ring: Release inside zone to strike!
//  - 3 strikes crack the illusion and reveal the 3 checklist items
//  - Miss = fizzles with smoke puff, no fail state, try again
//  - 3rd strike shatters the shiny box into glass shards with 0.6s slow-mo!
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake } from '../core/fx.js';
import { BattlefieldArena } from '../arenas/battlefield.js';
import { THEME, COLORS } from '../config.js';
import { state, updateHUD, showSubtitle } from '../main.js';
import { getRank } from '../data/recs.js';
import { ShinobiCharacter } from '../ui/character.js';

export class BossStage {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.arena = new BattlefieldArena();
    this.t = 0;
    this.isOver = false;

    // Boss state
    this.strikes = 0;
    this.maxStrikes = 3;
    this.shattered = false;
    this.slowMoTimer = 0;

    // Glass shards physics for shattering finish
    this.shards = [];

    // Charging state
    this.isCharging = false;
    this.chargeProgress = 0; // 0.0 -> 1.0
    this.chargeRate = 0.55;  // takes ~1.8s to fill sweet spot

    // Green sweet-spot zone: e.g. between 0.65 and 0.85
    this.sweetSpotMin = 0.65;
    this.sweetSpotMax = 0.85;

    // Scoring
    this.score = 0;
    this.attempts = 0;

    // Checklist reveals (one per strike)
    this.revealedChecklist = [];
    this.checklistItems = [
      "1. Processor Name: Core Ultra, not Core.",
      "2. NPU Strength: 40+ TOPS is the bar for newest Windows AI.",
      "3. On-Device AI: Check which features stay local without internet."
    ];

    // Dedicated feedback banner
    this.feedbackBanner = document.getElementById('feedback-banner');
    this._feedbackTimer = null;

    // Create interactive tactile button bar for mobile convenience
    this._createDOM();
    this._bindControls();

    // Original SVG Shinobi Character (Sasuke)
    this.char = new ShinobiCharacter({ charId: 'sas', position: 'top-left', scale: 0.75 });

    // Sasuke opening dialogue
    setTimeout(() => {
      this._showBanner("Sasuke: Don't be dazzled by the flash.", false, 3200);
      this.char.say('sas_boss', 3200);
    }, 400);

    setTimeout(() => {
      if (!this.isOver && this.strikes === 0) {
        this.char.say('sas_hit', 3000);
      }
    }, 4500);
  }

  _createDOM() {
    this.controlsBar = document.createElement('div');
    this.controlsBar.id = 'boss-controls-bar';
    this.controlsBar.style.cssText = `
      position: absolute; bottom: max(16px, env(safe-area-inset-bottom, 16px));
      left: 0; right: 0; display: flex; flex-direction: column; align-items: center;
      padding: 0 16px; pointer-events: auto; z-index: var(--z-hud);
    `;

    this.chargeBtn = document.createElement('button');
    this.chargeBtn.id = 'boss-charge-btn';
    this.chargeBtn.className = 'seal-btn';
    this.chargeBtn.style.cssText = `
      width: min(92%, 360px); min-height: 58px; font-size: clamp(18px, 4.8vw, 22px);
      letter-spacing: 0.1em;
    `;
    this.chargeBtn.innerHTML = `🌀 HOLD TO CHARGE SPHERE`;

    // Mouse, pointer, and touch events for button
    const startCharge = (e) => {
      e?.preventDefault();
      this._startCharge();
    };
    const endCharge = (e) => {
      e?.preventDefault();
      this._releaseCharge();
    };

    this.chargeBtn.addEventListener('pointerdown', startCharge);
    this.chargeBtn.addEventListener('pointerup', endCharge);
    this.chargeBtn.addEventListener('pointercancel', endCharge);
    this.chargeBtn.addEventListener('mousedown', startCharge);
    this.chargeBtn.addEventListener('mouseup', endCharge);
    this.chargeBtn.addEventListener('mouseleave', endCharge);
    this.chargeBtn.addEventListener('touchstart', startCharge, { passive: false });
    this.chargeBtn.addEventListener('touchend', endCharge);
    this.chargeBtn.addEventListener('touchcancel', endCharge);

    this.controlsBar.appendChild(this.chargeBtn);
    document.getElementById('app').appendChild(this.controlsBar);
  }

  _bindControls() {
    // Screen tap-and-hold works anywhere
    this._unbindPDown = engine.onPointerDown(() => this._startCharge());
    this._unbindPUp   = engine.onPointerUp(() => this._releaseCharge());

    // Spacebar / Enter hold
    this._unbindKey = engine.onKeyDown(e => {
      if ((e.key === ' ' || e.key === 'Enter') && !this.isCharging) {
        this._startCharge();
      }
    });

    window.addEventListener('keyup', this._onKeyUp = (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && this.isCharging) {
        this._releaseCharge();
      }
    });
  }

  _startCharge() {
    if (this.isOver || this.shattered) return;
    this.isCharging = true;
    this.chargeProgress = 0;
    audio.playTaiko();
    if (this.chargeBtn) this.chargeBtn.innerHTML = `⚡ CHARGING... RELEASE IN GREEN!`;
  }

  _releaseCharge() {
    if (!this.isCharging || this.isOver || this.shattered) return;
    this.isCharging = false;
    this.attempts++;

    if (this.chargeBtn) this.chargeBtn.innerHTML = `🌀 HOLD TO CHARGE SPHERE`;

    const inSweetSpot = (this.chargeProgress >= this.sweetSpotMin && this.chargeProgress <= this.sweetSpotMax);

    if (inSweetSpot) {
      // SUCCESSFUL STRIKE!
      this.strikes++;
      this.score += 30;
      state.score = (state.score || 0) + 30;
      updateHUD(Math.min(1, state.score / 280), 3);

      audio.playCorrect();
      shake.trigger(14, 0.45);
      navigator.vibrate?.([40, 60, 40]);

      // Emit big burst from laptop center
      const w = engine.width;
      const h = engine.height;
      particles.emit({
        x: w / 2, y: h * 0.38,
        count: 45, speed: 180, spread: 90,
        r: 56, g: 217, b: 255, life: 0.85
      });
      particles.emit({
        x: w / 2, y: h * 0.38,
        count: 35, speed: 160, spread: 80,
        r: 255, g: 122, b: 24, life: 0.8
      });

      // Reveal checklist item
      const revealed = this.checklistItems[this.strikes - 1];
      this.revealedChecklist.push(revealed);
      this._showBanner(`CRACK! ${revealed}`, false, 3000);
      this.char?.setPose('seal', 1200);

      if (this.strikes === 2) {
        this.char?.say('sas_hit', 2400);
      }

      // Check if 3 strikes achieved
      if (this.strikes >= this.maxStrikes) {
        this._shatterIllusion();
      }
    } else {
      // Missed sweet spot: Sphere fizzles, no penalty, try again
      audio.playSmokePuff();
      audio.playWrong();
      shake.trigger(4, 0.15);
      this.char?.setPose('flinch', 900);

      const isTooEarly = this.chargeProgress < this.sweetSpotMin;
      this._showBanner(isTooEarly ? "Fizzled: Released too early! Hold longer into the green zone." : "Overcharged: Released too late! Hit the green sweet spot.", true, 2600);

      // Smoke puff particles
      particles.emit({
        x: engine.width / 2,
        y: engine.height * 0.58,
        count: 16, speed: 60, spread: 40,
        r: 180, g: 180, b: 180, life: 0.5
      });
    }
  }

  _shatterIllusion() {
    this.shattered = true;
    this.slowMoTimer = 0.6; // 0.6 seconds slow motion per spec!
    audio.playGlassShatter();
    audio.playTaiko();
    shake.trigger(22, 0.8);

    // Spawn glass shards from laptop center
    const w = engine.width;
    const h = engine.height;
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 260;
      this.shards.push({
        x: w / 2 + (Math.random() - 0.5) * 120,
        y: h * 0.38 + (Math.random() - 0.5) * 80,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        size: 8 + Math.random() * 16,
        alpha: 1
      });
    }

    this._showBanner("💥 SHATTERED! The shiny box illusion is broken!", false, 3500);

    setTimeout(() => {
      this.char?.say('sas_win', 2800);
    }, 700);

    setTimeout(() => {
      this._finishBoss();
    }, 1800);
  }

  _showBanner(text, isError = false, durationMs = 2500) {
    if (!this.feedbackBanner) return;
    this.feedbackBanner.textContent = text;
    this.feedbackBanner.className = isError ? 'show error' : 'show';

    clearTimeout(this._feedbackTimer);
    this._feedbackTimer = setTimeout(() => {
      if (this.feedbackBanner) this.feedbackBanner.className = '';
    }, durationMs);
  }

  update(dt) {
    // Handle 0.6s slow motion on final shatter
    let effectiveDt = dt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer -= dt;
      effectiveDt = dt * 0.35; // Slow down physics
    }

    this.t += effectiveDt;
    const w = engine.width;
    const h = engine.height;

    this.arena.update(effectiveDt, w, h);
    particles.update(effectiveDt);
    shake.update(effectiveDt);

    // Charge sphere progress
    if (this.isCharging && !this.shattered) {
      this.chargeProgress += this.chargeRate * dt;
      audio.playChakraCharge(Math.min(1, this.chargeProgress));

      // Loop or bounce if exceeding 1.1
      if (this.chargeProgress > 1.15) {
        this.chargeProgress = 0; // Overcharged loop
      }
    }

    // Update falling glass shards
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const sh = this.shards[i];
      sh.x += sh.vx * effectiveDt;
      sh.y += sh.vy * effectiveDt;
      sh.vy += 320 * effectiveDt; // Gravity
      sh.rot += sh.vrot * effectiveDt;
      sh.alpha -= effectiveDt * 0.7;
      if (sh.alpha <= 0) {
        this.shards.splice(i, 1);
      }
    }
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    // 1. Battlefield Arena Background
    this.arena.render(ctx, w, h);

    ctx.save();
    shake.apply(ctx);

    const laptopX = w / 2;
    const laptopY = h * 0.38;

    // 2. Giant Glowing Shiny Laptop Illusion (unless shattered)
    if (!this.shattered) {
      this._renderShinyLaptopIllusion(ctx, laptopX, laptopY, w);
    }

    // 3. Falling Glass Shards (after shatter)
    this.shards.forEach(sh => {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.globalAlpha = Math.max(0, sh.alpha);
      ctx.fillStyle = 'rgba(255, 230, 200, 0.85)';
      ctx.strokeStyle = '#38D9FF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-sh.size / 2, -sh.size / 2);
      ctx.lineTo(sh.size / 2, -sh.size / 3);
      ctx.lineTo(sh.size / 3, sh.size / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 4. Chakra Charging Sphere (Center-bottom)
    if (this.isCharging && !this.shattered) {
      const sphereX = w / 2;
      const sphereY = h * 0.64;
      this._renderChakraSphere(ctx, sphereX, sphereY);
    }

    // 5. Strike Crack Indicators & Checklist items revealed
    this._renderChecklistProgression(ctx, w, h);

    particles.render(ctx);
    ctx.restore();
  }

  _renderShinyLaptopIllusion(ctx, lx, ly, w) {
    ctx.save();
    ctx.translate(lx, ly);

    // Glowing deceptive aura
    const pulse = Math.sin(this.t * 4) * 12;
    ctx.fillStyle = 'rgba(255, 122, 24, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.min(w * 0.44, 180) + pulse, 110 + pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Laptop Body
    const lapW = Math.min(w * 0.82, 340);
    const lapH = 180;
    ctx.fillStyle = '#181224';
    ctx.strokeStyle = '#FF7A18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-lapW / 2, -lapH / 2, lapW, lapH, 12);
    ctx.fill();
    ctx.stroke();

    // Screen
    ctx.fillStyle = '#2A1435';
    ctx.fillRect(-lapW / 2 + 12, -lapH / 2 + 12, lapW - 24, lapH - 48);

    // Flashy fake discount stickers & sparkles
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold clamp(22px, 5.5vw, 28px) var(--font-display), sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('90% OFF! MEGA SALE!', 0, -20);

    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 13px var(--font-ui), sans-serif';
    ctx.fillText('⚡ PREMIUM AI EDITION ⚡', 0, 8);

    ctx.font = '10px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('(No chip name • No NPU TOPS shown)', 0, 32);

    // Cracks from hits
    for (let s = 1; s <= this.strikes; s++) {
      ctx.strokeStyle = '#38D9FF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const startAngle = (s * Math.PI * 2) / 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(startAngle) * 90, Math.sin(startAngle) * 70);
      ctx.lineTo(Math.cos(startAngle + 0.3) * 140, Math.sin(startAngle + 0.3) * 100);
      ctx.stroke();
    }

    ctx.restore();
  }

  _renderChakraSphere(ctx, sx, sy) {
    ctx.save();
    ctx.translate(sx, sy);

    const p = Math.min(1, this.chargeProgress);
    const radius = 24 + p * 36;

    // Sweet Spot Green Target Ring
    const targetMinR = 24 + this.sweetSpotMin * 36;
    const targetMaxR = 24 + this.sweetSpotMax * 36;

    ctx.strokeStyle = '#2ECC71';
    ctx.lineWidth = targetMaxR - targetMinR;
    ctx.beginPath();
    ctx.arc(0, 0, (targetMinR + targetMaxR) / 2, 0, Math.PI * 2);
    ctx.stroke();

    // Swirling Cyan & Orange Chakra Sphere
    ctx.save();
    ctx.rotate(this.t * 8);

    // Core glow
    const inZone = p >= this.sweetSpotMin && p <= this.sweetSpotMax;
    ctx.fillStyle = inZone ? '#38D9FF' : '#FF7A18';
    ctx.shadowColor = inZone ? '#38D9FF' : '#FF7A18';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner spiral arms
    ctx.strokeStyle = inZone ? '#FFFFFF' : '#FFD700';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(radius * 0.5, radius * 0.5, radius * 0.9, 0);
      ctx.stroke();
    }
    ctx.restore();

    // "RELEASE IN GREEN!" prompt
    ctx.font = 'bold 12px var(--font-ui), sans-serif';
    ctx.fillStyle = inZone ? '#2ECC71' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(inZone ? 'RELEASE NOW! ➔' : 'CHARGING...', 0, radius + 22);

    ctx.restore();
  }

  _renderChecklistProgression(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 31, 0.85)';
    ctx.fillRect(0, 56, w, 28);
    ctx.font = 'bold 13px var(--font-ui), sans-serif';
    ctx.fillStyle = '#38D9FF';
    ctx.textAlign = 'center';
    ctx.fillText(`⚡ BOSS TRIAL: 3 CHAKRA STRIKES (${this.strikes}/${this.maxStrikes})`, w / 2, 75);
    ctx.restore();
  }

  _finishBoss() {
    this.isOver = true;
    this._cleanupControls();

    audio.playTaiko();
    audio.playVictoryBeat();
    shake.trigger(12, 0.5);

    state.stagesCleared = 4;
    updateHUD(1.0, 4);

    this._showVictoryBeat();
  }

  _showVictoryBeat() {
    const rankInfo = getRank(state.score || 0, state.maxScore || 300);
    const overlay = document.createElement('div');
    overlay.id = 'boss-victory-beat';
    overlay.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: rgba(10, 14, 31, 0.95); backdrop-filter: blur(8px);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: clamp(14px, 3.5vw, 28px); animation: fadeIn 0.35s ease-out;
    `;

    overlay.innerHTML = `
      <div class="stage-cleared" style="margin-bottom: 2px;">
        CLEARED!
      </div>
      <div style="font-size: 13px; font-weight: 800; color: var(--chakra-cyan); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 8px;">
        BOSS SHATTERED: ILLUSION OF THE SHINY BOX
      </div>

      <!-- PROMINENT SCORE CARD -->
      <div style="background: linear-gradient(135deg, rgba(255,122,24,0.18), rgba(56,217,255,0.18)); border: 2px solid var(--gold-seal); border-radius: 14px; padding: 12px 18px; width: min(94%, 440px); text-align: center; margin-bottom: 10px; box-shadow: 0 8px 30px rgba(0,0,0,0.8), 0 0 20px rgba(245,184,61,0.35);">
        <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.12em;">
          TOTAL CHAKRA SCORE
        </div>
        <div style="font-family: var(--font-display); font-size: clamp(34px, 9vw, 46px); color: var(--gold-seal); text-shadow: 0 0 20px var(--gold-seal); margin: 2px 0;">
          ⚡ ${state.score} PTS
        </div>
        <div style="display: flex; justify-content: space-around; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 6px; margin-top: 4px;">
          <div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.6);">TRIALS WON</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--chakra-cyan);">4 / 4</div>
          </div>
          <div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.6);">STRIKES</div>
            <div style="font-size: 16px; font-weight: 800; color: #FFA450;">3 Perfect</div>
          </div>
          <div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.6);">FINAL RANK</div>
            <div style="font-size: 16px; font-weight: 800; color: #FFF;">${rankInfo.rank} (${rankInfo.rankEmoji})</div>
          </div>
        </div>
      </div>

      <!-- Sasuke Speech Bubble -->
      <div class="speech-bubble" style="text-align: center; margin-bottom: 10px;">
        <span style="color: #0071C5;">Sasuke:</span> “Not bad, apprentice. You shattered the illusion. Now receive your Scroll of Destiny.”
      </div>

      <!-- Recap Card -->
      <div style="background: rgba(255,255,255,0.06); border: 2px solid rgba(56,217,255,0.35); border-radius: 12px; padding: 10px 16px; width: min(94%, 440px); text-align: left; margin-bottom: 14px;">
        <div style="font-size: 11px; font-weight: 800; color: #FF7A18; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; text-align: center;">
          Checked & Broken:
        </div>
        <div style="font-size: clamp(13px, 3.6vw, 15px); color: #FFF; line-height: 1.35;">
          ✓ <strong>1. Processor:</strong> Core Ultra over Core<br/>
          ✓ <strong>2. NPU:</strong> 40+ TOPS minimum for Copilot+ AI features<br/>
          ✓ <strong>3. On-Device:</strong> Tested local capability without internet
        </div>
      </div>

      <!-- Unroll Scroll of Destiny Button -->
      <button id="boss-unroll-btn" class="seal-btn" style="font-size: clamp(18px, 4.5vw, 22px); padding: 12px 34px; min-height: 52px;">
        📜 UNROLL SCROLL OF DESTINY ➔
      </button>
    `;

    document.getElementById('app').appendChild(overlay);

    overlay.querySelector('#boss-unroll-btn')?.addEventListener('click', () => {
      audio.playSealStamp();
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.25s';
      setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        this.exit();
        this.onComplete?.();
      }, 260);
    });
  }

  _cleanupControls() {
    this._unbindPDown?.();
    this._unbindPUp?.();
    this._unbindKey?.();
    window.removeEventListener('keyup', this._onKeyUp);
    clearTimeout(this._feedbackTimer);
    this.char?.destroy();
    if (this.feedbackBanner) this.feedbackBanner.className = '';
    if (this.controlsBar && this.controlsBar.parentNode) {
      this.controlsBar.parentNode.removeChild(this.controlsBar);
    }
  }

  exit() {
    this._cleanupControls();
    const ov = document.getElementById('boss-victory-beat');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }
}

export default BossStage;
