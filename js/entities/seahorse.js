// Морской конёк: постоянный житель. Висит столбиком у водорослей и не спеша
// перебирается от одной к другой. Тап рядом — кувыркается и пускает пузыри.
// Акула его не трогает: она охотится только по списку рыб.
import { rand, clamp, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const C = CONFIG.seahorse;

const PALETTES = [
  { body: '#ffc23d', dark: '#e08a1e', belly: '#ffe9a8', fin: 'rgba(255, 236, 170, 0.75)' },
  { body: '#f2779a', dark: '#c9486f', belly: '#ffd0dc', fin: 'rgba(255, 214, 226, 0.75)' },
  { body: '#9b7bea', dark: '#6b4fc0', belly: '#ddd0ff', fin: 'rgba(224, 212, 255, 0.75)' },
];

export class Seahorse {
  constructor(x, y, size, index = 0) {
    this.x = x;
    this.y = y;
    this.size = size; // полный рост от короны до завитка хвоста
    this.colors = PALETTES[index % PALETTES.length];
    this.facing = index % 2 ? -1 : 1;
    this.vx = 0;
    this.vy = 0;
    this.tx = x;
    this.ty = y;
    this.timer = rand(1, 4);
    this.bobPhase = rand(0, TAU);
    this.finPhase = rand(0, TAU);
    this.flip = 0; // 1 → 0, пока идёт кувырок
  }

  retarget(world) {
    const p = world.seahorseSpot(this.size);
    this.tx = p.x;
    this.ty = p.y;
    this.timer = rand(...C.retarget);
  }

  update(dt, t, world) {
    const ms = world.ms;
    this.timer -= dt;
    if (this.timer <= 0) this.retarget(world);

    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    const d = Math.hypot(dx, dy);
    const want = d > 6 ? C.speed * ms : 0;
    const k = Math.min(1, dt * 1.6);
    this.vx += ((d > 0 ? dx / d : 0) * want - this.vx) * k;
    this.vy += ((d > 0 ? dy / d : 0) * want - this.vy) * k;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (Math.abs(this.vx) > 3) this.facing = this.vx > 0 ? 1 : -1;

    this.finPhase += 16 * Math.max(ms, 0.35) * dt;
    this.bob = Math.sin(t * 1.1 + this.bobPhase) * this.size * 0.05 * ms;
    if (this.flip > 0) this.flip = Math.max(0, this.flip - dt / C.flipTime);
  }

  // экран повернули или изменили: водоросли встали по-новому, и конёк сразу
  // оказывается у одной из них (плыть через весь экран ему пришлось бы минуту)
  relocate(world) {
    this.retarget(world);
    this.x = this.tx;
    this.y = this.ty;
    this.vx = 0;
    this.vy = 0;
  }

  // отклик на тап: кувырок (если движение не приглушено) и пузыри
  tickle(world, spin) {
    if (spin && this.flip === 0) this.flip = 1;
    for (let i = 0; i < 6; i++) {
      world.addBubble(
        this.x + rand(-this.size * 0.25, this.size * 0.25),
        this.y + rand(-this.size * 0.4, this.size * 0.1),
        rand(1.5, 4),
      );
    }
    this.retarget(world);
  }

  draw(ctx, t) {
    const S = this.size;
    const c = this.colors;
    const p = 1 - this.flip;                       // прогресс кувырка 0..1
    const ease = p * p * (3 - 2 * p);
    const spin = this.flip > 0 ? ease * TAU : 0;
    const hop = this.flip > 0 ? -Math.sin(p * Math.PI) * S * 0.3 : 0;
    const lean = clamp(Math.abs(this.vx) / C.speed, 0, 1) * 0.2;

    ctx.save();
    ctx.translate(this.x, this.y + (this.bob || 0) + hop);
    ctx.scale(this.facing, 1);
    ctx.rotate(lean + spin);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // спинной плавник: полупрозрачный веер, мелко трепещет
    const flutter = Math.sin(this.finPhase) * S * 0.02;
    ctx.fillStyle = c.fin;
    ctx.beginPath();
    ctx.moveTo(-S * 0.1, -S * 0.12);
    ctx.quadraticCurveTo(-S * 0.3, -S * 0.1 + flutter, -S * 0.27, S * 0.02 - flutter);
    ctx.quadraticCurveTo(-S * 0.24, S * 0.1 + flutter, -S * 0.1, S * 0.1);
    ctx.closePath();
    ctx.fill();

    // хвост: сужающийся завиток вперёд, слегка «дышит»
    const curl = 4.3 + Math.sin(t * 1.4 + this.bobPhase) * 0.35;
    const N = 14;
    let px = -S * 0.01;
    let py = S * 0.14;
    ctx.strokeStyle = c.body;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const a = Math.PI / 2 - u * curl;
      const step = S * 0.052 * (1 - 0.62 * u);
      const nx = px + Math.cos(a) * step;
      const ny = py + Math.sin(a) * step;
      ctx.lineWidth = S * (0.15 * (1 - u) + 0.03);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      px = nx;
      py = ny;
    }

    // туловище и шея
    const g = ctx.createLinearGradient(-S * 0.16, 0, S * 0.18, 0);
    g.addColorStop(0, c.dark);
    g.addColorStop(0.45, c.body);
    g.addColorStop(1, c.belly);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(S * 0.02, S * 0.02, S * 0.15, S * 0.2, 0.12, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-S * 0.01, -S * 0.19, S * 0.105, S * 0.14, -0.1, 0, TAU);
    ctx.fill();

    // колечки на брюшке
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = Math.max(1, S * 0.018);
    for (let i = 0; i < 4; i++) {
      const ry = -S * 0.1 + i * S * 0.075;
      ctx.beginPath();
      ctx.moveTo(S * 0.03, ry);
      ctx.quadraticCurveTo(S * 0.12, ry + S * 0.01, S * 0.15, ry + S * 0.045);
      ctx.stroke();
    }

    // корона
    ctx.fillStyle = c.dark;
    for (const [kx, ky, kr] of [[-0.05, -0.44, 0.032], [0.005, -0.47, 0.036], [0.06, -0.455, 0.03]]) {
      ctx.beginPath();
      ctx.arc(S * kx, S * ky, S * kr, 0, TAU);
      ctx.fill();
    }

    // рыльце-трубочка
    ctx.strokeStyle = c.body;
    ctx.lineWidth = S * 0.065;
    ctx.beginPath();
    ctx.moveTo(S * 0.1, -S * 0.34);
    ctx.lineTo(S * 0.27, -S * 0.275);
    ctx.stroke();
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = S * 0.075;
    ctx.beginPath();
    ctx.moveTo(S * 0.27, -S * 0.275);
    ctx.lineTo(S * 0.285, -S * 0.27);
    ctx.stroke();

    // голова
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(S * 0.035, -S * 0.355, S * 0.12, S * 0.1, 0.3, 0, TAU);
    ctx.fill();

    // грудной плавничок у щеки
    ctx.fillStyle = c.fin;
    ctx.beginPath();
    ctx.ellipse(-S * 0.03, -S * 0.27, S * 0.045, S * 0.028 + Math.abs(flutter) * 0.4, -0.6, 0, TAU);
    ctx.fill();

    // глаз
    const ex = S * 0.065;
    const ey = -S * 0.375;
    const r = Math.max(2.2, S * 0.042);
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + r * 0.22, ey, r * 0.58, 0, TAU);
    ctx.fillStyle = '#1b2733';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + r * 0.05, ey - r * 0.3, r * 0.2, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.restore();
  }
}
