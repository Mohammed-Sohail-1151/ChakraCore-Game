// ============================================================
//  CHAKRA CORE – clone.js
//  Section 6: Stage 1 – Shadow Clone Defense
//
//  USER FIXES APPLIED:
//  1. INTERACTIVE BUTTONS: Real tactile HTML buttons for CPU [1],
//     GPU [2], NPU [3] with instant visual pressed states, audio
//     ticks, and immediate routing + full lane tapping on canvas.
//  2. SLOW PACING: Questions appear relaxed (one at a time,
//     taking 9.5 seconds to drift down, 3.5-4.0s spawn delay).
//  3. PROMINENT SCORE DISPLAY: Victory beat prominently displays
//     final Chakra Score, Accuracy, Max Combo, and Rank!
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake } from '../core/fx.js';
import { ForestArena } from '../arenas/forest.js';
import { TASKS } from '../data/tasks.js';
import { THEME, COLORS } from '../config.js';
import { state, updateHUD, showSubtitle } from '../main.js';
import { ShinobiCharacter } from '../ui/character.js';

export class ShadowCloneDefenseStage {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.arena = new ForestArena();
    this.t = 0;
    this.isOver = false;

    // 3 Engines / Lanes
    this.lanes = [
      { id: 'cpu', name: 'CPU', title: 'Quick Reflexes', color: '#FF7A18', glow: 'rgba(255,122,24,0.65)' },
      { id: 'gpu', name: 'GPU', title: 'Visual Power',   color: '#0071C5', glow: 'rgba(0,113,197,0.65)' },
      { id: 'npu', name: 'NPU', title: 'AI Stamina',     color: '#9B51E0', glow: 'rgba(155,81,224,0.65)' }
    ];

    // Pacing: 12 focused tasks, comfortable relaxed rhythm
    this.totalTasks = 12;
    this.tasksSpawned = 0;
    this.tasksResolvedCount = 0;
    this.tasksCorrect = 0;
    this.spawnTimer = 1.2; // 1.2s breather before first task spawns
    this.tasks = [];

    // Scoring & Combos
    this.combo = 0;
    this.maxCombo = 1;
    this.score = 0;

    // Clone visual animation timers
    this.cloneJutsu = [0, 0, 0];
    this.clonePulse = [0, 0, 0];

    // Feedback banner element
    this.feedbackBanner = document.getElementById('feedback-banner');
    this._feedbackTimer = null;

    // 1. Create real tactile HTML buttons for CPU, GPU, NPU
    this._createControlsDOM();

    // 2. Bind keyboard and screen tap controls
    this._bindControls();

    // 3. Original SVG Shinobi Character (Naruto)
    this.char = new ShinobiCharacter({ charId: 'nar', position: 'top-left', scale: 0.75 });

    // Opening character line
    setTimeout(() => {
      this._showBanner("Naruto: Clones, assemble! Tap CPU, GPU, or NPU!", false, 3000);
      this.char.say('nar_m1', 3200);
    }, 350);
  }

  _createControlsDOM() {
    this.controlsBar = document.createElement('div');
    this.controlsBar.id = 'clone-controls-bar';
    this.controlsBar.setAttribute('role', 'group');
    this.controlsBar.setAttribute('aria-label', 'Clone Engine Controls');

    const buttonDefs = [
      { idx: 0, id: 'cpu', cls: 'cpu-btn', key: '1', name: 'CPU', sub: 'Quick Reflex', tag: 'Apps • Logic' },
      { idx: 1, id: 'gpu', cls: 'gpu-btn', key: '2', name: 'GPU', sub: 'Visual Power', tag: 'Games • 3D' },
      { idx: 2, id: 'npu', cls: 'npu-btn', key: '3', name: 'NPU', sub: 'AI Stamina',   tag: 'Steady Low-Power' }
    ];

    this.cloneBtns = [];

    buttonDefs.forEach(def => {
      const btn = document.createElement('button');
      btn.className = `stage-clone-btn ${def.cls}`;
      btn.id = `stage-btn-${def.id}`;
      btn.setAttribute('aria-label', `${def.name}: ${def.sub}`);
      btn.innerHTML = `
        <span class="btn-key">[${def.key}]</span>
        <span class="btn-name">${def.name}</span>
        <span class="btn-sub">${def.sub}</span>
        <span class="btn-tag">${def.tag}</span>
      `;

      // Instant tactile feedback on pointerdown
      const trigger = (e) => {
        e?.preventDefault();
        e?.stopPropagation();
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 180);
        this._triggerLane(def.idx);
      };

      btn.addEventListener('pointerdown', trigger);
      btn.addEventListener('click', trigger);

      this.controlsBar.appendChild(btn);
      this.cloneBtns.push(btn);
    });

    document.getElementById('app').appendChild(this.controlsBar);
  }

  _bindControls() {
    // Tapping anywhere in the canvas or screen in the lane
    this._unbindPDown = engine.onPointerDown(e => {
      const w = engine.width;
      const laneWidth = w / 3;
      const laneIndex = Math.min(2, Math.max(0, Math.floor(e.x / laneWidth)));
      this._triggerLane(laneIndex);
    });

    // Swipe controls
    this._unbindPUp = engine.onPointerUp(e => {
      if (Math.abs(e.dx) > 35) {
        if (e.dx < 0) this._triggerLane(0);      // Swipe left -> CPU
        else if (e.dx > 0) this._triggerLane(2); // Swipe right -> NPU
      } else if (e.dy > 35) {
        this._triggerLane(1);                    // Swipe down -> GPU
      }
    });

    // Keyboard shortcuts (1, 2, 3 or Arrows)
    this._unbindKey = engine.onKeyDown(e => {
      if (e.key === '1' || e.key === 'ArrowLeft')  this._triggerLane(0);
      if (e.key === '2' || e.key === 'ArrowDown')  this._triggerLane(1);
      if (e.key === '3' || e.key === 'ArrowRight') this._triggerLane(2);
    });
  }

  _triggerLane(laneIdx) {
    if (this.isOver) return;
    const lane = this.lanes[laneIdx];
    this.cloneJutsu[laneIdx] = 0.45;
    this.clonePulse[laneIdx] = 1.0;

    // Flash the corresponding HTML button
    const btn = this.cloneBtns?.[laneIdx];
    if (btn) {
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 180);
    }

    // Audio click and haptic
    audio.playTick();
    navigator.vibrate?.(15);

    // Find lowest active task on screen
    let bestTask = null;
    let bestY = -1;
    for (const t of this.tasks) {
      if (!t.resolved && t.y > bestY) {
        bestY = t.y;
        bestTask = t;
      }
    }

    // If no active task is on screen yet, show reassuring prompt
    if (!bestTask) {
      this._showBanner(`[${lane.name}] Ready! Incoming task seal...`, false, 1500);
      return;
    }

    const isCorrect = (bestTask.correct === lane.id) || (bestTask.correct === 'both');

    if (isCorrect) {
      bestTask.resolved = true;
      bestTask.success = true;
      this.tasksResolvedCount++;
      this.tasksCorrect++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      const mult = Math.min(4, Math.floor(this.combo / 2) + 1);
      this.score += 8 * mult;

      // Audio & Jutsu FX
      audio.playCorrect();
      audio.playSmokePuff();
      navigator.vibrate?.(25);

      const w = engine.width;
      const cloneX = (laneIdx + 0.5) * (w / 3);
      const cloneY = this._getCloneY();

      particles.emit({
        x: cloneX, y: cloneY,
        count: 32, speed: 150, spread: 80,
        r: laneIdx === 0 ? 255 : (laneIdx === 1 ? 56 : 180),
        g: laneIdx === 0 ? 122 : (laneIdx === 1 ? 160 : 80),
        b: laneIdx === 0 ? 24 : (laneIdx === 1 ? 255 : 240),
        life: 0.7
      });

      // Feedback banner
      this._showBanner(`✓ Correct! ${bestTask.reason}`, false, 2500);
      this.char?.setPose('seal', 1100);

      if (this.combo === 2 || this.combo === 5) {
        this.char?.say('nar_good', 2200);
      }
    } else {
      bestTask.resolved = true;
      bestTask.success = false;
      this.tasksResolvedCount++;
      this.combo = 0; // Reset combo

      audio.playWrong();
      shake.trigger(8, 0.3);
      navigator.vibrate?.([30, 40, 30]);

      // Error banner & flinch
      this._showBanner(`✗ ${bestTask.reason}`, true, 2800);
      this.char?.setPose('flinch', 900);
      if (Math.random() > 0.4) {
        this.char?.say('nar_bad', 2000);
      }

      particles.emit({
        x: (laneIdx + 0.5) * (engine.width / 3),
        y: this._getCloneY(),
        count: 20, speed: 90, spread: 50,
        r: 230, g: 57, b: 70, life: 0.6
      });
    }

    // Update global state & HUD
    state.score = this.score;
    updateHUD(Math.min(1, this.score / 96), 0);

    // After resolving, give a 1.8s breath before spawning the next question
    if (this.tasksSpawned < this.totalTasks) {
      this.spawnTimer = 1.8;
    }

    // Check completion
    if (this.tasksResolvedCount >= this.totalTasks && !this.isOver) {
      setTimeout(() => this._finishStage(), 600);
    }
  }

  _showBanner(text, isError = false, durationMs = 2500) {
    if (!this.feedbackBanner) return;
    this.feedbackBanner.textContent = text;
    this.feedbackBanner.className = isError ? 'show error' : 'show';

    clearTimeout(this._feedbackTimer);
    this._feedbackTimer = setTimeout(() => {
      if (this.feedbackBanner) {
        this.feedbackBanner.className = '';
      }
    }, durationMs);
  }

  _getCloneY() {
    const h = engine.height;
    // Position comfortably above the bottom buttons bar
    return Math.max(h - 145, h * 0.74);
  }

  update(dt) {
    this.t += dt;
    const w = engine.width;
    const h = engine.height;

    this.arena.update(dt, w, h);
    particles.update(dt);
    shake.update(dt);

    for (let i = 0; i < 3; i++) {
      if (this.cloneJutsu[i] > 0) this.cloneJutsu[i] -= dt;
      if (this.clonePulse[i] > 0) this.clonePulse[i] -= dt * 2;
    }

    const cloneY = this._getCloneY();
    const spawnY = Math.max(92, h * 0.12);

    // Slow, gentle fall: 9.5 seconds to drift down from spawn to clone line
    const fallDuration = 9.5;
    const fallDistance = cloneY - spawnY;
    const currentSpeed = fallDistance / fallDuration;

    // Concurrency: at most 1 active question on screen so player can read calmly
    const activeTasks = this.tasks.filter(t => !t.resolved);

    if (this.tasksSpawned < this.totalTasks && activeTasks.length < 1 && !this.isOver) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 4.0; // 4s buffer

        const taskData = TASKS[this.tasksSpawned % TASKS.length];
        this.tasks.push({
          ...taskData,
          y: spawnY,
          speed: currentSpeed,
          resolved: false,
          success: false,
          index: this.tasksSpawned
        });
        this.tasksSpawned++;
      }
    }

    // Move falling tasks
    for (let i = this.tasks.length - 1; i >= 0; i--) {
      const task = this.tasks[i];
      if (!task.resolved) {
        task.y += task.speed * dt;

        // Reach bottom without answer: chakra leak, no fail state
        if (task.y >= cloneY - 15) {
          task.resolved = true;
          this.tasksResolvedCount++;
          this.combo = 0;

          audio.playWrong();
          shake.trigger(6, 0.25);
          this._showBanner(`Time up! ${task.reason}`, true, 2600);

          particles.emit({
            x: w / 2, y: task.y,
            count: 16, speed: 70, spread: 45,
            r: 255, g: 122, b: 24, life: 0.5
          });

          // Breath before next question
          if (this.tasksSpawned < this.totalTasks) {
            this.spawnTimer = 1.6;
          }

          if (this.tasksResolvedCount >= this.totalTasks && !this.isOver) {
            setTimeout(() => this._finishStage(), 600);
          }
        }
      } else {
        task.fadeAge = (task.fadeAge || 0) + dt;
        if (task.fadeAge > 0.35) {
          this.tasks.splice(i, 1);
        }
      }
    }
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;
    const laneW = w / 3;
    const cloneY = this._getCloneY();

    // 1. Forest Arena Background
    this.arena.render(ctx, w, h);

    ctx.save();
    shake.apply(ctx);

    // 2. Vertical Lane Dividers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(laneW, 90); ctx.lineTo(laneW, h);
    ctx.moveTo(laneW * 2, 90); ctx.lineTo(laneW * 2, h);
    ctx.stroke();

    // 3. Falling Task Seals (Min 22px to 28px bold label)
    this.tasks.forEach(task => {
      if (task.resolved && task.fadeAge) {
        ctx.globalAlpha = Math.max(0, 1 - task.fadeAge / 0.35);
      } else {
        ctx.globalAlpha = 1;
      }

      const tx = w / 2;
      const ty = task.y;
      const isEarlyHint = task.index < 3 && !task.resolved;

      let hintLaneIdx = 0;
      if (task.correct === 'gpu') hintLaneIdx = 1;
      else if (task.correct === 'npu') hintLaneIdx = 2;
      else if (task.correct === 'both') hintLaneIdx = 1;

      // Draw Task Seal Tag
      ctx.save();
      const tagW = Math.min(w * 0.9, 380);
      const tagH = 62;
      const tagX = tx - tagW / 2;
      const tagY = ty - tagH / 2;

      ctx.fillStyle = '#F2E6C9';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.roundRect(tagX, tagY, tagW, tagH, 10);
      ctx.fill();

      ctx.strokeStyle = '#D9531E';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#8B4513';
      ctx.fillRect(tagX, tagY, 8, tagH);
      ctx.fillRect(tagX + tagW - 8, tagY, 8, tagH);

      // Label: 22px-28px bold
      const fontSize = Math.round(Math.min(28, Math.max(22, w * 0.056)));
      ctx.font = `bold ${fontSize}px 'Rajdhani', sans-serif`;
      ctx.fillStyle = '#0A0E1F';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${task.icon} ${task.label}`, tx, ty);

      ctx.restore();

      // Hint ring for first 3 tasks
      if (isEarlyHint) {
        ctx.save();
        const hintX = (hintLaneIdx + 0.5) * laneW;
        const pulse = 56 + Math.sin(this.t * 7) * 7;
        ctx.strokeStyle = COLORS.chakraCyan;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(hintX, cloneY, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    ctx.globalAlpha = 1;

    // 4. Clones at bottom (100 to 120 px diameter discs)
    const cloneRadius = Math.round(Math.min(56, Math.max(46, w * 0.12)));

    this.lanes.forEach((lane, idx) => {
      const cx = (idx + 0.5) * laneW;
      const cy = cloneY;
      const isJutsu = this.cloneJutsu[idx] > 0;
      const pulseVal = this.clonePulse[idx];

      ctx.save();
      ctx.translate(cx, cy);

      // Outer Aura
      const auraPulse = Math.sin(this.t * 3.5 + idx) * (isJutsu ? 16 : 6);
      ctx.fillStyle = isJutsu ? '#FFFFFF' : lane.glow;
      ctx.beginPath();
      ctx.arc(0, 0, cloneRadius + auraPulse + (pulseVal * 10), 0, Math.PI * 2);
      ctx.fill();

      // NPU Calm Aura note
      if (lane.id === 'npu') {
        ctx.fillStyle = 'rgba(155, 81, 224, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, cloneRadius + 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clone Disc
      ctx.fillStyle = '#0A0E1F';
      ctx.beginPath();
      ctx.arc(0, 0, cloneRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Shinobi Silhouette inside
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(0, -cloneRadius * 0.22, cloneRadius * 0.32, 0, Math.PI * 2);
      ctx.fill();

      // Headband metal
      ctx.fillStyle = '#E6E6E6';
      ctx.fillRect(-cloneRadius * 0.3, -cloneRadius * 0.32, cloneRadius * 0.6, 6);

      // Clone Name: 26px bold
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold 24px 'Rajdhani', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lane.name, 0, cloneRadius * 0.36);

      ctx.restore();
    });

    // 5. Combo Indicator
    if (this.combo >= 2) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `bold clamp(22px, 5.5vw, 28px) var(--font-display), sans-serif`;
      ctx.fillStyle = COLORS.goldSeal;
      ctx.shadowColor = COLORS.flameOrange;
      ctx.shadowBlur = 12;
      const mult = Math.min(4, Math.floor(this.combo / 2) + 1);
      ctx.fillText(`${this.combo} STRIKE COMBO! (x${mult})`, w / 2, 78);
      ctx.restore();
    }

    particles.render(ctx);
    ctx.restore();
  }

  _finishStage() {
    this.isOver = true;
    this._cleanupControls();

    if (this.feedbackBanner) {
      this.feedbackBanner.className = '';
    }

    audio.playTaiko();
    audio.playVictoryBeat();
    shake.trigger(12, 0.5);

    state.stagesCleared = Math.max(state.stagesCleared, 1);
    updateHUD(0.25, 1);

    // Show Stage 1 Victory Beat WITH PROMINENT SCORE DISPLAY
    this._showVictoryBeat();
  }

  _showVictoryBeat() {
    const overlay = document.createElement('div');
    overlay.id = 'stage-victory-beat';
    overlay.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: rgba(10, 14, 31, 0.94); backdrop-filter: blur(8px);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: clamp(14px, 3.5vw, 28px); animation: fadeIn 0.35s ease-out;
    `;

    // Compute rank
    let rank = 'Chunin Scout';
    if (this.score >= 80) rank = 'Jonin Master';
    else if (this.score < 50) rank = 'Genin Apprentice';

    overlay.innerHTML = `
      <!-- CLEARED Stamp with Easing & Overshoot -->
      <div class="stage-cleared" style="margin-bottom: 2px;">
        CLEARED!
      </div>
      <div style="font-size: 13px; font-weight: 800; color: var(--chakra-cyan); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 10px;">
        STAGE 1: SHADOW CLONE DEFENSE
      </div>

      <!-- PROMINENT CHAKRA SCORE DISPLAY (User Fix) -->
      <div style="background: linear-gradient(135deg, rgba(255,122,24,0.18), rgba(56,217,255,0.18)); border: 2px solid var(--gold-seal); border-radius: 14px; padding: 14px 20px; width: min(94%, 440px); text-align: center; margin-bottom: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.8), 0 0 20px rgba(245,184,61,0.35);">
        <div style="font-size: 12px; font-weight: 800; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.12em;">
          CHAKRA ENERGY SCORE
        </div>
        <div style="font-family: var(--font-display); font-size: clamp(34px, 9vw, 46px); color: var(--gold-seal); text-shadow: 0 0 20px var(--gold-seal); margin: 2px 0;">
          ⚡ ${this.score} PTS
        </div>
        <div style="display: flex; justify-content: space-around; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 8px; margin-top: 6px;">
          <div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.6);">ACCURACY</div>
            <div style="font-size: 16px; font-weight: 800; color: #FFF;">${this.tasksCorrect} / ${this.totalTasks}</div>
          </div>
          <div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.6);">MAX STREAK</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--chakra-cyan);">${this.maxCombo}x</div>
          </div>
          <div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.6);">TRIAL RANK</div>
            <div style="font-size: 16px; font-weight: 800; color: #FFA450;">${rank}</div>
          </div>
        </div>
      </div>

      <!-- Character Speech Bubble (Paper-Scroll style) -->
      <div class="speech-bubble" style="text-align: center; margin-bottom: 12px;">
        <span style="color: #D9531E;">Naruto:</span> “Outstanding! You gathered ${this.score} Chakra Energy! Each engine proved its worth.”
      </div>

      <!-- End-Card Lesson (Min 20px per spec) -->
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(56,217,255,0.3); border-radius: 12px; padding: 12px 16px; width: min(94%, 440px); text-align: center; margin-bottom: 16px;">
        <div style="font-size: 12px; font-weight: 800; color: #FF7A18; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">
          Shinobi Lesson:
        </div>
        <div style="font-size: clamp(18px, 4.6vw, 22px); font-weight: 800; color: #FFFFFF; line-height: 1.25; margin-bottom: 6px;">
          “Three engines, three jobs. An AI PC shares the work.”
        </div>
        <p style="font-size: 13px; color: rgba(255,255,255,0.8); line-height: 1.35; margin: 0;">
          CPU for quick low-delay work; GPU for graphics; NPU for steady sustained AI at low power. Apps choose where work runs.
        </p>
      </div>

      <!-- Continue Button -->
      <button id="stage1-continue-btn" class="seal-btn cyan" style="font-size: clamp(18px, 4.5vw, 22px); padding: 12px 36px; min-height: 52px;">
        CONTINUE ➔
      </button>
    `;

    document.getElementById('app').appendChild(overlay);

    overlay.querySelector('#stage1-continue-btn')?.addEventListener('click', () => {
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
    clearTimeout(this._feedbackTimer);
    this.char?.destroy();
    if (this.feedbackBanner) {
      this.feedbackBanner.className = '';
    }
    if (this.controlsBar && this.controlsBar.parentNode) {
      this.controlsBar.parentNode.removeChild(this.controlsBar);
    }
  }

  exit() {
    this._cleanupControls();
    const ov = document.getElementById('stage-victory-beat');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }
}

export default ShadowCloneDefenseStage;
