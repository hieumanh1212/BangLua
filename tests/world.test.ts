import { describe, expect, it } from 'vitest';
import { LEVELS } from '../shared/levels';
import { BODY, TILE } from '../shared/physics';
import type { ClientMsg, RoomView } from '../shared/protocol';
import { Input } from '../client/src/lib/input';
import { LocalSim } from '../client/src/lib/world';

const LIFT_LEVEL = LEVELS.findIndex((l) => l.name === 'Thang máy');

/** Phòng đang chơi màn "Thang máy" (có thang máy m1) */
function room(liftOnAt: number | null): RoomView {
  return {
    code: 'T', hostId: 'a', phase: 'play', level: LIFT_LEVEL, best: [], seq: 1,
    players: [{ id: 'a', name: 'A', hero: 'bubu', skin: 0, connected: true, atDoor: false, gems: 0 }],
    taken: [], pressed: [], levers: {},
    movers: { m1: { active: liftOnAt !== null, at: liftOnAt ?? 0, from: 0 } },
    startedAt: 0, endsAt: 0, dead: null, result: null, now: 0,
  };
}

describe('mô phỏng trên máy', () => {
  it('máy bị khựng / chuyển tab lúc thang máy đang chạy → vẫn được chở lên, không bị tụt lại', () => {
    const lift = LEVELS[LIFT_LEVEL].movers[0];
    const sim = new LocalSim();
    const input = new Input();
    const sent: ClientMsg[] = [];
    const send = (m: ClientMsg) => sent.push(m);
    const tick = (r: RoomView, ms: number) => sim.update(r, 'bubu', input, ms, ms, send);

    tick(room(null), 0);
    sim.body!.x = (lift.x + 1) * TILE;
    sim.body!.y = lift.y * TILE - BODY.h;
    for (let ms = 16; ms <= 500; ms += 16) tick(room(null), ms); // đứng yên trên thang máy
    expect(sim.body!.grounded).toBe(true);

    const on = room(500);
    for (let ms = 516; ms <= 700; ms += 16) tick(on, ms);
    tick(on, 5000); // khựng 4,3 giây (thang máy đã lên tới đỉnh)
    for (let ms = 5016; ms <= 5400; ms += 16) tick(on, ms);
    expect(sim.body!.y + BODY.h).toBeCloseTo((lift.y + lift.dy) * TILE, 0);
    expect(sim.body!.grounded).toBe(true);
  });
});
