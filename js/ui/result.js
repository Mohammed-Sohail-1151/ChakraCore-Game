// ============================================================
//  CHAKRA CORE – result.js
//  Section 11: Scroll of Destiny (Finale & Recommendations)
//
//  SPECIFICATION:
//  - BACKGROUND: Final overlook art (hero from behind at sunset above lantern village),
//    slowly zooming, with drifting leaves and glowing particles.
//  - SEQUENCE: White flash and smoke burst, realistic scroll with wooden rollers descends
//    and unrolls with paper sound. Line by line fade-in / soft ink-write effect:
//    1) Personal title and rank stamp (existing logic)
//    2) Your mission: recommended category and three benefits (existing logic)
//    3) THE INTEL MESSAGE (exact required text, large and readable)
//    4) THE CTA: "Show this scroll to the store associate and ask to try these features on a compatible Intel Core Ultra AI PC."
//    5) Buttons: Save Scroll as Image, Play Again
//    6) Footer: "Fan-made competition demo. Illustrations, not real models. Not an official Intel product."
// ============================================================

import { engine } from '../core/engine.js';
import { audio } from '../core/audio.js';
import { shake, whiteFlashSmoke } from '../core/fx.js';
import { buildRecommendation } from '../data/recs.js';
import { state, updateHUD } from '../main.js';

export class ScrollOfDestinyScene {
  constructor(onPlayAgain) {
    this.onPlayAgain = onPlayAgain;
    this.t = 0;

    // Recommendation logic from current trial choices and score
    const score = state.score || 0;
    const maxScore = state.maxScore || 300;
    this.rec = buildRecommendation(state.path, state.priority, score, maxScore);

    // Preload the final overlook key art
    this.bgImg = new Image();
    this.bgLoaded = false;
    this.bgImg.src = 'assets/art/final_overlook_bg.webp';
    this.bgImg.onload = () => { this.bgLoaded = true; };

    // Procedural drifting leaves (autumn orange, amber, crimson)
    this.leaves = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random() * 1.1 - 0.1,
      speedY: 0.04 + Math.random() * 0.06,
      speedX: 0.02 + Math.random() * 0.035,
      swaySpeed: 1.2 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      size: 6 + Math.random() * 8,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.5,
      color: Math.random() > 0.5 ? '#E06D24' : (Math.random() > 0.5 ? '#F5B83D' : '#C43A27'),
      alpha: 0.5 + Math.random() * 0.4
    }));

    // Glowing warm lantern embers & chakra particles drifting upward
    this.particles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random() * 1.1,
      speedY: 0.03 + Math.random() * 0.07,
      swaySpeed: 1.5 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      size: 2.5 + Math.random() * 4,
      color: Math.random() > 0.35 ? '#FFA450' : '#38D9FF',
      alpha: 0.4 + Math.random() * 0.55
    }));

    this._createDOM();
    this._playEntrance();
  }

  _playEntrance() {
    // 1. White flash and smoke burst entrance
    whiteFlashSmoke(750);

    // 2. Paper unroll sound & celebratory music/beat
    audio.playScrollUnroll();
    audio.playVictoryBeat();
    audio.startMusic('victory');

    // 3. Staggered Rank Seal Stamp slam with screen shake
    setTimeout(() => {
      const stamp = document.getElementById('scroll-rank-stamp');
      if (stamp) {
        stamp.style.opacity = '1';
        stamp.style.transform = 'scale(1) rotate(-8deg)';
        audio.playSealStamp();
        shake.trigger(10, 0.35);
        navigator.vibrate?.([30, 40]);
      }
    }, 850);
  }

  _createDOM() {
    // Ensure no duplicate scroll containers
    document.querySelectorAll('#scroll-destiny-container').forEach(el => el.remove());

    this.container = document.createElement('div');
    this.container.id = 'scroll-destiny-container';
    this.container.className = 'destiny-overlay';
    this.container.setAttribute('role', 'dialog');
    this.container.setAttribute('aria-modal', 'true');
    this.container.setAttribute('aria-label', 'Secret Shinobi Scroll of Destiny');

    const rankColor = this.rec.rank === 'Jonin' ? '#D92534' : (this.rec.rank === 'Chunin' ? '#D48806' : '#0071C5');
    const rankKanji = this.rec.rank === 'Jonin' ? '上忍' : (this.rec.rank === 'Chunin' ? '中忍' : '下忍');

    this.container.innerHTML = `
      <div class="destiny-scroll-shell">
        <!-- Top Wooden Roller with Gold Finials -->
        <div class="scroll-roller top" aria-hidden="true"></div>

        <!-- Main Parchment Body -->
        <div id="destiny-parchment" class="destiny-parchment">
          <!-- Watermark Clan Crest -->
          <div class="parchment-watermark" aria-hidden="true">渦巻</div>

          <!-- LINE 1: Personal title and rank stamp (existing logic) -->
          <section class="destiny-line destiny-line-1" aria-label="Personal Title and Trial Rank">
            <div class="scroll-super-title">📜 SECRET SHINOBI SCROLL OF DESTINY</div>
            <h1 class="scroll-destiny-title">${this.rec.scrollTitle}</h1>
            <div class="scroll-meta-row">
              <span class="meta-pill">PATH: ${(state.path || 'GENIN').toUpperCase()}</span>
              <span class="meta-sep">•</span>
              <span class="meta-pill">PRIORITY: ${(state.priority || 'AI').toUpperCase()}</span>
            </div>

            <div class="rank-performance-card">
              <div class="rank-text-col">
                <div class="perf-label">CHAKRA TRIAL SCORE</div>
                <div class="perf-score">⚡ ${state.score || 0} / ${state.maxScore || 300} PTS</div>
                <div class="perf-title">${this.rec.rankTitle}</div>
              </div>
              <div id="scroll-rank-stamp" class="rank-seal-stamp" style="border-color:${rankColor}; color:${rankColor};">
                <span class="stamp-kanji">${rankKanji}</span>
                <span class="stamp-rank-name">${this.rec.rank.toUpperCase()}</span>
                <span class="stamp-sub">SHINOBI</span>
              </div>
            </div>
          </section>

          <div class="scroll-divider-line" aria-hidden="true"></div>

          <!-- LINE 2: Your mission: recommended category and three benefits (existing logic) -->
          <section class="destiny-line destiny-line-2" aria-label="Your Shinobi Mission">
            <div class="section-tag-gold">🎯 YOUR SHINOBI MISSION</div>
            <div class="mission-category-card">
              <div class="category-header">RECOMMENDED INTEL AI PC CATEGORY</div>
              <div class="category-body">${this.rec.category}</div>
            </div>

            <div class="benefits-container">
              <div class="benefits-header">✨ Three Jutsu Benefits For Your Path:</div>
              <div class="benefits-list">
                ${this.rec.benefits.map(b => `
                  <div class="benefit-card">
                    <span class="benefit-icon">✦</span>
                    <span class="benefit-text">${b}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <div class="scroll-divider-line" aria-hidden="true"></div>

          <!-- LINE 3: THE INTEL MESSAGE (exact required text, large and readable) -->
          <section class="destiny-line destiny-line-3 intel-message-section" aria-label="Why an Intel AI PC">
            <h2 class="intel-message-title">Why an Intel AI PC?</h2>
            <p class="intel-message-body">
              Intel Core Ultra laptops bring three engines together: the CPU for quick tasks, the GPU for graphics and creative work, and the NPU for steady AI at low power. Together they share the work, so AI features can run smoothly on your own laptop. Look for 'Intel Core Ultra' and the NPU TOPS number on the tag, and ask which AI features run on-device. Features vary by chip, laptop and software.
            </p>
          </section>

          <div class="scroll-divider-line" aria-hidden="true"></div>

          <!-- LINE 4: THE CTA (exact required text) -->
          <section class="destiny-line destiny-line-4 store-cta-section" aria-label="Store Associate Call to Action">
            <div class="cta-banner">
              <span class="cta-icon">🏬</span>
              <p class="cta-body">
                “Show this scroll to the store associate and ask to try these features on a compatible Intel Core Ultra AI PC.”
              </p>
            </div>
          </section>

          <!-- LINE 5: Buttons and Required Footer -->
          <section class="destiny-line destiny-line-5" aria-label="Scroll Actions">
            <div class="destiny-actions-row">
              <button id="destiny-save-img-btn" class="seal-btn cyan">
                📥 SAVE SCROLL AS IMAGE
              </button>
              <button id="destiny-replay-btn" class="seal-btn secondary">
                🔄 PLAY AGAIN
              </button>
            </div>

            <!-- Required exact footer -->
            <footer class="destiny-footer-disclaimer">
              Fan-made competition demo. Illustrations, not real models. Not an official Intel product.
            </footer>
          </section>
        </div>

        <!-- Bottom Wooden Roller with Gold Finials -->
        <div class="scroll-roller bottom" aria-hidden="true"></div>
      </div>

      <!-- Save Toast Feedback -->
      <div id="destiny-toast" class="destiny-toast" role="status" aria-live="polite">
        ✓ Scroll of Destiny saved as image!
      </div>
    `;

    document.getElementById('app').appendChild(this.container);

    // Save as Image handler with tactile feedback
    const saveBtn = this.container.querySelector('#destiny-save-img-btn');
    saveBtn?.addEventListener('click', () => {
      audio.playSealStamp();
      this._saveScrollAsImage();
    });

    // Play Again handler
    const replayBtn = this.container.querySelector('#destiny-replay-btn');
    replayBtn?.addEventListener('click', () => {
      audio.playSealStamp();
      this.destroy();
      this.onPlayAgain?.();
    });
  }

  _saveScrollAsImage() {
    // Generate high-resolution offscreen canvas (1080 x 2050)
    const cw = 1080;
    const ch = 2050;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');

    // 1. Deep dark background
    ctx.fillStyle = '#0C0614';
    ctx.fillRect(0, 0, cw, ch);

    // 2. Parchment Body with padding
    const pMargin = 40;
    const pW = cw - pMargin * 2;
    const pH = ch - pMargin * 2;
    const pGrad = ctx.createLinearGradient(0, pMargin, 0, pMargin + pH);
    pGrad.addColorStop(0, '#FFFDF5');
    pGrad.addColorStop(0.4, '#F7EDD6');
    pGrad.addColorStop(1, '#E9D6AF');
    ctx.fillStyle = pGrad;
    ctx.fillRect(pMargin, pMargin, pW, pH);

    // 3. Wooden rollers
    ctx.fillStyle = '#5C2D0C';
    ctx.fillRect(pMargin - 15, pMargin - 10, pW + 30, 20);
    ctx.fillRect(pMargin - 15, pMargin + pH - 10, pW + 30, 20);

    // Gold Finials on corners
    const drawFinial = (x, y) => {
      const grad = ctx.createRadialGradient(x, y, 2, x, y, 14);
      grad.addColorStop(0, '#FFE885');
      grad.addColorStop(1, '#B38600');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
    };
    drawFinial(pMargin - 15, pMargin);
    drawFinial(pMargin + pW + 15, pMargin);
    drawFinial(pMargin - 15, pMargin + pH);
    drawFinial(pMargin + pW + 15, pMargin + pH);

    // Inner scroll decorative borders
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 4;
    ctx.strokeRect(pMargin + 16, pMargin + 16, pW - 32, pH - 32);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.strokeRect(pMargin + 22, pMargin + 22, pW - 44, pH - 44);

    // Watermark
    ctx.fillStyle = 'rgba(139, 90, 43, 0.06)';
    ctx.font = 'bold 120px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('渦巻', cw - 70, 200);

    // Header Title
    ctx.fillStyle = '#8B5A2B';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('📜 SECRET SHINOBI SCROLL OF DESTINY • CHAKRA CORE', cw / 2, 110);

    // Personal Scroll Title
    ctx.fillStyle = '#221105';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(this.rec.scrollTitle, cw / 2, 170);

    ctx.fillStyle = '#7A4B22';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`PATH: ${(state.path || 'GENIN').toUpperCase()}  •  PRIORITY: ${(state.priority || 'AI').toUpperCase()}`, cw / 2, 215);

    // Divider line
    ctx.strokeStyle = 'rgba(139, 90, 43, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pMargin + 40, 245);
    ctx.lineTo(cw - pMargin - 40, 245);
    ctx.stroke();

    // Trial Score
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8B5A2B';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('CHAKRA TRIAL SCORE', 90, 290);

    ctx.fillStyle = '#0071C5';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(`⚡ ${state.score || 0} / ${state.maxScore || 300} PTS`, 90, 345);

    ctx.fillStyle = '#38210F';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(this.rec.rankTitle, 90, 385);

    // Slammed Rank Stamp on right
    const stampX = cw - 180;
    const stampY = 330;
    const rankColor = this.rec.rank === 'Jonin' ? '#D92534' : (this.rec.rank === 'Chunin' ? '#D48806' : '#0071C5');
    const rankKanji = this.rec.rank === 'Jonin' ? '上忍' : (this.rec.rank === 'Chunin' ? '中忍' : '下忍');

    ctx.save();
    ctx.translate(stampX, stampY);
    ctx.rotate(-0.1);
    ctx.strokeStyle = rankColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = rankColor;
    ctx.textAlign = 'center';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(rankKanji, 0, 8);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(this.rec.rank.toUpperCase(), 0, 36);
    ctx.restore();

    // Section 2: YOUR SHINOBI MISSION
    const catBoxY = 430;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(80, catBoxY, cw - 160, 150);
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 3;
    ctx.strokeRect(80, catBoxY, cw - 160, 150);

    ctx.fillStyle = '#0071C5';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🎯 RECOMMENDED INTEL AI PC CATEGORY', 105, catBoxY + 36);

    ctx.fillStyle = '#1A1008';
    ctx.font = 'bold 26px sans-serif';
    this._drawWrappedText(ctx, this.rec.category, 105, catBoxY + 75, cw - 210, 34);

    // 3 Jutsu Benefits
    const benY = 620;
    ctx.fillStyle = '#8B5A2B';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('✨ THREE JUTSU BENEFITS FOR YOUR PATH:', 80, benY);

    this.rec.benefits.forEach((b, i) => {
      const rowY = benY + 30 + i * 74;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(80, rowY, cw - 160, 58);
      ctx.fillStyle = '#FF7A18';
      ctx.fillRect(80, rowY, 8, 58);

      ctx.fillStyle = '#FF7A18';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('✦', 105, rowY + 38);

      ctx.fillStyle = '#221206';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(b, 140, rowY + 38);
    });

    // Section 3: THE INTEL MESSAGE (exact text)
    const intelY = 910;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(80, intelY, cw - 160, 420);
    ctx.strokeStyle = '#0071C5';
    ctx.lineWidth = 3;
    ctx.strokeRect(80, intelY, cw - 160, 420);

    ctx.fillStyle = '#0071C5';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('Why an Intel AI PC?', 110, intelY + 50);

    const intelMessage = "Intel Core Ultra laptops bring three engines together: the CPU for quick tasks, the GPU for graphics and creative work, and the NPU for steady AI at low power. Together they share the work, so AI features can run smoothly on your own laptop. Look for 'Intel Core Ultra' and the NPU TOPS number on the tag, and ask which AI features run on-device. Features vary by chip, laptop and software.";
    ctx.fillStyle = '#1A1208';
    ctx.font = '24px sans-serif';
    this._drawWrappedText(ctx, intelMessage, 110, intelY + 105, cw - 220, 38);

    // Section 4: THE CTA (exact text)
    const ctaY = 1380;
    ctx.fillStyle = 'rgba(245, 184, 61, 0.25)';
    ctx.fillRect(80, ctaY, cw - 160, 150);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.strokeRect(80, ctaY, cw - 160, 150);

    ctx.fillStyle = '#B35300';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('🏬 IN-STORE WALK-IN MISSION', 110, ctaY + 40);

    const ctaText = "“Show this scroll to the store associate and ask to try these features on a compatible Intel Core Ultra AI PC.”";
    ctx.fillStyle = '#2A1203';
    ctx.font = 'bold 25px sans-serif';
    this._drawWrappedText(ctx, ctaText, 110, ctaY + 85, cw - 220, 36);

    // Section 5: Exact Footer
    ctx.fillStyle = '#7A5B3E';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Fan-made competition demo. Illustrations, not real models. Not an official Intel product.', cw / 2, 1600);

    // Export and download PNG
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `chakra-core-scroll-${state.path || 'genin'}-${this.rec.rank.toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Toast feedback appended directly to #app for guaranteed visibility
      let toast = document.getElementById('destiny-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'destiny-toast';
        toast.className = 'destiny-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        toast.textContent = '✓ Scroll of Destiny saved as image!';
        document.getElementById('app').appendChild(toast);
      }
      toast.style.opacity = '1';
      setTimeout(() => { if (toast) toast.style.opacity = '0'; }, 3000);
    } catch (err) {
      console.warn('Scroll image export error:', err);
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
    shake.update(dt);

    // Update drifting leaves (swaying, fluttering, falling)
    this.leaves.forEach(l => {
      l.y += l.speedY * dt;
      l.x += (Math.sin(this.t * l.swaySpeed + l.phase) * l.speedX) * dt;
      l.rotation += l.rotSpeed * dt;
      if (l.y > 1.1) {
        l.y = -0.1;
        l.x = Math.random();
      }
    });

    // Update glowing particles (warm embers and cyan sparks floating upward)
    this.particles.forEach(p => {
      p.y -= p.speedY * dt;
      p.x += Math.sin(this.t * p.swaySpeed + p.phase) * 0.015 * dt;
      if (p.y < -0.05) {
        p.y = 1.05;
        p.x = Math.random();
      }
    });
  }

  render(ctx) {
    const w = engine.width;
    const h = engine.height;

    // 1. Base dusk gradient fallback
    const dusk = ctx.createLinearGradient(0, 0, 0, h);
    dusk.addColorStop(0, '#10081C');
    dusk.addColorStop(0.5, '#261238');
    dusk.addColorStop(0.85, '#542035');
    dusk.addColorStop(1, '#8C382A');
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 0, w, h);

    // 2. Final overlook key art with continuous slow camera push-in (zoom)
    if (this.bgLoaded) {
      const imgAspect = this.bgImg.width / this.bgImg.height;
      const canvasAspect = w / h;
      let dw, dh, dx, dy;
      if (canvasAspect > imgAspect) {
        dw = w; dh = w / imgAspect; dx = 0; dy = (h - dh) / 2;
      } else {
        dh = h; dw = h * imgAspect; dx = (w - dw) / 2; dy = 0;
      }

      // Slow gentle zoom (approx 6% scale growth over scene duration)
      const zoom = 1.0 + Math.min(0.08, this.t * 0.0035);
      const zw = dw * zoom;
      const zh = dh * zoom;
      const zx = dx - (zw - dw) / 2;
      const zy = dy - (zh - dh) / 2;
      ctx.drawImage(this.bgImg, zx, zy, zw, zh);

      // Dark edge dusk vignette overlay
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.25, w * 0.5, h * 0.5, h * 0.85);
      vig.addColorStop(0, 'rgba(10, 6, 22, 0.45)');
      vig.addColorStop(1, 'rgba(6, 3, 14, 0.85)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Render glowing warm lantern particles
    ctx.save();
    this.particles.forEach(p => {
      const px = p.x * w;
      const py = p.y * h;
      const pulse = Math.sin(this.t * 4 + p.phase) * 0.25 + 0.75;
      const rad = ctx.createRadialGradient(px, py, 0, px, py, p.size * 2.2);
      rad.addColorStop(0, p.color);
      rad.addColorStop(0.5, p.color);
      rad.addColorStop(1, 'transparent');
      ctx.fillStyle = rad;
      ctx.globalAlpha = p.alpha * pulse;
      ctx.beginPath();
      ctx.arc(px, py, p.size * 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Render drifting leaves
    this.leaves.forEach(l => {
      const lx = l.x * w;
      const ly = l.y * h;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(l.rotation);
      ctx.fillStyle = l.color;
      ctx.globalAlpha = l.alpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }

  exit() {
    this.destroy();
  }
}

export default ScrollOfDestinyScene;
