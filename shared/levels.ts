// Danh sách màn chơi: 10 dễ, 10 trung bình, 55 khó, 24 siêu khó.
// Màn khó là khó ở cách nghĩ (thứ tự bấm nút, gạt cần, ai đi trước), không phải nhảy khó.
import { EASY } from './levels/easy';
import { EXPERT } from './levels/expert';
import { EXPERT_PLUS } from './levels/expertPlus';
import { HARD } from './levels/hard';
import { HARD_PLUS } from './levels/hardPlus';
import { MEDIUM } from './levels/medium';
import type { Level } from './levelKit';

export * from './levelKit';

export const LEVELS: Level[] = [...EASY, ...MEDIUM, ...HARD, ...HARD_PLUS, ...EXPERT, ...EXPERT_PLUS];
