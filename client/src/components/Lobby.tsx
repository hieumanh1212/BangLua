import { useEffect, useState } from 'react';
import { LEVELS, TIER_INFO, type Tier } from '../../../shared/levels';
import { HEROES, type Hero, type PlayerView, type RoomView } from '../../../shared/protocol';
import { inviteLink } from '../lib/config';
import { HERO_NAME, allPortraitUrls } from '../lib/sprites';
import { HeroPortrait } from './HeroPortrait';
import { Stars } from './Overlays';

interface Props {
  room: RoomView;
  you: string | null;
  onStart: (level: number) => void;
  onSwap: () => void;
  onPick: (hero: Hero, skin: number) => void;
}

const ELEMENT_LABEL: Record<Hero, string> = { dudu: '🔥 Lửa', bubu: '❄️ Băng' };

function InviteBox({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const link = inviteLink(code);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      prompt('Sao chép link này gửi cho bạn:', link);
    }
  };
  return (
    <div className="invite">
      <div className="invite-title">📨 Rủ bạn vào chơi cùng</div>
      <div className="invite-row">
        <input readOnly value={link} onFocus={(e) => e.target.select()} />
        <button className="btn primary" onClick={copy}>{copied ? '✔ Đã chép' : '📋 Chép link'}</button>
      </div>
      <div className="muted small">hoặc đọc mã phòng: <b className="code">{code}</b></div>
    </div>
  );
}

function Team({ room, you, isHost, onSwap }: { room: RoomView; you: string | null; isHost: boolean; onSwap: () => void }) {
  return (
    <div className="team">
      {(['dudu', 'bubu'] as Hero[]).map((hero) => {
        const p = room.players.find((x) => x.hero === hero);
        return (
          <div key={hero} className={`team-slot slot-${hero} ${p ? '' : 'empty'}`}>
            <HeroPortrait hero={hero} skin={p?.skin ?? 0} />
            <b>{HERO_NAME[hero]} <small>{ELEMENT_LABEL[hero]}</small></b>
            <span className="muted small">{p ? `${p.name}${p.id === you ? ' (bạn)' : ''}` : 'đang chờ…'}</span>
          </div>
        );
      })}
      {isHost && room.players.length === 2 && (
        <button className="btn small swap-btn" onClick={onSwap} title="Đổi nhân vật cho nhau">⇄</button>
      )}
    </div>
  );
}

function useHeroUrls(hero: Hero): string[] {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    void allPortraitUrls(hero).then((u) => alive && setUrls(u));
    return () => {
      alive = false;
    };
  }, [hero]);
  return urls;
}

interface HeroSkinsProps {
  hero: Hero;
  me: PlayerView;
  owner: PlayerView | undefined;
  onPick: (hero: Hero, skin: number) => void;
}

/** Ảnh của 1 nhân vật. Nhân vật người kia đang giữ thì bị khoá. */
function HeroSkins({ hero, me, owner, onPick }: HeroSkinsProps) {
  const urls = useHeroUrls(hero);
  const lockedBy = owner && owner.id !== me.id ? owner : null;
  const count = Math.max(1, urls.length);
  const selected = me.hero === hero ? me.skin % count : -1;
  return (
    <div className={`skin-row ${lockedBy ? 'locked' : ''}`}>
      <div className="skin-head">
        <b>{HERO_NAME[hero]} · {ELEMENT_LABEL[hero]}</b>
        {lockedBy && <small className="muted">🔒 {lockedBy.name} đã chọn</small>}
      </div>
      <div className="skin-grid">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            className={`skin ${i === selected ? 'active' : ''}`}
            disabled={!!lockedBy}
            onClick={() => onPick(hero, i)}
            title={`${HERO_NAME[hero]} ${i + 1}`}
          >
            {urls[i] ? <img src={urls[i]} alt={`${HERO_NAME[hero]} ${i + 1}`} /> : <HeroPortrait hero={hero} small />}
          </button>
        ))}
      </div>
    </div>
  );
}

function SkinPicker({ room, you, onPick }: { room: RoomView; you: string | null; onPick: HeroSkinsProps['onPick'] }) {
  const me = room.players.find((p) => p.id === you);
  if (!me) return null;
  return (
    <div className="skin-picker">
      <div className="invite-title">🎨 Chọn nhân vật của bạn</div>
      {HEROES.map((hero) => (
        <HeroSkins key={hero} hero={hero} me={me} owner={room.players.find((p) => p.hero === hero)} onPick={onPick} />
      ))}
    </div>
  );
}

/** Nhóm có hơn chừng này màn thì thu gọn */
const COLLAPSE_AT = 10;

interface LevelPickerProps {
  room: RoomView;
  isHost: boolean;
  level: number;
  onLevel: (n: number) => void;
}

const TIERS = Object.keys(TIER_INFO) as Tier[];

function TierGroup({ tier, room, isHost, level, onLevel }: LevelPickerProps & { tier: Tier }) {
  const info = TIER_INFO[tier];
  const levels = LEVELS.map((l, i) => ({ l, i })).filter(({ l }) => l.tier === tier);
  const [open, setOpen] = useState(false);
  // Nhóm nhiều màn: chỉ hiện vài màn đầu, trừ khi đã mở ra hoặc màn đang chọn nằm ở phần ẩn
  const long = levels.length > COLLAPSE_AT;
  const hiddenActive = levels.slice(COLLAPSE_AT).some(({ i }) => i === level);
  const shown = !long || open || hiddenActive ? levels : levels.slice(0, COLLAPSE_AT);
  return (
    <div className={`tier-group tier-${tier}`}>
      <div className="tier-title">{info.emoji} {info.label} <small className="muted">({levels.length} màn)</small></div>
      <div className="level-grid">
        {shown.map(({ l, i }) => (
          <button
            key={l.name}
            className={`level-card ${i === level ? 'active' : ''}`}
            disabled={!isHost}
            onClick={() => onLevel(i)}
          >
            <b>{i + 1}</b>
            <small>{l.name}</small>
            <Stars n={room.best[i] ?? 0} />
          </button>
        ))}
      </div>
      {long && !hiddenActive && (
        <button className="btn-more" onClick={() => setOpen(!open)}>
          {open ? 'Thu gọn ▲' : `Xem thêm ${levels.length - COLLAPSE_AT} màn ▼`}
        </button>
      )}
    </div>
  );
}

function LevelPicker(props: LevelPickerProps) {
  return (
    <div className="level-picker">
      <div className="invite-title">🗺️ Chọn màn {props.isHost ? '' : <small className="muted">(chủ phòng chọn)</small>}</div>
      {TIERS.map((t) => <TierGroup key={t} tier={t} {...props} />)}
    </div>
  );
}

function Rules() {
  return (
    <ul className="rules">
      <li><b>Dudu 🔥</b> lội được dung nham, <b>Bubu ❄️</b> lội được nước băng. Rơi nhầm hồ hoặc vào <b>hồ độc xanh</b> là cả hai phải chơi lại!</li>
      <li>Đứng lên <b>nút bấm</b> để mở cửa / chạy thang máy cho bạn. Chạy qua <b>cần gạt</b> sang phải để bật, sang trái để tắt.</li>
      <li>Nhặt ngọc cùng màu với mình. Cả hai cùng đứng ở <b>cửa của mình</b> là qua màn.</li>
      <li>⭐ qua màn · ⭐ nhặt hết ngọc · ⭐ về đích kịp giờ.</li>
      <li>Điều khiển: <kbd>←</kbd> <kbd>→</kbd> chạy, <kbd>↑</kbd> / <kbd>Space</kbd> nhảy. Điện thoại có nút bấm trên màn hình.</li>
    </ul>
  );
}

export function Lobby({ room, you, onStart, onSwap, onPick }: Props) {
  const isHost = you === room.hostId;
  const ready = room.players.length === 2 && room.players.every((p) => p.connected);
  const host = room.players.find((p) => p.id === room.hostId);
  const [chosen, setLevel] = useState(room.level);
  return (
    <section className="panel lobby">
      <h2>⛺ Phòng chờ</h2>
      {!ready && <InviteBox code={room.code} />}
      <Team room={room} you={you} isHost={isHost} onSwap={onSwap} />
      <SkinPicker room={room} you={you} onPick={onPick} />
      <LevelPicker room={room} isHost={isHost} level={chosen} onLevel={setLevel} />
      <Rules />
      {isHost ? (
        <button className="btn primary big" disabled={!ready} onClick={() => onStart(chosen)}>
          {ready ? `▶ Chơi màn ${chosen + 1}!` : 'Chờ đủ 2 người…'}
        </button>
      ) : (
        <p className="muted center">Chờ {host?.name ?? 'chủ phòng'} bấm bắt đầu… 🥁</p>
      )}
    </section>
  );
}
