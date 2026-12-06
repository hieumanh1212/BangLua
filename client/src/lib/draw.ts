// Vẽ màn chơi bằng Canvas: hang pha lê, hồ dung nham / nước băng / hồ độc, cửa trượt, thang máy, nút, cần gạt, ngọc, cửa ra.
import { COLS, ROWS, type GemDef, type Level, type LeverDef, type MoverDef, type PlateDef, type Spot } from '../../../shared/levels';
import { BODY, TILE, WORLD_H, WORLD_W, doorRect, gemCenter, moverProgress, moverRect, plateRect } from '../../../shared/physics';
import type { Hero, RoomView } from '../../../shared/protocol';
import { drawBear } from './shapes';
import { spriteFor } from './sprites';
import type { Bubble } from './useGame';
import type { Pose } from './world';

type Ctx = CanvasRenderingContext2D;

export const POOL_COLORS: Record<string, { top: string; deep: string; glow: string }> = {
  L: { top: '#ffb347', deep: '#e2412b', glow: 'rgba(255,120,40,0.55)' },
  I: { top: '#9ff3ff', deep: '#2f7fd8', glow: 'rgba(120,220,255,0.55)' },
  G: { top: '#b8f26b', deep: '#3f8f2a', glow: 'rgba(150,240,90,0.5)' },
};

export const HERO_COLOR: Record<Hero, { main: string; glow: string; icon: string }> = {
  dudu: { main: '#ff7a3d', glow: 'rgba(255,110,40,0.45)', icon: '🔥' },
  bubu: { main: '#5ec8ff', glow: 'rgba(90,190,255,0.45)', icon: '❄️' },
};

// ───────────────────────── Nền tĩnh (vẽ 1 lần mỗi màn) ─────────────────────────

function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const solidAt = (level: Level, x: number, y: number) => x < 0 || y < 0 || x >= COLS || y >= ROWS || level.tiles[y][x] === '#';

function drawBackdrop(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  g.addColorStop(0, '#2b2350');
  g.addColorStop(1, '#3d2c5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  // pha lê lấp lánh trên vách hang
  for (let i = 0; i < 70; i++) {
    const x = hash(i, 1) * WORLD_W;
    const y = hash(i, 2) * WORLD_H;
    const r = 1 + hash(i, 3) * 2.2;
    ctx.fillStyle = `rgba(${hash(i, 4) > 0.5 ? '255,210,240' : '190,230,255'},${0.15 + hash(i, 5) * 0.3})`;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r * 2);
    ctx.lineTo(x - r, y);
    ctx.fill();
  }
}

function drawStone(ctx: Ctx, level: Level, cx: number, cy: number) {
  const x = cx * TILE;
  const y = cy * TILE;
  const shade = 0.9 + hash(cx, cy) * 0.15;
  ctx.fillStyle = `rgb(${Math.round(122 * shade)},${Math.round(104 * shade)},${Math.round(150 * shade)})`;
  ctx.fillRect(x, y, TILE, TILE);
  ctx.strokeStyle = 'rgba(40,25,70,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  if (!solidAt(level, cx, cy - 1)) {
    // mặt trên có rêu hồng nhạt
    ctx.fillStyle = '#e9b8e8';
    ctx.fillRect(x, y, TILE, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y, TILE, 1.5);
  }
}

function layer(scale: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = Math.round(WORLD_W * scale);
  c.height = Math.round(WORLD_H * scale);
  const ctx = c.getContext('2d')!;
  ctx.scale(scale, scale);
  return [c, ctx];
}

export interface Backdrop {
  /** Phông hang (dưới cùng) */
  back: HTMLCanvasElement;
  /** Đá (trong suốt chỗ trống): vẽ đè lên cửa trượt để cửa "chui vào vách đá" khi mở */
  rock: HTMLCanvasElement;
}

/** Ảnh nền tĩnh của màn, vẽ 1 lần rồi dùng lại */
export function renderStatic(level: Level, scale: number): Backdrop {
  const [back, bctx] = layer(scale);
  drawBackdrop(bctx);
  const [rock, rctx] = layer(scale);
  for (let cy = 0; cy < ROWS; cy++) {
    for (let cx = 0; cx < COLS; cx++) if (level.tiles[cy][cx] === '#') drawStone(rctx, level, cx, cy);
  }
  return { back, rock };
}

// ───────────────────────── Phần động ─────────────────────────

type PoolTile = { c: (typeof POOL_COLORS)[string]; cx: number; cy: number };

/** Danh sách ô hồ của mỗi màn, lập một lần thay vì quét cả bản đồ mỗi khung hình */
const poolTiles = new WeakMap<Level, PoolTile[]>();

function poolsOf(level: Level): PoolTile[] {
  let list = poolTiles.get(level);
  if (list) return list;
  list = [];
  for (let cy = 0; cy < ROWS; cy++) {
    for (let cx = 0; cx < COLS; cx++) {
      const c = POOL_COLORS[level.tiles[cy][cx]];
      if (c) list.push({ c, cx, cy });
    }
  }
  poolTiles.set(level, list);
  return list;
}

function drawPools(ctx: Ctx, level: Level, t: number) {
  for (const p of poolsOf(level)) drawPoolTile(ctx, p.c, p.cx, p.cy, t);
}

/** Gradient theo (màu, hàng) dùng lại mỗi khung hình, đỡ tốn cho điện thoại */
const poolFills = new Map<string, CanvasGradient>();

function poolFill(ctx: Ctx, c: (typeof POOL_COLORS)[string], y: number): CanvasGradient {
  const key = `${c.top}:${y}`;
  let g = poolFills.get(key);
  if (!g) {
    g = ctx.createLinearGradient(0, y, 0, y + TILE - 5);
    g.addColorStop(0, c.top);
    g.addColorStop(1, c.deep);
    poolFills.set(key, g);
  }
  return g;
}

function drawPoolTile(ctx: Ctx, c: (typeof POOL_COLORS)[string], cx: number, cy: number, t: number) {
  const x = cx * TILE;
  const y = cy * TILE + 5;
  ctx.fillStyle = poolFill(ctx, c, y);
  ctx.beginPath();
  ctx.moveTo(x, y + TILE);
  for (let i = 0; i <= 4; i++) {
    const px = x + (i * TILE) / 4;
    ctx.lineTo(px, y + 1.5 * Math.sin(t / 260 + px / 9));
  }
  ctx.lineTo(x + TILE, y + TILE);
  ctx.fill();
  ctx.fillStyle = c.glow;
  ctx.fillRect(x, y - 6, TILE, 6);
}

function drawGate(ctx: Ctx, def: MoverDef, r: { x: number; y: number; w: number; h: number }) {
  ctx.fillStyle = def.color;
  ctx.fillRect(r.x + 3, r.y, r.w - 6, r.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = r.y + 6; y < r.y + r.h; y += 10) {
    ctx.beginPath();
    ctx.moveTo(r.x + 5, y);
    ctx.lineTo(r.x + r.w - 5, y);
    ctx.stroke();
  }
  ctx.strokeRect(r.x + 3, r.y, r.w - 6, r.h);
}

function drawLift(ctx: Ctx, def: MoverDef, r: { x: number; y: number; w: number; h: number }) {
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.roundRect(r.x + 1, r.y, r.w - 2, r.h - 4, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(r.x + 6, r.y + 3, r.w - 12, 3);
}

function drawMovers(ctx: Ctx, level: Level, room: RoomView, now: number, kind: MoverDef['kind']) {
  for (const def of level.movers) {
    if (def.kind !== kind) continue;
    const r = moverRect(def, moverProgress(def, room.movers[def.id], now));
    if (kind === 'gate') drawGate(ctx, def, r);
    else drawLift(ctx, def, r);
  }
}

function drawPlate(ctx: Ctx, p: PlateDef, pressed: boolean, color: string) {
  const r = plateRect(p);
  const h = pressed ? 2 : r.h;
  ctx.fillStyle = '#4a3b66';
  ctx.fillRect(r.x - 3, r.y + r.h - 2, r.w + 6, 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y + r.h - h - 1, r.w, h, 2);
  ctx.fill();
}

/** Màu nút / cần gạt = màu cửa trượt hay thang máy nó điều khiển */
const triggerColor = (level: Level, id: string) => level.movers.find((m) => m.on.includes(id))?.color ?? '#ffd166';

function drawLever(ctx: Ctx, l: LeverDef, on: boolean, color: string) {
  const cx = l.x * TILE + TILE / 2;
  const by = (l.y + 1) * TILE;
  const a = on ? 0.6 : -0.6;
  ctx.strokeStyle = '#3b2d55';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, by - 4);
  ctx.lineTo(cx + Math.sin(a) * 18, by - 4 - Math.cos(a) * 18);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx + Math.sin(a) * 18, by - 4 - Math.cos(a) * 18, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d5a91';
  ctx.beginPath();
  ctx.roundRect(cx - 9, by - 6, 18, 6, 3);
  ctx.fill();
}

function drawGem(ctx: Ctx, g: GemDef, t: number) {
  const c = gemCenter(g);
  const y = c.y + Math.sin(t / 300 + g.x) * 2;
  const color = g.kind === 'fire' ? ['#ffd0a0', '#ff5a36'] : ['#dcfbff', '#3ab4f2'];
  ctx.fillStyle = g.kind === 'fire' ? 'rgba(255,110,60,0.3)' : 'rgba(90,200,255,0.3)';
  ctx.beginPath();
  ctx.arc(c.x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  const grad = ctx.createLinearGradient(c.x, y - 8, c.x, y + 8);
  grad.addColorStop(0, color[0]);
  grad.addColorStop(1, color[1]);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(c.x, y - 8);
  ctx.lineTo(c.x + 7, y - 2);
  ctx.lineTo(c.x, y + 8);
  ctx.lineTo(c.x - 7, y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawDoor(ctx: Ctx, d: Spot, hero: Hero, open: boolean) {
  const r = doorRect(d);
  const c = HERO_COLOR[hero];
  ctx.fillStyle = open ? c.glow : 'rgba(20,10,40,0.7)';
  ctx.beginPath();
  ctx.roundRect(r.x + 4, r.y + 2, r.w - 8, r.h - 2, [r.w / 2 - 4, r.w / 2 - 4, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = c.main;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(c.icon, r.x + r.w / 2, r.y + r.h / 2 + 2);
}

// ───────────────────────── Nhân vật ─────────────────────────

/** Ảnh nhân vật cao hơn khung va chạm cho dễ nhìn */
const DRAW_H = 40;

function drawHero(ctx: Ctx, hero: Hero, skin: number, pose: Pose, t: number, ghost: boolean) {
  const fx = pose.x + BODY.w / 2;
  const fy = pose.y + BODY.h;
  const c = HERO_COLOR[hero];
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.85;
  const glow = ctx.createRadialGradient(fx, fy - 16, 2, fx, fy - 16, 26);
  glow.addColorStop(0, c.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(fx - 28, fy - 44, 56, 52);
  const bob = pose.grounded && Math.abs(pose.vx) > 20 ? Math.abs(Math.sin(t / 70)) * 2 : 0;
  ctx.translate(fx, fy - bob);
  if (pose.face < 0) ctx.scale(-1, 1);
  const sprite = spriteFor(hero, skin);
  if (sprite) {
    const w = (sprite.width / sprite.height) * DRAW_H;
    ctx.drawImage(sprite, -w / 2, -DRAW_H, w, DRAW_H);
  } else {
    drawBear(ctx, hero, 0, 0, DRAW_H);
  }
  ctx.restore();
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(c.icon, fx, fy - DRAW_H - 6);
}

function drawBubble(ctx: Ctx, pose: Pose, b: Bubble, perfNow: number) {
  const age = perfNow - b.born;
  if (age > 1800) return;
  const x = pose.x + BODY.w / 2;
  const y = pose.y - 30 - Math.min(10, age / 60);
  ctx.globalAlpha = age > 1400 ? (1800 - age) / 400 : 1;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.emoji, x, y + 1);
  ctx.globalAlpha = 1;
}

export interface Actor {
  hero: Hero;
  skin: number;
  pose: Pose;
  ghost: boolean;
  mine: boolean;
}

export interface Frame {
  level: Level;
  room: RoomView;
  /** giờ server */
  now: number;
  perfNow: number;
  actors: Actor[];
  bubbles: Bubble[];
  leverOn: (id: string) => boolean;
}

function drawThings(ctx: Ctx, f: Frame) {
  const { level, room, now } = f;
  for (const hero of ['dudu', 'bubu'] as Hero[]) {
    const open = room.players.some((p) => p.hero === hero && p.atDoor);
    drawDoor(ctx, level.door[hero], hero, open);
  }
  for (const p of level.plates) drawPlate(ctx, p, room.pressed.includes(p.id), triggerColor(level, p.id));
  for (const l of level.levers) drawLever(ctx, l, f.leverOn(l.id), triggerColor(level, l.id));
  for (const g of level.gems) if (!room.taken.includes(g.id)) drawGem(ctx, g, now);
  drawMovers(ctx, level, room, now, 'lift');
}

export function drawFrame(ctx: Ctx, bg: Backdrop, f: Frame) {
  ctx.drawImage(bg.back, 0, 0, WORLD_W, WORLD_H);
  drawMovers(ctx, f.level, f.room, f.now, 'gate'); // cửa trượt nằm dưới lớp đá
  ctx.drawImage(bg.rock, 0, 0, WORLD_W, WORLD_H);
  drawThings(ctx, f);
  for (const a of f.actors) drawHero(ctx, a.hero, a.skin, a.pose, f.perfNow, a.ghost);
  drawPools(ctx, f.level, f.perfNow); // hồ vẽ sau để nhân vật như "lội" trong hồ
  for (const b of f.bubbles) {
    const a = f.actors.find((x) => x.hero === b.hero);
    if (a) drawBubble(ctx, a.pose, b, f.perfNow);
  }
}
