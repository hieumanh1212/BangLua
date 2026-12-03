// Mô phỏng nhân vật của mình trên máy (bước cố định 1/120 giây), báo vị trí + hành động lên server,
// và nội suy vị trí người kia từ các vị trí nhận được.
import { LEVELS, type Level } from '../../../shared/levels';
import {
  PHYS, atDoor, hazardUnder, leverPush, moversAt, onPlate, spawnBody, stepBody, touchesGem, type Body, type MoverNow, type Rect,
} from '../../../shared/physics';
import { ELEMENT, type ClientMsg, type Hero, type RoomView, type Snapshot } from '../../../shared/protocol';
import { buzz } from './perf';
import type { Input } from './input';
import { sfx } from './sfx';

const DT = 1 / 120;
const MAX_STEPS = 12;
/** Gửi vị trí 20 lần / giây */
const SEND_MS = 50;
/** Chờ server xác nhận ngọc / cần gạt bấy nhiêu ms rồi mới thử lại */
const PENDING_MS = 800;
/** Vẽ người kia trễ bấy nhiêu ms để nội suy mượt */
const REMOTE_DELAY = 100;
/** Hai vị trí liên tiếp cách nhau quá xa (chơi lại màn) thì nhảy luôn, không trượt */
const SNAP_DIST = 96;

type Send = (msg: ClientMsg) => void;

export interface Pose {
  x: number;
  y: number;
  vx: number;
  face: 1 | -1;
  grounded: boolean;
}

export class LocalSim {
  body: Body | null = null;
  private key = '';
  private acc = 0;
  private lastPerf = 0;
  private lastSend = 0;
  private plates = '';
  private inDoor = false;
  private died = false;
  private pendingGems = new Map<string, number>();
  private pendingLevers = new Map<string, { on: boolean; at: number }>();
  /** Vị trí cửa trượt / thang máy ở bước mô phỏng trước */
  private lastMovers = new Map<string, Rect>();

  /** Đổi màn / chơi lại → đưa nhân vật về chỗ xuất phát */
  private sync(room: RoomView, hero: Hero) {
    const key = `${room.level}:${room.seq}:${hero}`;
    if (key === this.key && this.body) return;
    this.key = key;
    this.body = spawnBody(LEVELS[room.level], hero);
    this.acc = 0;
    this.plates = '';
    this.inDoor = false;
    this.died = false;
    this.pendingGems.clear();
    this.pendingLevers.clear();
    this.lastMovers.clear();
  }

  /** Cần gạt đang bật không (tính cả cú gạt vừa gửi mà server chưa trả lời) */
  leverOn(room: RoomView, id: string, now: number): boolean {
    const p = this.pendingLevers.get(id);
    if (p && now - p.at < PENDING_MS) return p.on;
    return !!room.levers[id];
  }

  update(room: RoomView, hero: Hero, input: Input, now: number, perfNow: number, send: Send) {
    this.sync(room, hero);
    const elapsed = Math.min(0.1, Math.max(0, (perfNow - this.lastPerf) / 1000));
    this.lastPerf = perfNow;
    if (room.phase !== 'play') {
      input.take();
      this.acc = 0;
      return;
    }
    this.acc += elapsed;
    this.simulate(room, input, now);
    this.interact(room, hero, now, send);
  }

  private simulate(room: RoomView, input: Input, now: number) {
    const level = LEVELS[room.level];
    const b = this.body!;
    let steps = 0;
    while (this.acc >= DT && steps < MAX_STEPS) {
      const t = now - (this.acc - DT) * 1000;
      const vy = b.vy;
      stepBody(b, input.take(), level, this.moversFor(level, room, t), DT);
      if (b.vy === -PHYS.jump && vy !== b.vy) sfx.jump();
      this.acc -= DT;
      steps++;
    }
    if (steps >= MAX_STEPS) this.acc = 0;
  }

  /**
   * Cửa trượt / thang máy tại thời điểm t, "vị trí trước" lấy đúng chỗ đã thấy ở bước trước.
   * Nhờ vậy dù máy bị khựng, chuyển tab hay tin trễ làm thang máy nhảy một đoạn, người đứng trên vẫn được chở theo cả đoạn.
   */
  private moversFor(level: Level, room: RoomView, t: number): MoverNow[] {
    return moversAt(level, room.movers, t, t - DT * 1000).map((m) => {
      const prev = this.lastMovers.get(m.id) ?? m.prev;
      this.lastMovers.set(m.id, m.rect);
      return { ...m, prev };
    });
  }

  private interact(room: RoomView, hero: Hero, now: number, send: Send) {
    const level = LEVELS[room.level];
    const b = this.body!;
    if (!this.died && hazardUnder(level, b, ELEMENT[hero])) {
      this.died = true;
      buzz(120);
      send({ t: 'die', cause: hazardUnder(level, b, ELEMENT[hero])! });
      return;
    }
    const plates = this.checkPlates(level, b);
    const urgent = this.checkGems(room, level, hero, now, send) || this.checkLevers(room, level, now, send);
    if (plates || urgent || now - this.lastSend >= SEND_MS) this.sendPos(now, send);
    this.checkDoor(level, hero, send);
  }

  private sendPos(now: number, send: Send) {
    const b = this.body!;
    const s: Snapshot = { x: b.x, y: b.y, vx: b.vx, vy: b.vy, face: b.face, grounded: b.grounded, t: now };
    send({ t: 'pos', s, plates: this.plates ? this.plates.split(',') : [] });
    this.lastSend = now;
  }

  /** Trả về true nếu danh sách nút đang đứng lên vừa đổi */
  private checkPlates(level: Level, b: Body): boolean {
    const ids = level.plates.filter((p) => onPlate(b, p)).map((p) => p.id).join(',');
    if (ids === this.plates) return false;
    if (ids.length > this.plates.length) sfx.plate();
    this.plates = ids;
    return true;
  }

  private checkGems(room: RoomView, level: Level, hero: Hero, now: number, send: Send): boolean {
    const gem = level.gems.find((g) =>
      g.kind === ELEMENT[hero] && !room.taken.includes(g.id) && now - (this.pendingGems.get(g.id) ?? -Infinity) > PENDING_MS && touchesGem(this.body!, g),
    );
    if (!gem) return false;
    this.sendPos(now, send); // server kiểm tra khoảng cách theo vị trí mới nhất
    send({ t: 'gem', id: gem.id });
    this.pendingGems.set(gem.id, now);
    return true;
  }

  private checkLevers(room: RoomView, level: Level, now: number, send: Send): boolean {
    for (const l of level.levers) {
      const on = leverPush(this.body!, l, this.leverOn(room, l.id, now));
      if (on === null) continue;
      this.sendPos(now, send);
      send({ t: 'lever', id: l.id, on });
      this.pendingLevers.set(l.id, { on, at: now });
      return true;
    }
    return false;
  }

  private checkDoor(level: Level, hero: Hero, send: Send) {
    const inside = atDoor(this.body!, level.door[hero]);
    if (inside === this.inDoor) return;
    this.inDoor = inside;
    if (inside) sfx.door();
    send({ t: 'door', inside });
  }
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function blend(a: Snapshot, b: Snapshot, t: number): Pose {
  const far = Math.hypot(b.x - a.x, b.y - a.y) > SNAP_DIST;
  const k = far || b.t === a.t ? 1 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), vx: b.vx, face: b.face, grounded: b.grounded };
}

/** Vị trí người kia tại giờ server `now` (null nếu chưa nhận được vị trí nào của lượt chơi này) */
export function remotePose(buf: Snapshot[] | undefined, now: number, since: number): Pose | null {
  const list = (buf ?? []).filter((s) => s.t >= since);
  if (!list.length) return null;
  const t = now - REMOTE_DELAY;
  const i = list.findIndex((s) => s.t > t);
  if (i === 0) return blend(list[0], list[0], t);
  if (i < 0) return blend(list[list.length - 1], list[list.length - 1], t);
  return blend(list[i - 1], list[i], t);
}
