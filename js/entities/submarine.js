// Подводная лодка: изредка сама проходит через экран позади рыб —
// прожектор, перископ, пузыри от винта. По пути разбрасывает корм.
import { rand, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const C = CONFIG.submarine;
const HEIGHT = 0.3; // высота корпуса как доля длины

export class Submarine {
  constructor(x, y, len, dir) {
    this.kind = 'submarine';
    this.back = true; // рисуется позади рыб
    this.len = len;
    this.dir = dir;
    this.x = x;
    this.baseY = y;
    this.y = y;
    this.spin = rand(0, TAU);
    this.bobPhase = rand(0, TAU);
    this.bubble = rand(...C.bubbleDelay);
    this.feed = rand(...C.foodDelay);
  }

  update(dt, t, world) {
    const ms = world.ms;
    this.x += this.dir * C.speed * ms * dt;
    this.y = this.baseY + Math.sin(t * 0.7 + this.bobPhase) * C.bob * ms;
    this.spin += 14 * Math.max(ms, 0.35) * dt;

    // пузыри от винта
    this.bubble -= dt;
    if (this.bubble <= 0) {
      this.bubble = rand(...C.bubbleDelay);
      const bx = this.x - this.dir * this.len * 0.54;
      if (bx > 0 && bx < world.w) world.addBubble(bx, this.y + rand(-6, 6), rand(1.5, 4));
    }
    this.dropFood(dt, world);
  }

  // корм сыплется из-под кормы: голодные рыбы плывут следом
  dropFood(dt, world) {
    this.feed -= dt;
    if (this.feed > 0) return;
    this.feed = rand(...C.foodDelay);
    const fx = this.x - this.dir * this.len * 0.3;
    if (fx > 20 && fx < world.w - 20) {
      world.addFood(fx + rand(-8, 8), this.y + this.len * HEIGHT * 0.5);
    }
  }

  gone(w) {
    return this.dir > 0 ? this.x > w + this.len * 0.8 : this.x < -this.len * 0.8;
  }

  draw(ctx) {
    const L = this.len;
    const hh = L * HEIGHT * 0.5;

    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.dir < 0) ctx.scale(-1, 1);

    // луч прожектора
    const beam = ctx.createLinearGradient(L * 0.45, 0, L * 1.25, 0);
    beam.addColorStop(0, 'rgba(255, 244, 180, 0.3)');
    beam.addColorStop(1, 'rgba(255, 244, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(L * 0.45, -hh * 0.15);
    ctx.lineTo(L * 1.25, -hh * 1.5);
    ctx.lineTo(L * 1.25, hh * 1.7);
    ctx.lineTo(L * 0.45, hh * 0.25);
    ctx.closePath();
    ctx.fill();

    // винт
    ctx.fillStyle = '#8d99a6';
    ctx.beginPath();
    ctx.ellipse(-L * 0.52, 0, L * 0.018, 2 + hh * 0.75 * Math.abs(Math.sin(this.spin)), 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(-L * 0.52, -hh * 0.08, L * 0.07, hh * 0.16);

    // рули
    ctx.fillStyle = '#d99a00';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.3, s * hh * 0.55);
      ctx.lineTo(-L * 0.47, s * hh * 1.25);
      ctx.lineTo(-L * 0.42, s * hh * 0.3);
      ctx.closePath();
      ctx.fill();
    }

    // перископ и рубка
    ctx.strokeStyle = '#8d99a6';
    ctx.lineWidth = Math.max(2, L * 0.016);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(L * 0.02, -hh * 1.5);
    ctx.lineTo(L * 0.02, -hh * 2.3);
    ctx.lineTo(L * 0.08, -hh * 2.3);
    ctx.stroke();
    ctx.fillStyle = '#e6aa0a';
    ctx.beginPath();
    ctx.moveTo(-L * 0.12, -hh * 0.7);
    ctx.lineTo(-L * 0.09, -hh * 1.6);
    ctx.quadraticCurveTo(L * 0.02, -hh * 1.8, L * 0.1, -hh * 1.6);
    ctx.lineTo(L * 0.14, -hh * 0.7);
    ctx.closePath();
    ctx.fill();

    // корпус
    const g = ctx.createLinearGradient(0, -hh, 0, hh);
    g.addColorStop(0, '#ffe066');
    g.addColorStop(0.5, '#f8c51c');
    g.addColorStop(1, '#d99a00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.48, hh, 0, 0, TAU);
    ctx.fill();

    // иллюминаторы
    const r = hh * 0.36;
    for (const px of [-0.17, 0.02, 0.21]) {
      ctx.beginPath();
      ctx.arc(L * px, -hh * 0.05, r * 1.3, 0, TAU);
      ctx.fillStyle = '#b77f00';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(L * px, -hh * 0.05, r, 0, TAU);
      ctx.fillStyle = '#bfeaff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(L * px - r * 0.3, -hh * 0.05 - r * 0.3, r * 0.28, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
    }

    // фара
    ctx.beginPath();
    ctx.arc(L * 0.44, hh * 0.05, hh * 0.2, 0, TAU);
    ctx.fillStyle = '#fff7c2';
    ctx.fill();

    ctx.restore();
  }
}
