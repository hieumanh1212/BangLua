// Bộ giải màn chơi cho test: mô phỏng CẢ HAI người chơi trên lưới ô (gần đúng, hơi khắt khe hơn thực tế).
// Trạng thái = (ô Dudu đứng, ô Bubu đứng, các cần gạt đang bật). Nút bấm tính theo chỗ 2 người đang đứng.
// Cửa trượt / thang máy nằm hẳn ở 1 trong 2 đầu (đã chạy xong). Người đứng trên thang máy / cửa thì được chở theo.
// Một "bước" = 1 người đi tới 1 ô quan trọng (nút, cần gạt, thang máy, cạnh cửa trượt, cửa ra) hoặc gạt 1 cần gạt.
import { COLS, ROWS, type Level, type MoverDef } from '../shared/levels';
import { deadly, isPool, moverActive } from '../shared/physics';
import { ELEMENT, type Hero } from '../shared/protocol';

export const MAX_UP = 3;
export const MAX_ACROSS = 4;

type Grid = string[][];
const idx = (x: number, y: number) => y * COLS + x;
const X = (c: number) => c % COLS;
const Y = (c: number) => Math.floor(c / COLS);

interface State {
  d: number;
  b: number;
  lv: number;
}

export interface SolveResult {
  solved: boolean;
  /** Số bước ít nhất để cả hai về cửa */
  steps: number;
  states: number;
  /** Các ô mỗi người từng đứng được (để kiểm tra ngọc) */
  seen: Record<Hero, Set<number>>;
  /** Lời giải: từng trạng thái (Dudu x,y | Bubu x,y | cần gạt) */
  path: string[];
}

/** Ô của mover ở vị trí gốc (p = 0) hoặc đã trượt (p = 1) */
function moverCells(m: MoverDef, p: number): [number, number][] {
  const out: [number, number][] = [];
  for (let r = 0; r < m.h; r++) {
    for (let c = 0; c < m.w; c++) {
      const x = m.x + m.dx * p + c;
      const y = m.y + m.dy * p + r;
      if (x >= 0 && y >= 0 && x < COLS && y < ROWS) out.push([x, y]);
    }
  }
  return out;
}

class Terrain {
  private grids = new Map<string, Grid>();
  private moves = new Map<string, number[]>();
  private reaches = new Map<string, number[]>();

  constructor(private level: Level) {}

  grid(bits: string): Grid {
    let g = this.grids.get(bits);
    if (g) return g;
    g = this.level.tiles.map((r) => r.split(''));
    this.level.movers.forEach((m, i) => {
      for (const [x, y] of moverCells(m, bits[i] === '1' ? 1 : 0)) g![y][x] = '#';
    });
    this.grids.set(bits, g);
    return g;
  }

  at(g: Grid, x: number, y: number) {
    return x < 0 || y < 0 || x >= COLS || y >= ROWS ? '#' : g[y][x];
  }

  empty(g: Grid, x: number, y: number) {
    return this.at(g, x, y) === '.';
  }

  support(g: Grid, hero: Hero, x: number, y: number) {
    const ch = this.at(g, x, y);
    return ch === '#' || (isPool(ch) && !deadly(ch, ELEMENT[hero]));
  }

  stand(g: Grid, hero: Hero, x: number, y: number) {
    return this.empty(g, x, y) && this.empty(g, x, y - 1) && this.support(g, hero, x, y + 1);
  }

  private columnClear(g: Grid, x: number, y0: number, y1: number) {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) if (!this.empty(g, x, y)) return false;
    return true;
  }

  private rowClear(g: Grid, x0: number, x1: number, y: number) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      if (!this.empty(g, x, y) || !this.empty(g, x, y - 1)) return false;
    }
    return true;
  }

  /** Đi ngang có chỗ hụt chân (hố, hồ chết người) → phải nhảy; trần thấp thì chỉ nhảy qua được hố 1 ô */
  private jumpable(g: Grid, hero: Hero, x: number, tx: number, y: number) {
    let gap = 0;
    for (let c = Math.min(x, tx) + 1; c < Math.max(x, tx); c++) if (!this.support(g, hero, c, y + 1)) gap++;
    if (gap === 0) return true;
    const headroom = this.empty(g, x, y - 2) && this.empty(g, x, y - 3);
    return headroom || Math.abs(tx - x) <= 2;
  }

  private canMove(g: Grid, hero: Hero, x: number, y: number, tx: number, ty: number) {
    if (!this.stand(g, hero, tx, ty) || y - ty > MAX_UP) return false;
    if (Math.abs(tx - x) > MAX_ACROSS + Math.max(0, ty - y)) return false;
    if (ty === y) return this.rowClear(g, x, tx, ty) && this.jumpable(g, hero, x, tx, y);
    if (ty < y) return this.columnClear(g, x, ty - 1, y) && this.rowClear(g, x, tx, ty);
    return this.rowClear(g, x, tx, y) && this.columnClear(g, tx, y - 1, ty);
  }

  /** Các ô nhảy / đi / rơi tới được trong 1 lần */
  private next(bits: string, hero: Hero, c: number): number[] {
    const key = `${bits}|${hero}|${c}`;
    let out = this.moves.get(key);
    if (out) return out;
    const g = this.grid(bits);
    const x = X(c);
    const y = Y(c);
    out = [];
    for (let ty = Math.max(1, y - MAX_UP); ty < ROWS; ty++) {
      const span = MAX_ACROSS + Math.max(0, ty - y);
      for (let tx = Math.max(1, x - span); tx <= Math.min(COLS - 2, x + span); tx++) {
        if ((tx !== x || ty !== y) && this.canMove(g, hero, x, y, tx, ty)) out.push(idx(tx, ty));
      }
    }
    this.moves.set(key, out);
    return out;
  }

  /** Tất cả ô đi tới được khi cửa / thang máy đứng yên ở trạng thái `bits` */
  reach(bits: string, hero: Hero, start: number): number[] {
    const key = `${bits}|${hero}|${start}`;
    let out = this.reaches.get(key);
    if (out) return out;
    const seen = new Set([start]);
    const queue = [start];
    while (queue.length) {
      for (const n of this.next(bits, hero, queue.shift()!)) {
        if (seen.has(n)) continue;
        seen.add(n);
        queue.push(n);
      }
    }
    out = [...seen];
    this.reaches.set(key, out);
    return out;
  }
}

class Solver {
  private t: Terrain;
  private leverIds: string[];
  private key: Record<Hero, Set<number>>;
  readonly seen: Record<Hero, Set<number>> = { dudu: new Set(), bubu: new Set() };

  constructor(private level: Level) {
    this.t = new Terrain(level);
    this.leverIds = level.levers.map((l) => l.id);
    this.key = { dudu: this.keyCells(), bubu: this.keyCells() };
  }

  /** Ô "quan trọng": nút, cần gạt, cửa ra, chỗ xuất phát, quanh cửa trượt / thang máy (cả 2 đầu) */
  private keyCells(): Set<number> {
    const out = new Set<number>();
    const add = (x: number, y: number) => x > 0 && y > 0 && x < COLS - 1 && y < ROWS - 1 && out.add(idx(x, y));
    for (const s of Object.values(this.level.spawn)) add(s.x, s.y);
    for (const d of Object.values(this.level.door)) { add(d.x, d.y); add(d.x + 1, d.y); }
    for (const p of this.level.plates) { add(p.x, p.y); add(p.x + 1, p.y); }
    for (const l of this.level.levers) add(l.x, l.y);
    for (const m of this.level.movers) {
      for (const p of [0, 1]) {
        for (const [x, y] of moverCells(m, p)) {
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) add(x + dx, y + dy);
        }
      }
    }
    return out;
  }

  /** Trạng thái mover theo chỗ đứng + cần gạt. `who` = những người đang đè nút. */
  bits(lv: number, who: [Hero, number][]): string {
    const pressed = new Set<string>();
    for (const [, c] of who) {
      for (const p of this.level.plates) if (Y(c) === p.y && (X(c) === p.x || X(c) === p.x + 1)) pressed.add(p.id);
    }
    const levers: Record<string, boolean> = {};
    this.leverIds.forEach((id, i) => { levers[id] = !!(lv & (1 << i)); });
    return this.level.movers.map((m) => (moverActive(m, pressed, levers) ? '1' : '0')).join('');
  }

  /** Cửa / thang máy đổi trạng thái: người đứng trên được chở theo, rồi rơi xuống nếu hết chỗ đứng. null = bị kẹt / chết. */
  private shift(hero: Hero, c: number, from: string, to: string): number | null {
    let x = X(c);
    let y = Y(c);
    this.level.movers.forEach((m, i) => {
      if (from[i] === to[i]) return;
      const top = moverCells(m, from[i] === '1' ? 1 : 0);
      if (!top.some(([mx, my]) => mx === X(c) && my === Y(c) + 1)) return;
      const dir = to[i] === '1' ? 1 : -1;
      x += m.dx * dir;
      y += m.dy * dir;
    });
    return this.settle(hero, x, y, this.t.grid(to));
  }

  private settle(hero: Hero, x: number, y: number, g: Grid): number | null {
    if (!this.t.empty(g, x, y) || !this.t.empty(g, x, y - 1)) return null;
    while (y < ROWS - 1 && !this.t.support(g, hero, x, y + 1) && this.t.empty(g, x, y + 1)) y++;
    return this.t.stand(g, hero, x, y) ? idx(x, y) : null;
  }

  /** Áp dụng thay đổi trạng thái mover cho cả hai người */
  private settleBoth(s: State, from: string, to: string): State | null {
    if (from === to) return s;
    const d = this.shift('dudu', s.d, from, to);
    const b = this.shift('bubu', s.b, from, to);
    return d === null || b === null ? null : { d, b, lv: s.lv };
  }

  private full(s: State) {
    return this.bits(s.lv, [['dudu', s.d], ['bubu', s.b]]);
  }

  private walk(s: State, hero: Hero): State[] {
    const other: Hero = hero === 'dudu' ? 'bubu' : 'dudu';
    const mine = hero === 'dudu' ? s.d : s.b;
    const theirs = hero === 'dudu' ? s.b : s.d;
    // Lúc mình đi: chỉ nút người kia đang đè còn tác dụng
    const moving = this.bits(s.lv, [[other, theirs]]);
    const left = this.settleBoth(s, this.full(s), moving);
    if (!left) return [];
    const out: State[] = [];
    for (const c of this.t.reach(moving, hero, hero === 'dudu' ? left.d : left.b)) {
      this.seen[hero].add(c);
      if (c === mine || !this.key[hero].has(c)) continue;
      const moved = hero === 'dudu' ? { ...left, d: c } : { ...left, b: c };
      const after = this.settleBoth(moved, moving, this.full(moved));
      if (after) out.push(after);
    }
    return out;
  }

  private toggles(s: State, hero: Hero): State[] {
    const c = hero === 'dudu' ? s.d : s.b;
    const out: State[] = [];
    this.level.levers.forEach((l, i) => {
      if (l.x !== X(c) || l.y !== Y(c)) return;
      const next = { ...s, lv: s.lv ^ (1 << i) };
      const after = this.settleBoth(next, this.full(s), this.full(next));
      if (after) out.push(after);
    });
    return out;
  }

  private done(s: State) {
    const atDoor = (hero: Hero, c: number) => {
      const d = this.level.door[hero];
      return Y(c) === d.y && (X(c) === d.x || X(c) === d.x + 1);
    };
    return atDoor('dudu', s.d) && atDoor('bubu', s.b);
  }

  solve(maxStates = 400_000): SolveResult {
    const sp = this.level.spawn;
    const start: State = { d: idx(sp.dudu.x, sp.dudu.y), b: idx(sp.bubu.x, sp.bubu.y), lv: 0 };
    const seenStates = new Map<string, number>([[`${start.d},${start.b},${start.lv}`, 0]]);
    const parent = new Map<string, string>();
    const show = (k: string) => {
      const [d, b, lv] = k.split(',').map(Number);
      return `D(${X(d)},${Y(d)}) B(${X(b)},${Y(b)}) lv=${lv.toString(2)}`;
    };
    const pathTo = (k: string) => {
      const out: string[] = [];
      for (let cur: string | undefined = k; cur; cur = parent.get(cur)) out.unshift(show(cur));
      return out;
    };
    // Tìm hết mọi trạng thái (không dừng ở lời giải đầu) để `seen` đủ cho việc kiểm tra ngọc
    let best: { steps: number; key: string } | null = null;
    let frontier = [start];
    for (let depth = 0; frontier.length && seenStates.size < maxStates; depth++) {
      const won = frontier.find((s) => this.done(s));
      if (won && !best) best = { steps: depth, key: `${won.d},${won.b},${won.lv}` };
      frontier = this.expand(frontier.filter((s) => !this.done(s)), seenStates, parent, depth + 1);
    }
    if (!best) return { solved: false, steps: -1, states: seenStates.size, seen: this.seen, path: [] };
    return { solved: true, steps: best.steps, states: seenStates.size, seen: this.seen, path: pathTo(best.key) };
  }

  private expand(frontier: State[], seenStates: Map<string, number>, parent: Map<string, string>, depth: number) {
    const next: State[] = [];
    for (const s of frontier) {
      for (const n of [...this.walk(s, 'dudu'), ...this.walk(s, 'bubu'), ...this.toggles(s, 'dudu'), ...this.toggles(s, 'bubu')]) {
        const k = `${n.d},${n.b},${n.lv}`;
        if (seenStates.has(k)) continue;
        seenStates.set(k, depth);
        parent.set(k, `${s.d},${s.b},${s.lv}`);
        next.push(n);
      }
    }
    return next;
  }
}

export function solve(level: Level): SolveResult {
  return new Solver(level).solve();
}

/** Bản đồ dạng chữ để xem nhanh khi thiết kế màn */
export function render(level: Level): string {
  const g = level.tiles.map((r) => r.split(''));
  const put = (x: number, y: number, ch: string) => { if (g[y]?.[x] !== undefined) g[y][x] = ch; };
  level.movers.forEach((m, i) => moverCells(m, 0).forEach(([x, y]) => put(x, y, m.invert ? 'x' : String((i + 1) % 10))));
  for (const p of level.plates) { put(p.x, p.y, 'p'); put(p.x + 1, p.y, 'p'); }
  for (const l of level.levers) put(l.x, l.y, 'l');
  for (const gm of level.gems) put(gm.x, gm.y, gm.kind === 'fire' ? 'f' : 'i');
  put(level.door.dudu.x, level.door.dudu.y, 'D'); put(level.door.dudu.x + 1, level.door.dudu.y, 'D');
  put(level.door.bubu.x, level.door.bubu.y, 'B'); put(level.door.bubu.x + 1, level.door.bubu.y, 'B');
  put(level.spawn.dudu.x, level.spawn.dudu.y, 'd');
  put(level.spawn.bubu.x, level.spawn.bubu.y, 'b');
  return g.map((r, i) => `${String(i).padStart(2)} ${r.join('')}`).join('\n');
}
