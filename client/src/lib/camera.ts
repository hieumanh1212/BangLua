// Camera phóng to theo nhân vật của mình (màn hình điện thoại nhỏ thì nhìn rõ hơn)
import { BODY, WORLD_H, WORLD_W } from '../../../shared/physics';
import type { Hero } from '../../../shared/protocol';
import { HERO_COLOR } from './draw';
import type { Pose } from './world';

type Ctx = CanvasRenderingContext2D;

/** Mức phóng to khi bật 🔍 */
export const ZOOM = 1.6;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export class Camera {
  /** Góc trên-trái vùng nhìn (toạ độ bản đồ) */
  x = 0;
  y = 0;
  zoom = 1;
  private key = '';

  get w() {
    return WORLD_W / this.zoom;
  }

  get h() {
    return WORLD_H / this.zoom;
  }

  /** Bám theo nhân vật; đổi màn / chơi lại / đổi mức zoom thì nhảy tới ngay */
  follow(target: Pose, zoom: number, key: string, dt: number) {
    this.zoom = zoom;
    const tx = clamp(target.x + BODY.w / 2 - this.w / 2, 0, WORLD_W - this.w);
    const ty = clamp(target.y + BODY.h / 2 - this.h / 2, 0, WORLD_H - this.h);
    const snap = key !== this.key;
    this.key = key;
    const k = snap ? 1 : Math.min(1, dt * 7);
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k;
  }

  apply(ctx: Ctx, scale: number) {
    const s = scale * this.zoom;
    ctx.setTransform(s, 0, 0, s, -this.x * s, -this.y * s);
  }

  private visible(p: Pose): boolean {
    return p.x + BODY.w > this.x && p.x < this.x + this.w && p.y + BODY.h > this.y && p.y < this.y + this.h;
  }

  /** Người kia ở ngoài vùng nhìn → vẽ mũi tên chỉ hướng ở mép màn hình */
  drawPointer(ctx: Ctx, hero: Hero, p: Pose) {
    if (this.zoom === 1 || this.visible(p)) return;
    const pad = 16 / this.zoom;
    const x = clamp(p.x + BODY.w / 2, this.x + pad, this.x + this.w - pad);
    const y = clamp(p.y + BODY.h / 2, this.y + pad, this.y + this.h - pad);
    const r = 11 / this.zoom;
    ctx.fillStyle = HERO_COLOR[hero].main;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2 / this.zoom;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `${12 / this.zoom}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(HERO_COLOR[hero].icon, x, y + 0.5 / this.zoom);
  }
}
