// Кит: изредка сам проплывает через весь экран позади рыб. Его никто не ест.
import { rand, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const W = CONFIG.whale;
const HEIGHT = 0.32; // высота тела как доля длины

export class Whale {
  constructor(x, y, len, dir) {
    this.kind = 'whale';
    this.back = true; // рисуется позади рыб
    this.len = len;
    this.dir = dir; // +1 — плывёт вправо, −1 — влево
    this.x = x;
    this.baseY = y;
    this.y = y;
    this.tailPhase = rand(0, TAU);
    this.bobPhase = rand(0, TAU);
    this.spout = rand(...W.spoutDelay);
  }

  update(dt, t, world) {
    const ms = world.ms;
    this.x += this.dir * W.speed * ms * dt;
    this.y = this.baseY + Math.sin(t * 0.5 + this.bobPhase) * W.bob * ms;
    this.tailPhase += 1.6 * Math.max(ms, 0.35) * dt;

    // фонтан пузырей из дыхала
    this.spout -= dt;
    if (this.spout <= 0) {
      this.spout = rand(...W.spoutDelay);
      const bx = this.x + this.dir * this.len * 0.22;
      const by = this.y - this.len * HEIGHT * 0.5;
      if (bx > 0 && bx < world.w) {
        for (let i = 0; i < 6; i++) {
          world.addBubble(bx + rand(-8, 8), by + rand(-6, 6), rand(2.5, 6), rand(50, 90));
        }
      }
    }
  }

  gone(w) {
    return this.dir > 0 ? this.x > w + this.len * 0.8 : this.x < -this.len * 0.8;
  }

  draw(ctx) {
    const L = this.len;
    const hh = L * HEIGHT * 0.5;
    const wag = Math.sin(this.tailPhase);

    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.dir < 0) ctx.scale(-1, 1);
    ctx.rotate(wag * 0.015);

    // хвост: две лопасти
    const tb = -L * 0.38;
    const off = wag * L * 0.035;
    ctx.fillStyle = '#35618c';
    ctx.beginPath();
    ctx.moveTo(tb + L * 0.05, 0);
    ctx.quadraticCurveTo(tb - L * 0.05, -hh * 0.3 + off, tb - L * 0.15, -hh * 1.25 + off);
    ctx.quadraticCurveTo(tb - L * 0.1, -hh * 0.3 + off, tb - L * 0.07, off);
    ctx.quadraticCurveTo(tb - L * 0.1, hh * 0.3 + off, tb - L * 0.15, hh * 1.25 + off);
    ctx.quadraticCurveTo(tb - L * 0.05, hh * 0.3 + off, tb + L * 0.05, 0);
    ctx.closePath();
    ctx.fill();

    // тело
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(L * 0.5, hh * 0.15);
      ctx.bezierCurveTo(L * 0.46, -hh * 1.2, -L * 0.05, -hh * 1.3, -L * 0.4, -hh * 0.16);
      ctx.lineTo(-L * 0.4, hh * 0.16);
      ctx.bezierCurveTo(-L * 0.05, hh * 1.15, L * 0.42, hh * 1.25, L * 0.5, hh * 0.15);
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(0, -hh, 0, hh);
    g.addColorStop(0, '#3a6a98');
    g.addColorStop(0.55, '#4a80b0');
    g.addColorStop(0.72, '#cfe3f2');
    g.addColorStop(1, '#eaf4fb');
    body();
    ctx.fillStyle = g;
    ctx.fill();

    // складки на брюхе
    ctx.save();
    body();
    ctx.clip();
    ctx.strokeStyle = 'rgba(74, 128, 176, 0.45)';
    ctx.lineWidth = Math.max(1, L * 0.005);
    for (let i = 0; i < 5; i++) {
      const gy = hh * (0.5 + i * 0.13);
      ctx.beginPath();
      ctx.moveTo(L * 0.46, gy - hh * 0.12);
      ctx.quadraticCurveTo(L * 0.25, gy + hh * 0.1, L * 0.02, gy - hh * 0.02);
      ctx.stroke();
    }
    ctx.restore();

    // грудной плавник
    ctx.fillStyle = '#35618c';
    ctx.beginPath();
    ctx.moveTo(L * 0.2, hh * 0.55);
    ctx.quadraticCurveTo(L * 0.1, hh * 1.3, -L * 0.02, hh * 1.75 + wag * 3);
    ctx.quadraticCurveTo(L * 0.02, hh * 1.0, L * 0.06, hh * 0.6);
    ctx.closePath();
    ctx.fill();

    // улыбка
    ctx.strokeStyle = 'rgba(27, 39, 51, 0.6)';
    ctx.lineWidth = Math.max(1.5, L * 0.007);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(L * 0.495, hh * 0.2);
    ctx.quadraticCurveTo(L * 0.4, hh * 0.5, L * 0.3, hh * 0.3);
    ctx.stroke();

    // глаз
    const ex = L * 0.31;
    const ey = hh * 0.02;
    const r = Math.max(3, L * 0.016);
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + r * 0.2, ey, r * 0.62, 0, TAU);
    ctx.fillStyle = '#1b2733';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey - r * 0.3, r * 0.2, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.restore();
  }
}
