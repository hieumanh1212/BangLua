import { LEVELS, TIER_INFO } from '../../../shared/levels';
import type { RoomView } from '../../../shared/protocol';
import { HERO_NAME } from '../lib/sprites';
import { formatTime } from './Hud';

const CAUSE: Record<string, string> = {
  L: 'rơi vào dung nham 🔥',
  I: 'rơi vào nước băng ❄️',
  G: 'rơi vào hồ độc 🟢',
};

export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  return (
    <span className="stars" aria-label={`${n} sao`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? 'star on' : 'star'}>★</span>
      ))}
    </span>
  );
}

export function IntroOverlay({ room, touch }: { room: RoomView; touch: boolean }) {
  const level = LEVELS[room.level];
  return (
    <div className="overlay">
      <div className="overlay-card pop-in">
        <div className="overlay-big">Màn {room.level + 1}: {level.name}</div>
        <p className={`tier-badge tier-${level.tier}`}>{TIER_INFO[level.tier].emoji} {TIER_INFO[level.tier].label}</p>
        <p>Dudu 🔥 đi qua dung nham · Bubu ❄️ đi qua nước băng · hồ xanh độc thì cả hai né!</p>
        <p className="muted small">
          {touch ? '◀ ▶ để chạy · ⤒ để nhảy · 🔍 phóng to / 🗺️ xem cả bản đồ' : '← → hoặc A D để chạy · ↑ / W / Space để nhảy · 🔍 phóng to'}
        </p>
      </div>
    </div>
  );
}

export function DeadOverlay({ room }: { room: RoomView }) {
  const p = room.players.find((x) => x.id === room.dead?.id);
  const who = p ? `${HERO_NAME[p.hero]} (${p.name})` : 'Ai đó';
  return (
    <div className="overlay">
      <div className="overlay-card pop-in">
        <div className="overlay-big">💥 Ối!</div>
        <p>{who} {CAUSE[room.dead?.cause ?? ''] ?? 'gặp nạn'}</p>
        <p className="muted small">Chơi lại màn này nào…</p>
      </div>
    </div>
  );
}

export function ClearedOverlay({ room }: { room: RoomView }) {
  const r = room.result;
  if (!r) return null;
  const last = room.level >= LEVELS.length - 1;
  return (
    <div className="overlay">
      <div className="overlay-card pop-in">
        <div className="overlay-big">🎉 Qua màn!</div>
        <Stars n={r.stars} />
        <ul className="result-list">
          <li><span>💎 Ngọc</span><b>{r.gems}/{r.totalGems}</b></li>
          <li><span>⏱ Thời gian</span><b>{formatTime(r.timeMs)} / {formatTime(LEVELS[room.level].par * 1000)}</b></li>
        </ul>
        <p className="muted small">{last ? 'Đây là màn cuối rồi!' : 'Sắp sang màn tiếp theo…'}</p>
      </div>
    </div>
  );
}
