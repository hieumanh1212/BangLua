import { useEffect, useRef, type MutableRefObject, type ReactNode } from 'react';
import { LEVELS } from '../../../shared/levels';
import { WORLD_H, WORLD_W, spawnBody } from '../../../shared/physics';
import type { ClientMsg, PlayerView, RoomView } from '../../../shared/protocol';
import { Camera, ZOOM } from '../lib/camera';
import { drawFrame, renderStatic, type Actor, type Backdrop } from '../lib/draw';
import { whileHidden } from '../lib/hiddenTicker';
import type { Input } from '../lib/input';
import { isLite } from '../lib/perf';
import type { GameState, Live } from '../lib/useGame';
import { LocalSim, remotePose, remoteTime, type Pose } from '../lib/world';

interface Props {
  stateRef: MutableRefObject<GameState>;
  live: MutableRefObject<Live>;
  input: Input;
  send: (msg: ClientMsg) => void;
  /** Nhân vật của mình — giữ ở ngoài để xoay màn hình (đổi bố cục) không làm mất vị trí */
  sim: LocalSim;
  /** Phóng to theo nhân vật của mình */
  zoomed: boolean;
  children?: ReactNode;
}

const spawnPose = (room: RoomView, p: PlayerView): Pose => {
  const b = spawnBody(LEVELS[room.level], p.hero);
  return { x: b.x, y: b.y, vx: 0, face: 1, grounded: true };
};

/** Lấy vị trí người kia từ lúc nào: lúc giới thiệu màn thì đứng ở chỗ xuất phát */
function remoteSince(room: RoomView): number {
  if (room.phase === 'intro') return Infinity;
  return room.phase === 'play' ? room.startedAt - 1000 : 0;
}

/** Vị trí vẽ người kia: theo đồng hồ phát lại riêng (chưa có gói nào thì theo giờ server) */
function otherPose(room: RoomView, p: PlayerView, live: Live, now: number, perfNow: number): Pose {
  const t = remoteTime(live.clock.get(p.id), perfNow) ?? now;
  return remotePose(live.remote.get(p.id), t, remoteSince(room)) ?? spawnPose(room, p);
}

function actorsOf(room: RoomView, you: string, sim: LocalSim, live: Live, now: number, perfNow: number): Actor[] {
  return room.players.map((p) => {
    const mine = p.id === you ? sim.pose() : null;
    const pose = mine ?? otherPose(room, p, live, now, perfNow);
    return { hero: p.hero, skin: p.skin, pose, ghost: !p.connected, mine: p.id === you };
  });
}

/** Ảnh nền tĩnh được giữ lại, chỉ vẽ lại khi đổi màn / đổi độ phân giải */
function useBackground() {
  const cache = useRef<{ key: string; canvas: Backdrop } | null>(null);
  return (level: number, scale: number) => {
    const key = `${level}:${scale}`;
    if (cache.current?.key !== key) cache.current = { key, canvas: renderStatic(LEVELS[level], scale) };
    return cache.current.canvas;
  };
}

/** Canvas đúng bằng kích thước hiện trên màn hình × độ nét (máy yếu thì giảm để đỡ nóng máy, tốn pin) */
function fitCanvas(canvas: HTMLCanvasElement): number {
  const dpr = Math.min(isLite() ? 1.5 : 2, window.devicePixelRatio || 1);
  const w = Math.max(320, Math.round((canvas.clientWidth || WORLD_W) * dpr));
  if (canvas.width !== w) {
    canvas.width = w;
    canvas.height = Math.round((w * WORLD_H) / WORLD_W);
  }
  return w / WORLD_W;
}

export function Field({ stateRef, live, input, send, sim, zoomed, children }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const background = useBackground();
  const zoomRef = useRef(zoomed);
  zoomRef.current = zoomed;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const cam = new Camera();
    let scale = fitCanvas(canvas);
    const resize = new ResizeObserver(() => { scale = fitCanvas(canvas); });
    resize.observe(canvas);
    let raf = 0;
    let last = performance.now();
    /** Mô phỏng nhân vật của mình. Trả về phòng + giờ server nếu đang trong màn chơi. */
    const simulate = (perfNow: number) => {
      const { room, you, offset } = stateRef.current;
      const me = room?.players.find((p) => p.id === you);
      if (!room || !me || room.phase === 'lobby' || room.phase === 'gameOver') return null;
      const now = Date.now() + offset;
      sim.update(room, me.hero, input, now, perfNow, send);
      return { room, me, now };
    };
    const frame = (perfNow: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (perfNow - last) / 1000);
      last = perfNow;
      const cur = simulate(perfNow);
      if (!cur) return;
      const { room, me, now } = cur;
      const actors = actorsOf(room, me.id, sim, live.current, now, perfNow);
      const zoom = zoomRef.current ? ZOOM : 1;
      cam.follow(actors.find((a) => a.mine)!.pose, zoom, `${room.level}:${room.seq}:${zoom}`, dt);
      cam.apply(ctx, scale);
      drawFrame(ctx, background(room.level, Math.min(3, scale * zoom)), {
        level: LEVELS[room.level],
        room,
        now,
        perfNow,
        actors,
        bubbles: live.current.bubbles,
        leverOn: (id) => sim.leverOn(room, id, now),
      });
      for (const a of actors) if (!a.mine) cam.drawPointer(ctx, a.hero, a.pose);
    };
    raf = requestAnimationFrame(frame);
    // Tab bị ẩn: không vẽ nhưng vẫn mô phỏng + gửi vị trí, để người kia không thấy mình "đứng hình"
    const stopHidden = whileHidden(() => simulate(performance.now()));
    return () => {
      cancelAnimationFrame(raf);
      stopHidden();
      resize.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateRef, live, input, send, sim]);

  return (
    <div className="field">
      <canvas ref={canvasRef} className="field-canvas" />
      {children}
    </div>
  );
}
