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
import { MissionCompleteOverlay } from '../ui/stage-clear.js';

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

    // 3. Original SVG Shinobi Character (Naruto) - clean up any stale avatars first
    document.querySelectorAll('.shinobi-char-wrap').forEach(el => el.remove());
    this.char = new ShinobiCharacter({ charId: 'nar', position: 'top-left', scale: 0.75 });

    // Hide footer label during gameplay to prevent overlapping controls
    const fl = document.getElementById('footer-label');
    if (fl) fl.style.display = 'none';

    // Opening character line
    setTimeout(() => {
      this._showBanner("Naruto: Clones, assemble! Tap CPU, GPU, or NPU!", false, 3000);
      this.char.say('nar_m1', 3200);
    }, 350);
  }

  _createControlsDOM() {
    document.querySelectorAll('#clone-controls-bar').forEach(el => el.remove());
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

    // 4. Clones at bottom: Rim-lit clones with a glowing aura
    const cloneRadius = Math.round(Math.min(56, Math.max(46, w * 0.12)));

    this.lanes.forEach((lane, idx) => {
      const cx = (idx + 0.5) * laneW;
      const cy = cloneY;
      const isJutsu = this.cloneJutsu[idx] > 0;
      const pulseVal = this.clonePulse[idx];

      ctx.save();
      ctx.translate(cx, cy);

      // Layer 1: Multi-ring Glowing Chakra Aura
      const auraPulse = Math.sin(this.t * 3.5 + idx) * (isJutsu ? 16 : 7);
      const auraGrad = ctx.createRadialGradient(0, 0, cloneRadius * 0.6, 0, 0, cloneRadius + auraPulse + 18);
      auraGrad.addColorStop(0, isJutsu ? 'rgba(255,255,255,0.7)' : lane.glow);
      auraGrad.addColorStop(0.7, lane.color);
      auraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cloneRadius + auraPulse + (pulseVal * 12) + 16, 0, Math.PI * 2);
      ctx.fill();

      // NPU Calm Stamina Aura note
      if (lane.id === 'npu') {
        ctx.fillStyle = 'rgba(155, 81, 224, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, cloneRadius + 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 2: Clone Disc Background with Dark Ink Depth
      const discGrad = ctx.createRadialGradient(0, -cloneRadius * 0.3, 4, 0, 0, cloneRadius);
      discGrad.addColorStop(0, '#1E1235');
      discGrad.addColorStop(1, '#0A0614');
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cloneRadius, 0, Math.PI * 2);
      ctx.fill();

      // Layer 3: Metallic Paper Outer Border
      ctx.strokeStyle = isJutsu ? '#FFF' : lane.color;
      ctx.lineWidth = isJutsu ? 4.5 : 3.5;
      ctx.shadowColor = lane.color;
      ctx.shadowBlur = isJutsu ? 24 : 12;
      ctx.stroke();

      // Layer 4: Rim-lit Shinobi Clone Silhouette
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, cloneRadius - 3, 0, Math.PI * 2);
      ctx.clip();

      // Torso / shoulders
      ctx.fillStyle = '#100B1E';
      ctx.beginPath();
      ctx.ellipse(0, cloneRadius * 0.72, cloneRadius * 0.7, cloneRadius * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Right-side warm orange rim lighting
      ctx.strokeStyle = '#FFA450';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, cloneRadius * 0.72, cloneRadius * 0.7, -0.4, 0.8);
      ctx.stroke();

      // Left-side cyan rim lighting
      ctx.strokeStyle = '#38D9FF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, cloneRadius * 0.72, cloneRadius * 0.7, Math.PI * 0.6, Math.PI * 1.1);
      ctx.stroke();

      // Head silhouette
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(0, -cloneRadius * 0.18, cloneRadius * 0.32, 0, Math.PI * 2);
      ctx.fill();

      // Rim light around head
      ctx.strokeStyle = '#FFD269';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -cloneRadius * 0.18, cloneRadius * 0.32, -0.8, 1.2);
      ctx.stroke();

      // Shinobi Headband Metal Plate
      ctx.fillStyle = '#EAEAEA';
      ctx.fillRect(-cloneRadius * 0.3, -cloneRadius * 0.28, cloneRadius * 0.6, 6);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.strokeRect(-cloneRadius * 0.3, -cloneRadius * 0.28, cloneRadius * 0.6, 6);

      // Original Spiral-Wave Center Emblem on Headband
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -cloneRadius * 0.28 + 3, 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      // Clone Name Label: min 20px bold display type
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold 22px var(--font-ui), sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lane.name, 0, cloneRadius * 0.38);

      ctx.restore();
    });

    // 5. Combo Indicator
    if (this.combo >= 2) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `bold clamp(24px, 5.5vw, 30px) var(--font-display), sans-serif`;
      ctx.fillStyle = COLORS.goldSeal;
      ctx.shadowColor = COLORS.flameOrange;
      ctx.shadowBlur = 14;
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

    state.stagesCleared = Math.max(state.stagesCleared, 1);
    updateHUD(0.25, 1);

    // Show Stage 1 Mission Complete Screen
    this._showVictoryBeat();
  }

  _showVictoryBeat() {
    // Compute rank and stars
    let rank = 'Chunin Scout';
    let stars = 2;
    if (this.score >= 80) {
      rank = 'Jonin Master';
      stars = 3;
    } else if (this.score < 50) {
      rank = 'Genin Apprentice';
      stars = 1;
    }

    new MissionCompleteOverlay({
      stageNum: 'STAGE 1',
      stageTitle: 'SHADOW CLONE DEFENSE',
      score: this.score,
      stars: stars,
      stats: [
        { label: 'ACCURACY', val: `${this.tasksCorrect} / ${this.totalTasks}` },
        { label: 'MAX STREAK', val: `${this.maxCombo}x`, color: '#38D9FF' },
        { label: 'TRIAL RANK', val: rank, color: '#FFA450' }
      ],
      lessonQuote: 'Three engines, three jobs. An AI PC shares the work.',
      lessonBody: 'CPU for quick reflex tasks; GPU for visual creation and gaming; NPU for steady sustained AI workloads at low power.',
      onNext: () => {
        this.exit();
        this.onComplete?.();
      },
      onSkip: () => {
        this.exit();
        this.onComplete?.();
      }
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
    const fl = document.getElementById('footer-label');
    if (fl) fl.style.display = '';
  }

  exit() {
    this._cleanupControls();
    const ov = document.getElementById('stage-victory-beat');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }
}

export default ShadowCloneDefenseStage;
