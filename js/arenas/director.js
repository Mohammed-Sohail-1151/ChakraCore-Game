// ============================================================
//  CHAKRA CORE – director.js
//  Section 5: Ambient Event Director
//  Runs in every arena. Every 3 to 6 seconds triggers one random
//  event so the background is never static:
//  - a kunai streaks across with a motion trail
//  - a stream of chakra orbs flows up
//  - a gust of leaves sweeps through
//  - a lightning flash lights the scene
//  - a shuriken glints on a rooftop
// ============================================================

import { particles, shake } from '../core/fx.js';
import { audio } from '../core/audio.js';
import { perf } from '../core/perf.js';

export class AmbientDirector {
  constructor() {
    this.timer = 0;
    this.nextInterval = this._randomInterval();
    this.events = [];
    this.shurikenGlint = null;
  }

  _randomInterval() {
    return 3.0 + Math.random() * 3.0;
  }

  update(dt, w, h) {
    this.timer += dt;
    if (this.timer >= this.nextInterval) {
      this.timer = 0;
      this.nextInterval = this._randomInterval();
      this.triggerRandomEvent(w, h);
    }

    // Update active transient director events
    for (let i = this.events.length - 1; i >= 0; i--) {
      const ev = this.events[i];
      ev.age += dt;
      if (ev.type === 'kunai') {
        ev.x += ev.vx * dt;
        ev.y += ev.vy * dt;
        if (ev.x < -100 || ev.x > w + 100) this.events.splice(i, 1);
      } else if (ev.age >= ev.duration) {
        this.events.splice(i, 1);
      }
    }
  }

  triggerRandomEvent(w, h) {
    if (perf.isLite) return; // Skip extra ambient events on lite tier

    const types = ['kunai', 'chakra_stream', 'leaves_gust', 'lightning', 'glint'];
    const chosen = types[Math.floor(Math.random() * types.length)];

    switch (chosen) {
      case 'kunai': {
        const fromLeft = Math.random() > 0.5;
        this.events.push({
          type: 'kunai',
          x: fromLeft ? -40 : w + 40,
          y: h * (0.15 + Math.random() * 0.45),
          vx: fromLeft ? 800 : -800,
          vy: (Math.random() - 0.5) * 100,
          age: 0,
          duration: 1.5
        });
        audio.playKunaiWhoosh();
        break;
      }
      case 'chakra_stream': {
        particles.emit({
          x: w * (0.2 + Math.random() * 0.6),
          y: h * 0.85,
          count: perf.particleCap(20, 10, 4),
          speed: 90,
          spread: 40,
          vy: -140,
          life: 1.2,
          size: 4,
          r: 56, g: 217, b: 255
        });
        break;
      }
      case 'leaves_gust': {
        const gustCount = perf.particleCap(18, 10, 3);
        for (let i = 0; i < gustCount; i++) {
          particles.emit({
            x: Math.random() * (w * 0.5),
            y: Math.random() * (h * 0.6),
            count: 1,
            speed: 120,
            spread: 50,
            vx: 180 + Math.random() * 80,
            vy: 40 + Math.random() * 30,
            life: 1.0,
            size: 5,
            r: 107, g: 142, b: 35 // Olive leaf color
          });
        }
        audio.playLeafSwirl();
        break;
      }
      case 'lightning': {
        this.events.push({ type: 'lightning', age: 0, duration: 0.18 });
        shake.trigger(4, 0.2);
        break;
      }
      case 'glint': {
        this.events.push({
          type: 'glint',
          x: w * (0.15 + Math.random() * 0.7),
          y: h * (0.25 + Math.random() * 0.3),
          age: 0,
          duration: 0.4
        });
        audio.playTick();
        break;
      }
    }
  }

  render(ctx, w, h) {
    this.events.forEach(ev => {
      if (ev.type === 'kunai') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ev.x - (ev.vx * 0.05), ev.y - (ev.vy * 0.05));
        ctx.lineTo(ev.x, ev.y);
        ctx.stroke();

        ctx.fillStyle = '#CCCCCC';
        ctx.beginPath();
        ctx.arc(ev.x, ev.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ev.type === 'lightning') {
        const alpha = Math.max(0, 1 - ev.age / ev.duration);
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.35})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      } else if (ev.type === 'glint') {
        const progress = ev.age / ev.duration;
        const scale = Math.sin(progress * Math.PI) * 8;
        ctx.save();
        ctx.translate(ev.x, ev.y);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#38D9FF';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -scale);
        ctx.lineTo(scale * 0.3, -scale * 0.3);
        ctx.lineTo(scale, 0);
        ctx.lineTo(scale * 0.3, scale * 0.3);
        ctx.lineTo(0, scale);
        ctx.lineTo(-scale * 0.3, scale * 0.3);
        ctx.lineTo(-scale, 0);
        ctx.lineTo(-scale * 0.3, -scale * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    });
  }
}

export default AmbientDirector;
