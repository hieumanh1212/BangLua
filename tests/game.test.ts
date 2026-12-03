import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COLS, LEVELS, ROWS, type Level } from '../shared/levels';
import {
  BODY, TILE, hazardUnder, moversAt, spawnBody, stepBody, type Body, type Ctrl, type MoverNow,
} from '../shared/physics';
import { GAME, type RoomView, type ServerMsg } from '../shared/protocol';
import { Game } from '../server/src/game';
const LIFT_LEVEL = LEVELS.findIndex((l) => l.name === 'Thang máy');

// ───────────────────────── Vật lý (engine thật) ─────────────────────────

/** Bản đồ thử: nền ở hàng 23, thêm các ô tuỳ chọn */
function testLevel(extra: (g: string[][]) => void = () => undefined): Level {
  const g = Array.from({ length: ROWS }, (_, r) => Array<string>(COLS).fill(r === ROWS - 1 ? '#' : '.'));
  extra(g);
  return {
    ...LEVELS[0],
    tiles: g.map((r) => r.join('')),
    movers: [],
    spawn: { dudu: { x: 2, y: 22 }, bubu: { x: 2, y: 22 } },
  };
}

const idle: Ctrl = { left: false, right: false, jumpHeld: false, jumpPressed: false };

function simulate(b: Body, level: Level, ctrl: (i: number) => Ctrl, steps: number, movers: (i: number) => MoverNow[] = () => []) {
  for (let i = 0; i < steps; i++) stepBody(b, ctrl(i), level, movers(i), 1 / 120);
}

describe('vật lý', () => {
  it('đứng yên trên nền thì không rơi, không trôi', () => {
    const level = testLevel();
    const b = spawnBody(level, 'dudu');
    const y0 = b.y;
    simulate(b, level, () => idle, 240);
    expect(b.y).toBeCloseTo(y0, 3);
    expect(b.grounded).toBe(true);
  });

  it('nhảy lên được bậc cao 3 ô', () => {
    // Bậc cao 3 ô ở cột 5..8
    const level = testLevel((g) => { for (let r = 20; r <= 22; r++) for (let c = 5; c <= 8; c++) g[r][c] = '#'; });
    const b = spawnBody(level, 'dudu');
    simulate(b, level, (i) => ({ left: false, right: true, jumpHeld: i < 40, jumpPressed: i === 6 }), 90);
    expect(b.grounded).toBe(true);
    expect(b.y + BODY.h).toBeCloseTo(20 * TILE, 0);
  });

  it('nhảy qua được hồ rộng 4 ô', () => {
    const level = testLevel((g) => { for (let c = 5; c <= 8; c++) g[23][c] = 'G'; });
    const b = spawnBody(level, 'bubu');
    b.x = TILE; // lấy đà rồi nhảy ở mép hồ
    let jumped = false;
    for (let i = 0; i < 150; i++) {
      const press = !jumped && b.x + BODY.w >= 5 * TILE - 2;
      jumped ||= press;
      stepBody(b, { left: false, right: true, jumpHeld: true, jumpPressed: press }, level, [], 1 / 120);
      expect(hazardUnder(level, b, 'ice')).toBeNull();
    }
    expect(b.x).toBeGreaterThan(9 * TILE);
  });

  it('đáp hụt nửa người ở mép hồ vẫn không sao', () => {
    const level = testLevel((g) => { for (let c = 5; c <= 7; c++) g[23][c] = 'L'; });
    const b = spawnBody(level, 'bubu');
    b.x = 4 * TILE + 1; // giữa thân còn trên ô đá số 4, mép phải chìa ra trên hồ
    simulate(b, level, () => idle, 10);
    expect(hazardUnder(level, b, 'ice')).toBeNull();
    b.x = 5 * TILE; // giữa thân trên hồ
    simulate(b, level, () => idle, 40);
    expect(hazardUnder(level, b, 'ice')).toBe('L');
  });

  it('đứng trong hồ an toàn vẫn đi lên bờ được', () => {
    const level = testLevel((g) => { for (let c = 1; c <= 4; c++) g[23][c] = 'L'; });
    const b = spawnBody(level, 'dudu');
    simulate(b, level, (i) => ({ ...idle, right: i > 20 }), 120);
    expect(b.x).toBeGreaterThan(6 * TILE);
    expect(b.y + BODY.h).toBeCloseTo(23 * TILE, 0);
  });

  it('Bubu đứng trên dung nham thì chết, Dudu thì không', () => {
    const level = testLevel((g) => { for (let c = 1; c <= 6; c++) g[23][c] = 'L'; });
    const bubu = spawnBody(level, 'bubu');
    const dudu = spawnBody(level, 'dudu');
    simulate(bubu, level, () => idle, 30);
    simulate(dudu, level, () => idle, 30);
    expect(hazardUnder(level, bubu, 'ice')).toBe('L');
    expect(hazardUnder(level, dudu, 'fire')).toBeNull();
  });

  it('thang máy chở người đứng trên lên cao', () => {
    const base = LEVELS[LIFT_LEVEL];
    const lift = base.movers[0];
    const level: Level = { ...testLevel(), movers: [lift] };
    const b = spawnBody(level, 'dudu');
    b.x = (lift.x + 1) * TILE;
    b.y = lift.y * TILE - BODY.h - 2;
    const st = { [lift.id]: { active: true, at: 0, from: 0 } };
    const dtMs = 1000 / 120;
    simulate(b, level, () => idle, 600, (i) => moversAt(level, st, (i + 1) * dtMs, i * dtMs));
    expect(b.y + BODY.h).toBeCloseTo((lift.y + lift.dy) * TILE, 0);
  });
});

// ───────────────────────── Phòng chơi ─────────────────────────

function setup() {
  const inbox = new Map<string, ServerMsg[]>();
  const game = new Game('ROOM1', {
    send: (id, msg) => {
      if (!inbox.has(id)) inbox.set(id, []);
      inbox.get(id)!.push(msg);
    },
  });
  game.join('a', 'An', true);
  game.join('b', 'Bình', false);
  return { game, inbox };
}

const view = (game: Game): RoomView => game.view();
const me = (game: Game, id: string) => view(game).players.find((p) => p.id === id)!;

function startPlay(game: Game, level = 0) {
  game.handle('a', { t: 'start', level });
  vi.advanceTimersByTime(GAME.introTime);
}

const snap = (x: number, y: number) => ({ x, y, vx: 0, vy: 0, face: 1 as const, grounded: true, t: Date.now() });

describe('phòng chơi', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
  });
  afterEach(() => vi.useRealTimers());

  it('chủ phòng là Dudu, người sau là Bubu; không chọn được nhân vật người kia giữ', () => {
    const { game } = setup();
    expect(me(game, 'a').hero).toBe('dudu');
    expect(me(game, 'b').hero).toBe('bubu');
    game.handle('b', { t: 'pick', hero: 'dudu', skin: 1 });
    expect(me(game, 'b').hero).toBe('bubu');
    game.handle('b', { t: 'pick', hero: 'bubu', skin: 2 });
    expect(me(game, 'b').skin).toBe(2);
  });

  it('chọn được màn nào cũng được ngay từ đầu (không khoá màn), màn không tồn tại thì bỏ qua', () => {
    const { game } = setup();
    game.handle('a', { t: 'start', level: 99 });
    expect(view(game).phase).toBe('lobby');
    startPlay(game, LEVELS.length - 1);
    expect(view(game).phase).toBe('play');
    expect(view(game).level).toBe(LEVELS.length - 1);
  });

  it('nhặt ngọc: chỉ nhặt ngọc đúng nguyên tố, ở gần, mỗi viên 1 lần', () => {
    const { game } = setup();
    startPlay(game);
    const fire = LEVELS[0].gems.find((g) => g.kind === 'fire')!;
    const ice = LEVELS[0].gems.find((g) => g.kind === 'ice')!;
    game.handle('a', { t: 'pos', s: snap(fire.x * TILE, fire.y * TILE), plates: [] });
    game.handle('a', { t: 'gem', id: ice.id }); // Dudu không nhặt ngọc băng
    game.handle('a', { t: 'gem', id: fire.id });
    game.handle('a', { t: 'gem', id: fire.id });
    expect(view(game).taken).toEqual([fire.id]);
    expect(me(game, 'a').gems).toBe(1);
  });

  it('đứng lên nút thì thang máy bật, rời nút thì tắt', () => {
    const { game } = setup();
    startPlay(game, LIFT_LEVEL);
    game.handle('a', { t: 'pos', s: snap(24 * TILE, 21 * TILE), plates: ['p1'] });
    expect(view(game).movers.m1.active).toBe(true);
    expect(view(game).pressed).toEqual(['p1']);
    game.handle('a', { t: 'pos', s: snap(20 * TILE, 21 * TILE), plates: [] });
    expect(view(game).movers.m1.active).toBe(false);
  });

  it('một người thua → cả hai chơi lại màn, ngọc trả về chỗ cũ', () => {
    const { game } = setup();
    startPlay(game);
    const fire = LEVELS[0].gems.find((g) => g.kind === 'fire')!;
    game.handle('a', { t: 'pos', s: snap(fire.x * TILE, fire.y * TILE), plates: [] });
    game.handle('a', { t: 'gem', id: fire.id });
    const seq = view(game).seq;
    game.handle('b', { t: 'die', cause: 'L' });
    expect(view(game).phase).toBe('dead');
    expect(view(game).dead?.id).toBe('b');
    vi.advanceTimersByTime(GAME.deadTime);
    expect(view(game).phase).toBe('play');
    expect(view(game).seq).toBe(seq + 1);
    expect(view(game).taken).toEqual([]);
  });

  it('bấm 🔄 chơi lại → cả hai về chỗ xuất phát, ngọc trả lại', () => {
    const { game } = setup();
    startPlay(game);
    const fire = LEVELS[0].gems.find((g) => g.kind === 'fire')!;
    game.handle('a', { t: 'pos', s: snap(fire.x * TILE, fire.y * TILE), plates: [] });
    game.handle('a', { t: 'gem', id: fire.id });
    const seq = view(game).seq;
    game.handle('b', { t: 'restart' });
    expect(view(game).phase).toBe('play');
    expect(view(game).seq).toBe(seq + 1);
    expect(view(game).taken).toEqual([]);
  });

  it('cả hai vào cửa → qua màn, tự sang màn sau', () => {
    const { game } = setup();
    startPlay(game);
    game.handle('a', { t: 'door', inside: true });
    expect(view(game).phase).toBe('play');
    game.handle('b', { t: 'door', inside: true });
    const room = view(game);
    expect(room.phase).toBe('cleared');
    expect(room.result?.stars).toBeGreaterThanOrEqual(2); // qua nhanh → +1 sao thời gian
    vi.advanceTimersByTime(GAME.clearedTime);
    expect(view(game).level).toBe(1);
    expect(view(game).phase).toBe('intro');
  });
});
