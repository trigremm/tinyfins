// Живая вода: волны Герстнера на поверхности и каустика (солнечные зайчики) на песке.
import { TAU } from './utils.js';

// Герстнер: точки ходят по кругу, поэтому гребни острые, а впадины пологие
const WAVES = [[260, 5, 0.22], [140, 2.6, -0.34], [75, 1.3, 0.6]]; // длина, высота, оборотов в секунду

function surface(w, t, y0) {
  const pts = [];
  for (let u = -30; u <= w + 30; u += 12) {
    let x = u, y = y0;
    for (const [len, amp, speed] of WAVES) {
      const a = (u / len - t * speed) * TAU;
      x += Math.sin(a) * amp * 1.6;
      y -= Math.cos(a) * amp;
    }
    pts.push([x, y]);
  }
  return pts;
}

export function drawSurface(ctx, w, t, ms) {
  const pts = surface(w, t * (ms < 1 ? 0.4 : 1), 15);
  ctx.save();
  ctx.fillStyle = '#d9f4ff'; // воздух над водой
  ctx.beginPath();
  ctx.moveTo(-40, -5);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(w + 40, -5);
  ctx.fill();
  ctx.lineJoin = 'round';
  for (const [dy, lw, c] of [[7, 12, 'rgba(255,255,255,.10)'], [0, 3, 'rgba(255,255,255,.85)']]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const [x, y] of pts) ctx.lineTo(x, y + dy);
    ctx.stroke();
  }
  ctx.restore();
}

// Каустика считается в маленькой картинке и растягивается: сглаживание даёт мягкий свет
const TW = 192, TH = 28;
let tile = null, pixels = null, g = null, skip = 0;

export function drawCaustics(ctx, w, h, sandY, t, ms) {
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = TW; tile.height = TH;
    g = tile.getContext('2d');
    pixels = g.createImageData(TW, TH);
  }
  if (skip++ % 2 === 0) { // 30 раз в секунду хватает
    const time = t * (ms < 1 ? 0.25 : 0.8), d = pixels.data, scale = w / TW / 26;
    for (let j = 0, k = 0; j < TH; j++) {
      const far = 0.35 + (j / TH) * 0.65; // у дальнего края узор мельче
      for (let i = 0; i < TW; i++, k += 4) {
        const px = ((i - TW / 2) * scale) / far, py = 2.6 / far;
        let x = px, y = py, c = 0;
        for (let n = 1; n < 4; n++) {
          const q = time * (1 - 0.6 / n);
          const nx = px + Math.cos(q - x) + Math.sin(q + y);
          y = py + Math.sin(q - y) + Math.cos(q + x);
          x = nx;
          c += 1 / (0.6 + 9 * Math.abs(Math.sin(x + q) * Math.cos(y + q)));
        }
        d[k] = 255; d[k + 1] = 250; d[k + 2] = 215;
        d[k + 3] = Math.min(150, (c / 3) ** 1.8 * 170 * Math.min(1, j / 5));
      }
    }
    g.putImageData(pixels, 0, 0);
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(tile, 0, sandY + 4, w, h - sandY - 4);
  ctx.restore();
}
