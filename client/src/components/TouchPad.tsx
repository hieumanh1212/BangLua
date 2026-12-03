import { useState, type PointerEvent } from 'react';
import type { Input, Key } from '../lib/input';
import { buzz } from '../lib/perf';
import { unlockAudio } from '../lib/sfx';

/**
 * Nút điều khiển trên điện thoại.
 * Bên trái là bàn di ◀ ▶ (trượt ngón qua lại được), bên phải là nút nhảy. Bấm nhiều ngón cùng lúc được.
 */

/** Ngón tay đang ở nửa trái hay nửa phải của bàn di (tính cả khi giao diện bị xoay 90° bằng CSS) */
function sideOf(e: PointerEvent<HTMLElement>): Key {
  const r = e.currentTarget.getBoundingClientRect();
  const rotated = document.documentElement.classList.contains('rotated');
  const past = rotated ? e.clientY > r.top + r.height / 2 : e.clientX > r.left + r.width / 2;
  return past ? 'right' : 'left';
}

export function DPad({ input }: { input: Input }) {
  const [side, setSide] = useState<Key | null>(null);
  const move = (e: PointerEvent<HTMLElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const key = sideOf(e);
    input.press(`p:${e.pointerId}`, key);
    if (key !== side) buzz(6);
    setSide(key);
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    unlockAudio();
    e.currentTarget.setPointerCapture(e.pointerId);
    move(e);
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    input.release(`p:${e.pointerId}`);
    setSide(null);
  };
  return (
    <div
      className="dpad"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className={side === 'left' ? 'on' : ''}>◀</span>
      <span className={side === 'right' ? 'on' : ''}>▶</span>
    </div>
  );
}

export function JumpButton({ input }: { input: Input }) {
  const [on, setOn] = useState(false);
  const down = (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    unlockAudio();
    e.currentTarget.setPointerCapture(e.pointerId);
    input.press(`p:${e.pointerId}`, 'jump');
    buzz(8);
    setOn(true);
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    input.release(`p:${e.pointerId}`);
    setOn(false);
  };
  return (
    <button
      className={`jump-btn ${on ? 'on' : ''}`}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
      aria-label="Nhảy"
    >
      ⤒
    </button>
  );
}
