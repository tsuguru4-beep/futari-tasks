import { useState } from 'react';
import { sb } from '../backend';
import { PAIR_ID_PATTERN, pairEmail } from '../config';
import { getLocal, setLocal } from '../local';
import { PERSON_NAME } from '../people';
import type { Person } from '../types';

// 前回ログインしたペアID（ログアウト後に入れ直さなくてすむように）
const PAIR_KEY = 'futari.pair';

export function Login() {
  const [pair, setPair] = useState(() => getLocal(PAIR_KEY, ''));
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pairId = pair.trim().toLowerCase();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!PAIR_ID_PATTERN.test(pairId)) {
      setError('ペアIDは半角の英小文字・数字で入力してください');
      return;
    }
    setBusy(true);
    setError('');
    const { error } = await sb().auth.signInWithPassword({ email: pairEmail(pairId), password: pass });
    setBusy(false);
    if (error) setError(error.status === 400 ? 'ペアIDか合言葉が違います' : 'つながりませんでした。電波を確認してください');
    else setLocal(PAIR_KEY, pairId);
  };

  return (
    <main className="welcome">
      <img src="icon.svg" alt="" width={72} height={72} />
      <h1>ふたりのタスク</h1>
      <form onSubmit={submit} className="form">
        <label className="field">
          <span>ペアID</span>
          <input value={pair} onChange={(e) => setPair(e.target.value)} autoFocus={!pair}
            autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" />
        </label>
        <label className="field">
          <span>合言葉</span>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoFocus={!!pair}
            autoComplete="current-password" enterKeyHint="go" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn primary" disabled={!pairId || !pass || busy}>{busy ? '確認中…' : 'はじめる'}</button>
      </form>
    </main>
  );
}

export function WhoAmI({ onPick }: { onPick(p: Person): void }) {
  return (
    <main className="welcome">
      <h1>あなたはどちらですか？</h1>
      <p className="sub">この端末に記憶します（あとで設定から変更できます）</p>
      <div className="who-buttons">
        {(['husband', 'wife'] as Person[]).map((p) => (
          <button key={p} type="button" className="btn big" onClick={() => onPick(p)}>{PERSON_NAME[p]}</button>
        ))}
      </div>
    </main>
  );
}
