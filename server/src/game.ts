// Logic phòng chơi — thuần TypeScript, không phụ thuộc Cloudflare để dễ test.
// Mỗi máy tự mô phỏng nhân vật của mình; server giữ trạng thái chung: ngọc, nút, cần gạt, cửa trượt, thua / qua màn.
import { LEVELS, type Level } from '../../shared/levels';
import { gemCenter, leverRect, moverActive, moverProgress, TILE } from '../../shared/physics';
import {
  ELEMENT,
  GAME,
  HEROES,
  JOIN_ORDER,
  LIMITS,
  MAX_SKIN,
  REACTIONS,
  type ClientMsg,
  type ErrorCode,
  type Hero,
  type LevelResult,
  type MoverState,
  type Phase,
  type PlayerView,
  type RoomView,
  type ServerMsg,
  type Snapshot,
} from '../../shared/protocol';

export interface Transport {
  send(playerId: string, msg: ServerMsg): void;
}

type Timer = ReturnType<typeof setTimeout>;

interface Player {
  id: string;
  name: string;
  hero: Hero;
  skin: number;
  connected: boolean;
  pos: Snapshot | null;
  plates: Set<string>;
  atDoor: boolean;
  gems: number;
  leaveTimer: Timer | null;
  lastReact: number;
  msgWindowStart: number;
  msgCount: number;
}

/** Vị trí gửi ~20 lần/giây + các tin khác */
const MSG_PER_SECOND = 90;
/** Khoảng cách tối đa (px) từ vị trí báo gần nhất tới ngọc / cần gạt để chấp nhận */
const REACH = 3 * TILE;

const cleanName = (raw: unknown) => String(raw ?? '').trim().slice(0, LIMITS.nameLength) || 'Người chơi';
const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v);

function validSnapshot(s: unknown): s is Snapshot {
  const x = s as Snapshot;
  return !!x && finite(x.x) && finite(x.y) && finite(x.vx) && finite(x.vy) && finite(x.t);
}

export class Game {
  readonly code: string;
  private created = false;
  private hostId: string | null = null;
  private players = new Map<string, Player>();
  private phase: Phase = 'lobby';
  private level = 0;
  private best: number[] = LEVELS.map(() => 0);
  private seq = 0;
  private taken = new Set<string>();
  private levers: Record<string, boolean> = {};
  private movers: Record<string, MoverState> = {};
  private pressed = new Set<string>();
  private startedAt = 0;
  private endsAt = 0;
  private dead: { id: string; cause: string } | null = null;
  private result: LevelResult | null = null;
  private timer: Timer | null = null;

  constructor(
    code: string,
    private transport: Transport,
    private clock: () => number = Date.now,
    private levels: Level[] = LEVELS,
  ) {
    this.code = code;
  }

  get isEmpty() {
    return this.players.size === 0;
  }

  private get list(): Player[] {
    return [...this.players.values()];
  }

  private get map(): Level {
    return this.levels[this.level];
  }

  // ───────────────────────── Kết nối ─────────────────────────

  join(id: string, rawName: string, create: boolean): boolean {
    if (!this.admit(id, create)) return false;
    const name = cleanName(rawName);
    const existing = this.players.get(id);
    if (existing) this.reconnect(existing, name);
    else this.addPlayer(id, name);
    this.hostId ??= id;
    this.transport.send(id, { t: 'welcome', you: id, room: this.view() });
    this.broadcastRoom();
    return true;
  }

  private admit(id: string, create: boolean): boolean {
    if (this.players.has(id)) return true;
    if (!this.created) {
      if (!create) return this.reject(id, 'not_found', 'Phòng không tồn tại hoặc đã đóng.');
      this.created = true;
    }
    if (this.players.size >= LIMITS.maxPlayers) return this.reject(id, 'full', 'Phòng đã đủ 2 người chơi.');
    return true;
  }

  private reject(id: string, code: ErrorCode, message: string): false {
    this.transport.send(id, { t: 'error', code, message });
    return false;
  }

  private reconnect(p: Player, name: string) {
    if (p.leaveTimer) clearTimeout(p.leaveTimer);
    p.leaveTimer = null;
    if (!p.connected) this.notifyOthers(p.id, `${name} đã quay lại 🙌`);
    p.connected = true;
    p.name = name;
  }

  private addPlayer(id: string, name: string) {
    const taken = new Set(this.list.map((p) => p.hero));
    const hero = JOIN_ORDER.find((h) => !taken.has(h)) ?? 'dudu';
    this.players.set(id, {
      id, name, hero, skin: 0, connected: true, pos: null, plates: new Set(), atDoor: false, gems: 0,
      leaveTimer: null, lastReact: 0, msgWindowStart: 0, msgCount: 0,
    });
    this.notifyOthers(id, `${name} đã vào phòng 👋`);
  }

  disconnect(id: string) {
    const p = this.players.get(id);
    if (!p?.connected) return;
    p.connected = false;
    p.leaveTimer = setTimeout(() => this.remove(id), LIMITS.reconnectGrace);
    this.notifyOthers(id, `${p.name} mất kết nối…`);
    this.broadcastRoom();
  }

  remove(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    if (p.leaveTimer) clearTimeout(p.leaveTimer);
    this.players.delete(id);
    if (this.players.size === 0) {
      this.reset();
      return;
    }
    this.notifyOthers(id, `${p.name} đã rời phòng`);
    if (this.hostId === id) this.hostId = this.list[0].id;
    if (this.phase !== 'lobby') this.toLobby();
    this.broadcastRoom();
  }

  dispose() {
    this.clearTimer();
    for (const p of this.players.values()) if (p.leaveTimer) clearTimeout(p.leaveTimer);
  }

  private reset() {
    this.dispose();
    this.created = false;
    this.hostId = null;
    this.best = this.levels.map(() => 0);
    this.toLobby();
  }

  // ───────────────────────── Tin nhắn ─────────────────────────

  handle(id: string, msg: ClientMsg) {
    const p = this.players.get(id);
    if (!p || !msg || typeof msg !== 'object') return;
    if (!this.allowMessage(p)) return;

    switch (msg.t) {
      case 'pick': return this.pick(p, msg.hero, msg.skin);
      case 'swap': return this.swap(id);
      case 'start': return this.start(id, msg.level);
      case 'lobby': return this.backToLobby(id);
      case 'pos': return this.pos(p, msg.s, msg.plates);
      case 'lever': return this.lever(p, msg.id, msg.on);
      case 'gem': return this.gem(p, msg.id);
      case 'die': return this.die(p, msg.cause);
      case 'door': return this.door(p, msg.inside);
      case 'react': return this.react(p, msg.emoji);
      case 'restart': return this.restart(p);
      default: return;
    }
  }

  private allowMessage(p: Player): boolean {
    const now = this.clock();
    if (now - p.msgWindowStart >= 1000) {
      p.msgWindowStart = now;
      p.msgCount = 0;
    }
    return ++p.msgCount <= MSG_PER_SECOND;
  }

  // ───────────────────────── Phòng chờ ─────────────────────────

  /** Chọn nhân vật + ảnh. Nhân vật người kia đang giữ thì không chọn được. */
  private pick(p: Player, hero: unknown, skin: unknown) {
    if (this.phase !== 'lobby' || !HEROES.includes(hero as Hero)) return;
    const n = Number(skin);
    if (!Number.isInteger(n) || n < 0 || n > MAX_SKIN) return;
    if (this.list.some((x) => x.id !== p.id && x.hero === hero)) return;
    p.hero = hero as Hero;
    p.skin = n;
    this.broadcastRoom();
  }

  private swap(id: string) {
    if (id !== this.hostId || this.phase !== 'lobby') return;
    for (const p of this.players.values()) {
      p.hero = p.hero === 'bubu' ? 'dudu' : 'bubu';
      p.skin = 0;
    }
    this.broadcastRoom();
  }

  private get readyToPlay() {
    return this.players.size === LIMITS.maxPlayers && this.list.every((p) => p.connected);
  }

  private start(id: string, level: unknown) {
    const n = Number(level);
    const canStart = this.phase === 'lobby' || this.phase === 'gameOver';
    if (id !== this.hostId || !canStart || !this.readyToPlay) return;
    if (!Number.isInteger(n) || n < 0 || n >= this.levels.length) return;
    this.level = n;
    this.beginLevel();
  }

  /** Chủ phòng về phòng chờ bất cứ lúc nào (chọn màn khác) */
  private backToLobby(id: string) {
    if (id !== this.hostId || this.phase === 'lobby') return;
    this.toLobby();
    this.broadcastRoom();
  }

  private toLobby() {
    this.clearTimer();
    this.phase = 'lobby';
    this.endsAt = 0;
    this.dead = null;
    this.result = null;
  }

  // ───────────────────────── Màn chơi ─────────────────────────

  private resetLevelState() {
    this.seq++;
    this.taken.clear();
    this.levers = {};
    this.pressed.clear();
    this.movers = {};
    for (const m of this.map.movers) {
      const active = moverActive(m, this.pressed, this.levers);
      this.movers[m.id] = { active, at: this.clock(), from: active ? 1 : 0 };
    }
    for (const p of this.players.values()) {
      p.plates.clear();
      p.atDoor = false;
      p.gems = 0;
      p.pos = null;
    }
    this.dead = null;
    this.result = null;
  }

  private beginLevel() {
    this.resetLevelState();
    this.phase = 'intro';
    this.schedule(GAME.introTime, () => this.play());
    this.broadcastRoom();
  }

  private play() {
    this.phase = 'play';
    this.startedAt = this.clock();
    this.endsAt = 0;
    this.broadcastRoom();
  }

  private die(p: Player, cause: unknown) {
    if (this.phase !== 'play') return;
    this.phase = 'dead';
    this.dead = { id: p.id, cause: String(cause ?? '').slice(0, 20) };
    this.schedule(GAME.deadTime, () => this.retry());
    this.broadcastRoom();
  }

  /** Bị kẹt (vd: gạt nhầm cần, khoá mất đường) → ai cũng bấm chơi lại màn được */
  private restart(p: Player) {
    if (this.phase !== 'play') return;
    this.notifyOthers(p.id, `${p.name} chơi lại màn 🔄`);
    this.retry();
  }

  /** Thua → chơi lại màn ngay, không cần đếm ngược */
  private retry() {
    this.resetLevelState();
    this.play();
  }

  private door(p: Player, inside: unknown) {
    if (this.phase !== 'play') return;
    p.atDoor = !!inside;
    if (this.list.every((x) => x.atDoor)) this.clear();
    else this.broadcastRoom();
  }

  private clear() {
    const timeMs = this.clock() - this.startedAt;
    const totalGems = this.map.gems.length;
    const gems = this.taken.size;
    const stars = 1 + Number(gems === totalGems) + Number(timeMs <= this.map.par * 1000);
    this.result = { timeMs, gems, totalGems, stars };
    this.best[this.level] = Math.max(this.best[this.level], stars);
    this.phase = 'cleared';
    this.schedule(GAME.clearedTime, () => this.next());
    this.broadcastRoom();
  }

  private next() {
    if (this.level >= this.levels.length - 1) {
      this.phase = 'gameOver';
      this.endsAt = 0;
      this.broadcastRoom();
      return;
    }
    this.level++;
    this.beginLevel();
  }

  // ───────────────────────── Hành động khi chơi ─────────────────────────

  private near(p: Player, x: number, y: number): boolean {
    if (!p.pos) return false;
    return Math.hypot(p.pos.x - x, p.pos.y - y) <= REACH;
  }

  private pos(p: Player, s: unknown, plates: unknown) {
    if (this.phase !== 'play' || !validSnapshot(s)) return;
    p.pos = s;
    this.relay(p.id, { t: 'pos', id: p.id, s });
    const ids = new Set(this.map.plates.map((x) => x.id));
    const next = new Set(Array.isArray(plates) ? plates.filter((x) => ids.has(x)) : []);
    if (sameSet(next, p.plates)) return;
    p.plates = next;
    this.updateMovers();
    this.broadcastRoom();
  }

  private lever(p: Player, id: unknown, on: unknown) {
    const def = this.map.levers.find((l) => l.id === id);
    if (this.phase !== 'play' || !def) return;
    const r = leverRect(def);
    if (!this.near(p, r.x, r.y)) return;
    this.levers[def.id] = !!on;
    this.updateMovers();
    this.broadcastRoom();
  }

  private gem(p: Player, id: unknown) {
    const def = this.map.gems.find((g) => g.id === id);
    if (this.phase !== 'play' || !def || this.taken.has(def.id)) return;
    if (def.kind !== ELEMENT[p.hero]) return;
    const c = gemCenter(def);
    if (!this.near(p, c.x, c.y)) return;
    this.taken.add(def.id);
    p.gems++;
    this.broadcastRoom();
  }

  /** Tính lại trạng thái cửa trượt / thang máy theo nút đang đè + cần gạt */
  private updateMovers() {
    const now = this.clock();
    this.pressed = new Set(this.list.flatMap((p) => [...p.plates]));
    for (const def of this.map.movers) {
      const st = this.movers[def.id];
      const active = moverActive(def, this.pressed, this.levers);
      if (!st || st.active === active) continue;
      this.movers[def.id] = { active, at: now, from: moverProgress(def, st, now) };
    }
  }

  private react(p: Player, emoji: unknown) {
    const now = this.clock();
    if (!REACTIONS.includes(emoji as (typeof REACTIONS)[number])) return;
    if (now - p.lastReact < LIMITS.reactCooldown) return;
    p.lastReact = now;
    this.broadcast({ t: 'react', from: p.id, emoji: emoji as string });
  }

  // ───────────────────────── Gửi trạng thái ─────────────────────────

  private schedule(ms: number, fn: () => void) {
    this.clearTimer();
    this.endsAt = this.clock() + ms;
    this.timer = setTimeout(fn, ms);
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private playerView(p: Player): PlayerView {
    return { id: p.id, name: p.name, hero: p.hero, skin: p.skin, connected: p.connected, atDoor: p.atDoor, gems: p.gems };
  }

  view(): RoomView {
    return {
      code: this.code,
      hostId: this.hostId,
      phase: this.phase,
      level: this.level,
      best: this.best,
      seq: this.seq,
      players: this.list.map((p) => this.playerView(p)),
      taken: [...this.taken],
      pressed: [...this.pressed],
      levers: this.levers,
      movers: this.movers,
      startedAt: this.startedAt,
      endsAt: this.endsAt,
      dead: this.dead,
      result: this.result,
      now: this.clock(),
    };
  }

  private broadcastRoom() {
    this.broadcast({ t: 'room', room: this.view() });
  }

  private broadcast(msg: ServerMsg) {
    for (const id of this.players.keys()) this.transport.send(id, msg);
  }

  private relay(from: string, msg: ServerMsg) {
    for (const id of this.players.keys()) if (id !== from) this.transport.send(id, msg);
  }

  private notifyOthers(id: string, text: string) {
    for (const other of this.players.keys()) {
      if (other !== id) this.transport.send(other, { t: 'notice', text });
    }
  }
}

function sameSet(a: Set<string>, b: Set<string>): boolean {
  return a.size === b.size && [...a].every((x) => b.has(x));
}
