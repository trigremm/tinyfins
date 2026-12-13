// Гигантская черепаха: гость, сама неторопливо проплывает через экран позади
// рыб и машет ластами. Тап по ней — радостно гребёт быстрее и пускает пузыри.
import { rand, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const C = CONFIG.turtle;

export class Turtle {
  constructor(x, y, len, dir) {
    this.kind = 'turtle';
    this.back = true; // рисуется позади рыб
    this.len = len;   // от носа до хвоста
    this.dir = dir;
    this.x = x;
    this.baseY = y;
    this.y = y;
    this.flap = rand(0, TAU);
    this.bobPhase = rand(0, TAU);
    this.boost = 0;
    this.bubble = rand(...C.bubbleDelay);
  }

  update(dt, t, world) {
    const ms = world.ms;
    // скорость следует за гребком: на взмахе чуть быстрее
    const stroke = 0.75 + 0.25 * Math.sin(this.flap);
    this.x += this.dir * C.speed * stroke * (1 + this.boost) * ms * dt;
    this.y = this.baseY + Math.sin(t * 0.4 + this.bobPhase) * C.bob * ms;
    this.flap += C.flapRate * (1 + this.boost) * Math.max(ms, 0.35) * dt;
    this.boost *= Math.exp(-0.9 * dt);

    // пузырьки из носа
    this.bubble -= dt;
    if (this.bubble <= 0) {
      this.bubble = rand(...C.bubbleDelay);
      const bx = this.x + this.dir * this.len * 0.47;
      if (bx > 0 && bx < world.w) {
        for (let i = 0; i < 3; i++) {
          world.addBubble(bx + rand(-5, 5), this.y - this.len * 0.05 + rand(-4, 4), rand(2, 4.5));
        }
      }
    }
  }

  // отклик на тап
  tickle(world) {
    this.boost = C.tapBoost;
    for (let i = 0; i < 10; i++) {
      world.addBubble(
        this.x + rand(-this.len * 0.3, this.len * 0.3),
        this.y + rand(-this.len * 0.12, this.len * 0.12),
        rand(2.5, 6),
      );
    }
  }

  gone(w) {
    return this.dir > 0 ? this.x > w + this.len * 0.8 : this.x < -this.len * 0.8;
  }

  // ласта: вытянутая капля от плеча (0,0) вниз-назад, a — угол взмаха
  flipper(ctx, x, y, length, width, a, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -width * 0.35);
    ctx.quadraticCurveTo(-length * 0.5, -width * 0.9, -length, width * 0.1);
    ctx.quadraticCurveTo(-length * 0.55, width * 0.75, 0, width * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  draw(ctx) {
    const L = this.len;
    const s = Math.sin(this.flap);
    const skin = '#6fae5a';
    const skinDark = '#4f8d45';

    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.dir < 0) ctx.scale(-1, 1);
    ctx.rotate(s * 0.02);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // дальние ласты (темнее) — машут в противофазе
    this.flipper(ctx, L * 0.2, L * 0.03, L * 0.27, L * 0.1, -0.95 + s * 0.45, skinDark);
    this.flipper(ctx, -L * 0.2, L * 0.05, L * 0.13, L * 0.07, -0.5 - s * 0.25, skinDark);

    // хвостик
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, -L * 0.01);
    ctx.lineTo(-L * 0.4, L * 0.035 + s * L * 0.008);
    ctx.lineTo(-L * 0.3, L * 0.05);
    ctx.closePath();
    ctx.fill();

    // шея и голова
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(L * 0.31, L * 0.0, L * 0.1, L * 0.055, -0.08, 0, TAU);
    ctx.fill();
    const hx = L * 0.41;
    const hy = -L * 0.02;
    const hg = ctx.createLinearGradient(0, hy - L * 0.07, 0, hy + L * 0.07);
    hg.addColorStop(0, '#8cc873');
    hg.addColorStop(1, skin);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.ellipse(hx, hy, L * 0.095, L * 0.07, -0.05, 0, TAU);
    ctx.fill();

    // панцирь: купол сверху, плоский пластрон снизу
    const shell = () => {
      ctx.beginPath();
      ctx.moveTo(-L * 0.33, L * 0.02);
      ctx.bezierCurveTo(-L * 0.3, -L * 0.2, L * 0.24, -L * 0.24, L * 0.31, L * 0.02);
      ctx.bezierCurveTo(L * 0.2, L * 0.1, -L * 0.22, L * 0.1, -L * 0.33, L * 0.02);
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(0, -L * 0.2, 0, L * 0.1);
    g.addColorStop(0, '#4c9a6a');
    g.addColorStop(0.62, '#2f7350');
    g.addColorStop(0.8, '#d9c98a');
    g.addColorStop(1, '#efe2ad');
    shell();
    ctx.fillStyle = g;
    ctx.fill();

    // щитки панциря
    ctx.save();
    shell();
    ctx.clip();
    ctx.strokeStyle = 'rgba(20, 64, 44, 0.5)';
    ctx.lineWidth = Math.max(1.5, L * 0.009);
    // граница купола и пластрона
    ctx.beginPath();
    ctx.moveTo(-L * 0.34, L * 0.035);
    ctx.quadraticCurveTo(0, L * 0.0, L * 0.32, L * 0.035);
    ctx.stroke();
    // три больших щитка и перемычки между ними
    ctx.fillStyle = 'rgba(120, 196, 140, 0.35)';
    for (const [cx, cy, r] of [[-0.17, -0.07, 0.07], [0.0, -0.1, 0.082], [0.17, -0.075, 0.068]]) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.52;
        const px = L * cx + Math.cos(a) * L * r;
        const py = L * cy + Math.sin(a) * L * r * 0.82;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // ближние ласты поверх панциря
    this.flipper(ctx, L * 0.17, L * 0.06, L * 0.32, L * 0.115, -0.85 - s * 0.5, skin);
    this.flipper(ctx, -L * 0.22, L * 0.07, L * 0.15, L * 0.075, -0.45 + s * 0.28, skin);

    // улыбка
    ctx.strokeStyle = 'rgba(27, 60, 34, 0.75)';
    ctx.lineWidth = Math.max(1.5, L * 0.008);
    ctx.beginPath();
    ctx.moveTo(hx + L * 0.088, hy + L * 0.012);
    ctx.quadraticCurveTo(hx + L * 0.05, hy + L * 0.045, hx + L * 0.005, hy + L * 0.03);
    ctx.stroke();

    // глаз
    const ex = hx + L * 0.035;
    const ey = hy - L * 0.018;
    const r = Math.max(3, L * 0.02);
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + r * 0.2, ey, r * 0.6, 0, TAU);
    ctx.fillStyle = '#1b2733';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey - r * 0.3, r * 0.2, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.restore();
  }
}
