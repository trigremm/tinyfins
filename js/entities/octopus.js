// Осьминог: изредка сам проплывает толчками через экран. Тап рядом —
// выпускает чернильное облако и удирает быстрее.
import { rand, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const C = CONFIG.octopus;
const LEGS = 6;

export class Octopus {
  constructor(x, y, size, dir) {
    this.kind = 'octopus';
    this.back = false; // рисуется перед рыбами
    this.len = size;   // ширина головы
    this.dir = dir;
    this.x = x;
    this.baseY = y;
    this.y = y;
    this.phase = rand(0, TAU); // фаза толчка
    this.bobPhase = rand(0, TAU);
    this.boost = 0;
  }

  update(dt, t, world) {
    const ms = world.ms;
    this.phase += TAU * C.pulse * Math.max(ms, 0.35) * dt;
    const thrust = 0.4 + 0.9 * Math.max(0, Math.sin(this.phase)) ** 2;
    this.x += this.dir * C.speed * thrust * (1 + this.boost) * ms * dt;
    this.y = this.baseY + Math.sin(t * 0.45 + this.bobPhase) * this.len * 0.25 * ms;
    this.boost *= Math.exp(-1.2 * dt);
  }

  // чернильное облако + рывок
  squirt(world) {
    for (let i = 0; i < 7; i++) {
      world.addInk(
        this.x - this.dir * this.len * 0.3 + rand(-18, 18),
        this.y + this.len * 0.3 + rand(-18, 18),
        this.len * rand(0.18, 0.36),
      );
    }
    this.boost = C.inkBoost;
  }

  gone(w) {
    return this.dir > 0 ? this.x > w + this.len * 0.8 : this.x < -this.len * 0.8;
  }

  draw(ctx, t) {
    const S = this.len;
    const pulse = Math.sin(this.phase);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.dir * 0.16);

    // щупальца: на толчке вытягиваются и отстают от головы
    const trail = -this.dir * S * (0.1 + 0.12 * Math.max(0, pulse));
    ctx.strokeStyle = '#c9417f';
    ctx.lineWidth = S * 0.13;
    ctx.lineCap = 'round';
    for (let i = 0; i < LEGS; i++) {
      const bx = S * (-0.34 + i * (0.68 / (LEGS - 1)));
      const sway = Math.sin(t * 3 + i * 0.9) * S * 0.1;
      ctx.beginPath();
      ctx.moveTo(bx, S * 0.15);
      ctx.quadraticCurveTo(
        bx * 1.2 + sway + trail * 0.5, S * 0.6,
        bx * 1.5 - sway + trail, S * (0.95 + 0.1 * pulse),
      );
      ctx.stroke();
    }

    // голова: на толчке слегка сжимается
    ctx.save();
    ctx.scale(1 + 0.06 * pulse, 1 - 0.07 * pulse);
    const g = ctx.createLinearGradient(0, -S * 0.56, 0, S * 0.36);
    g.addColorStop(0, '#f57fb5');
    g.addColorStop(1, '#d94a8c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -S * 0.1, S * 0.48, S * 0.46, 0, 0, TAU);
    ctx.fill();

    // пятнышки
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (const [sx, sy, sr] of [[-0.2, -0.36, 0.06], [0.06, -0.44, 0.045], [0.26, -0.3, 0.05]]) {
      ctx.beginPath();
      ctx.arc(S * sx, S * sy, S * sr, 0, TAU);
      ctx.fill();
    }

    // глаза смотрят по ходу движения
    for (const s of [-1, 1]) {
      const ex = s * S * 0.17;
      const ey = -S * 0.03;
      ctx.beginPath();
      ctx.arc(ex, ey, S * 0.1, 0, TAU);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + this.dir * S * 0.03, ey + S * 0.01, S * 0.055, 0, TAU);
      ctx.fillStyle = '#1b2733';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + this.dir * S * 0.01, ey - S * 0.03, S * 0.02, 0, TAU);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }

    // улыбка
    ctx.strokeStyle = 'rgba(122, 30, 74, 0.8)';
    ctx.lineWidth = Math.max(1.5, S * 0.03);
    ctx.beginPath();
    ctx.arc(0, S * 0.1, S * 0.09, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}

// Клуб чернил: расплывается и тает.
export class Ink {
  constructor(x, y, r) {
    this.x = x;
    this.y = y;
    this.r = r;
    this.vx = rand(-12, 12);
    this.vy = rand(-10, 6);
    this.life = 0;
    this.max = rand(2.5, 4);
    this.dead = false;
  }

  update(dt, ms) {
    this.life += dt;
    this.x += this.vx * ms * dt;
    this.y += this.vy * ms * dt;
    this.r += 14 * dt;
    if (this.life >= this.max) this.dead = true;
  }

  draw(ctx) {
    ctx.globalAlpha = 0.5 * (1 - this.life / this.max);
    ctx.fillStyle = '#1a1030';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
