import { describe, expect, it } from 'vitest';
import type { Snapshot } from '../shared/protocol';
import { noteArrival, remotePose, remoteTime, type RemoteClock } from '../client/src/lib/world';

const SPEED = 200; // px/giây

/** Người kia chạy đều sang phải, gửi vị trí mỗi 50ms; gói tin đến trễ ngẫu nhiên 30–110ms */
function simulate(jitter: (i: number) => number, base = 10_000) {
  const arrivals = Array.from({ length: 60 }, (_, i) => {
    const t = base + i * 50; // giờ ghi trên gói (đồng hồ máy gửi)
    const s: Snapshot = { x: (i * 50 * SPEED) / 1000, y: 0, vx: SPEED, vy: 0, face: 1, grounded: true, t };
    return { s, at: 500 + i * 50 + jitter(i) }; // giờ máy nhận (performance.now)
  }).sort((a, b) => a.at - b.at);
  const buf: Snapshot[] = [];
  let clock: RemoteClock | undefined;
  let k = 0;
  const xs: number[] = [];
  for (let perf = 1000; perf < 3200; perf += 16) {
    while (k < arrivals.length && arrivals[k].at <= perf) {
      const a = arrivals[k++];
      if (!buf.length || a.s.t > buf[buf.length - 1].t) buf.push(a.s); // gói đến muộn hơn gói sau thì bỏ
      clock = noteArrival(clock, a.s.t, a.at);
    }
    xs.push(remotePose(buf, remoteTime(clock, perf)!, 0)!.x);
  }
  return xs;
}

describe('vẽ người kia khi mạng chập chờn', () => {
  it('đi đều, không đứng hình rồi nhảy cóc', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const xs = simulate(() => 30 + rnd() * 80);
    const steps = xs.slice(1).map((x, i) => x - xs[i]);
    const ideal = (16 * SPEED) / 1000; // 3.2px mỗi khung hình
    for (const d of steps) {
      expect(d).toBeGreaterThan(ideal * 0.5);
      expect(d).toBeLessThan(ideal * 1.5);
    }
  });

  it('không phụ thuộc đồng hồ hai máy lệch nhau', () => {
    // Cùng độ trễ, nhưng đồng hồ máy gửi lệch thêm 5 giây → vẽ y hệt
    const a = simulate((i) => 40 + (i % 3) * 25);
    const b = simulate((i) => 40 + (i % 3) * 25, 15_000);
    a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 6));
  });
});
