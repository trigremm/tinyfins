// Косяк мальков (boids): каждый держится рядом, плывёт как соседи и не толкается.
// Общего командира нет — стая складывается сама. Мальки — украшение: акула их не ест.
import { rand, clamp, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const C = CONFIG.shoal;

export class Shoal {
  constructor(world, color) {
    this.color = color;
    this.t = rand(0, 100);
    const x = rand(world.w * 0.2, world.w * 0.8), y = rand(world.h * 0.3, world.h * 0.6), a = rand(0, TAU);
    this.fry = Array.from({ length: C.count }, () => ({
      x: x + rand(-60, 60), y: y + rand(-40, 40), vx: Math.cos(a) * C.speed, vy: Math.sin(a) * C.speed * 0.3, len: rand(...C.len), phase: rand(0, TAU),
    }));
  }

  // тап или акула: врассыпную
  scare(x, y, r = C.scare) {
    for (const f of this.fry) {
      const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < r) { f.vx += (dx / d) * C.max * (1 - d / r) * 2; f.vy += (dy / d) * C.max * (1 - d / r) * 2; }
    }
  }

  update(dt, world) {
    this.t += dt * world.ms;
    const { w, sandY } = world, m = 90, top = CONFIG.waterTop + 10, bottom = sandY - 14;
    // место, куда косяк лениво тянет
    const gx = w * (0.5 + 0.38 * Math.sin(this.t * 0.13)), gy = top + (bottom - top) * (0.45 + 0.3 * Math.sin(this.t * 0.21 + 1));
    for (const s of world.sharks) this.scare(s.x, s.y);
    for (const f of this.fry) {
      let n = 0, cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0;
      for (const o of this.fry) {
        const dx = o.x - f.x, dy = o.y - f.y, d2 = dx * dx + dy * dy;
        if (o === f || d2 > C.see * C.see) continue;
        n++; cx += dx; cy += dy; ax += o.vx; ay += o.vy;
        if (d2 < C.near * C.near) { const d = Math.sqrt(d2) || 1; sx -= (dx / d) * (1 - d / C.near); sy -= (dy / d) * (1 - d / C.near); }
      }
      let fx = (gx - f.x) * 0.12, fy = (gy - f.y) * 0.12;
      if (n) { fx += (cx / n) * 0.9 + (ax / n - f.vx) * 1.6; fy += (cy / n) * 0.9 + (ay / n - f.vy) * 1.6; }
      fx += sx * 260; fy += sy * 260;
      if (f.x < m) fx += (m - f.x) * 4; else if (f.x > w - m) fx -= (f.x - w + m) * 4;
      f.vx += fx * dt; f.vy += fy * dt;
      f.vy *= Math.exp(-0.8 * dt); // плавают в основном вбок
      const v = Math.hypot(f.vx, f.vy) || 1, k = clamp(v, C.speed * 0.6, C.max), to = k > C.speed ? k + (C.speed - k) * Math.min(1, dt * 1.5) : k;
      f.vx *= to / v; f.vy *= to / v;
      f.x = clamp(f.x + f.vx * dt * world.ms, 4, w - 4);
      f.y = clamp(f.y + f.vy * dt * world.ms, top, bottom);
      f.phase += (8 + to * 0.08) * dt * world.ms;
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    for (const f of this.fry) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(Math.atan2(f.vy, f.vx));
      const L = f.len, wag = Math.sin(f.phase) * L * 0.16;
      ctx.beginPath();
      ctx.moveTo(L * 0.5, 0);
      ctx.quadraticCurveTo(0, -L * 0.3, -L * 0.3, wag * 0.4);
      ctx.lineTo(-L * 0.62, wag - L * 0.18);
      ctx.lineTo(-L * 0.62, wag + L * 0.18);
      ctx.lineTo(-L * 0.3, wag * 0.4);
      ctx.quadraticCurveTo(0, L * 0.3, L * 0.5, 0);
      ctx.fill();
      ctx.restore();
    }
  }
}
