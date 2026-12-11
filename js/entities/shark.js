// Акула: проплывает экран от края до края и ест рыб, которые попались впереди.
// Назад не разворачивается. Наевшись, вальяжно плывёт дальше и никого не трогает.
import { rand, clamp, lerp, angleDiff, dist2, TAU } from '../utils.js';
import { CONFIG } from '../config.js';

const S = CONFIG.shark;
const HEIGHT = 0.34; // высота тела как доля длины

export class Shark {
  constructor(x, y, len, dir) {
    this.len = len;
    this.dir = dir; // +1 — плывёт вправо, −1 — влево
    this.x = x;
    this.y = y;
    this.theta = dir > 0 ? 0 : Math.PI;
    this.thetaTarget = this.theta;
    this.speed = S.cruise;
    this.eaten = 0;
    this.bite = 0;      // таймер анимации укуса
    this.hurry = false; // просят освободить место — ускоряется
    this.tailPhase = rand(0, TAU);
  }

  // точка пасти в мировых координатах
  mouthX() { return this.x + Math.cos(this.theta) * this.len * 0.4; }
  mouthY() { return this.y + Math.sin(this.theta) * this.len * 0.4; }

  update(dt, world) {
    const { sandY, ms } = world;
    if (this.bite > 0) this.bite -= dt;

    const home = this.dir > 0 ? 0 : Math.PI; // прямой курс к дальнему краю
    const k = 1 - Math.exp(-2.5 * dt);
    const mx = this.mouthX();
    const my = this.mouthY();
    const fed = this.eaten >= S.appetite; // сытая плывёт дальше и рыб не замечает
    const prey = fed ? null : world.nearestPrey(mx, my, this.dir);
    if (prey) {
      // доворачиваем к добыче, но не дальше pitchLimit от курса
      const a = Math.atan2(prey.y - my, prey.x - mx);
      this.thetaTarget = home + clamp(angleDiff(a, home), -S.pitchLimit, S.pitchLimit);
      this.speed = lerp(this.speed, S.hunt, k);
      const r = this.len * S.biteReach + prey.len * 0.3;
      if (dist2(mx, my, prey.x, prey.y) < r * r) {
        world.eatFish(prey, this);
        this.eaten += 1;
        this.bite = 0.4;
      }
    } else {
      this.thetaTarget = home;
      this.speed = lerp(this.speed, fed ? S.lazy : S.cruise, fed ? 1 - Math.exp(-0.8 * dt) : k);
    }
    if (this.hurry) this.speed = lerp(this.speed, S.hunt * 1.5, k);

    const tr = S.turnRate * dt;
    this.theta += clamp(angleDiff(this.thetaTarget, this.theta), -tr, tr);
    const spd = this.speed * ms;
    this.x += Math.cos(this.theta) * spd * dt;
    this.y += Math.sin(this.theta) * spd * dt;
    const hh = this.len * HEIGHT * 0.5;
    this.y = clamp(this.y, CONFIG.waterTop + hh, sandY - hh);

    this.tailPhase += (3 + 4 * (this.speed / S.cruise)) * Math.max(ms, 0.35) * dt;
  }

  gone(w) {
    return this.dir > 0 ? this.x > w + this.len : this.x < -this.len;
  }

  draw(ctx) {
    const L = this.len;
    const hh = L * HEIGHT * 0.5;
    const facingLeft = Math.cos(this.theta) < 0;
    const pitch = clamp(
      Math.atan2(Math.sin(this.theta), Math.abs(Math.cos(this.theta))),
      -S.pitchLimit, S.pitchLimit,
    );
    const wag = Math.sin(this.tailPhase);
    const open = this.bite > 0 ? Math.sin((this.bite / 0.4) * Math.PI) : 0;

    ctx.save();
    ctx.translate(this.x, this.y);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.rotate(pitch);

    // хвост-полумесяц
    const tb = -L * 0.4;
    const off = wag * L * 0.05;
    ctx.fillStyle = '#5d7385';
    ctx.beginPath();
    ctx.moveTo(tb + L * 0.04, 0);
    ctx.quadraticCurveTo(tb - L * 0.08, -hh * 0.6 + off, tb - L * 0.2, -hh * 1.7 + off);
    ctx.quadraticCurveTo(tb - L * 0.1, off, tb - L * 0.16, hh * 1.2 + off);
    ctx.quadraticCurveTo(tb - L * 0.06, hh * 0.5 + off, tb + L * 0.04, 0);
    ctx.closePath();
    ctx.fill();

    // спинной и грудной плавники
    ctx.beginPath();
    ctx.moveTo(L * 0.1, -hh * 0.8);
    ctx.quadraticCurveTo(-L * 0.02, -hh * 1.6, -L * 0.1, -hh * 2.1);
    ctx.quadraticCurveTo(-L * 0.1, -hh * 1.2, -L * 0.16, -hh * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(L * 0.12, hh * 0.55);
    ctx.quadraticCurveTo(L * 0.02, hh * 1.3, -L * 0.08, hh * 1.8 + wag * 2);
    ctx.quadraticCurveTo(-L * 0.04, hh * 1.0, -L * 0.03, hh * 0.7);
    ctx.closePath();
    ctx.fill();

    // тело: серая спина, светлое брюхо
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(L * 0.5, -hh * 0.05);
      ctx.bezierCurveTo(L * 0.3, -hh * 1.15, -L * 0.15, -hh * 1.1, -L * 0.42, -hh * 0.12);
      ctx.lineTo(-L * 0.42, hh * 0.12);
      ctx.bezierCurveTo(-L * 0.15, hh * 1.05, L * 0.28, hh * 1.1, L * 0.5, -hh * 0.05);
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(0, -hh, 0, hh);
    g.addColorStop(0, '#6f8698');
    g.addColorStop(0.5, '#7d94a6');
    g.addColorStop(0.56, '#eef4f7');
    g.addColorStop(1, '#ffffff');
    body();
    ctx.fillStyle = g;
    ctx.fill();

    // жабры
    ctx.strokeStyle = 'rgba(55, 71, 84, 0.55)';
    ctx.lineWidth = Math.max(1, L * 0.008);
    ctx.lineCap = 'round';
    for (const gx of [0.14, 0.18, 0.22]) {
      ctx.beginPath();
      ctx.moveTo(L * gx, -hh * 0.35);
      ctx.quadraticCurveTo(L * (gx - 0.012), 0, L * gx, hh * 0.3);
      ctx.stroke();
    }

    // пасть: улыбка, при укусе раскрывается
    ctx.save();
    body();
    ctx.clip();
    ctx.fillStyle = '#7a2e3a';
    ctx.beginPath();
    ctx.ellipse(L * 0.37, hh * 0.52, L * 0.085, hh * (0.1 + 0.42 * open), -0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    const th = hh * (0.14 + 0.1 * open);
    for (let i = 0; i < 4; i++) {
      const tx = L * (0.305 + i * 0.038);
      const ty = hh * (0.44 - 0.42 * open);
      ctx.beginPath();
      ctx.moveTo(tx - L * 0.014, ty);
      ctx.lineTo(tx + L * 0.014, ty);
      ctx.lineTo(tx, ty + th);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // глаз
    const ex = L * 0.36;
    const ey = -hh * 0.3;
    const r = Math.max(2.5, L * 0.024);
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + r * 0.25, ey, r * 0.6, 0, TAU);
    ctx.fillStyle = '#1b2733';
    ctx.fill();

    ctx.restore();
  }
}
