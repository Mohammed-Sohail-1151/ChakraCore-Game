// ============================================================
//  CHAKRA CORE – path.js
//  Section 3 & 11: Path & Priority Selection Screen
//  Kakashi voice line: "Observe first, then choose."
//  Seal slam transition into stage briefing.
// ============================================================

import { audio } from '../core/audio.js';
import { shake, particles } from '../core/fx.js';
import { THEME, COLORS } from '../config.js';
import { state, showSubtitle } from '../main.js';
import { ShinobiCharacter } from './character.js';

export class PathSelectScene {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.selectedPath = 'student';
    this.selectedPriority = 'ai';

    this._createDOM();

    // Original SVG Shinobi Character (Kakashi)
    this.char = new ShinobiCharacter({ charId: 'kak', position: 'top-left', scale: 0.65, container: this.container });

    // Voice prompt from Kakashi
    setTimeout(() => {
      this.char.say('kak_path', 3200);
    }, 400);
  }

  _createDOM() {
    this.container = document.createElement('section');
    this.container.id = 'path-select-screen';
    this.container.setAttribute('aria-label', 'Select Shinobi Path and Priority');
    this.container.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: radial-gradient(circle at 50% 30%, #131A35 0%, #0A0E1F 80%);
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
      padding: clamp(16px, 3vh, 32px) clamp(16px, 4vw, 32px);
      overflow-y: auto; -webkit-overflow-scrolling: touch;
      animation: fadeIn 0.4s ease-out;
    `;

    // Header title
    const header = document.createElement('div');
    header.style.cssText = 'text-align: center; margin-bottom: 14px; width: 100%;';
    header.innerHTML = `
      <div style="font-size: 11px; letter-spacing: 0.15em; color: var(--chakra-cyan); text-transform: uppercase;">Shinobi Assignment</div>
      <h2 style="font-family: var(--font-display); font-size: clamp(22px, 5.5vw, 32px); color: #fff; margin: 2px 0;">CHOOSE YOUR PATH</h2>
      <p style="font-size: 13px; color: rgba(255,255,255,0.7); max-width: 380px; margin: 0 auto;">Select your ninja discipline and what matters most in your AI PC.</p>
    `;
    this.container.appendChild(header);

    // Section 1: Shinobi Path (4 options)
    const pathGroup = document.createElement('div');
    pathGroup.style.cssText = 'width: 100%; max-width: 440px; margin-bottom: 16px;';
    pathGroup.innerHTML = `
      <div style="font-size: 12px; font-weight: 700; color: var(--gold-seal); margin-bottom: 8px; letter-spacing: 0.05em;">1. YOUR DISCIPLINE:</div>
    `;

    const pathGrid = document.createElement('div');
    pathGrid.style.cssText = 'display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; width: 100%;';

    THEME.paths.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'choice-tile path-tile';
      btn.dataset.id = p.id;
      btn.setAttribute('aria-pressed', p.id === this.selectedPath ? 'true' : 'false');
      btn.style.cssText = `
        display: flex; align-items: center; gap: 10px; padding: 12px;
        background: ${p.id === this.selectedPath ? 'rgba(56, 217, 255, 0.18)' : 'rgba(255, 255, 255, 0.05)'};
        border: 2px solid ${p.id === this.selectedPath ? 'var(--chakra-cyan)' : 'rgba(255, 255, 255, 0.15)'};
        border-radius: var(--radius-md); color: #fff; cursor: pointer;
        font-family: var(--font-ui); font-size: 14px; font-weight: 700;
        transition: all 0.2s; min-height: 50px; text-align: left;
      `;
      btn.innerHTML = `<span style="font-size: 20px;">${p.icon}</span> <span>${p.label}</span>`;
      btn.addEventListener('click', () => {
        this.selectedPath = p.id;
        audio.playTick();
        navigator.vibrate?.(10);
        pathGrid.querySelectorAll('.path-tile').forEach(tile => {
          const isSelected = tile.dataset.id === p.id;
          tile.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          tile.style.background = isSelected ? 'rgba(56, 217, 255, 0.18)' : 'rgba(255, 255, 255, 0.05)';
          tile.style.borderColor = isSelected ? 'var(--chakra-cyan)' : 'rgba(255, 255, 255, 0.15)';
        });
      });
      pathGrid.appendChild(btn);
    });
    pathGroup.appendChild(pathGrid);
    this.container.appendChild(pathGroup);

    // Section 2: Core Priority (5 options)
    const priGroup = document.createElement('div');
    priGroup.style.cssText = 'width: 100%; max-width: 440px; margin-bottom: 20px;';
    priGroup.innerHTML = `
      <div style="font-size: 12px; font-weight: 700; color: var(--flame-orange); margin-bottom: 8px; letter-spacing: 0.05em;">2. MAIN NEED (PRIORITY):</div>
    `;

    const priGrid = document.createElement('div');
    priGrid.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; width: 100%;';

    THEME.priorities.forEach(pr => {
      const btn = document.createElement('button');
      btn.className = 'choice-tile pri-tile';
      btn.dataset.id = pr.id;
      btn.setAttribute('aria-pressed', pr.id === this.selectedPriority ? 'true' : 'false');
      btn.style.cssText = `
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 10px 8px; gap: 4px; min-height: 52px;
        background: ${pr.id === this.selectedPriority ? 'rgba(255, 122, 24, 0.2)' : 'rgba(255, 255, 255, 0.05)'};
        border: 2px solid ${pr.id === this.selectedPriority ? 'var(--flame-orange)' : 'rgba(255, 255, 255, 0.15)'};
        border-radius: var(--radius-md); color: #fff; cursor: pointer;
        font-family: var(--font-ui); font-size: 12px; font-weight: 700;
        transition: all 0.2s; text-align: center;
      `;
      btn.innerHTML = `<span style="font-size: 18px;">${pr.icon}</span> <span>${pr.label}</span>`;
      btn.addEventListener('click', () => {
        this.selectedPriority = pr.id;
        audio.playTick();
        navigator.vibrate?.(10);
        priGrid.querySelectorAll('.pri-tile').forEach(tile => {
          const isSelected = tile.dataset.id === pr.id;
          tile.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          tile.style.background = isSelected ? 'rgba(255, 122, 24, 0.2)' : 'rgba(255, 255, 255, 0.05)';
          tile.style.borderColor = isSelected ? 'var(--flame-orange)' : 'rgba(255, 255, 255, 0.15)';
        });
      });
      priGrid.appendChild(btn);
    });
    priGroup.appendChild(priGrid);
    this.container.appendChild(priGroup);

    // Confirm Seal Slam Button
    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'seal-btn';
    confirmBtn.id = 'path-confirm-btn';
    confirmBtn.innerHTML = `📜 COMMENCE TRIAL ➔`;
    confirmBtn.style.cssText = 'width: 100%; max-width: 440px; margin-top: 4px;';
    confirmBtn.addEventListener('click', () => this._onConfirm());
    this.container.appendChild(confirmBtn);

    document.getElementById('app').appendChild(this.container);
  }

  _onConfirm() {
    state.path = this.selectedPath;
    state.priority = this.selectedPriority;

    // Seal slam sound + screen shake transition (per spec Section 3 & 7)
    audio.playSealStamp();
    shake.trigger(14, 0.4);

    // Particle burst
    particles.emit({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      count: 30, speed: 120, spread: 60,
      r: 255, g: 122, b: 24, life: 0.6
    });

    this.container.style.transition = 'opacity 0.3s, transform 0.3s';
    this.container.style.opacity = '0';
    this.container.style.transform = 'scale(0.95)';

    setTimeout(() => {
      this.exit();
      this.onComplete?.();
    }, 320);
  }

  update(dt) {
    shake.update(dt);
    particles.update(dt);
  }

  render(ctx) {
    // Clear canvas behind UI
    ctx.fillStyle = '#0A0E1F';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    particles.render(ctx);
  }

  exit() {
    this.char?.destroy();
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}

export default PathSelectScene;
