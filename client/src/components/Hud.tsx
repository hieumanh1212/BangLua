import { useEffect, useState } from 'react';
import { LEVELS } from '../../../shared/levels';
import type { Element, RoomView } from '../../../shared/protocol';

export function formatTime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Thời gian đã chơi màn này (tự cập nhật) */
function useElapsed(room: RoomView, offset: number): number {
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + offset), 250);
    return () => clearInterval(id);
  }, [offset]);
  if (room.phase === 'cleared' && room.result) return room.result.timeMs;
  return room.phase === 'play' || room.phase === 'dead' ? now - room.startedAt : 0;
}

function gemCount(room: RoomView, kind: Element) {
  const all = LEVELS[room.level].gems.filter((g) => g.kind === kind);
  return { got: all.filter((g) => room.taken.includes(g.id)).length, total: all.length };
}

function GemBox({ room, kind }: { room: RoomView; kind: Element }) {
  const { got, total } = gemCount(room, kind);
  return (
    <div className={`hud-box gem-${kind}`}>
      <span>{kind === 'fire' ? '🔥' : '❄️'}</span>
      <b>{got}/{total}</b>
    </div>
  );
}

export function Hud({ room, offset }: { room: RoomView; offset: number }) {
  const level = LEVELS[room.level];
  const elapsed = useElapsed(room, offset);
  const overPar = elapsed > level.par * 1000;
  return (
    <div className="hud">
      <div className="hud-box level">
        <span>Màn {room.level + 1}</span>
        <b>{level.name}</b>
      </div>
      <div className="hud-row">
        <GemBox room={room} kind="fire" />
        <GemBox room={room} kind="ice" />
        <div className={`hud-box timer ${overPar ? 'late' : ''}`} title={`Qua màn trong ${level.par} giây để được thêm ⭐`}>
          <span>⏱</span>
          <b>{formatTime(elapsed)}</b>
        </div>
      </div>
    </div>
  );
}
