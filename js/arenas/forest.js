// ============================================================
//  CHAKRA CORE – forest.js
//  Section 5: Training Forest (Dawn) Arena
//  Layers:
//  - Sky gradient (dawn: deep violet #1A1830 down to apricot #D97E52)
//  - Distant mountain ridges
//  - 3 tree layers with gentle sway & parallax
//  - Light rays streaming from canopy
//  - Fireflies / chakra wisps
//  - Drifting leaves
// ============================================================

import { AmbientDirector } from './director.js';
import { perf } from '../core/perf.js';

export class ForestArena {
  constructor() {
    this.director = new AmbientDirector();
    this.t = 0;

    // Preload cinematic anime background
    this.bgImg = new Image();
    this.bgLoaded = false;
    this.bgImg.src = 'assets/art/forest_bg.webp';
    this.bgImg.onload = () => { this.bgLoaded = true; };

    // Procedural fireflies / chakra wisps
    this.wisps = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: 0.3 + Math.random() * 0.5,
      baseX: Math.random(),
      baseY: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 0.8,
      size: 2 + Math.random() * 2.5,
      color: Math.random() > 0.4 ? '#38D9FF' : '#FFD700'
    }));

    // Drifting leaves
    this.leaves = Array.from({ length: 16 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0.04 + Math.random() * 0.06,
      vy: 0.05 + Math.random() * 0.08,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 3,
      size: 4 + Math.random() * 4,
      color: Math.random() > 0.5 ? '#6B8E23' : '#8B5A2B'
    }));
  }

  update(dt, w, h) {
    this.t += dt;
    this.director.update(dt, w, h);

    // Update fireflies
    this.wisps.forEach(wisp => {
      wisp.x = (wisp.baseX + Math.sin(this.t * wisp.speed + wisp.phase) * 0.04 + 1) % 1;
      wisp.y = (wisp.baseY + Math.cos(this.t * (wisp.speed * 0.8) + wisp.phase) * 0.03 + 1) % 1;
    });

    // Update leaves
    this.leaves.forEach(l => {
      l.x = (l.x + l.vx * dt) % 1;
      l.y = (l.y + l.vy * dt) % 1;
      l.rot += l.vrot * dt;
    });
  }

  render(ctx, w, h) {
    this.t = this.t || 0;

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
      // 1. Sky Gradient (Dawn)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#10142A');   // Dark morning ink
      sky.addColorStop(0.4, '#1C284A'); // Indigo dawn
      sky.addColorStop(0.7, '#6E4555'); // Soft rose
      sky.addColorStop(1, '#D97E52');   // Apricot glow
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Light Rays from canopy (disabled in lite tier)
      if (perf.allowBlur) {
        ctx.save();
        ctx.globalAlpha = 0.08 + Math.sin(this.t * 0.8) * 0.03;
        const ray = ctx.createLinearGradient(w * 0.3, 0, w * 0.6, h);
        ray.addColorStop(0, '#FFE8A3');
        ray.addColorStop(1, 'transparent');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(w * 0.1, 0);
        ctx.lineTo(w * 0.35, 0);
        ctx.lineTo(w * 0.8, h);
        ctx.lineTo(w * 0.4, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 3. Distant Mountains
      ctx.save();
      ctx.fillStyle = '#1B243B';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.7);
      ctx.lineTo(w * 0.25, h * 0.52);
      ctx.lineTo(w * 0.55, h * 0.68);
      ctx.lineTo(w * 0.85, h * 0.48);
      ctx.lineTo(w, h * 0.65);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 4. Tree Layer 1 (Far - Silhouette with slow sway)
      const sway1 = Math.sin(this.t * 0.7) * 4;
      this._drawTreeLayer(ctx, w, h, 0.72, 50, '#121A2D', sway1 * 0.4);

      // 5. Tree Layer 2 (Mid)
      const sway2 = Math.sin(this.t * 0.9 + 1) * 7;
      this._drawTreeLayer(ctx, w, h, 0.78, 80, '#0C1424', sway2 * 0.7);

      // 6. Tree Layer 3 (Foreground trunk frames)
      const sway3 = Math.sin(this.t * 1.1 + 2) * 9;
      this._drawForegroundTrunks(ctx, w, h, sway3);
    }

    // 7. Fireflies / Chakra Wisps
    ctx.save();
    this.wisps.forEach(wisp => {
      const wx = wisp.x * w;
      const wy = wisp.y * h;
      ctx.fillStyle = wisp.color;
      ctx.shadowColor = wisp.color;
      ctx.shadowBlur = perf.allowBlur ? 8 : 0;
      ctx.beginPath();
      ctx.arc(wx, wy, wisp.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 8. Drifting Leaves
    ctx.save();
    this.leaves.forEach(l => {
      ctx.save();
      ctx.translate(l.x * w, l.y * h);
      ctx.rotate(l.rot);
      ctx.fillStyle = l.color;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 9. Ambient Event Director (kunai, glints, bursts)
    this.director.render(ctx, w, h);
  }

  _drawTreeLayer(ctx, w, h, baseYRatio, treeHeight, color, sway) {
    ctx.save();
    ctx.fillStyle = color;
    const baseY = h * baseYRatio;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    const step = 28;
    for (let x = 0; x <= w + step; x += step) {
      const th = treeHeight + (Math.sin(x * 0.08) * (treeHeight * 0.3));
      ctx.lineTo(x + step * 0.5 + sway, baseY - th);
      ctx.lineTo(x + step, baseY);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawForegroundTrunks(ctx, w, h, sway) {
    ctx.save();
    ctx.fillStyle = '#060B14';

    // Left ancient tree trunk
    ctx.beginPath();
    ctx.moveTo(-10, h);
    ctx.lineTo(w * 0.12 + sway * 0.2, h);
    ctx.lineTo(w * 0.08 + sway, 0);
    ctx.lineTo(-20, 0);
    ctx.closePath();
    ctx.fill();

    // Right tree trunk
    ctx.beginPath();
    ctx.moveTo(w + 10, h);
    ctx.lineTo(w * 0.88 - sway * 0.2, h);
    ctx.lineTo(w * 0.92 - sway, 0);
    ctx.lineTo(w + 20, 0);
    ctx.closePath();
    ctx.fill();

    // Ground line
    ctx.fillRect(0, h * 0.92, w, h * 0.08);
    ctx.restore();
  }
}

export default ForestArena;
