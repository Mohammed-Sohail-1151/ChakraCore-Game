// ============================================================
//  CHAKRA CORE – shelf.js (Arena)
//  Section 5: Market Shelf Arena
//  Warm shop interior, bunting scrolls, glinting shelf lights,
//  bokeh background, ambient event director.
// ============================================================

import { AmbientDirector } from './director.js';
import { perf } from '../core/perf.js';

export class ShelfArena {
  constructor() {
    this.director = new AmbientDirector();
    this.t = 0;

    // Preload cinematic anime background
    this.bgImg = new Image();
    this.bgLoaded = false;
    this.bgImg.src = 'assets/art/market_bg.webp';
    this.bgImg.onload = () => { this.bgLoaded = true; };

    // Bokeh warm light circles
    this.bokeh = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: 0.1 + Math.random() * 0.7,
      baseY: 0.1 + Math.random() * 0.7,
      r: 18 + Math.random() * 32,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 0.5,
      color: Math.random() > 0.4 ? 'rgba(255, 180, 80, 0.12)' : 'rgba(255, 120, 50, 0.1)'
    }));

    // Bunting flags across the top
    this.bunting = [
      { text: 'AI', color: '#D9531E' },
      { text: 'PC', color: '#0071C5' },
      { text: '忍', color: '#FF7A18' },
      { text: 'TOPS', color: '#38D9FF' },
      { text: 'CORE', color: '#9B51E0' }
    ];
  }

  update(dt, w, h) {
    this.t += dt;
    this.director.update(dt, w, h);

    // Gently float bokeh
    this.bokeh.forEach(b => {
      b.y = b.baseY + Math.sin(this.t * b.speed + b.phase) * 0.04;
    });
  }

  render(ctx, w, h) {
    if (this.bgLoaded && !perf.isLite) {
      const imgAspect = this.bgImg.width / this.bgImg.height;
      const canvasAspect = w / h;
      let dw, dh, dx, dy;
      if (canvasAspect > imgAspect) {
        dw = w; dh = w / imgAspect; dx = 0; dy = (h - dh) / 2;
      } else {
        dh = h; dw = h * imgAspect; dx = (w - dw) / 2; dy = 0;
      }
      const driftX = Math.sin(this.t * 0.08) * 6;
      const driftY = Math.cos(this.t * 0.055) * 4;
      ctx.drawImage(this.bgImg, dx + driftX, dy + driftY, dw, dh);
      // Vignette
      if (!perf.isLite) {
        const vig = ctx.createRadialGradient(w*0.5, h*0.5, h*0.25, w*0.5, h*0.5, h*0.85);
        vig.addColorStop(0, 'transparent');
        vig.addColorStop(1, 'rgba(6, 3, 14, 0.7)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      // 1. Warm Shop Interior Gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#15101E');   // Dark shop ceiling
      bg.addColorStop(0.4, '#241420'); // Warm amber-plum
      bg.addColorStop(0.8, '#1A0E1A'); // Mahogany shelf depth
      bg.addColorStop(1, '#0C0810');   // Base
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Bokeh Warm Lights
    ctx.save();
    this.bokeh.forEach(b => {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x * w, b.y * h, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 3. Wooden Market Shelves (2 shelf tiers)
    ctx.save();
    const shelf1Y = h * 0.46;
    const shelf2Y = h * 0.82;

    this._drawWoodenShelf(ctx, w, shelf1Y);
    this._drawWoodenShelf(ctx, w, shelf2Y);
    ctx.restore();

    // 4. Bunting Japanese scrolls across the ceiling
    ctx.save();
    const buntingY = Math.max(76, h * 0.1);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, buntingY);
    ctx.quadraticCurveTo(w / 2, buntingY + 18, w, buntingY);
    ctx.stroke();

    const count = this.bunting.length;
    const step = w / (count + 1);
    this.bunting.forEach((item, i) => {
      const bx = (i + 1) * step;
      const by = buntingY + Math.sin(((i + 1) / (count + 1)) * Math.PI) * 12;
      const sway = Math.sin(this.t * 2 + i) * 3;

      ctx.save();
      ctx.translate(bx + sway, by);

      // Flag pennant
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.lineTo(14, 26);
      ctx.lineTo(0, 36);
      ctx.lineTo(-14, 26);
      ctx.closePath();
      ctx.fill();

      // Text
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 9px var(--font-ui), sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.text, 0, 16);

      ctx.restore();
    });
    ctx.restore();

    // 5. Ambient Event Director (kunai, glints)
    this.director.render(ctx, w, h);
  }

  _drawWoodenShelf(ctx, w, y) {
    // Shelf board
    ctx.fillStyle = '#2A1810';
    ctx.fillRect(0, y, w, 14);

    // Front bevel
    ctx.fillStyle = '#3E2418';
    ctx.fillRect(0, y + 2, w, 4);

    // Shelf bracket supports
    ctx.fillStyle = '#1A0E0A';
    for (let x = w * 0.15; x < w; x += w * 0.35) {
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x + 12, y + 14);
      ctx.lineTo(x, y + 36);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export default ShelfArena;
