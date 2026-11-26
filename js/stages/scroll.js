// ============================================================
//  CHAKRA CORE – scroll.js
//  Section 6: Stage 2 – Sealed Scroll Siege: Data Interceptor
//
//  EDUCATIONAL PURPOSE:
//  - On-Device AI keeps sensitive data (marksheets, resumes, personal photos)
//    100% private on your laptop without sending it to internet servers.
//  - Cloud AI is still useful for massive supercomputer tasks.
//  - When a Wi-Fi Outage hits, Cloud AI dies, but On-Device AI runs offline!
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake } from '../core/fx.js';
import { RooftopsArena } from '../arenas/rooftops.js';
import { SCROLLS } from '../data/scrolls.js';
import { state, updateHUD } from '../main.js';
import { ShinobiCharacter } from '../ui/character.js';

export class SealedScrollSiegeStage {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.arena = new RooftopsArena();
    this.t = 0;
    this.isOver = false;

    // Wi-Fi Storm state (11s to 18s)
    this.stormActive = false;
    this.stormTriggered = false;
    this.stormEnded = false;

    // Scroll state
    this.scrollIndex = 0;
    this.totalScrolls = 8;
    this.currentScroll = null;
    this.scrollAnim = 0; // 0 (incoming) to 1 (active)
    this.exitAnim = 0;   // 0 to 1 when exiting (towards vault or cloud)
    this.exitDir = null; // 'vault' | 'cloud'
    this.dragX = null;
    this.dragY = null;
    this.startX = null;

    // Stats & Scoring
    this.score = 0;
    this.locksClicked = 0;
    this.correctCount = 0;
    this.resolvedCount = 0;

    // Visual animation pulses
    this.vaultGlow = 0;
    this.towerGlow = 0;

    // Dedicated feedback banner
    this.feedbackBanner = document.getElementById('feedback-banner');
    this._feedbackTimer = null;

    // Build interactive target buttons
    this._createDestinationDOM();
    this._bindControls();

    // Shikamaru character companion
    this.char = new ShinobiCharacter({ charId: 'shi', position: 'top-left', scale: 0.72 });

    // Shikamaru opening voice line
    setTimeout(() => {
      this._showBanner("Shikamaru: Intercept the scrolls! Keep private data on your laptop.", false, 3200);
      this.char?.say('shi_m2', 3200);
    }, 400);

    // Spawn first scroll immediately
    this._spawnNextScroll();
  }

  _spawnNextScroll() {
    if (this.resolvedCount >= this.totalScrolls) {
      setTimeout(() => this._finishStage(), 500);
      return;
    }

    const data = SCROLLS[this.scrollIndex % SCROLLS.length];
    this.scrollIndex++;

    this.currentScroll = {
      ...data,
      resolved: false
    };

    this.scrollAnim = 0;
    this.exitAnim = 0;
    this.exitDir = null;
    this.dragX = null;
    this.dragY = null;

    audio.playKunaiWhoosh();
  }

  _createDestinationDOM() {
    this.destContainer = document.createElement('div');
    this.destContainer.id = 'stage2-dest-bar';
    this.destContainer.style.cssText = `
      position: absolute; bottom: max(14px, env(safe-area-inset-bottom, 14px));
      left: 0; right: 0; display: flex; justify-content: space-between;
      padding: 0 clamp(10px, 3vw, 24px); gap: 12px; pointer-events: auto; z-index: var(--z-hud);
    `;

    // Local Vault Button (Left)
    this.vaultBtn = document.createElement('button');
    this.vaultBtn.id = 'vault-btn';
    this.vaultBtn.className = 'stage-dest-btn vault-dest-btn';
    this.vaultBtn.style.cssText = `
      flex: 1; max-width: 220px; min-height: 84px;
      background: linear-gradient(180deg, rgba(16, 26, 47, 0.95), rgba(8, 14, 28, 0.98));
      border: 3px solid var(--chakra-cyan); border-radius: 12px; color: #FFF;
      font-family: var(--font-ui); display: flex; flex-direction: column;
      align-items: center; justify-content: center; cursor: pointer; padding: 8px 10px;
      box-shadow: 0 4px 25px rgba(56,217,255,0.4), inset 0 0 15px rgba(56,217,255,0.2);
      transition: transform 0.1s, box-shadow 0.15s, border-color 0.2s;
    `;
    this.vaultBtn.innerHTML = `
      <span style="font-size: 26px;">🔒</span>
      <span style="font-size: clamp(16px, 4.4vw, 20px); font-weight: 800; color: var(--chakra-cyan); letter-spacing: 0.05em;">LOCAL VAULT</span>
      <span style="font-size: 11px; font-weight: 700; color: #38D9FF; opacity: 0.9;">On-Device AI (100% Private)</span>
    `;
    this.vaultBtn.addEventListener('click', () => this._routeTo('vault'));

    // Cloud Tower Button (Right)
    this.towerBtn = document.createElement('button');
    this.towerBtn.id = 'tower-btn';
    this.towerBtn.className = 'stage-dest-btn tower-dest-btn';
    this.towerBtn.style.cssText = `
      flex: 1; max-width: 220px; min-height: 84px;
      background: linear-gradient(180deg, rgba(15, 35, 66, 0.95), rgba(8, 18, 36, 0.98));
      border: 3px solid #0071C5; border-radius: 12px; color: #FFF;
      font-family: var(--font-ui); display: flex; flex-direction: column;
      align-items: center; justify-content: center; cursor: pointer; padding: 8px 10px;
      box-shadow: 0 4px 25px rgba(0,113,197,0.4), inset 0 0 15px rgba(0,113,197,0.2);
      transition: transform 0.1s, box-shadow 0.15s, opacity 0.3s, border-color 0.2s;
    `;
    this.towerBtn.innerHTML = `
      <span style="font-size: 26px;" id="tower-icon">☁️</span>
      <span style="font-size: clamp(16px, 4.4vw, 20px); font-weight: 800; color: #55B4FF; letter-spacing: 0.05em;" id="tower-title">CLOUD TOWER</span>
      <span style="font-size: 11px; font-weight: 700; color: #85C8FF; opacity: 0.9;" id="tower-sub">Internet Server (Heavy Tasks)</span>
    `;
    this.towerBtn.addEventListener('click', () => this._routeTo('cloud'));

    this.destContainer.appendChild(this.vaultBtn);
    this.destContainer.appendChild(this.towerBtn);
    document.getElementById('app').appendChild(this.destContainer);
  }

  _bindControls() {
    this._unbindPDown = engine.onPointerDown(e => {
      this.startX = e.x;
      this.dragX = e.x;
      this.dragY = e.y;
    });

    this._unbindPMove = engine.onPointerMove(e => {
      if (this.dragX !== null) {
        this.dragX = e.x;
        this.dragY = e.y;
      }
    });

    this._unbindPUp = engine.onPointerUp(e => {
      if (this.startX !== null && this.dragX !== null) {
        const deltaX = this.dragX - this.startX;
        if (deltaX < -50) {
          this._routeTo('vault');
        } else if (deltaX > 50) {
          this._routeTo('cloud');
        }
      }
      this.startX = null;
      this.dragX = null;
      this.dragY = null;
    });

    // Keyboard controls: 1/Left = Vault, 2/Right = Cloud
    this._unbindKey = engine.onKeyDown(e => {
      if (e.key === '1' || e.key === 'ArrowLeft')  this._routeTo('vault');
      if (e.key === '2' || e.key === 'ArrowRight') this._routeTo('cloud');
    });
  }

  _routeTo(dest) {
    if (this.isOver || !this.currentScroll || this.exitDir) return;

    const scroll = this.currentScroll;

    // Check Wi-Fi Storm effect: Cloud Tower is completely dead!
    if (dest === 'cloud' && this.stormActive) {
      audio.playWrong();
      shake.trigger(10, 0.35);
      this._showBanner("⚡ WI-FI DEAD! Cloud Tower has no signal! Use Local Vault!", true, 3000);
      
      if (this.towerBtn) {
        this.towerBtn.style.borderColor = 'var(--ember-crimson)';
        setTimeout(() => {
          if (this.towerBtn) this.towerBtn.style.borderColor = '#E63946';
        }, 300);
      }
      return;
    }

    this.exitDir = dest;
    this.exitAnim = 0;

    const isVault = dest === 'vault';
    let success = false;

    if (scroll.type === 'private') {
      success = isVault;
    } else if (scroll.type === 'cloud') {
      success = !isVault ? true : false;
    } else {
      success = true; // Casual can go either way
    }

    this.resolvedCount++;

    if (success) {
      this.correctCount++;
      const pts = this.stormActive ? 25 : 15;
      this.score += pts;
      state.score = (state.score || 0) + pts;
      updateHUD(Math.min(1, state.score / 160), 1);

      audio.playCorrect();
      navigator.vibrate?.(25);
      this.char?.setPose('seal', 1100);

      if (isVault) {
        this.locksClicked++;
        this.vaultGlow = 1.0;
        audio.playTaiko();
        audio.playSealStamp();

        if (this.stormActive) {
          this._showBanner("⚡ OFFLINE CRITICAL! On-device AI works with ZERO internet! (+25 PTS)", false, 2800);
        } else {
          this._showBanner(`🔒 SECURED ON-DEVICE! ${scroll.reason} (+15 PTS)`, false, 2500);
        }

        particles.emit({
          x: engine.width * 0.25,
          y: engine.height * 0.75,
          count: 28, speed: 140, spread: 80,
          r: 56, g: 217, b: 255, life: 0.7
        });
      } else {
        this.towerGlow = 1.0;
        audio.playKunaiWhoosh();
        this._showBanner(`☁️ CLOUD PROCESSED! Remote servers handle massive data! (+15 PTS)`, false, 2500);

        particles.emit({
          x: engine.width * 0.75,
          y: engine.height * 0.75,
          count: 28, speed: 140, spread: 80,
          r: 85, g: 180, b: 255, life: 0.7
        });

        if (scroll.type === 'cloud') {
          this.char?.say('shi_big', 2800);
        }
      }
    } else {
      audio.playWrong();
      shake.trigger(9, 0.35);
      navigator.vibrate?.([40, 50, 40]);
      this.char?.setPose('flinch', 900);

      if (scroll.type === 'private') {
        this._showBanner(`🚨 PRIVACY RISK! Uploading confidential files to internet servers is unsafe! Keep them in Local Vault!`, true, 3200);
        this.char?.say('shi_m2', 3000);
      } else {
        this._showBanner(`⚠️ RESOURCE WASTE! Giant tasks overwhelm small devices — use Cloud for supercomputing!`, true, 3000);
      }
    }

    // Spawn next scroll after animation completes
    setTimeout(() => {
      this._spawnNextScroll();
    }, 450);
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

    this.arena.stormActive = this.stormActive;
    this.arena.update(dt, w, h);
    particles.update(dt);
    shake.update(dt);

    if (this.vaultGlow > 0) this.vaultGlow -= dt * 2.5;
    if (this.towerGlow > 0) this.towerGlow -= dt * 2.5;

    // Incoming & Exiting scroll animations
    if (this.scrollAnim < 1) {
      this.scrollAnim = Math.min(1, this.scrollAnim + dt * 4.5);
    }
    if (this.exitDir) {
      this.exitAnim = Math.min(1, this.exitAnim + dt * 3.5);
    }

    // 11s WI-FI STORM: Dramatic blackout lasting 7 seconds
    if (this.t >= 11.0 && !this.stormTriggered) {
      this.stormTriggered = true;
      this.stormActive = true;
      audio.playLightningCrack();
      audio.playTaiko();
      shake.trigger(16, 0.6);

      this._showBanner("⛈️ WI-FI STORM HIT! Internet died — Cloud Tower is OFFLINE! Lock everything in Local Vault!", true, 4000);
      this.char?.say('shi_wifi', 3400);

      // Visual shutdown on Cloud Tower
      if (this.towerBtn) {
        this.towerBtn.style.opacity = '0.35';
        this.towerBtn.style.borderColor = '#E63946';
        this.towerBtn.style.boxShadow = 'none';
        document.getElementById('tower-title').textContent = 'OFFLINE ⚠️';
        document.getElementById('tower-sub').textContent = 'NO INTERNET (0 KB/s)';
      }

      // Golden boost on Vault
      if (this.vaultBtn) {
        this.vaultBtn.style.borderColor = 'var(--gold-seal)';
        this.vaultBtn.style.boxShadow = '0 0 35px var(--gold-seal)';
      }
    }

    if (this.t >= 18.0 && this.stormActive) {
      this.stormActive = false;
      this.stormEnded = true;
      this._showBanner("🌤️ Wi-Fi Restored! Cloud Tower reconnected.", false, 2500);

      if (this.towerBtn) {
        this.towerBtn.style.opacity = '1';
        this.towerBtn.style.borderColor = '#0071C5';
        this.towerBtn.style.boxShadow = '0 4px 25px rgba(0,113,197,0.4)';
        document.getElementById('tower-title').textContent = 'CLOUD TOWER';
        document.getElementById('tower-sub').textContent = 'Internet Server (Heavy Tasks)';
      }
      if (this.vaultBtn) {
        this.vaultBtn.style.borderColor = 'var(--chakra-cyan)';
        this.vaultBtn.style.boxShadow = '0 4px 25px rgba(56,217,255,0.4)';
      }
    }
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    // 1. Village Rooftops Arena Background
    this.arena.render(ctx, w, h);

    ctx.save();
    shake.apply(ctx);

    // 2. Mission Header HUD
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 31, 0.75)';
    ctx.strokeStyle = this.stormActive ? '#E63946' : 'rgba(56, 217, 255, 0.4)';
    ctx.lineWidth = 1.5;
    const hdrW = Math.min(w * 0.92, 380);
    ctx.beginPath();
    ctx.roundRect((w - hdrW) / 2, 60, hdrW, 36, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.stormActive ? '#FFA450' : 'var(--chakra-cyan)';
    ctx.font = 'bold 12px var(--font-ui), sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.stormActive ? '⛈️ WI-FI DOWN: LOCAL ON-DEVICE AI OPERATIONAL' : '🛡️ SHINOBI DATA DEFENSE: ROUTE THE INTEL',
      w / 2, 78
    );
    ctx.restore();

    // 3. Render Visual Vault Chest (Left Top)
    this._renderVault(ctx, w * 0.22, h * 0.23);

    // 4. Render Visual Cloud Tower (Right Top)
    this._renderTower(ctx, w * 0.78, h * 0.23);

    // 5. Render Active Scroll in Combat Center
    if (this.currentScroll) {
      this._renderActiveScroll(ctx, w, h);
    }

    // 6. Mandatory Regulatory Caption (Section 2 & 6)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '700 12px var(--font-ui), sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Some AI features run on your laptop. Whether a feature stays local depends on the app.', w / 2, h * 0.74);
    ctx.restore();

    particles.render(ctx);
    ctx.restore();
  }

  _renderActiveScroll(ctx, w, h) {
    const s = this.currentScroll;
    const isPrivate = s.type === 'private';
    const isCloud = s.type === 'cloud';

    // Position calculation
    let cx = w / 2;
    let cy = h * 0.46;

    // Drag offset
    if (this.dragX !== null && this.startX !== null) {
      cx += (this.dragX - this.startX) * 0.6;
    }

    // Entrance animation (swoops in from above)
    if (this.scrollAnim < 1) {
      cy += (1 - this.scrollAnim) * 120;
    }

    // Exit animation (flies towards chosen target)
    if (this.exitDir) {
      const targetX = this.exitDir === 'vault' ? w * 0.15 : w * 0.85;
      const targetY = h * 0.25;
      cx += (targetX - cx) * this.exitAnim;
      cy += (targetY - cy) * this.exitAnim;
    }

    ctx.save();
    ctx.translate(cx, cy);

    const scrollW = Math.min(w * 0.88, 330);
    const scrollH = 92;

    // Chakra aura glow
    const glowColor = isPrivate ? '#FF7A18' : (isCloud ? '#0071C5' : '#2ECC71');
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 22;

    // Scroll parchment body
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.roundRect(-scrollW / 2, -scrollH / 2, scrollW, scrollH, 12);
    ctx.fill();

    // Scroll Border
    ctx.strokeStyle = isPrivate ? '#D9531E' : (isCloud ? '#0071C5' : '#27AE60');
    ctx.lineWidth = 3;
    ctx.stroke();

    // Wooden Scroll Rollers on left & right
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.roundRect(-scrollW / 2 - 8, -scrollH / 2 - 4, 12, scrollH + 8, 4);
    ctx.roundRect(scrollW / 2 - 4, -scrollH / 2 - 4, 12, scrollH + 8, 4);
    ctx.fill();

    // Classification Badge (Top tag)
    ctx.fillStyle = isPrivate ? '#D9531E' : (isCloud ? '#0071C5' : '#27AE60');
    ctx.beginPath();
    ctx.roundRect(-scrollW / 2 + 16, -scrollH / 2 - 12, 175, 22, 6);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 11px var(--font-ui), sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isPrivate ? '🔒 CONFIDENTIAL INTEL' : (isCloud ? '☁️ HEAVY CLOUD TASK' : '💬 CASUAL PUBLIC DATA'),
      -scrollW / 2 + 103, -scrollH / 2 - 1
    );

    // Main Icon + Label
    ctx.fillStyle = '#0A0E1F';
    ctx.font = 'bold 22px var(--font-display), sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${s.icon}  ${s.label}`, 0, -4);

    // Meaning Subtext on parchment
    ctx.fillStyle = '#444';
    ctx.font = '700 11px var(--font-ui), sans-serif';
    ctx.fillText(
      isPrivate ? 'Contains private user details • Keep safe' : (isCloud ? 'Requires massive server compute' : 'Public information • Safe anywhere'),
      0, 22
    );

    // Direction Hint Arrows
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.font = '800 10px var(--font-ui), sans-serif';
    ctx.fillText('◄ FLICK LEFT TO VAULT  |  FLICK RIGHT TO CLOUD ►', 0, 36);

    ctx.restore();
  }

  _renderVault(ctx, vx, vy) {
    ctx.save();
    ctx.translate(vx, vy);

    const pulse = Math.sin(this.t * 3.5) * 5 + (this.vaultGlow * 18);
    ctx.fillStyle = 'rgba(56, 217, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(0, 0, 42 + pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#101A2F';
    ctx.strokeStyle = this.stormActive ? 'var(--gold-seal)' : 'var(--chakra-cyan)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-36, -26, 72, 52, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFF';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔒', 0, -4);

    ctx.font = 'bold 11px var(--font-ui), sans-serif';
    ctx.fillStyle = this.stormActive ? '#FFA450' : 'var(--chakra-cyan)';
    ctx.fillText(this.stormActive ? 'OFFLINE AI' : 'LOCAL VAULT', 0, 35);

    ctx.restore();
  }

  _renderTower(ctx, tx, ty) {
    ctx.save();
    ctx.translate(tx, ty);

    const isDark = this.stormActive;
    ctx.fillStyle = isDark ? 'rgba(30,30,45,0.4)' : 'rgba(0, 113, 197, 0.2)';
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isDark ? '#1C1F2B' : '#0F2342';
    ctx.strokeStyle = isDark ? '#E63946' : '#55B4FF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-36, -26, 72, 52, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFF';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isDark) {
      ctx.fillText('⚡', 0, -4);
    } else {
      ctx.fillText('☁️', 0, -4);
    }

    ctx.font = 'bold 11px var(--font-ui), sans-serif';
    ctx.fillStyle = isDark ? '#E63946' : '#55B4FF';
    ctx.fillText(isDark ? 'DISCONNECTED' : 'CLOUD TOWER', 0, 35);

    ctx.restore();
  }

  _finishStage() {
    this.isOver = true;
    this._cleanupControls();

    audio.playTaiko();
    audio.playVictoryBeat();
    shake.trigger(12, 0.5);

    state.stagesCleared = Math.max(state.stagesCleared, 2);
    updateHUD(0.5, 2);

    this._showVictoryBeat();
  }

  _showVictoryBeat() {
    const overlay = document.createElement('div');
    overlay.id = 'stage2-victory-beat';
    overlay.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: rgba(10, 14, 31, 0.95); backdrop-filter: blur(8px);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: clamp(14px, 3.5vw, 28px); animation: fadeIn 0.35s ease-out;
    `;

    let rank = 'Chunin Scout';
    if (this.score >= 80) rank = 'Jonin Master';
    else if (this.score < 50) rank = 'Genin Apprentice';

    overlay.innerHTML = `
      <div class="stage-cleared" style="margin-bottom: 2px;">
        CLEARED!
      </div>
      <div style="font-size: 13px; font-weight: 800; color: var(--chakra-cyan); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 10px;">
        STAGE 2: SEALED SCROLL SIEGE
      </div>

      <!-- PROMINENT SCORE DISPLAY -->
      <div style="background: linear-gradient(135deg, rgba(255,122,24,0.18), rgba(56,217,255,0.18)); border: 2px solid var(--gold-seal); border-radius: 14px; padding: 14px 20px; width: min(94%, 440px); text-align: center; margin-bottom: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.8), 0 0 20px rgba(245,184,61,0.35);">
        <div style="font-size: 12px; font-weight: 800; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.12em;">
          CHAKRA ENERGY SCORE
        </div>
        <div style="font-family: var(--font-display); font-size: clamp(34px, 9vw, 46px); color: var(--gold-seal); text-shadow: 0 0 20px var(--gold-seal); margin: 2px 0;">
          ⚡ ${this.score} PTS
        </div>
        <div style="display: flex; justify-content: space-around; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 8px; margin-top: 6px;">
          <div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.6);">LOCKED SECURE</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--chakra-cyan);">${this.locksClicked}</div>
          </div>
          <div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.6);">ACCURACY</div>
            <div style="font-size: 16px; font-weight: 800; color: #FFF;">${this.correctCount} / ${this.totalScrolls}</div>
          </div>
          <div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.6);">SHINOBI RANK</div>
            <div style="font-size: 16px; font-weight: 800; color: #FFA450;">${rank}</div>
          </div>
        </div>
      </div>

      <!-- Shikamaru Dialogue -->
      <div class="speech-bubble" style="text-align: center; margin-bottom: 12px;">
        <span style="color: #6B8E23;">Shikamaru:</span> “A plan beats a shiny box. When the storm cuts the internet, on-device features keep running.”
      </div>

      <!-- Shinobi Lesson End-Card -->
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(56,217,255,0.3); border-radius: 12px; padding: 12px 16px; width: min(94%, 440px); text-align: center; margin-bottom: 16px;">
        <div style="font-size: 12px; font-weight: 800; color: #FF7A18; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">
          What this means for your PC:
        </div>
        <div style="font-size: clamp(16px, 4.4vw, 20px); font-weight: 800; color: #FFFFFF; line-height: 1.25; margin-bottom: 6px;">
          “On-device AI keeps private work local and keeps working offline; cloud still has a place.”
        </div>
        <p style="font-size: 12px; color: rgba(255,255,255,0.8); line-height: 1.35; margin: 0;">
          Some AI features run on your laptop. Whether a feature stays local depends on the app.
        </p>
      </div>

      <!-- Continue Button -->
      <button id="stage2-continue-btn" class="seal-btn cyan" style="font-size: clamp(18px, 4.5vw, 22px); padding: 12px 36px; min-height: 52px;">
        CONTINUE TO MARKET ➔
      </button>
    `;

    document.getElementById('app').appendChild(overlay);

    overlay.querySelector('#stage2-continue-btn')?.addEventListener('click', () => {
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
    this._unbindKey?.();
    clearTimeout(this._feedbackTimer);
    this.char?.destroy();
    if (this.feedbackBanner) this.feedbackBanner.className = '';
    if (this.destContainer && this.destContainer.parentNode) {
      this.destContainer.parentNode.removeChild(this.destContainer);
    }
  }

  exit() {
    this._cleanupControls();
    const ov = document.getElementById('stage2-victory-beat');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }
}

export default SealedScrollSiegeStage;
