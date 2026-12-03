import { useEffect, useMemo, useState } from 'react';
import { REACTIONS, type Phase, type RoomView } from '../../../shared/protocol';
import { Input, useKeyboard } from '../lib/input';
import { useScreenMode, useWakeLock, type ScreenMode } from '../lib/screen';
import { isMuted, setMuted } from '../lib/sfx';
import { useGame, type GameActions, type GameState } from '../lib/useGame';
import { LocalSim } from '../lib/world';
import { Field } from './Field';
import { GameOver } from './GameOver';
import { Hud } from './Hud';
import { Lobby } from './Lobby';
import { ClearedOverlay, DeadOverlay, IntroOverlay } from './Overlays';
import { DPad, JumpButton } from './TouchPad';

interface Props {
  code: string;
  create: boolean;
  name: string;
  onLeave: () => void;
}

const PLAY_PHASES: Phase[] = ['intro', 'play', 'dead', 'cleared'];

function Message({ children, onLeave, label }: { children: React.ReactNode; onLeave: () => void; label: string }) {
  return (
    <div className="center-screen">
      <div className="card">
        {children}
        <button className="btn primary" onClick={onLeave}>{label}</button>
      </div>
    </div>
  );
}

function MuteButton() {
  const [muted, setMutedState] = useState(isMuted());
  const toggle = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };
  return (
    <button className="icon-btn" onClick={toggle} title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}>
      {muted ? '🔇' : '🔊'}
    </button>
  );
}

function LeaveButton({ onLeave }: { onLeave: () => void }) {
  return (
    <button className="icon-btn" onClick={() => confirm('Rời khỏi phòng?') && onLeave()} title="Rời phòng">🚪</button>
  );
}

function RotateButton({ screen }: { screen: ScreenMode }) {
  if (!screen.touch) return null;
  return (
    <button className={`btn small rotate-btn ${screen.landscapeOn ? '' : 'primary'}`} onClick={screen.toggleLandscape}>
      {screen.landscapeOn ? '↩️ Màn dọc' : '🔄 Xoay ngang'}
    </button>
  );
}

function Topbar({ room, screen, onLeave }: { room: RoomView; screen: ScreenMode; onLeave: () => void }) {
  return (
    <header className="topbar">
      <button className="logo" onClick={() => confirm('Rời khỏi phòng?') && onLeave()} title="Rời phòng">
        🔥❄️ <span>Băng và Lửa</span>
      </button>
      <RotateButton screen={screen} />
      <div className="room-code" title="Mã phòng">#{room.code}</div>
      <MuteButton />
    </header>
  );
}

/** Thông báo nhỏ (ai vào/ra phòng), tự ẩn */
function Toast({ notice }: { notice: GameState['notice'] }) {
  const [shown, setShown] = useState(notice);
  useEffect(() => {
    setShown(notice);
    const t = setTimeout(() => setShown(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);
  return shown ? <div key={shown.id} className="toast">{shown.text}</div> : null;
}

interface ToolsProps {
  room: RoomView;
  you: string | null;
  actions: GameActions;
  screen: ScreenMode;
  onLeave: () => void;
}

const ZOOM_KEY = 'bang-lua:zoom';

/** Phóng to theo nhân vật: điện thoại mặc định bật, nhớ lựa chọn lần trước */
function useZoom(touch: boolean): [boolean, () => void] {
  const [zoomed, setZoomed] = useState(() => {
    try {
      const saved = localStorage.getItem(ZOOM_KEY);
      return saved === null ? touch : saved === '1';
    } catch {
      return touch;
    }
  });
  const toggle = () => {
    setZoomed(!zoomed);
    try {
      localStorage.setItem(ZOOM_KEY, zoomed ? '0' : '1');
    } catch {
      /* bỏ qua */
    }
  };
  return [zoomed, toggle];
}

function ZoomButton({ zoomed, onToggle }: { zoomed: boolean; onToggle: () => void }) {
  return (
    <button className={`icon-btn ${zoomed ? 'on' : ''}`} onClick={onToggle} title={zoomed ? 'Xem cả bản đồ' : 'Phóng to theo nhân vật'}>
      {zoomed ? '🗺️' : '🔍'}
    </button>
  );
}

function ReactBar({ actions, onPick }: { actions: GameActions; onPick?: () => void }) {
  return (
    <div className="react-bar">
      {REACTIONS.map((e) => (
        <button key={e} className="react-btn" onClick={() => { actions.react(e); onPick?.(); }}>{e}</button>
      ))}
    </div>
  );
}

/** Nút 😀 mở bảng emoji (điện thoại: đỡ chiếm chỗ) */
function EmojiMenu({ actions }: { actions: GameActions }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="emoji-menu">
      <button className={`icon-btn ${open ? 'on' : ''}`} onClick={() => setOpen(!open)} title="Thả emoji">😀</button>
      {open && <ReactBar actions={actions} onPick={() => setOpen(false)} />}
    </div>
  );
}

function LobbyButton({ room, you, actions }: Pick<ToolsProps, 'room' | 'you' | 'actions'>) {
  if (you !== room.hostId) return null;
  const toLobby = () => confirm('Về phòng chờ để chọn màn khác?') && actions.toLobby();
  return <button className="icon-btn" onClick={toLobby} title="Về phòng chờ, chọn màn khác">🏠</button>;
}

function RestartButton({ room, actions }: Pick<ToolsProps, 'room' | 'actions'>) {
  if (room.phase !== 'play') return null;
  const restart = () => confirm('Chơi lại màn này từ đầu? (cả hai cùng về chỗ xuất phát)') && actions.restart();
  return <button className="icon-btn" onClick={restart} title="Chơi lại màn này">🔄</button>;
}

function PhaseOverlay({ room, touch }: { room: RoomView; touch: boolean }) {
  switch (room.phase) {
    case 'intro':
      return <IntroOverlay room={room} touch={touch} />;
    case 'dead':
      return <DeadOverlay room={room} />;
    case 'cleared':
      return <ClearedOverlay room={room} />;
    default:
      return null;
  }
}

type GameHook = ReturnType<typeof useGame>;

interface PlayProps extends ToolsProps {
  game: GameHook;
  input: Input;
  sim: LocalSim;
}

interface MapProps extends PlayProps {
  zoomed: boolean;
}

function GameMap({ game, input, sim, room, actions, screen, zoomed }: MapProps) {
  return (
    <Field stateRef={game.stateRef} live={game.live} input={input} send={actions.send} sim={sim} zoomed={zoomed}>
      <Hud room={room} offset={game.state.offset} />
      <PhaseOverlay room={room} touch={screen.touch} />
    </Field>
  );
}

/** Điện thoại nằm ngang: ◀ ▶ bên trái bản đồ, nút nhảy + công cụ bên phải → không che bản đồ */
function LandscapePlay(props: PlayProps) {
  const [zoomed, toggleZoom] = useZoom(true);
  const { input, actions, screen, onLeave } = props;
  return (
    <div className="play touch landscape">
      <div className="pad-side left">
        <div className="side-tools">
          <LeaveButton onLeave={onLeave} />
          <MuteButton />
          <LobbyButton {...props} />
          <RestartButton {...props} />
        </div>
        <DPad input={input} />
      </div>
      <GameMap {...props} zoomed={zoomed} />
      <div className="pad-side right">
        <div className="side-tools">
          <ZoomButton zoomed={zoomed} onToggle={toggleZoom} />
          <EmojiMenu actions={actions} />
          <RotateButton screen={screen} />
        </div>
        <JumpButton input={input} />
      </div>
    </div>
  );
}

/** Điện thoại cầm dọc: nút điều khiển dưới bản đồ */
function PortraitPlay(props: PlayProps) {
  const [zoomed, toggleZoom] = useZoom(true);
  return (
    <div className="play touch portrait">
      <GameMap {...props} zoomed={zoomed} />
      <div className="touchpad">
        <DPad input={props.input} />
        <div className="mid-tools">
          <ZoomButton zoomed={zoomed} onToggle={toggleZoom} />
          <EmojiMenu actions={props.actions} />
          <RestartButton {...props} />
          <LobbyButton {...props} />
        </div>
        <JumpButton input={props.input} />
      </div>
    </div>
  );
}

function DesktopPlay(props: PlayProps) {
  const [zoomed, toggleZoom] = useZoom(false);
  return (
    <div className="play">
      <GameMap {...props} zoomed={zoomed} />
      <div className="tools">
        <ReactBar actions={props.actions} />
        <ZoomButton zoomed={zoomed} onToggle={toggleZoom} />
        <RestartButton {...props} />
        <LobbyButton {...props} />
      </div>
    </div>
  );
}

function Play(props: PlayProps) {
  if (!props.screen.touch) return <DesktopPlay {...props} />;
  return props.screen.compact ? <LandscapePlay {...props} /> : <PortraitPlay {...props} />;
}

export function GameScreen({ code, create, name, onLeave }: Props) {
  const game = useGame(code, create, name);
  const { state, actions } = game;
  const { room, status, error } = state;
  const screen = useScreenMode();
  const input = useMemo(() => new Input(), []);
  const sim = useMemo(() => new LocalSim(), []);
  const playing = !!room && PLAY_PHASES.includes(room.phase);
  useKeyboard(input);
  // Xoay màn hình đổi bố cục: ngón tay đang giữ nút có thể không kịp nhả → xoá hết phím đang giữ
  useEffect(() => input.clear(), [input, screen.compact]);
  useWakeLock(playing);

  if (error) {
    return <Message onLeave={onLeave} label="Về trang chủ"><h2>😵 {error}</h2></Message>;
  }
  if (!room) {
    const text = status === 'reconnecting' ? 'Không kết nối được tới server, đang thử lại…' : 'Đang vào phòng…';
    return <Message onLeave={onLeave} label="Hủy"><div className="spinner" /><p>{text}</p></Message>;
  }

  const cls = ['game', playing && 'playing', screen.compact && 'compact'].filter(Boolean).join(' ');
  return (
    <div className={cls}>
      {!(playing && screen.compact) && <Topbar room={room} screen={screen} onLeave={onLeave} />}
      {status !== 'open' && <div className="net-banner">Mất kết nối, đang kết nối lại…</div>}
      <main className="stage">
        {room.phase === 'lobby' && (
          <Lobby room={room} you={state.you} onStart={actions.start} onSwap={actions.swap} onPick={actions.pick} />
        )}
        {room.phase === 'gameOver' && (
          <GameOver room={room} you={state.you} onRestart={actions.start} onLobby={actions.toLobby} />
        )}
        {playing && <Play game={game} input={input} sim={sim} room={room} you={state.you} actions={actions} screen={screen} onLeave={onLeave} />}
      </main>
      <Toast notice={state.notice} />
    </div>
  );
}
