// ============================================================
//  CHAKRA CORE – result.js
//  Section 11: Scroll of Destiny (Finale & Recommendations)
//
//  FEATURES:
//  - White flash + smoke burst entrance
//  - Scroll unrolls with paper sound
//  - Personalised Shinobi Title & Discipline
//  - Rank Stamp (Jonin 80+, Chunin 55+, Genin below) slams in with shake
//  - 3 Personalised Benefits fade in sequentially
//  - 3-Point Shinobi Checklist (Core Ultra, 40+ TOPS, on-device AI)
//  - Store CTA: "Show this scroll to the store associate..."
//  - Safe claim footnotes
//  - "Save Scroll as Image" (canvas to PNG download)
//  - "Play Again" button with clean state reset
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { particles, shake, whiteFlashSmoke } from '../core/fx.js';
import { buildRecommendation } from '../data/recs.js';
import { state, updateHUD } from '../main.js';
import { THEME } from '../config.js';
import { ShinobiCharacter } from './character.js';

export class ScrollOfDestinyScene {
  constructor(onPlayAgain) {
    this.onPlayAgain = onPlayAgain;
    this.t = 0;

    // Build recommendation using current state
    const score = state.score || 0;
    const maxScore = state.maxScore || 300;
    this.rec = buildRecommendation(state.path, state.priority, score, maxScore);

    // Falling golden sakura petals in background
    this.petals = Array.from({ length: 30 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.05 + Math.random() * 0.08,
      swaySpeed: 1.5 + Math.random() * 2,
      size: 4 + Math.random() * 5,
      color: Math.random() > 0.5 ? '#F5B83D' : '#FF7A18',
      alpha: 0.3 + Math.random() * 0.5
    }));

    this._createDOM();
    this._playEntrance();
  }

  _playEntrance() {
    audio.startMusic('victory');
    audio.playScrollUnroll();

    // Staggered reveals
    setTimeout(() => {
      // Rank stamp slam
      const stamp = document.getElementById('scroll-rank-stamp');
      if (stamp) {
        stamp.style.opacity = '1';
        stamp.style.transform = 'scale(1) rotate(-8deg)';
        audio.playSealStamp();
        shake.trigger(10, 0.35);
        navigator.vibrate?.([30, 40]);
      }
    }, 600);

    setTimeout(() => {
      this.char = new ShinobiCharacter({ charId: 'nar', position: 'bottom-right', scale: 0.72, container: this.container });
      this.char.setPose('seal', 3000);
      this.char.say('nar_win', 3500);
    }, 1200);
  }

  _createDOM() {
    this.container = document.createElement('div');
    this.container.id = 'scroll-destiny-container';
    this.container.style.cssText = `
      position: absolute; inset: 0; z-index: var(--z-overlay);
      background: radial-gradient(circle at 50% 30%, rgba(30, 16, 40, 0.94) 0%, rgba(10, 14, 31, 0.98) 85%);
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
      overflow-y: auto; -webkit-overflow-scrolling: touch;
      padding: clamp(14px, 3.5vw, 24px) 16px max(24px, env(safe-area-inset-bottom, 24px));
      animation: fadeIn 0.4s ease-out;
    `;

    const rankColor = this.rec.rank === 'Jonin' ? '#E63946' : (this.rec.rank === 'Chunin' ? '#F5B83D' : '#38D9FF');
    const rankKanji = this.rec.rank === 'Jonin' ? '上忍' : (this.rec.rank === 'Chunin' ? '中忍' : '下忍');

    this.container.innerHTML = `
      <!-- TOP DECORATIVE SCROLL ROLLER WITH GOLD FINIALS -->
      <div style="width: min(98%, 530px); display: flex; align-items: center; justify-content: center; height: 18px; margin-bottom: -3px; z-index: 2;">
        <div style="width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFE270, #B38600); box-shadow: 0 2px 5px rgba(0,0,0,0.6);"></div>
        <div style="flex: 1; height: 14px; background: linear-gradient(180deg, #5C2E14, #2B1508); border-top: 1px solid #8B5A2B; border-bottom: 1px solid #1A0D05; box-shadow: 0 3px 8px rgba(0,0,0,0.6);"></div>
        <div style="width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFE270, #B38600); box-shadow: 0 2px 5px rgba(0,0,0,0.6);"></div>
      </div>

      <!-- MAIN PARCHMENT SCROLL -->
      <div id="destiny-parchment" style="
        width: min(96%, 520px);
        background: linear-gradient(180deg, #FFFBF0 0%, #F5EAD4 60%, #ECE0C6 100%);
        border-left: 6px solid #8B5A2B; border-right: 6px solid #8B5A2B;
        border-radius: 4px; box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 30px rgba(245,184,61,0.25);
        color: #1A0F07; padding: clamp(18px, 4.5vw, 28px) clamp(16px, 4vw, 24px);
        position: relative; animation: unrollDown 0.6s cubic-bezier(0.16, 1, 0.3, 1);
      ">

        <!-- Watermark Clan Crest -->
        <div style="position: absolute; right: 12px; top: 12px; font-size: 64px; opacity: 0.07; font-family: var(--font-kanji); pointer-events: none; user-select: none;">
          渦巻
        </div>

        <!-- HEADER / PATH TITLE -->
        <div style="text-align: center; border-bottom: 2px dashed rgba(139,90,43,0.35); padding-bottom: 12px; margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 800; letter-spacing: 0.18em; color: #8B5A2B; text-transform: uppercase;">
            📜 SECRET SHINOBI SCROLL OF DESTINY
          </div>
          <h1 style="font-family: var(--font-display); font-size: clamp(24px, 6vw, 32px); color: #2A1408; margin: 4px 0 2px;">
            ${this.rec.scrollTitle}
          </h1>
          <div style="display: flex; gap: 8px; justify-content: center; align-items: center; font-size: 11px; font-weight: 700; color: #6E4720;">
            <span>PATH: ${state.path.toUpperCase()}</span>
            <span>•</span>
            <span>PRIORITY: ${state.priority.toUpperCase()}</span>
          </div>
        </div>

        <!-- FINAL OVERLOOK CINEMATIC ART (Hero overlooking ancient guardian cliff at sunset) -->
        <div style="margin-bottom: 16px; border-radius: 8px; overflow: hidden; border: 2px solid #8B5A2B; box-shadow: 0 4px 16px rgba(0,0,0,0.4); position: relative;">
          <img src="assets/art/final_overlook_bg.webp" alt="Shinobi hero on cliff overlook above lantern village at sunset" style="width: 100%; height: auto; display: block; aspect-ratio: 16/9; object-fit: cover;" loading="lazy" />
          <div style="background: rgba(42, 20, 8, 0.92); color: #F5EAD4; font-size: 11px; font-weight: 700; text-align: center; padding: 5px 8px; letter-spacing: 0.06em; border-top: 1px solid rgba(245, 184, 61, 0.4);">
            Shinobi Overlook — Guardian Cliffs at Dusk • Illustration, not a real model
          </div>
        </div>

        <!-- SLAMMING RANK SEAL STAMP -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(139,90,43,0.08); border-radius: 10px; padding: 10px 14px;">
          <div>
            <div style="font-size: 10px; font-weight: 800; color: #8B5A2B; letter-spacing: 0.1em; text-transform: uppercase;">
              TRIAL PERFORMANCE
            </div>
            <div style="font-family: var(--font-display); font-size: clamp(22px, 5.5vw, 28px); color: #0071C5;">
              ⚡ ${state.score} / ${state.maxScore} PTS
            </div>
            <div style="font-size: 12px; font-weight: 700; color: #3A2312;">
              ${this.rec.rankTitle}
            </div>
          </div>

          <div id="scroll-rank-stamp" style="
            width: 76px; height: 76px; border: 3px double ${rankColor}; border-radius: 50%;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            color: ${rankColor}; text-align: center;
            opacity: 0; transform: scale(2.2) rotate(15deg);
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            box-shadow: inset 0 0 10px ${rankColor}33, 0 3px 8px rgba(0,0,0,0.2);
            user-select: none;
          ">
            <span style="font-family: var(--font-kanji); font-size: 20px; font-weight: 900; line-height: 1;">${rankKanji}</span>
            <span style="font-size: 11px; font-weight: 900; letter-spacing: 0.08em;">${this.rec.rank.toUpperCase()}</span>
          </div>
        </div>

        <!-- RECOMMENDED CATEGORY (SAFE WORDING) -->
        <div style="background: #FFFFFF; border: 2px solid #8B5A2B; border-radius: 8px; padding: 12px 14px; margin-bottom: 14px; box-shadow: 0 2px 6px rgba(0,0,0,0.05);">
          <div style="font-size: 11px; font-weight: 800; color: #0071C5; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">
            🎯 Recommended AI PC Category
          </div>
          <div style="font-size: clamp(14px, 3.8vw, 16px); font-weight: 700; color: #1F140A; line-height: 1.45;">
            ${this.rec.category}
          </div>
        </div>

        <!-- 3 SHINOBI BENEFITS (STAGGERED FADE-IN) -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 800; color: #8B5A2B; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 6px;">
            ✨ Shinobi Jutsu Benefits For Your Path
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${this.rec.benefits.map((b, i) => `
              <div class="destiny-benefit-item" style="
                display: flex; align-items: flex-start; gap: 8px;
                background: rgba(255,255,255,0.7); border-radius: 6px; padding: 8px 10px;
                border-left: 3px solid #F5B83D; font-size: clamp(13px, 3.5vw, 14px); font-weight: 600; color: #2A170A;
                animation: fadeIn 0.4s ease-out forwards; animation-delay: ${0.2 + i * 0.2}s;
              ">
                <span style="color: #FF7A18; font-size: 14px; line-height: 1.2;">✦</span>
                <span>${b}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 3-POINT SHINOBI CHECKLIST -->
        <div style="background: rgba(0, 113, 197, 0.08); border: 2px dashed #0071C5; border-radius: 8px; padding: 10px 14px; margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 800; color: #0071C5; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">
            📜 3-Point Shinobi Store Checklist
          </div>
          <div style="font-size: clamp(12px, 3.3vw, 13px); color: #1E293B; line-height: 1.4;">
            <div><strong>1.</strong> ${this.rec.checklist[0]}</div>
            <div><strong>2.</strong> ${this.rec.checklist[1]}</div>
            <div><strong>3.</strong> ${this.rec.checklist[2]}</div>
          </div>
        </div>

        <!-- STORE ASSOCIATE CTA -->
        <div style="background: linear-gradient(135deg, rgba(245,184,61,0.25), rgba(255,122,24,0.15)); border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; text-align: center;">
          <div style="font-size: 11px; font-weight: 800; color: #B35300; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 2px;">
            🏬 In-Store Walk-In Mission
          </div>
          <div style="font-size: clamp(12px, 3.4vw, 14px); font-weight: 700; color: #221206; line-height: 1.35;">
            “${this.rec.cta}”
          </div>
        </div>

        <!-- SAFE CLAIM FOOTNOTE -->
        <div style="font-size: 10px; color: #7A6553; text-align: center; line-height: 1.35;">
          ${this.rec.footnote} • Illustration, not a real model.<br/>
          The NPU is built for steady, sustained AI at low power. Games run mostly on the GPU.
        </div>
      </div>

      <!-- BOTTOM DECORATIVE SCROLL ROLLER WITH GOLD FINIALS -->
      <div style="width: min(98%, 530px); display: flex; align-items: center; justify-content: center; height: 22px; margin-top: -3px; margin-bottom: 20px; z-index: 2;">
        <div style="width: 20px; height: 20px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFE270, #B38600); box-shadow: 0 3px 6px rgba(0,0,0,0.6);"></div>
        <div style="flex: 1; height: 16px; background: linear-gradient(180deg, #5C2E14, #2B1508); border-top: 1px solid #8B5A2B; border-bottom: 1px solid #1A0D05; box-shadow: 0 4px 10px rgba(0,0,0,0.7);"></div>
        <div style="width: 20px; height: 20px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFE270, #B38600); box-shadow: 0 3px 6px rgba(0,0,0,0.6);"></div>
      </div>

      <!-- ACTION BUTTONS -->
      <div style="display: flex; flex-direction: column; gap: 10px; width: min(94%, 400px); align-items: center;">
        <button id="destiny-save-img-btn" class="seal-btn" style="
          width: 100%; min-height: 52px; font-size: clamp(16px, 4.2vw, 19px);
          background: linear-gradient(135deg, #0071C5, #004D84);
          border-color: #38D9FF; box-shadow: 0 4px 20px rgba(0, 113, 197, 0.4);
        ">
          📥 SAVE SCROLL AS IMAGE
        </button>

        <button id="destiny-replay-btn" class="seal-btn" style="
          width: 100%; min-height: 48px; font-size: clamp(15px, 4vw, 18px);
          background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.3);
        ">
          🔄 PLAY AGAIN
        </button>
      </div>

      <!-- Save Toast Feedback -->
      <div id="destiny-toast" style="
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
        background: #0071C5; color: #FFF; font-weight: 800; font-size: 14px;
        padding: 10px 20px; border-radius: 20px; box-shadow: 0 6px 20px rgba(0,0,0,0.6);
        opacity: 0; pointer-events: none; transition: opacity 0.3s; z-index: 100;
      ">
        ✓ Scroll image saved to device!
      </div>
    `;

    document.getElementById('app').appendChild(this.container);

    // Save as Image handler
    this.container.querySelector('#destiny-save-img-btn')?.addEventListener('click', () => {
      audio.playSealStamp();
      this._saveScrollAsImage();
    });

    // Play Again handler
    this.container.querySelector('#destiny-replay-btn')?.addEventListener('click', () => {
      audio.playSealStamp();
      this.destroy();
      this.onPlayAgain?.();
    });
  }

  _saveScrollAsImage() {
    // Generate high-resolution offscreen canvas (1080 x 1700)
    const cw = 1080;
    const ch = 1720;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');

    // 1. Background dark wood tone
    ctx.fillStyle = '#0F0906';
    ctx.fillRect(0, 0, cw, ch);

    // 2. Parchment Body
    const pMargin = 40;
    const pW = cw - pMargin * 2;
    const pH = ch - pMargin * 2;
    const pGrad = ctx.createLinearGradient(0, pMargin, 0, pMargin + pH);
    pGrad.addColorStop(0, '#FFFDF5');
    pGrad.addColorStop(0.5, '#F7EED8');
    pGrad.addColorStop(1, '#ECDDC0');
    ctx.fillStyle = pGrad;
    ctx.fillRect(pMargin, pMargin, pW, pH);

    // Wooden Border Handles
    ctx.fillStyle = '#613411';
    ctx.fillRect(pMargin - 15, pMargin - 10, pW + 30, 20); // Top bar
    ctx.fillRect(pMargin - 15, pMargin + pH - 10, pW + 30, 20); // Bottom bar

    // Inner scroll frame
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 4;
    ctx.strokeRect(pMargin + 14, pMargin + 14, pW - 28, pH - 28);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.strokeRect(pMargin + 20, pMargin + 20, pW - 40, pH - 40);

    // Header
    ctx.fillStyle = '#8B5A2B';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SECRET SHINOBI SCROLL OF DESTINY • CHAKRA CORE', cw / 2, 130);

    // Title
    ctx.fillStyle = '#1A0D05';
    ctx.font = 'bold 50px sans-serif';
    ctx.fillText(this.rec.scrollTitle, cw / 2, 200);

    ctx.fillStyle = '#6E4720';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`PATH: ${state.path.toUpperCase()}  •  PRIORITY: ${state.priority.toUpperCase()}`, cw / 2, 245);

    // Divider
    ctx.strokeStyle = 'rgba(139,90,43,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pMargin + 40, 275);
    ctx.lineTo(cw - pMargin - 40, 275);
    ctx.stroke();

    // Trial Score & Rank Stamp
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8B5A2B';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('CHAKRA TRIAL SCORE', 100, 330);

    ctx.fillStyle = '#0071C5';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(`⚡ ${state.score} / ${state.maxScore} PTS`, 100, 395);

    ctx.fillStyle = '#3A2312';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(this.rec.rankTitle, 100, 440);

    // Rank Seal Stamp on right
    const stampX = cw - 180;
    const stampY = 380;
    const stampColor = this.rec.rank === 'Jonin' ? '#D92534' : (this.rec.rank === 'Chunin' ? '#D48806' : '#0071C5');
    const stampKanji = this.rec.rank === 'Jonin' ? '上忍' : (this.rec.rank === 'Chunin' ? '中忍' : '下忍');

    ctx.save();
    ctx.translate(stampX, stampY);
    ctx.rotate(-0.1);
    ctx.strokeStyle = stampColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 65, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = stampColor;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(stampKanji, 0, 8);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(this.rec.rank.toUpperCase(), 0, 42);
    ctx.restore();

    // Recommended Category Box
    const catBoxY = 490;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(80, catBoxY, cw - 160, 160);
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 3;
    ctx.strokeRect(80, catBoxY, cw - 160, 160);

    ctx.fillStyle = '#0071C5';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🎯 RECOMMENDED INTEL AI PC CATEGORY', 110, catBoxY + 40);

    ctx.fillStyle = '#1F140A';
    ctx.font = '28px sans-serif';
    this._drawWrappedText(ctx, this.rec.category, 110, catBoxY + 80, cw - 220, 36);

    // 3 Shinobi Benefits
    const benY = 700;
    ctx.fillStyle = '#8B5A2B';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('✨ SHINOBI JUTSU BENEFITS FOR YOUR PATH', 80, benY);

    this.rec.benefits.forEach((b, i) => {
      const rowY = benY + 40 + i * 80;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(80, rowY, cw - 160, 64);
      ctx.fillStyle = '#FF7A18';
      ctx.fillRect(80, rowY, 8, 64);

      ctx.fillStyle = '#FF7A18';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('✦', 110, rowY + 42);

      ctx.fillStyle = '#221206';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(b, 150, rowY + 42);
    });

    // 3-Point Shinobi Store Checklist
    const chkY = 1010;
    ctx.fillStyle = 'rgba(0, 113, 197, 0.08)';
    ctx.fillRect(80, chkY, cw - 160, 220);
    ctx.strokeStyle = '#0071C5';
    ctx.lineWidth = 3;
    ctx.strokeRect(80, chkY, cw - 160, 220);

    ctx.fillStyle = '#0071C5';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('📜 3-POINT SHINOBI STORE CHECKLIST', 110, chkY + 45);

    ctx.fillStyle = '#1E293B';
    ctx.font = '24px sans-serif';
    ctx.fillText(`1. ${this.rec.checklist[0]}`, 110, chkY + 95);
    ctx.fillText(`2. ${this.rec.checklist[1]}`, 110, chkY + 140);
    ctx.fillText(`3. ${this.rec.checklist[2]}`, 110, chkY + 185);

    // In-Store CTA
    const ctaY = 1270;
    ctx.fillStyle = 'rgba(245, 184, 61, 0.3)';
    ctx.fillRect(80, ctaY, cw - 160, 150);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.strokeRect(80, ctaY, cw - 160, 150);

    ctx.fillStyle = '#B35300';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('🏬 IN-STORE WALK-IN MISSION', 110, ctaY + 40);

    ctx.fillStyle = '#221206';
    ctx.font = 'bold 24px sans-serif';
    this._drawWrappedText(ctx, `“${this.rec.cta}”`, 110, ctaY + 80, cw - 220, 34);

    // Footnotes & Safe Claims
    ctx.fillStyle = '#7A6553';
    ctx.font = '19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.rec.footnote + ' • Illustration, not a real model.', cw / 2, 1475);
    ctx.fillText('The NPU is built for steady, sustained AI at low power. Games run mostly on the GPU.', cw / 2, 1510);
    ctx.fillText('Intel x CMRIT 1 Million Minds • Chakra Core: The Shinobi Trial of the AI PC', cw / 2, 1545);

    // Download PNG
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `chakra-core-scroll-${state.path}-${this.rec.rank.toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Show toast
      const toast = document.getElementById('destiny-toast');
      if (toast) {
        toast.style.opacity = '1';
        setTimeout(() => { toast.style.opacity = '0'; }, 2800);
      }
    } catch (err) {
      console.warn('Canvas export error:', err);
    }
  }

  _drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
  }

  update(dt) {
    this.t += dt;
    particles.update(dt);
    shake.update(dt);

    // Update floating golden sakura petals
    this.petals.forEach(p => {
      p.y += p.speed * dt;
      p.x += Math.sin(this.t * p.swaySpeed + p.y * 5) * 0.02 * dt;
      if (p.y > 1.05) {
        p.y = -0.05;
        p.x = Math.random();
      }
    });
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    // Atmospheric deep indigo backdrop
    ctx.fillStyle = '#0A0E1F';
    ctx.fillRect(0, 0, w, h);

    // Render floating golden petals
    ctx.save();
    this.petals.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.ellipse(p.x * w, p.y * h, p.size, p.size * 0.6, p.y * 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    particles.render(ctx);
  }

  destroy() {
    this.char?.destroy();
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }

  exit() {
    this.destroy();
  }
}

export default ScrollOfDestinyScene;
