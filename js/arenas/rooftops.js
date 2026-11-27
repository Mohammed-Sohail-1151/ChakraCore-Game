// ============================================================
//  CHAKRA CORE – rooftops.js
//  Section 5: Village Rooftops (Dusk) Arena
//  Layers:
//  - Dusk sky gradient (deep twilight violet to ember dusk)
//  - Big glowing moon
//  - Rolling clouds / thunderclouds during Wi-Fi storm
//  - Tiled rooftops with ninja village silhouette
//  - Hanging lanterns that swing in the breeze
//  - Ambient Event Director (kunai, glints, flashes)
// ============================================================

import { AmbientDirector } from './director.js';
import { perf } from '../core/perf.js';

export class RooftopsArena {
  constructor() {
    this.director = new AmbientDirector();
    this.t = 0;
    this.stormActive = false; // Toggled by Stage 2 during Wi-Fi storm
    this.stormTransition = 0; // 0 (clear dusk) -> 1 (dark storm)

    // Preload cinematic anime background
    this.bgImg = new Image();
    this.bgLoaded = false;
    this.bgImg.src = 'assets/art/rooftops_bg.webp';
    this.bgImg.onload = () => { this.bgLoaded = true; };

    // Clouds
    this.clouds = Array.from({ length: 6 }, () => ({
      x: Math.random(),
      y: 0.12 + Math.random() * 0.24,
      vx: 0.015 + Math.random() * 0.02,
      w: 120 + Math.random() * 100,
      h: 30 + Math.random() * 20,
      alpha: 0.25 + Math.random() * 0.2
    }));

    // Hanging lanterns on eaves
    this.lanterns = [
      { rx: 0.16, ry: 0.72, phase: 0.2, length: 28 },
      { rx: 0.45, ry: 0.68, phase: 1.5, length: 24 },
      { rx: 0.82, ry: 0.75, phase: 2.8, length: 30 }
    ];
  }

  update(dt, w, h) {
    this.t += dt;
    this.director.update(dt, w, h);

    // Smooth storm lighting transition
    const targetStorm = this.stormActive ? 1.0 : 0.0;
    this.stormTransition += (targetStorm - this.stormTransition) * Math.min(1, dt * 2.5);

    // Move clouds
    this.clouds.forEach(c => {
      const speedMult = this.stormActive ? 2.5 : 1.0;
      c.x = (c.x + c.vx * speedMult * dt) % 1;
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

      if (this.stormTransition > 0.05) {
        ctx.fillStyle = `rgba(5, 7, 17, ${this.stormTransition * 0.7})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      // 1. Sky Gradient: Dusk transitions to stormy purple-black
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (this.stormTransition < 0.1) {
        sky.addColorStop(0, '#0D1127');   // Twilight navy
        sky.addColorStop(0.5, '#2D1B3E'); // Dusk violet
        sky.addColorStop(0.85, '#6B2239'); // Ember glow
        sky.addColorStop(1, '#9C3A2E');   // Horizon flare
      } else {
        const st = this.stormTransition;
        // Interpolate to dark storm sky
        sky.addColorStop(0, '#050711');
        sky.addColorStop(0.5, `rgb(${Math.round(45 * (1 - st * 0.6))}, ${Math.round(27 * (1 - st * 0.6))}, ${Math.round(62 * (1 - st * 0.6))})`);
        sky.addColorStop(0.85, `rgb(${Math.round(107 * (1 - st * 0.7))}, ${Math.round(34 * (1 - st * 0.7))}, ${Math.round(57 * (1 - st * 0.7))})`);
        sky.addColorStop(1, `rgb(${Math.round(156 * (1 - st * 0.8))}, ${Math.round(58 * (1 - st * 0.8))}, ${Math.round(46 * (1 - st * 0.8))})`);
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Big Moon (obscured during storm)
      ctx.save();
      const moonAlpha = Math.max(0.2, 1 - this.stormTransition * 0.75);
      ctx.globalAlpha = moonAlpha;
      const moonX = w * 0.78;
      const moonY = h * 0.22;
      const moonR = Math.min(w * 0.14, 55);

      // Moon glow
      ctx.fillStyle = 'rgba(255, 240, 200, 0.15)';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Moon body
      ctx.fillStyle = '#FFF5DD';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle moon crater shadows
      ctx.fillStyle = 'rgba(210, 195, 160, 0.25)';
      ctx.beginPath();
      ctx.arc(moonX - moonR * 0.3, moonY - moonR * 0.2, moonR * 0.35, 0, Math.PI * 2);
      ctx.arc(moonX + moonR * 0.2, moonY + moonR * 0.3, moonR * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Clouds & Rolling Thunderclouds
      ctx.save();
      this.clouds.forEach(c => {
        const cx = c.x * w;
        const cy = c.y * h;
        ctx.fillStyle = this.stormActive ? 'rgba(15, 20, 35, 0.7)' : `rgba(180, 150, 190, ${c.alpha})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, c.w, c.h, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 4. Distant Pagoda & Village Silhouettes
      ctx.save();
      ctx.fillStyle = '#0F1322';
      this._drawDistantRooftops(ctx, w, h);
      ctx.restore();

      // 5. Foreground Tile Rooftops (Tiled ridges)
      ctx.save();
      ctx.fillStyle = '#070A14';
      this._drawForegroundRooftops(ctx, w, h);
      ctx.restore();
    }

    // 6. Swinging Hanging Lanterns
    ctx.save();
    this.lanterns.forEach(l => {
      const lx = l.rx * w;
      const ly = l.ry * h;
      const swingAngle = Math.sin(this.t * 2.2 + l.phase) * (this.stormActive ? 0.35 : 0.15);

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(swingAngle);

      // Cord
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, l.length);
      ctx.stroke();

      // Lantern body
      const lanternY = l.length + 12;
      ctx.fillStyle = this.stormActive ? '#D9531E' : '#FF7A18';
      ctx.shadowColor = '#FF7A18';
      ctx.shadowBlur = perf.allowBlur ? 12 : 0;
      ctx.beginPath();
      ctx.roundRect(-8, lanternY - 12, 16, 24, 4);
      ctx.fill();

      // Cap and tassel
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(-10, lanternY - 14, 20, 3);
      ctx.fillRect(-10, lanternY + 11, 20, 3);
      ctx.strokeStyle = '#D9531E';
      ctx.beginPath();
      ctx.moveTo(0, lanternY + 14);
      ctx.lineTo(0, lanternY + 22);
      ctx.stroke();

      ctx.restore();
    });
    ctx.restore();

    // 7. Ambient Event Director (kunai, glints, flashes)
    this.director.render(ctx, w, h);
  }

  _drawDistantRooftops(ctx, w, h) {
    const baseY = h * 0.74;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);

    // Pagoda tower in distance
    ctx.lineTo(w * 0.28, baseY);
    ctx.lineTo(w * 0.32, baseY - 45);
    ctx.lineTo(w * 0.34, baseY - 70);
    ctx.lineTo(w * 0.35, baseY - 90); // Spire
    ctx.lineTo(w * 0.36, baseY - 70);
    ctx.lineTo(w * 0.38, baseY - 45);
    ctx.lineTo(w * 0.42, baseY);

    // Roof slopes
    ctx.lineTo(w * 0.65, baseY - 25);
    ctx.lineTo(w * 0.75, baseY);
    ctx.lineTo(w * 0.9, baseY - 35);
    ctx.lineTo(w, baseY - 10);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  _drawForegroundRooftops(ctx, w, h) {
    const baseY = h * 0.82;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY - 30);

    // Left sweeping eave
    ctx.quadraticCurveTo(w * 0.15, baseY - 45, w * 0.32, baseY);
    // Ridge
    ctx.lineTo(w * 0.55, baseY - 35);
    ctx.quadraticCurveTo(w * 0.72, baseY - 50, w * 0.88, baseY - 15);
    ctx.lineTo(w, baseY - 25);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Tile ridge highlight line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, baseY - 30);
    ctx.quadraticCurveTo(w * 0.15, baseY - 45, w * 0.32, baseY);
    ctx.stroke();
  }
}

export default RooftopsArena;
