import { describe, expect, it } from 'vitest';
import { COLS, LEVELS, ROWS, type Level } from '../shared/levels';
import { BODY, PHYS, TILE } from '../shared/physics';
import { ELEMENT, HEROES } from '../shared/protocol';
import { MAX_ACROSS, MAX_UP, solve, type SolveResult } from './solver';

// Mỗi màn được giải bằng bộ giải trên lưới ô (tests/solver.ts): chứng minh 2 người cùng về được cửa,
// và đếm số bước ít nhất — để biết màn có đúng độ khó không.

const key = (x: number, y: number) => y * COLS + x;

/** Ngọc nằm trên đường đi của thang máy mà người chơi lên được thang máy */
function onLiftPath(level: Level, seen: Set<number>, x: number, y: number): boolean {
  return level.movers.some((m) => {
    if (m.kind !== 'lift' || x < m.x || x >= m.x + m.w) return false;
    const top = Math.min(m.y, m.y + m.dy) - 2;
    const bottom = Math.max(m.y, m.y + m.dy) - 1;
    const rides = Array.from({ length: m.w }, (_, i) => m.x + i).some((c) => seen.has(key(c, m.y - 1)) || seen.has(key(c, m.y + m.dy - 1)));
    return rides && y >= top && y <= bottom;
  });
}

/** Có ô đứng nào tới được mà từ đó với tới (x, y) không (đỉnh cú nhảy chạm được ngọc cao hơn chỗ đứng 4 ô) */
function canTouch(seen: Set<number>, x: number, y: number, spread = 1): boolean {
  for (let dy = 0; dy <= MAX_UP + 1; dy++) {
    for (let dx = -spread; dx <= spread; dx++) if (seen.has(key(x + dx, y + dy))) return true;
  }
  return false;
}

/** Số bước tối thiểu theo độ khó (màn khó phải nhiều bước suy nghĩ) */
const MIN_STEPS = { easy: 0, medium: 4, hard: 6, expert: 7 } as const;

describe('thông số nhảy khớp với giả định của bộ giải', () => {
  it('nhảy cao được hơn 3 ô, xa hơn 4 ô', () => {
    const height = (PHYS.jump * PHYS.jump) / (2 * PHYS.gravity);
    expect(height).toBeGreaterThan(MAX_UP * TILE + 10);
    const airTime = (2 * PHYS.jump) / PHYS.gravity;
    expect(airTime * PHYS.run).toBeGreaterThan(MAX_ACROSS * TILE);
    expect(BODY.h).toBeLessThan(2 * TILE);
  });
});

it('có 99 màn: 10 dễ, 10 trung bình, 55 khó, 24 siêu khó, xếp theo thứ tự', () => {
  const tiers = LEVELS.map((l) => l.tier);
  expect(tiers.filter((t) => t === 'easy')).toHaveLength(10);
  expect(tiers.filter((t) => t === 'medium')).toHaveLength(10);
  expect(tiers.filter((t) => t === 'hard')).toHaveLength(55);
  expect(tiers.filter((t) => t === 'expert')).toHaveLength(24);
  expect(tiers).toEqual([...tiers].sort((a, b) => ['easy', 'medium', 'hard', 'expert'].indexOf(a) - ['easy', 'medium', 'hard', 'expert'].indexOf(b)));
  expect(new Set(LEVELS.map((l) => l.name)).size).toBe(LEVELS.length);
});

/** Màn siêu khó 3–4 tầng có thể mất vài giây để bộ giải duyệt hết (chỉ chạy trong test, không ảnh hưởng game) */
const SOLVE_TIMEOUT = 30_000;

const results = new Map<Level, SolveResult>();
const solved = (level: Level) => {
  if (!results.has(level)) results.set(level, solve(level));
  return results.get(level)!;
};

describe.each(LEVELS.map((l, i) => [i + 1, l.name, l] as const))('màn %i – %s', (_n, _name, level) => {
  it('bản đồ đúng kích thước, nút / cần gạt điều khiển cửa đều tồn tại', () => {
    expect(level.tiles).toHaveLength(ROWS);
    for (const row of level.tiles) expect(row).toHaveLength(COLS);
    const ids = new Set([...level.plates.map((p) => p.id), ...level.levers.map((l) => l.id)]);
    for (const m of level.movers) for (const id of m.on) expect(ids.has(id), `${m.id} → ${id}`).toBe(true);
  });

  it('hai người cùng về được cửa, đủ số bước theo độ khó', () => {
    const r = solved(level);
    expect(r.solved, 'giải được').toBe(true);
    expect(r.steps, 'số bước').toBeGreaterThanOrEqual(MIN_STEPS[level.tier]);
  }, SOLVE_TIMEOUT);

  it('mỗi người nhặt được hết ngọc của mình', () => {
    const r = solved(level);
    const misses = level.gems
      .filter((g) => {
        const hero = HEROES.find((h) => ELEMENT[h] === g.kind)!;
        return !canTouch(r.seen[hero], g.x, g.y, 2) && !onLiftPath(level, r.seen[hero], g.x, g.y);
      })
      .map((g) => `${g.kind} ${g.id} (${g.x},${g.y})`);
    expect(misses, 'ngọc không với tới').toEqual([]);
  });
});
