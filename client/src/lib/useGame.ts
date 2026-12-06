import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClientMsg, Hero, RoomView, ServerMsg, Snapshot } from '../../../shared/protocol';
import { wsUrl } from './config';
import { Connection, type Status } from './connection';
import { getPlayerId } from './identity';
import { sfx } from './sfx';
import { noteArrival, type RemoteClock } from './world';

export interface Notice {
  id: number;
  text: string;
}

export interface GameState {
  status: Status;
  you: string | null;
  room: RoomView | null;
  error: string | null;
  notice: Notice | null;
  /** chênh lệch đồng hồ: giờ server - giờ máy */
  offset: number;
}

export interface Bubble {
  id: number;
  hero: Hero;
  emoji: string;
  born: number;
}

/** Dữ liệu cập nhật liên tục, không qua React (đỡ vẽ lại giao diện) */
export interface Live {
  /** Vị trí gần đây của người kia, theo giờ server */
  remote: Map<string, Snapshot[]>;
  /** Đồng hồ phát lại vị trí của từng người kia */
  clock: Map<string, RemoteClock>;
  bubbles: Bubble[];
}

const emptyLive = (): Live => ({ remote: new Map(), clock: new Map(), bubbles: [] });

const initial: GameState = { status: 'connecting', you: null, room: null, error: null, notice: null, offset: 0 };
const REMOTE_KEEP = 30;

let seq = 0;

/** Âm thanh theo thay đổi pha / ngọc / cần gạt */
function roomSound(prev: RoomView | null, room: RoomView) {
  if (prev?.phase !== room.phase) {
    if (room.phase === 'play' && prev?.phase !== 'dead') sfx.start();
    if (room.phase === 'dead') sfx.die();
    if (room.phase === 'cleared') sfx.win();
    return;
  }
  if (prev && room.taken.length > prev.taken.length) sfx.gem();
  if (prev && JSON.stringify(prev.levers) !== JSON.stringify(room.levers)) sfx.lever();
}

/**
 * Ước lượng giờ server. Tin đến càng chậm thì ước lượng càng thấp hơn thực tế,
 * nên giữ giá trị lớn nhất (ít trễ nhất). Lệch hẳn (>1 giây) thì lấy lại từ đầu.
 */
function nextOffset(prev: number, sample: number): number {
  return Math.abs(sample - prev) > 1000 ? sample : Math.max(prev, sample);
}

function reduce(s: GameState, m: ServerMsg): GameState {
  switch (m.t) {
    case 'welcome':
      return { ...s, you: m.you, room: m.room, offset: m.room.now - Date.now(), error: null };
    case 'room':
      roomSound(s.room, m.room);
      return { ...s, room: m.room, offset: nextOffset(s.offset, m.room.now - Date.now()) };
    case 'notice':
      return { ...s, notice: { id: ++seq, text: m.text } };
    case 'error':
      return { ...s, error: m.message };
    default:
      return s;
  }
}

function pushRemote(live: Live, id: string, s: Snapshot) {
  const buf = live.remote.get(id) ?? [];
  const last = buf[buf.length - 1];
  if (last && s.t <= last.t) {
    buf.length = 0; // người kia vừa chơi lại / đồng hồ nhảy
    live.clock.delete(id);
  }
  buf.push(s);
  live.clock.set(id, noteArrival(live.clock.get(id), s.t, performance.now()));
  if (buf.length > REMOTE_KEEP) buf.shift();
  live.remote.set(id, buf);
}

function addBubble(live: Live, room: RoomView | null, from: string, emoji: string) {
  const hero = room?.players.find((p) => p.id === from)?.hero;
  if (!hero) return;
  sfx.pop();
  live.bubbles = live.bubbles.filter((b) => b.hero !== hero);
  live.bubbles.push({ id: ++seq, hero, emoji, born: performance.now() });
}

export function useGame(code: string, create: boolean, name: string) {
  const [state, setState] = useState<GameState>(initial);
  const connRef = useRef<Connection | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const live = useRef<Live>(emptyLive());
  const nameRef = useRef(name);
  nameRef.current = name;

  useEffect(() => {
    setState(initial);
    live.current = emptyLive();
    const onMessage = (m: ServerMsg) => {
      if (m.t === 'pos') return pushRemote(live.current, m.id, m.s);
      if (m.t === 'react') return addBubble(live.current, stateRef.current.room, m.from, m.emoji);
      setState((s) => reduce(s, m));
    };
    const conn = new Connection(
      wsUrl(code),
      () => ({ t: 'hello', playerId: getPlayerId(), name: nameRef.current, create }),
      onMessage,
      (status) => setState((s) => ({ ...s, status })),
    );
    connRef.current = conn;
    conn.connect();
    return () => {
      conn.close();
      connRef.current = null;
    };
  }, [code, create]);

  const send = useCallback((msg: ClientMsg) => connRef.current?.send(msg), []);

  const actions = useMemo(
    () => ({
      send,
      swap: () => send({ t: 'swap' }),
      pick: (hero: Hero, skin: number) => send({ t: 'pick', hero, skin }),
      start: (level: number) => send({ t: 'start', level }),
      toLobby: () => send({ t: 'lobby' }),
      restart: () => send({ t: 'restart' }),
      react: (emoji: string) => send({ t: 'react', emoji }),
    }),
    [send],
  );

  return { state, actions, live, stateRef };
}

export type GameActions = ReturnType<typeof useGame>['actions'];
