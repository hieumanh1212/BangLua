// Vật lý nhân vật + vị trí cửa trượt / thang máy. Mỗi máy tự mô phỏng nhân vật của mình,
// cửa / thang máy tính theo giờ server nên 2 máy thấy giống nhau.
import { COLS, ROWS, type GemDef, type Level, type LeverDef, type MoverDef, type PlateDef, type Spot } from './levels';
import type { Element, Hero, MoverState } from './protocol';

export const TILE = 24;
export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;
/** Mặt hồ thấp hơn mặt đất bấy nhiêu px */
export const POOL_DIP = 8;

export const PHYS = {
  gravity: 1500,
  jump: 520,
  run: 180,
  groundAccel: 2400,
  /** Điều khiển trên không gần như trên mặt đất → dễ chỉnh hướng khi nhảy qua hồ */
  airAccel: 2100,
  maxFall: 720,
  /** Vẫn nhảy được trong khoảng này sau khi rời mép (bấm hơi trễ ở mép hồ vẫn nhảy) */
  coyote: 0.15,
  /** Bấm nhảy hơi sớm trước khi chạm đất vẫn tính */
  buffer: 0.16,
  /** Thả nút nhảy sớm thì rơi nhanh hơn (nhảy thấp) */
  cutGravity: 1.8,
} as const;

export const BODY = { w: 16, h: 26 } as const;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  grounded: boolean;
  /** Đang đứng trên thang máy / cửa trượt nào */
  onMover: string | null;
  coyote: number;
  buffer: number;
}

export interface Ctrl {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
}

export interface MoverNow {
  id: string;
  rect: Rect;
  /** Vị trí ở bước mô phỏng trước (để chở nhân vật đứng trên) */
  prev: Rect;
}

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// ───────────────────────── Bản đồ ─────────────────────────

export function tileAt(level: Level, cx: number, cy: number): string {
  if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return '#';
  return level.tiles[cy][cx];
}

export const isPool = (ch: string) => ch === 'L' || ch === 'I' || ch === 'G';

/** Hồ nào giết nguyên tố nào */
export function deadly(ch: string, el: Element): boolean {
  if (ch === 'G') return true;
  return (ch === 'L' && el === 'ice') || (ch === 'I' && el === 'fire');
}

function tileRect(ch: string, cx: number, cy: number): Rect | null {
  if (ch === '#') return { x: cx * TILE, y: cy * TILE, w: TILE, h: TILE };
  if (isPool(ch)) return { x: cx * TILE, y: cy * TILE + POOL_DIP, w: TILE, h: TILE - POOL_DIP };
  return null;
}

// ───────────────────────── Cửa trượt / thang máy ─────────────────────────

/** Tiến độ 0 (vị trí gốc) → 1 (đã trượt hết) tại thời điểm t */
export function moverProgress(def: MoverDef, st: MoverState | undefined, t: number): number {
  if (!st) return 0;
  const len = Math.hypot(def.dx, def.dy) || 1;
  const sign = st.active ? 1 : -1;
  return clamp(st.from + (sign * Math.max(0, t - st.at) * def.speed) / 1000 / len, 0, 1);
}

export function moverRect(def: MoverDef, p: number): Rect {
  return {
    x: (def.x + def.dx * p) * TILE,
    y: (def.y + def.dy * p) * TILE,
    w: def.w * TILE,
    h: def.h * TILE,
  };
}

export function moversAt(level: Level, states: Record<string, MoverState>, t: number, prevT: number): MoverNow[] {
  return level.movers.map((def) => ({
    id: def.id,
    rect: moverRect(def, moverProgress(def, states[def.id], t)),
    prev: moverRect(def, moverProgress(def, states[def.id], prevT)),
  }));
}

/**
 * Mover có bật (đang trượt tới vị trí thứ 2) không: bất kỳ nút / cần gạt nào trong `on` đang bật.
 * Mover `invert` thì ngược lại: bình thường ở vị trí thứ 2, có nút / cần gạt bật thì trở về vị trí gốc.
 */
export function moverActive(def: MoverDef, pressed: Set<string>, levers: Record<string, boolean>): boolean {
  const triggered = def.on.some((id) => pressed.has(id) || !!levers[id]);
  return def.invert ? !triggered : triggered;
}

// ───────────────────────── Nhân vật ─────────────────────────

export function spawnBody(level: Level, hero: Hero): Body {
  const s = level.spawn[hero];
  return {
    x: s.x * TILE + (TILE - BODY.w) / 2,
    y: (s.y + 1) * TILE - BODY.h,
    vx: 0, vy: 0, face: 1, grounded: true, onMover: null, coyote: 0, buffer: 0,
  };
}

export const bodyRect = (b: Body): Rect => ({ x: b.x, y: b.y, w: BODY.w, h: BODY.h });

interface Solid extends Rect {
  mover: string | null;
}

/** Các khối rắn quanh nhân vật (ô đá, mặt hồ, cửa trượt, thang máy) */
function solidsNear(level: Level, b: Body, movers: MoverNow[]): Solid[] {
  const out: Solid[] = [];
  const c0 = Math.floor(b.x / TILE) - 1;
  const c1 = Math.floor((b.x + BODY.w) / TILE) + 1;
  const r0 = Math.floor(b.y / TILE) - 1;
  const r1 = Math.floor((b.y + BODY.h) / TILE) + 1;
  for (let cy = r0; cy <= r1; cy++) {
    for (let cx = c0; cx <= c1; cx++) {
      const r = tileRect(tileAt(level, cx, cy), cx, cy);
      if (r) out.push({ ...r, mover: null });
    }
  }
  for (const m of movers) out.push({ ...m.rect, mover: m.id });
  return out;
}

/** Đứng trên thang máy thì đi theo thang máy */
function carry(b: Body, movers: MoverNow[]) {
  const m = b.onMover ? movers.find((x) => x.id === b.onMover) : undefined;
  if (!m) return;
  b.x += m.rect.x - m.prev.x;
  b.y += m.rect.y - m.prev.y;
}

function run(b: Body, c: Ctrl, dt: number) {
  const dir = Number(c.right) - Number(c.left);
  if (dir) b.face = dir > 0 ? 1 : -1;
  const target = dir * PHYS.run;
  const accel = (b.grounded ? PHYS.groundAccel : PHYS.airAccel) * dt;
  b.vx = b.vx < target ? Math.min(target, b.vx + accel) : Math.max(target, b.vx - accel);
}

function jump(b: Body, c: Ctrl, dt: number) {
  b.coyote = b.grounded ? PHYS.coyote : b.coyote - dt;
  b.buffer = c.jumpPressed ? PHYS.buffer : b.buffer - dt;
  if (b.buffer > 0 && b.coyote > 0) {
    b.vy = -PHYS.jump;
    b.buffer = 0;
    b.coyote = 0;
    b.grounded = false;
    b.onMover = null;
  }
  const cut = !c.jumpHeld && b.vy < 0 ? PHYS.cutGravity : 1;
  b.vy = Math.min(PHYS.maxFall, b.vy + PHYS.gravity * cut * dt);
}

/** Gờ thấp (mép hồ) thì bước lên luôn thay vì bị chặn */
function canStepUp(b: Body, s: Solid, solids: Solid[]): boolean {
  if (!b.grounded || b.y + BODY.h - s.y > POOL_DIP + 0.5) return false;
  const lifted = { x: b.x, y: s.y - BODY.h, w: BODY.w, h: BODY.h };
  return !solids.some((o) => o !== s && overlap(lifted, o));
}

function moveX(b: Body, solids: Solid[], dt: number) {
  b.x += b.vx * dt;
  for (const s of solids) {
    if (!overlap(bodyRect(b), s)) continue;
    if (canStepUp(b, s, solids)) {
      b.y = s.y - BODY.h;
      continue;
    }
    b.x = b.vx > 0 ? s.x - BODY.w : s.x + s.w;
    b.vx = 0;
  }
}

function moveY(b: Body, solids: Solid[], dt: number) {
  b.y += b.vy * dt;
  b.grounded = false;
  b.onMover = null;
  for (const s of solids) {
    if (!overlap(bodyRect(b), s)) continue;
    if (b.vy >= 0) {
      b.y = s.y - BODY.h;
      b.grounded = true;
      b.onMover = s.mover;
    } else {
      b.y = s.y + s.h;
    }
    b.vy = 0;
  }
}

/** Đứng yên trên mặt đất vẫn phải "chạm" xuống để biết còn đất dưới chân không */
function probeGround(b: Body, solids: Solid[]) {
  if (b.grounded) return;
  const feet = { x: b.x, y: b.y + BODY.h, w: BODY.w, h: 1 };
  const s = b.vy >= 0 ? solids.find((x) => overlap(feet, x)) : undefined;
  if (!s) return;
  b.grounded = true;
  b.onMover = s.mover;
}

/** Bị cửa trượt / thang máy đè vào thì đẩy ra */
function pushOut(b: Body, movers: MoverNow[]) {
  for (const m of movers) {
    if (!overlap(bodyRect(b), m.rect)) continue;
    const up = b.y + BODY.h - m.rect.y;
    const down = m.rect.y + m.rect.h - b.y;
    if (up <= down) b.y -= up;
    else b.y += down;
  }
}

/** 1 bước mô phỏng (dt giây) */
export function stepBody(b: Body, c: Ctrl, level: Level, movers: MoverNow[], dt: number) {
  carry(b, movers);
  pushOut(b, movers);
  run(b, c, dt);
  jump(b, c, dt);
  const solids = solidsNear(level, b, movers);
  moveX(b, solids, dt);
  moveY(b, solidsNear(level, b, movers), dt);
  probeGround(b, solids);
  b.x = clamp(b.x, 0, WORLD_W - BODY.w);
  b.y = clamp(b.y, 0, WORLD_H - BODY.h);
}

// ───────────────────────── Tương tác ─────────────────────────

/**
 * Đang đứng trong hồ chết người thì trả về loại hồ.
 * Chỉ tính ô ngay dưới giữa thân: chạm mép hồ, đáp hụt nửa người vẫn không sao.
 */
export function hazardUnder(level: Level, b: Body, el: Element): string | null {
  if (!b.grounded || b.onMover) return null;
  const ch = tileAt(level, Math.floor((b.x + BODY.w / 2) / TILE), Math.floor((b.y + BODY.h + 2) / TILE));
  return deadly(ch, el) ? ch : null;
}

export const gemCenter = (g: Spot) => ({ x: g.x * TILE + TILE / 2, y: g.y * TILE + TILE / 2 });

export function touchesGem(b: Body, g: GemDef): boolean {
  const c = gemCenter(g);
  const nx = clamp(c.x, b.x, b.x + BODY.w);
  const ny = clamp(c.y, b.y, b.y + BODY.h);
  return Math.hypot(nx - c.x, ny - c.y) < 10;
}

export function plateRect(p: PlateDef): Rect {
  return { x: p.x * TILE + 4, y: (p.y + 1) * TILE - 5, w: 2 * TILE - 8, h: 5 };
}

export function onPlate(b: Body, p: PlateDef): boolean {
  const r = plateRect(p);
  const feet = b.y + BODY.h;
  return b.grounded && Math.abs(feet - (p.y + 1) * TILE) < 3 && b.x + BODY.w > r.x && b.x < r.x + r.w;
}

export function leverRect(l: LeverDef): Rect {
  return { x: l.x * TILE, y: l.y * TILE, w: TILE, h: TILE };
}

/** Đi qua cần gạt: sang phải → bật, sang trái → tắt. Trả về trạng thái mới nếu cần đổi. */
export function leverPush(b: Body, l: LeverDef, on: boolean): boolean | null {
  if (!overlap(bodyRect(b), leverRect(l))) return null;
  if (b.vx > 30 && !on) return true;
  if (b.vx < -30 && on) return false;
  return null;
}

export function doorRect(d: Spot): Rect {
  return { x: d.x * TILE, y: (d.y - 1) * TILE, w: 2 * TILE, h: 2 * TILE };
}

export function atDoor(b: Body, d: Spot): boolean {
  const r = doorRect(d);
  const cx = b.x + BODY.w / 2;
  const cy = b.y + BODY.h / 2;
  return cx > r.x && cx < r.x + r.w && cy > r.y && cy < r.y + r.h;
}
