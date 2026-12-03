import { LEVELS } from '../../../shared/levels';
import type { RoomView } from '../../../shared/protocol';
import { HeroPortrait } from './HeroPortrait';
import { Stars } from './Overlays';

interface Props {
  room: RoomView;
  you: string | null;
  onRestart: (level: number) => void;
  onLobby: () => void;
}

export function GameOver({ room, you, onRestart, onLobby }: Props) {
  const isHost = you === room.hostId;
  const total = room.best.reduce((a, b) => a + b, 0);
  return (
    <section className="panel game-over">
      <h2>🏆 Hai bạn đã phá đảo hang pha lê!</h2>
      <div className="home-heroes">
        {room.players.map((p) => <HeroPortrait key={p.id} hero={p.hero} skin={p.skin} />)}
      </div>
      <p>Tổng cộng <b>{total}</b> / {LEVELS.length * 3} ⭐</p>
      <ul className="result-list">
        {LEVELS.map((l, i) => (
          <li key={l.name}><span>{i + 1}. {l.name}</span><Stars n={room.best[i] ?? 0} /></li>
        ))}
      </ul>
      {isHost ? (
        <div className="row-buttons">
          <button className="btn primary big" onClick={() => onRestart(0)}>🔁 Chơi lại từ đầu</button>
          <button className="btn big" onClick={onLobby}>🗺️ Chọn màn khác</button>
        </div>
      ) : (
        <p className="muted">Chờ chủ phòng chọn tiếp… 🥁</p>
      )}
    </section>
  );
}
