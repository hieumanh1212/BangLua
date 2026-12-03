// Điều khiển: bàn phím (← → ↑ / A D W / Space) và nút chạm trên điện thoại (nhiều ngón cùng lúc)
import { useEffect } from 'react';
import type { Ctrl } from '../../../shared/physics';

export type Key = 'left' | 'right' | 'jump';

/** Chạm nút nhảy dù rất nhanh vẫn tính như giữ ít nhất bấy nhiêu ms → nhảy gần hết độ cao (điện thoại hay chạm hờ) */
const MIN_JUMP_HOLD = 220;

/** Trạng thái phím do bàn phím và nút chạm cùng ghi vào */
export class Input {
  private held = new Map<string, Key>();
  private jumpQueued = false;
  private jumpAt = -Infinity;

  press(source: string, key: Key) {
    if (key === 'jump' && !this.has('jump')) {
      this.jumpQueued = true;
      this.jumpAt = performance.now();
    }
    this.held.set(source, key);
  }

  release(source: string) {
    this.held.delete(source);
  }

  clear() {
    this.held.clear();
    this.jumpQueued = false;
  }

  private has(key: Key): boolean {
    for (const k of this.held.values()) if (k === key) return true;
    return false;
  }

  /** Lấy điều khiển cho 1 bước mô phỏng (cú bấm nhảy chỉ tính 1 lần) */
  take(): Ctrl {
    const jumpHeld = this.has('jump') || performance.now() - this.jumpAt < MIN_JUMP_HOLD;
    const c = { left: this.has('left'), right: this.has('right'), jumpHeld, jumpPressed: this.jumpQueued };
    this.jumpQueued = false;
    return c;
  }
}

const KEYS: Record<string, Key> = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
};

const typing = (e: KeyboardEvent) => (e.target as HTMLElement | null)?.tagName === 'INPUT';

export function useKeyboard(input: Input) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const key = KEYS[e.code];
      if (!key || typing(e)) return;
      e.preventDefault();
      if (!e.repeat) input.press(`k:${e.code}`, key);
    };
    const up = (e: KeyboardEvent) => input.release(`k:${e.code}`);
    const blur = () => input.clear();
    const hidden = () => document.visibilityState === 'hidden' && input.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [input]);
}
