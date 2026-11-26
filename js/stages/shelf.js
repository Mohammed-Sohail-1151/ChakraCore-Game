// ============================================================
//  CHAKRA CORE – shelf.js (Gameplay)
//  Section 6: Stage 3 – Sharingan Shelf Hunt (~35 seconds)
//
//  MECHANICS:
//  - Shop shelf with 8 laptop cards (illustrations)
//  - Draggable circular Sharingan-style lens (original procedural design)
//  - Revealing specs: processor name, NPU TOPS, graphics
//  - Tap laptop to "bag" it (must find 2 matching laptops)
//  - Mission adapted to chosen path (e.g. Creator/Gamer adds "and strong graphics")
//  - Wrong bag triggers genjutsu shimmer & explanation
//  - 25-second timer ring, early finish gives bonus chakra
//  - Mandatory label on every card: "Illustration, not a real model."
//  - End card: 3-point shinobi checklist
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake } from '../core/fx.js';
import { ShelfArena } from '../arenas/shelf.js';
import { LAPTOPS, shuffleLaptops } from '../data/laptops.js';
import { THEME, COLORS } from '../config.js';
import { state, updateHUD, showSubtitle } from '../main.js';
import { ShinobiCharacter } from '../ui/character.js';

export class SharinganShelfHuntStage {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.arena = new ShelfArena();
    this.t = 0;
    this.duration = 25.0; // 25s timer ring
    this.isOver = false;

    // 8 Laptops on the shelf
    this.laptops = shuffleLaptops();
    this.baggedCount = 0;
    this.targetCount = 2; // Find 2 correct laptops

    // Sharingan-style Lens (Original procedural design)
    this.lens = {
      x: engine.width * 0.5,
      y: engine.height * 0.45,
      radius: Math.min(engine.width * 0.16, 68),
      dragging: false,
      rotation: 0
    };

    // Genjutsu shimmer effect timer
    this.genjutsuShimmer = 0;

    // Scoring
    this.score = 0;
    this.attempts = 0;

    // Dedicated feedback banner
    this.feedbackBanner = document.getElementById('feedback-banner');
    this._feedbackTimer = null;

    // Mission brief text adapted to player's chosen path
    this.needsGraphics = (state.path === 'creator' || state.path === 'gamer');
    this.missionGoal = this.needsGraphics
      ? "Find 2 laptops with Core Ultra, NPU 40+ TOPS, and strong graphics."
      : "Find 2 laptops with Core Ultra and NPU 40+ TOPS.";

    this._bindControls();

    // Original SVG Shinobi Character (Kakashi)
    this.char = new ShinobiCharacter({ charId: 'kak', position: 'top-left', scale: 0.75 });

    // Opening line from Kakashi
    setTimeout(() => {
      this._showBanner(`Kakashi: ${this.missionGoal}`, false, 3500);
      this.char.say('kak_scan', 3200);
    }, 400);

    setTimeout(() => {
      if (!this.isOver && this.baggedCount === 0) {
        this.char.say('kak_m3', 3200);
      }
    }, 8000);
  }

  _bindControls() {
    this._unbindPDown = engine.onPointerDown(e => this._handlePointerDown(e.x, e.y));
    this._unbindPMove = engine.onPointerMove(e => this._handlePointerMove(e.x, e.y));
    this._unbindPUp   = engine.onPointerUp(e => this._handlePointerUp(e.x, e.y));
  }

  _handlePointerDown(x, y) {
    if (this.isOver) return;

    // 1. Check if tapping lens to drag
    const distToLens = Math.hypot(x - this.lens.x, y - this.lens.y);
    if (distToLens < this.lens.radius * 1.3) {
      this.lens.dragging = true;
      audio.playTick();
      navigator.vibrate?.(10);
      return;
    }

    // 2. Check if tapping a laptop card to "bag" it
    const w = engine.width;
    const h = engine.height;
    const cards = this._getCardBounds(w, h);

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
        this._bagLaptop(c.laptop, i);
        return;
      }
    }

    // Move lens toward tap position
    this.lens.x = x;
    this.lens.y = y;
    this.lens.dragging = true;
  }

  _handlePointerMove(x, y) {
    if (this.lens.dragging) {
      this.lens.x = Math.max(this.lens.radius, Math.min(engine.width - this.lens.radius, x));
      this.lens.y = Math.max(90 + this.lens.radius, Math.min(engine.height - 40 - this.lens.radius, y));
    }
  }

  _handlePointerUp() {
    this.lens.dragging = false;
  }

  _bagLaptop(laptop, index) {
    if (laptop.bagged || this.isOver) return;
    this.attempts++;

    // Evaluate correctness
    const isCorrect = laptop.correct;

    if (isCorrect) {
      laptop.bagged = true;
      this.baggedCount++;
      this.score += 25;
      state.score = (state.score || 0) + 25;
      updateHUD(Math.min(1, state.score / 200), 2);

      audio.playCorrect();
      audio.playSealStamp();
      navigator.vibrate?.(25);
      this.char?.setPose('seal', 1200);

      this._showBanner(`✓ Match Bagged! ${laptop.reason}`, false, 2800);

      // Gold particles
      const w = engine.width;
      const h = engine.height;
      const cards = this._getCardBounds(w, h);
      const b = cards[index];

      particles.emit({
        x: b.x + b.w / 2,
        y: b.y + b.h / 2,
        count: 35, speed: 140, spread: 70,
        r: 245, g: 184, b: 61, life: 0.75
      });

      if (this.baggedCount >= this.targetCount) {
        // Calculate early bonus
        const remainingTime = Math.max(0, this.duration - this.t);
        const timeBonus = Math.round(remainingTime * 2);
        this.score += timeBonus;
        state.score += timeBonus;
        setTimeout(() => this._finishStage(timeBonus), 600);
      }
    } else {
      // Wrong bag: genjutsu shimmer & explanation
      audio.playWrong();
      shake.trigger(10, 0.35);
      navigator.vibrate?.([30, 40, 30]);
      this.char?.setPose('flinch', 1000);

      this.genjutsuShimmer = 1.0;
      this._showBanner(`✗ Fake or Sub-bar! ${laptop.reason}`, true, 3200);

      const w = engine.width;
      const h = engine.height;
      const cards = this._getCardBounds(w, h);
      const b = cards[index];

      particles.emit({
        x: b.x + b.w / 2,
        y: b.y + b.h / 2,
        count: 22, speed: 90, spread: 50,
        r: 230, g: 57, b: 70, life: 0.6
      });
    }
  }

  _getCardBounds(w, h) {
    // 2 rows of 4 cards on the 2 shelves
    const cols = 4;
    const rows = 2;
    const startY = Math.max(95, h * 0.16);
    const shelf1Y = startY;
    const shelf2Y = startY + (h * 0.36);

    const cardW = Math.min((w - 40) / cols, 95);
    const cardH = Math.min(h * 0.28, 130);
    const gapX = (w - (cardW * cols)) / (cols + 1);

    const bounds = [];
    this.laptops.forEach((laptop, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = gapX + col * (cardW + gapX);
      const y = row === 0 ? shelf1Y : shelf2Y;
      bounds.push({ x, y, w: cardW, h: cardH, laptop });
    });

    return bounds;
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
    this.t += dt;
    const w = engine.width;
    const h = engine.height;

    this.arena.update(dt, w, h);
    particles.update(dt);
    shake.update(dt);

    // Spin lens tomoe
    this.lens.rotation += dt * 2.5;

    // Genjutsu shimmer decay
    if (this.genjutsuShimmer > 0) this.genjutsuShimmer -= dt;

    // Timer check
    if (this.t >= this.duration && !this.isOver) {
      this._finishStage(0);
    }
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    // 1. Market Shelf Arena Background
    this.arena.render(ctx, w, h);

    ctx.save();
    shake.apply(ctx);

    // 2. Genjutsu shimmer effect if wrong bag
    if (this.genjutsuShimmer > 0) {
      ctx.fillStyle = `rgba(230, 57, 70, ${this.genjutsuShimmer * 0.25})`;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Render 8 Laptop Cards on the Shelves
    const cards = this._getCardBounds(w, h);

    cards.forEach(c => {
      const laptop = c.laptop;

      // Check if lens is hovering over this card
      const cardCenterX = c.x + c.w / 2;
      const cardCenterY = c.y + c.h / 2;
      const distToLens = Math.hypot(cardCenterX - this.lens.x, cardCenterY - this.lens.y);
      const isRevealed = distToLens < this.lens.radius + (c.w * 0.4);

      ctx.save();

      // Card Base
      ctx.fillStyle = laptop.decoy ? '#4A1212' : '#141A2E';
      ctx.strokeStyle = laptop.bagged ? 'var(--gold-seal)' : (laptop.decoy ? '#FF4500' : 'rgba(255,255,255,0.2)');
      ctx.lineWidth = laptop.bagged ? 3 : 1.5;
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, c.h, 6);
      ctx.fill();
      ctx.stroke();

      // Laptop Screen Illustration
      ctx.fillStyle = laptop.bagged ? 'rgba(245,184,61,0.25)' : (laptop.decoy ? '#300808' : '#0B0F1C');
      ctx.fillRect(c.x + 6, c.y + 6, c.w - 12, c.h * 0.46);

      // Laptop Keyboard Base
      ctx.fillStyle = '#222';
      ctx.fillRect(c.x + 4, c.y + c.h * 0.54, c.w - 8, 4);

      // Flashy decoy stickers
      if (laptop.decoy) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SALE! 🔥', c.x + c.w / 2, c.y + c.h * 0.3);
      }

      // Model Name
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 11px var(--font-ui), sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(laptop.label, c.x + c.w / 2, c.y + c.h * 0.68);

      // Mandatory label per Section 2: "Illustration, not a real model."
      ctx.font = '7px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillText('Illustration, not real', c.x + c.w / 2, c.y + c.h - 6);

      // REVEALED SPECS UNDER SHARINGAN LENS:
      if (isRevealed) {
        // Red glow overlay on card
        ctx.fillStyle = 'rgba(255, 30, 30, 0.2)';
        ctx.fillRect(c.x, c.y, c.w, c.h);

        // Spec tag reveal box
        ctx.fillStyle = '#0A0E1F';
        ctx.strokeStyle = '#FF3344';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(c.x + 2, c.y + c.h * 0.1, c.w - 4, c.h * 0.78, 4);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';

        // Processor Name
        ctx.font = 'bold 9px var(--font-ui), sans-serif';
        ctx.fillStyle = laptop.details.name.includes('Ultra') ? '#38D9FF' : '#FF7A18';
        ctx.fillText(laptop.details.name, c.x + c.w / 2, c.y + c.h * 0.28);

        // NPU TOPS
        ctx.font = 'bold 11px var(--font-ui), sans-serif';
        ctx.fillStyle = laptop.details.npu.includes('4') ? '#38D9FF' : (laptop.details.npu.includes('1') ? '#FFD700' : '#E63946');
        ctx.fillText(laptop.details.npu, c.x + c.w / 2, c.y + c.h * 0.5);

        // Graphics
        ctx.font = '8px var(--font-ui), sans-serif';
        ctx.fillStyle = '#EEE';
        ctx.fillText(laptop.details.graphics, c.x + c.w / 2, c.y + c.h * 0.72);
      }

      if (laptop.bagged) {
        ctx.fillStyle = 'var(--gold-seal)';
        ctx.font = 'bold 12px var(--font-ui), sans-serif';
        ctx.fillText('✓ BAGGED', c.x + c.w / 2, c.y + c.h * 0.45);
      }

      ctx.restore();
    });

    // 4. Render Draggable Sharingan-style Lens (Original Drawing)
    this._renderSharinganLens(ctx, this.lens.x, this.lens.y, this.lens.radius);

    // 5. Timer Ring in top right
    const timerProgress = Math.max(0, 1 - this.t / this.duration);
    this._renderTimerRing(ctx, w - 38, 76, 20, timerProgress);

    // 6. Mission Objective Bar at top
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 31, 0.85)';
    ctx.fillRect(0, 56, w, 28);
    ctx.font = 'bold 12px var(--font-ui), sans-serif';
    ctx.fillStyle = 'var(--chakra-cyan)';
    ctx.textAlign = 'center';
    ctx.fillText(`🎯 MISSION: ${this.missionGoal} (${this.baggedCount}/${this.targetCount} BAGGED)`, w / 2, 74);
    ctx.restore();

    particles.render(ctx);
    ctx.restore();
  }

  _renderSharinganLens(ctx, lx, ly, r) {
    ctx.save();
    ctx.translate(lx, ly);

    // Outer Crimson Glow
    ctx.fillStyle = 'rgba(230, 57, 70, 0.15)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Red-tinted magnifying glass glass
    ctx.fillStyle = 'rgba(255, 50, 60, 0.18)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Crimson rim
    ctx.strokeStyle = '#FF3344';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#FF3344';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // 3 Curved Tomoe-like Marks rotating around center
    ctx.save();
    ctx.rotate(this.lens.rotation);
    ctx.shadowBlur = 0;

    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      const tomoeDist = r * 0.52;

      // Tomoe head
      ctx.fillStyle = '#1A0000';
      ctx.beginPath();
      ctx.arc(0, -tomoeDist, 6, 0, Math.PI * 2);
      ctx.fill();

      // Tomoe curved tail
      ctx.beginPath();
      ctx.moveTo(0, -tomoeDist);
      ctx.quadraticCurveTo(8, -tomoeDist + 4, 12, -tomoeDist - 6);
      ctx.quadraticCurveTo(6, -tomoeDist - 2, 0, -tomoeDist + 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();

    // Center dark pupil dot
    ctx.fillStyle = '#110000';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    // "DRAG LENS" guide text
    if (!this.lens.dragging && this.t < 4.0) {
      ctx.font = 'bold 10px sans-serif';
      ctx.fillStyle = '#FFF';
      ctx.textAlign = 'center';
      ctx.fillText('DRAG ME', 0, r + 18);
    }

    ctx.restore();
  }

  _renderTimerRing(ctx, x, y, radius, progress) {
    ctx.save();
    // Background ring
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Active countdown ring
    ctx.strokeStyle = progress > 0.3 ? 'var(--chakra-cyan)' : 'var(--ember-crimson)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress));
    ctx.stroke();

    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#FFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.ceil(this.duration * progress)}s`, x, y);
    ctx.restore();
  }

  _finishStage(timeBonus = 0) {
    this.isOver = true;
    this._cleanupControls();

    audio.playTaiko();
    audio.playVictoryBeat();
    shake.trigger(12, 0.5);

    state.stagesCleared = Math.max(state.stagesCleared, 3);
    updateHUD(0.75, 3);

    this._showVictoryBeat(timeBonus);
  }

  _showVictoryBeat(timeBonus = 0) {
    const overlay = document.createElement('div');
    overlay.id = 'stage3-victory-beat';
    overlay.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: rgba(10, 14, 31, 0.94); backdrop-filter: blur(8px);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: clamp(14px, 3.5vw, 28px); animation: fadeIn 0.35s ease-out;
    `;

    let rank = 'Chunin Scout';
    if (this.score >= 50) rank = 'Jonin Master';
    else if (this.score < 30) rank = 'Genin Apprentice';

    overlay.innerHTML = `
      <div class="stage-cleared" style="margin-bottom: 2px;">
        CLEARED!
      </div>
      <div style="font-size: 13px; font-weight: 800; color: var(--chakra-cyan); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 8px;">
        STAGE 3: SHARINGAN SHELF HUNT
      </div>

      <!-- PROMINENT SCORE CARD -->
      <div style="background: linear-gradient(135deg, rgba(255,122,24,0.18), rgba(56,217,255,0.18)); border: 2px solid var(--gold-seal); border-radius: 14px; padding: 12px 18px; width: min(94%, 440px); text-align: center; margin-bottom: 10px; box-shadow: 0 8px 30px rgba(0,0,0,0.8), 0 0 20px rgba(245,184,61,0.35);">
        <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.12em;">
          CHAKRA ENERGY SCORE
        </div>
        <div style="font-family: var(--font-display); font-size: clamp(32px, 8.5vw, 44px); color: var(--gold-seal); text-shadow: 0 0 20px var(--gold-seal); margin: 2px 0;">
          ⚡ ${this.score} PTS
        </div>
        <div style="display: flex; justify-content: space-around; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 6px; margin-top: 4px;">
          <div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.6);">MATCHES</div>
            <div style="font-size: 15px; font-weight: 800; color: var(--chakra-cyan);">${this.baggedCount} / ${this.targetCount}</div>
          </div>
          <div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.6);">TIME BONUS</div>
            <div style="font-size: 15px; font-weight: 800; color: #FFA450;">+${timeBonus} PTS</div>
          </div>
          <div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.6);">TRIAL RANK</div>
            <div style="font-size: 15px; font-weight: 800; color: #FFF;">${rank}</div>
          </div>
        </div>
      </div>

      <!-- Kakashi Dialogue -->
      <div class="speech-bubble" style="text-align: center; margin-bottom: 10px;">
        <span style="color: #A0A0A0;">Kakashi:</span> “Impressive observation. You saw past the flashy sales stickers straight to the silicon.”
      </div>

      <!-- 3-Point Shinobi Checklist End-Card -->
      <div style="background: rgba(255,255,255,0.06); border: 2px solid rgba(56,217,255,0.35); border-radius: 12px; padding: 12px 16px; width: min(94%, 440px); text-align: left; margin-bottom: 14px;">
        <div style="font-size: 11px; font-weight: 800; color: #FF7A18; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; text-align: center;">
          The 3-Point Shinobi Checklist:
        </div>
        <div style="font-size: clamp(14px, 3.8vw, 16px); color: #FFF; line-height: 1.35;">
          <strong>1) Read the full name:</strong> Core Ultra, not Core.<br/>
          <strong>2) Find the NPU TOPS number:</strong> 40+ TOPS is the bar for newest AI features.<br/>
          <strong>3) Ask which AI features run on-device:</strong> Privacy and offline reliability depend on the app.
        </div>
      </div>

      <!-- Continue Button -->
      <button id="stage3-continue-btn" class="seal-btn cyan" style="font-size: clamp(18px, 4.5vw, 22px); padding: 12px 36px; min-height: 52px;">
        CONTINUE TO BOSS ➔
      </button>
    `;

    document.getElementById('app').appendChild(overlay);

    overlay.querySelector('#stage3-continue-btn')?.addEventListener('click', () => {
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
    this._unbindPMove?.();
    this._unbindPUp?.();
    clearTimeout(this._feedbackTimer);
    this.char?.destroy();
    if (this.feedbackBanner) this.feedbackBanner.className = '';
  }

  exit() {
    this._cleanupControls();
    const ov = document.getElementById('stage3-victory-beat');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }
}

export default SharinganShelfHuntStage;
