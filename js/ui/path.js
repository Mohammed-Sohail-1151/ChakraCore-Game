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

    // Original SVG Shinobi Character (Master Jin)
    this.char = new ShinobiCharacter({ charId: 'kak', position: 'top-left', scale: 0.58, container: this.container });
    this.char.wrap.style.setProperty('top', '12px', 'important');
    this.char.wrap.style.setProperty('left', '12px', 'important');

    // Voice prompt from Kakashi
    setTimeout(() => {
      this.char.say('kak_path', 3200);
    }, 400);
  }

  _createDOM() {
    document.querySelectorAll('#path-select-screen').forEach(el => el.remove());

    this.container = document.createElement('section');
    this.container.id = 'path-select-screen';
    this.container.setAttribute('aria-label', 'Select Shinobi Path and Priority');
    this.container.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: radial-gradient(circle at 50% 28%, #2A1244 0%, #180D2B 65%, #080511 100%);
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
      padding: max(env(safe-area-inset-top), 20px) clamp(12px, 3vw, 20px) max(env(safe-area-inset-bottom), 24px);
      overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
      animation: fadeIn 0.4s ease-out; box-sizing: border-box;
    `;

    // Header title
    const header = document.createElement('div');
    header.style.cssText = 'text-align: center; margin-bottom: 16px; width: 100%;';
    header.innerHTML = `
      <div style="font-size: 14px; letter-spacing: 0.18em; color: var(--gold-seal); text-transform: uppercase; font-weight: 800;">Shinobi Assignment</div>
      <h2 style="font-family: var(--font-display); font-size: clamp(28px, 6vw, 38px); color: var(--gold-brush); margin: 4px 0; text-shadow: 0 0 16px rgba(245,184,61,0.5);">CHOOSE YOUR PATH</h2>
      <p style="font-size: 20px; font-weight: 600; color: #F4ECD8; max-width: 420px; margin: 0 auto; line-height: 1.3;">Select your ninja discipline and what matters most in your AI PC.</p>
    `;
    this.container.appendChild(header);

    // Section 1: Shinobi Path (4 options)
    const pathGroup = document.createElement('div');
    pathGroup.style.cssText = 'width: 100%; max-width: 460px; margin-bottom: 20px;';
    pathGroup.innerHTML = `
      <div style="font-size: 20px; font-weight: 800; color: var(--gold-seal); margin-bottom: 10px; letter-spacing: 0.06em;">1. YOUR DISCIPLINE:</div>
    `;

    const pathGrid = document.createElement('div');
    pathGrid.style.cssText = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%; box-sizing: border-box;';

    THEME.paths.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'choice-tile path-tile';
      btn.dataset.id = p.id;
      btn.setAttribute('aria-pressed', p.id === this.selectedPath ? 'true' : 'false');
      btn.style.cssText = `
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 4px; padding: 10px 8px; box-sizing: border-box; width: 100%;
        background: ${p.id === this.selectedPath ? 'linear-gradient(180deg, rgba(255, 122, 24, 0.35), rgba(120, 35, 5, 0.5))' : 'rgba(24, 13, 40, 0.7)'};
        border: 2px solid ${p.id === this.selectedPath ? 'var(--gold-seal)' : 'rgba(245, 184, 61, 0.35)'};
        box-shadow: ${p.id === this.selectedPath ? '0 0 18px rgba(255,122,24,0.6)' : 'none'};
        border-radius: var(--radius-md); color: #FFF; cursor: pointer;
        font-family: var(--font-ui); font-size: clamp(16px, 3.8vw, 19px); font-weight: 800;
        transition: all 0.2s; min-height: 60px; text-align: center;
      `;
      btn.innerHTML = `<span style="font-size: 24px;">${p.icon}</span> <span>${p.label}</span>`;
      btn.addEventListener('click', () => {
        this.selectedPath = p.id;
        audio.playTick();
        navigator.vibrate?.(10);
        pathGrid.querySelectorAll('.path-tile').forEach(tile => {
          const isSelected = tile.dataset.id === p.id;
          tile.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          tile.style.background = isSelected ? 'linear-gradient(180deg, rgba(255, 122, 24, 0.35), rgba(120, 35, 5, 0.5))' : 'rgba(24, 13, 40, 0.7)';
          tile.style.borderColor = isSelected ? 'var(--gold-seal)' : 'rgba(245, 184, 61, 0.35)';
          tile.style.boxShadow = isSelected ? '0 0 18px rgba(255,122,24,0.6)' : 'none';
        });
      });
      pathGrid.appendChild(btn);
    });
    pathGroup.appendChild(pathGrid);
    this.container.appendChild(pathGroup);

    // Section 2: Core Priority (5 options)
    const priGroup = document.createElement('div');
    priGroup.style.cssText = 'width: 100%; max-width: 460px; margin-bottom: 24px;';
    priGroup.innerHTML = `
      <div style="font-size: 20px; font-weight: 800; color: var(--flame-orange); margin-bottom: 10px; letter-spacing: 0.06em;">2. MAIN NEED (PRIORITY):</div>
    `;

    const priGrid = document.createElement('div');
    priGrid.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; width: 100%;';

    THEME.priorities.forEach(pr => {
      const btn = document.createElement('button');
      btn.className = 'choice-tile pri-tile';
      btn.dataset.id = pr.id;
      btn.setAttribute('aria-pressed', pr.id === this.selectedPriority ? 'true' : 'false');
      btn.style.cssText = `
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 10px 8px; gap: 4px; min-height: 56px;
        background: ${pr.id === this.selectedPriority ? 'linear-gradient(180deg, rgba(255, 122, 24, 0.35), rgba(120, 35, 5, 0.5))' : 'rgba(24, 13, 40, 0.7)'};
        border: 2px solid ${pr.id === this.selectedPriority ? 'var(--flame-orange)' : 'rgba(245, 184, 61, 0.35)'};
        box-shadow: ${pr.id === this.selectedPriority ? '0 0 16px rgba(255,122,24,0.6)' : 'none'};
        border-radius: var(--radius-md); color: #FFF; cursor: pointer;
        font-family: var(--font-ui); font-size: 20px; font-weight: 700;
        transition: all 0.2s; text-align: center;
      `;
      btn.innerHTML = `<span style="font-size: 22px;">${pr.icon}</span> <span>${pr.label}</span>`;
      btn.addEventListener('click', () => {
        this.selectedPriority = pr.id;
        audio.playTick();
        navigator.vibrate?.(10);
        priGrid.querySelectorAll('.pri-tile').forEach(tile => {
          const isSelected = tile.dataset.id === pr.id;
          tile.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          tile.style.background = isSelected ? 'linear-gradient(180deg, rgba(255, 122, 24, 0.35), rgba(120, 35, 5, 0.5))' : 'rgba(24, 13, 40, 0.7)';
          tile.style.borderColor = isSelected ? 'var(--flame-orange)' : 'rgba(245, 184, 61, 0.35)';
          tile.style.boxShadow = isSelected ? '0 0 16px rgba(255,122,24,0.6)' : 'none';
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
    confirmBtn.style.cssText = 'width: 100%; max-width: 460px; min-height: 54px; font-size: 20px; margin: 8px 0 16px 0;';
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
