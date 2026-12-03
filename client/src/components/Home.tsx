import { useState } from 'react';
import { LIMITS, ROOM_CODE_RE } from '../../../shared/protocol';
import { newRoomCode } from '../lib/identity';
import { HeroPortrait } from './HeroPortrait';

interface Props {
  name: string;
  invitedCode: string | null;
  onEnter: (name: string, code: string, create: boolean) => void;
}

export function Home({ name: savedName, invitedCode, onEnter }: Props) {
  const [name, setName] = useState(savedName);
  const [code, setCode] = useState(invitedCode ?? '');
  const [err, setErr] = useState('');

  const go = (create: boolean) => {
    const n = name.trim();
    if (!n) return setErr('Nhập tên đã nào 🙈');
    const c = create ? newRoomCode() : code.trim().toUpperCase();
    if (!create && !ROOM_CODE_RE.test(c)) return setErr('Mã phòng không hợp lệ.');
    onEnter(n, c, create);
  };

  return (
    <div className="center-screen home">
      <div className="card home-card">
        <div className="home-heroes">
          <HeroPortrait hero="dudu" />
          <span className="logo-big wobble">🔥❄️</span>
          <HeroPortrait hero="bubu" />
        </div>
        <h1 className="title">Băng và Lửa</h1>
        <p className="tagline">
          Dudu 🔥 & Bubu ❄️ phiêu lưu trong hang pha lê · 2 người chơi online
          <br />
          <small>Giúp nhau bấm nút, gạt cần, nhặt ngọc và cùng về đích nha 💕</small>
        </p>

        <input
          className="name-input"
          placeholder="Tên của bạn"
          value={name}
          maxLength={LIMITS.nameLength}
          onChange={(e) => { setName(e.target.value); setErr(''); }}
          onKeyDown={(e) => e.key === 'Enter' && go(!invitedCode)}
          autoFocus
        />

        {invitedCode ? (
          <>
            <button className="btn primary big" onClick={() => go(false)}>🚪 Vào phòng {invitedCode}</button>
            <button className="btn link" onClick={() => go(true)}>hoặc tạo phòng mới</button>
          </>
        ) : (
          <>
            <button className="btn primary big" onClick={() => go(true)}>✨ Tạo phòng</button>
            <div className="divider"><span>hoặc vào phòng bạn bè</span></div>
            <form className="join-row" onSubmit={(e) => { e.preventDefault(); go(false); }}>
              <input
                placeholder="Mã phòng"
                value={code}
                maxLength={8}
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr(''); }}
              />
              <button className="btn" type="submit">Vào</button>
            </form>
          </>
        )}
        {err && <p className="error">{err}</p>}
      </div>
      <footer className="muted small">Làm cho vui, rơi hồ đừng giận nhau nha ❤️</footer>
    </div>
  );
}
