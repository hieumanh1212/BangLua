// Công cụ thiết kế màn: DESIGN=1 npx vitest run tests/design.test.ts → in bản đồ + kết quả giải
import { it } from 'vitest';
import { LEVELS } from '../shared/levels';
import { render, solve } from './solver';

it.runIf(process.env.DESIGN)('in các màn', () => {
  const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
  const out: string[] = [];
  LEVELS.forEach((l, i) => {
    if (only && !only.includes(i + 1)) return;
    const t0 = Date.now();
    const r = solve(l);
    out.push(`\n=== ${i + 1}. ${l.name} [${l.tier}] solved=${r.solved} steps=${r.steps} states=${r.states} ${Date.now() - t0}ms`);
    if (process.env.MAP) out.push(render(l));
    if (process.env.PATH_OUT) out.push(...r.path.map((x, j) => `   ${j}. ${x}`));
  });
  process.stdout.write(out.join('\n') + '\n');
});
