// Giao thức trao đổi giữa client và server (dùng chung cho cả 2 bên)

export type Phase = 'lobby' | 'intro' | 'play' | 'dead' | 'cleared' | 'gameOver';

/** Bubu = Băng ❄️, Dudu = Lửa 🔥 */
export type Hero = 'bubu' | 'dudu';
export type Element = 'fire' | 'ice';

export const HEROES: Hero[] = ['bubu', 'dudu'];
/** Thứ tự nhận nhân vật khi vào phòng: chủ phòng là Dudu, người vào sau là Bubu */
export const JOIN_ORDER: Hero[] = ['dudu', 'bubu'];
export const ELEMENT: Record<Hero, Element> = { bubu: 'ice', dudu: 'fire' };
/** Số thứ tự ảnh tối đa được chọn (ảnh trong thư mục bubu/, dudu/) */
export const MAX_SKIN = 99;

export const GAME = {
  introTime: 2_000,
  /** Thua → chơi lại màn sau bấy nhiêu ms */
  deadTime: 2_200,
  /** Qua màn → sang màn sau bấy nhiêu ms */
  clearedTime: 5_000,
} as const;

export const LIMITS = {
  nameLength: 20,
  maxPlayers: 2,
  reconnectGrace: 30_000,
  reactCooldown: 400,
} as const;

export const REACTIONS = ['😂', '😍', '😡', '😱', '👏', '💪', '🥲', '😘'] as const;

export interface PlayerView {
  id: string;
  name: string;
  hero: Hero;
  skin: number;
  connected: boolean;
  /** Đang đứng ở cửa của mình */
  atDoor: boolean;
  /** Số ngọc nhặt được ở lượt chơi hiện tại */
  gems: number;
}

/** Trạng thái 1 cửa trượt / thang máy. Vị trí tự nội suy theo thời gian (shared/physics.ts). */
export interface MoverState {
  active: boolean;
  /** Lúc đổi trạng thái gần nhất (giờ server) */
  at: number;
  /** Tiến độ (0 → 1) tại thời điểm `at` */
  from: number;
}

export interface LevelResult {
  timeMs: number;
  gems: number;
  totalGems: number;
  stars: number;
}

export interface RoomView {
  code: string;
  hostId: string | null;
  phase: Phase;
  /** Màn đang chơi (bắt đầu từ 0) */
  level: number;
  /** Số sao tốt nhất của từng màn */
  best: number[];
  /** Tăng mỗi lần bắt đầu / chơi lại màn → client đưa nhân vật về chỗ xuất phát */
  seq: number;
  players: PlayerView[];
  /** Ngọc đã bị nhặt */
  taken: string[];
  /** Nút bấm đang bị đè */
  pressed: string[];
  levers: Record<string, boolean>;
  movers: Record<string, MoverState>;
  startedAt: number;
  endsAt: number;
  dead: { id: string; cause: string } | null;
  result: LevelResult | null;
  now: number;
}

/** Vị trí nhân vật gửi qua lại liên tục */
export interface Snapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  grounded: boolean;
  /** Giờ server (ước lượng) lúc chụp */
  t: number;
}

export type ErrorCode = 'not_found' | 'full' | 'replaced';

export type ClientMsg =
  | { t: 'hello'; playerId: string; name: string; create: boolean }
  | { t: 'pick'; hero: Hero; skin: number }
  | { t: 'swap' }
  | { t: 'start'; level: number }
  | { t: 'lobby' }
  | { t: 'pos'; s: Snapshot; plates: string[] }
  | { t: 'lever'; id: string; on: boolean }
  | { t: 'gem'; id: string }
  | { t: 'die'; cause: string }
  | { t: 'door'; inside: boolean }
  | { t: 'react'; emoji: string }
  | { t: 'restart' }
  | { t: 'ping' };

export type ServerMsg =
  | { t: 'welcome'; you: string; room: RoomView }
  | { t: 'room'; room: RoomView }
  | { t: 'pos'; id: string; s: Snapshot }
  | { t: 'react'; from: string; emoji: string }
  | { t: 'notice'; text: string }
  | { t: 'error'; code: ErrorCode; message: string };

export const ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
