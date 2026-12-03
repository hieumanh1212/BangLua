// Bộ công cụ làm màn chơi. Bản đồ 40 × 24 ô, mỗi ô 24px.
// Ký tự ô: '#' đá, '.' trống, 'L' dung nham (Dudu đi qua được), 'I' nước băng (Bubu đi qua được), 'G' hồ độc (cả hai đều thua)
import type { Element, Hero } from './protocol';

export const COLS = 40;
export const ROWS = 24;

export interface Spot {
  x: number;
  y: number;
}

export interface GemDef extends Spot {
  id: string;
  kind: Element;
}

/** Nút bấm: rộng 2 ô (x, x+1), nằm sát đáy ô hàng y (trên mặt ô hàng y+1) */
export interface PlateDef extends Spot {
  id: string;
}

/** Cần gạt: nằm ở ô (x, y), đi qua sang phải để bật, sang trái để tắt */
export interface LeverDef extends Spot {
  id: string;
}

/** Cửa trượt / thang máy: khối (x, y, w, h) trượt thêm (dx, dy) ô khi bật */
export interface MoverDef {
  id: string;
  kind: 'gate' | 'lift';
  x: number;
  y: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
  /** ô / giây */
  speed: number;
  /** Bật khi bất kỳ nút / cần gạt nào trong danh sách đang bật */
  on: string[];
  color: string;
  /** Đảo ngược: bình thường đã trượt sẵn (cửa mở), có nút / cần gạt bật thì trượt về (cửa đóng) */
  invert?: boolean;
}

export type Tier = 'easy' | 'medium' | 'hard' | 'expert';

export const TIER_INFO: Record<Tier, { label: string; emoji: string }> = {
  easy: { label: 'Dễ', emoji: '🌱' },
  medium: { label: 'Trung bình', emoji: '🌿' },
  hard: { label: 'Khó', emoji: '🔥' },
  expert: { label: 'Siêu khó', emoji: '💀' },
};

export interface Level {
  name: string;
  tier: Tier;
  /** Qua màn trong bấy nhiêu giây thì được thêm 1 sao */
  par: number;
  tiles: string[];
  /** Ô nhân vật đứng lúc xuất phát (đứng trên mặt ô hàng y+1) */
  spawn: Record<Hero, Spot>;
  /** Cửa rộng 2 ô (x, x+1), cao 2 ô (y-1, y), đứng trên mặt ô hàng y+1 */
  door: Record<Hero, Spot>;
  gems: GemDef[];
  plates: PlateDef[];
  levers: LeverDef[];
  movers: MoverDef[];
}

type PoolKind = 'L' | 'I' | 'G';

/** Màu theo nút / cần gạt điều khiển (nút và cửa cùng màu để dễ đoán) */
const TRIGGER_COLORS = ['#f4a261', '#8ecae6', '#b5e48c', '#f28482', '#cdb4db', '#ffd166', '#90e0ef', '#c77dff'];

interface MoverOpts {
  speed?: number;
  invert?: boolean;
}

export class Builder {
  private grid: string[][] = Array.from({ length: ROWS }, () => Array<string>(COLS).fill('.'));
  private colors = new Map<string, string>();
  readonly level: Omit<Level, 'tiles' | 'name' | 'par' | 'tier'> = {
    spawn: { bubu: { x: 1, y: 1 }, dudu: { x: 1, y: 1 } },
    door: { bubu: { x: 1, y: 1 }, dudu: { x: 1, y: 1 } },
    gems: [],
    plates: [],
    levers: [],
    movers: [],
  };

  constructor() {
    this.solid(0, 0, COLS, 1);
    this.solid(0, ROWS - 1, COLS, 1);
    this.solid(0, 0, 1, ROWS);
    this.solid(COLS - 1, 0, 1, ROWS);
  }

  private fill(x: number, y: number, w: number, h: number, ch: string) {
    for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) this.grid[r][c] = ch;
  }

  solid(x: number, y: number, w: number, h: number) {
    this.fill(x, y, w, h, '#');
    return this;
  }

  /** Đục đá thành khoảng trống */
  clear(x: number, y: number, w: number, h: number) {
    this.fill(x, y, w, h, '.');
    return this;
  }

  pool(x: number, y: number, w: number, kind: PoolKind) {
    this.fill(x, y, w, 1, kind);
    return this;
  }

  spawn(hero: Hero, x: number, y: number) {
    this.level.spawn[hero] = { x, y };
    return this;
  }

  door(hero: Hero, x: number, y: number) {
    this.level.door[hero] = { x, y };
    return this;
  }

  gem(kind: Element, x: number, y: number) {
    this.level.gems.push({ id: `g${this.level.gems.length + 1}`, kind, x, y });
    return this;
  }

  plate(id: string, x: number, y: number) {
    this.level.plates.push({ id, x, y });
    return this;
  }

  lever(id: string, x: number, y: number) {
    this.level.levers.push({ id, x, y });
    return this;
  }

  mover(def: MoverDef) {
    this.level.movers.push(def);
    return this;
  }

  private colorOf(trigger: string): string {
    if (!this.colors.has(trigger)) this.colors.set(trigger, TRIGGER_COLORS[this.colors.size % TRIGGER_COLORS.length]);
    return this.colors.get(trigger)!;
  }

  private nextMoverId() {
    return `m${this.level.movers.length + 1}`;
  }

  /** Cửa trượt dọc cao h ô ở cột x (từ hàng y), bật thì trượt dy ô (âm = lên) */
  gate(x: number, y: number, h: number, dy: number, on: string[], opts: MoverOpts = {}) {
    const def = { id: this.nextMoverId(), kind: 'gate' as const, x, y, w: 1, h, dx: 0, dy, speed: opts.speed ?? 4, on, color: this.colorOf(on[0]) };
    return this.mover(opts.invert ? { ...def, invert: true } : def);
  }

  /** Cửa trượt ngang (sàn / cầu) rộng w ô ở hàng y, bật thì trượt dx ô */
  slab(x: number, y: number, w: number, dx: number, on: string[], opts: MoverOpts = {}) {
    const def = { id: this.nextMoverId(), kind: 'gate' as const, x, y, w, h: 1, dx, dy: 0, speed: opts.speed ?? 4, on, color: this.colorOf(on[0]) };
    return this.mover(opts.invert ? { ...def, invert: true } : def);
  }

  /** Thang máy rộng w ô, mặt ở hàng y, bật thì đi dy ô (âm = lên) */
  lift(x: number, y: number, w: number, dy: number, on: string[], opts: MoverOpts = {}) {
    const def = { id: this.nextMoverId(), kind: 'lift' as const, x, y, w, h: 1, dx: 0, dy, speed: opts.speed ?? 3.5, on, color: this.colorOf(on[0]) };
    return this.mover(opts.invert ? { ...def, invert: true } : def);
  }

  build(name: string, par: number, tier: Tier = 'easy'): Level {
    return { name, tier, par, tiles: this.grid.map((r) => r.join('')), ...this.level };
  }
}

// ───────────────────────── Toà nhà nhiều tầng ─────────────────────────
// Hành lang cao 3 ô, sàn dày 3 ô. Tầng 0 ở dưới cùng.
// Trong hành lang trần thấp nên chỉ nhảy qua được hố / hồ rộng 1 ô: hồ rộng ≥ 3 ô = "cửa" chỉ 1 người đi qua được.

/** Hàng đứng của mỗi tầng */
export const FLOOR = [22, 16, 10, 4] as const;
/** Hàng trên cùng của hành lang mỗi tầng */
const CORRIDOR_TOP = [20, 14, 8, 2] as const;

/** Toà nhà `floors` tầng (1–4): đá đặc, chừa hành lang */
export function building(floors: number): Builder {
  const b = new Builder().solid(1, 1, COLS - 2, ROWS - 2);
  for (let f = 0; f < floors; f++) b.clear(1, CORRIDOR_TOP[f], COLS - 2, 3);
  return b;
}

/** Hàng mặt sàn (hàng đá ngay dưới chân) của tầng f */
export const floorRow = (f: number) => FLOOR[f] + 1;

/** Cửa trượt chặn hành lang tầng f ở cột x, mở thì rút lên trần */
export function corridorGate(b: Builder, f: number, x: number, on: string[], invert = false) {
  return b.gate(x, CORRIDOR_TOP[f], 3, f === 3 ? -2 : -3, on, { invert });
}

/** Thang máy rộng w ô ở cột x, từ tầng f lên tầng `to` (đục sẵn giếng thang qua các sàn) */
export function shaftLift(b: Builder, x: number, w: number, f: number, to: number, on: string[], invert = false) {
  for (let k = f + 1; k <= to; k++) b.clear(x, floorRow(k), w, 3);
  return b.lift(x, floorRow(f), w, FLOOR[to] - FLOOR[f], on, { invert });
}

/** Lỗ thủng sàn tầng f xuống tầng dưới (rơi xuống được, không leo lên được) */
export function dropHole(b: Builder, f: number, x: number, w = 2) {
  return b.clear(x, floorRow(f), w, 3);
}
