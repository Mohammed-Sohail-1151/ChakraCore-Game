// ============================================================
//  CHAKRA CORE – battlefield.js (Arena)
//  Section 5: Battlefield (Dusk) Arena
//  Layers:
//  - Red-orange dusk sky (ember crimson to smoky charcoal)
//  - Broken banners in the scorched ground
//  - Drifting embers & wisps of smoke
//  - Distant lightning strikes
//  - Circling crows silhouette
//  - Ambient Event Director (shockwaves & ember bursts)
// ============================================================

import { AmbientDirector } from './director.js';
import { perf } from '../core/perf.js';

export class BattlefieldArena {
  constructor() {
    this.director = new AmbientDirector();
    this.t = 0;

    // Preload cinematic anime background
    this.bgImg = new Image();
    this.bgLoaded = false;
    this.bgImg.src = 'assets/art/battlefield_bg.webp';
    this.bgImg.onload = () => { this.bgLoaded = true; };

    // Drifting embers rising from the ground
    this.embers = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: 0.5 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.04,
      vy: -(0.06 + Math.random() * 0.08),
      size: 2 + Math.random() * 3,
      alpha: 0.4 + Math.random() * 0.6,
      color: Math.random() > 0.4 ? '#FF7A18' : '#FFD700'
    }));

    // Circling crows in the upper sky
    this.crows = [
      { radius: 70, speed: 0.8, phase: 0, cx: 0.35, cy: 0.18 },
      { radius: 55, speed: 1.1, phase: 2.2, cx: 0.4, cy: 0.22 },
      { radius: 85, speed: 0.7, phase: 4.1, cx: 0.7, cy: 0.16 }
    ];

    // Broken clan banners
    this.banners = [
      { rx: 0.12, ry: 0.82, tilt: -0.22, height: 75, color: '#E63946' },
      { rx: 0.26, ry: 0.85, tilt: 0.15, height: 60, color: '#0071C5' },
      { rx: 0.78, ry: 0.84, tilt: -0.18, height: 70, color: '#9B51E0' },
      { rx: 0.88, ry: 0.82, tilt: 0.25, height: 80, color: '#FF7A18' }
    ];
  }

  update(dt, w, h) {
    this.t += dt;
    this.director.update(dt, w, h);

    // Update rising embers
    this.embers.forEach(e => {
      e.x = (e.x + e.vx * dt + 1) % 1;
      e.y += e.vy * dt;
      if (e.y < 0.1) {
        e.y = 0.95;
        e.x = Math.random();
      }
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
      // 1. Red-Orange Sky Gradient (Smoky Dusk)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#16080E');   // Dark smoke charcoal
      sky.addColorStop(0.35, '#3A0C16'); // Deep crimson
      sky.addColorStop(0.7, '#8C251C');  // Blood orange
      sky.addColorStop(0.92, '#D9531E'); // Flaming horizon
      sky.addColorStop(1, '#1A0C08');   // Scorched ground
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Distant Smoky Mountains
      ctx.save();
      ctx.fillStyle = '#22080D';
      this._drawScorchedHills(ctx, w, h);
      ctx.restore();
    }

    // 3. Broken Banners in the Ground
    ctx.save();
    this.banners.forEach(b => {
      const bx = b.rx * w;
      const by = b.ry * h;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(b.tilt);

      // Spear / Pole
      ctx.fillStyle = '#2B1810';
      ctx.fillRect(-2, -b.height, 4, b.height);

      // Torn Banner Cloth waving in wind
      const flutter = Math.sin(this.t * 3.5 + bx) * 6;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(2, -b.height + 6);
      ctx.lineTo(24 + flutter, -b.height + 12);
      ctx.lineTo(20 + flutter, -b.height + 42);
      ctx.lineTo(2, -b.height + 36);
      ctx.closePath();
      ctx.fill();

      // Torn tattered hem
      ctx.strokeStyle = '#1A0A0E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(24 + flutter, -b.height + 12);
      ctx.lineTo(16 + flutter, -b.height + 28);
      ctx.lineTo(20 + flutter, -b.height + 42);
      ctx.stroke();

      ctx.restore();
    });
    ctx.restore();

    // 4. Circling Crows
    ctx.save();
    this.crows.forEach(c => {
      const angle = this.t * c.speed + c.phase;
      const cx = (c.cx * w) + Math.cos(angle) * c.radius;
      const cy = (c.cy * h) + Math.sin(angle) * (c.radius * 0.45);

      ctx.save();
      ctx.translate(cx, cy);
      // Bird silhouette flapping
      const flap = Math.sin(this.t * 8 + c.phase) * 4;
      ctx.fillStyle = '#060408';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-6, -3 + flap);
      ctx.lineTo(-2, 0);
      ctx.lineTo(0, 2);
      ctx.lineTo(2, 0);
      ctx.lineTo(6, -3 + flap);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 5. Drifting Fiery Embers
    ctx.save();
    this.embers.forEach(e => {
      const ex = e.x * w;
      const ey = e.y * h;
      ctx.fillStyle = e.color;
      ctx.globalAlpha = e.alpha * (0.6 + Math.sin(this.t * 6 + ex) * 0.4);
      ctx.shadowColor = '#FF7A18';
      ctx.shadowBlur = perf.allowBlur ? 8 : 0;
      ctx.beginPath();
      ctx.arc(ex, ey, e.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 6. Scorched Ground
    ctx.save();
    ctx.fillStyle = '#0C0608';
    ctx.fillRect(0, h * 0.86, w, h * 0.14);
    ctx.strokeStyle = 'rgba(255, 122, 24, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.lineTo(w, h * 0.86);
    ctx.stroke();
    ctx.restore();

    // 7. Ambient Event Director (shockwaves & embers)
    this.director.render(ctx, w, h);
  }

  _drawScorchedHills(ctx, w, h) {
    const baseY = h * 0.78;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY - 20);
    ctx.lineTo(w * 0.25, baseY - 48);
    ctx.lineTo(w * 0.5, baseY - 24);
    ctx.lineTo(w * 0.75, baseY - 62);
    ctx.lineTo(w, baseY - 30);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }
}

export default BattlefieldArena;
