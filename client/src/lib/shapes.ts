// Gấu dự phòng vẽ bằng Canvas (khi thư mục ảnh bubu/ dudu/ còn trống)
import type { Hero } from '../../../shared/protocol';

type Ctx = CanvasRenderingContext2D;

const BEAR_COLORS: Record<Hero, { body: string; line: string; muzzle: string }> = {
  bubu: { body: '#ffffff', line: '#2b2b2b', muzzle: '#ffffff' },
  dudu: { body: '#b07a46', line: '#3b2412', muzzle: '#f1d7b5' },
};

function circle(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/** Gấu vẽ bằng code: (x, y) là điểm giữa chân, h là chiều cao */
export function drawBear(ctx: Ctx, hero: Hero, x: number, y: number, h: number) {
  const c = BEAR_COLORS[hero];
  const u = h / 100;
  ctx.fillStyle = c.body;
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2.5 * u;
  ctx.beginPath();
  ctx.ellipse(x, y - 25 * u, 26 * u, 25 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  circle(ctx, x - 22 * u, y - 88 * u, 10 * u);
  circle(ctx, x + 22 * u, y - 88 * u, 10 * u);
  circle(ctx, x, y - 66 * u, 30 * u);
  ctx.fillStyle = c.muzzle;
  ctx.beginPath();
  ctx.ellipse(x, y - 57 * u, 11 * u, 8 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.line;
  circle(ctx, x - 11 * u, y - 70 * u, 3 * u);
  circle(ctx, x + 11 * u, y - 70 * u, 3 * u);
  circle(ctx, x, y - 60 * u, 3 * u);
  ctx.fillStyle = 'rgba(255,120,150,0.55)';
  ctx.beginPath();
  ctx.arc(x - 20 * u, y - 59 * u, 5 * u, 0, Math.PI * 2);
  ctx.arc(x + 20 * u, y - 59 * u, 5 * u, 0, Math.PI * 2);
  ctx.fill();
}
