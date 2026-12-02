import { useMemo, useState } from 'react';
import { Fab } from '../components/Fab';
import { Icon } from '../components/Icon';
import { NoteSheet } from '../components/NoteSheet';
import { addDays, fmtDayW, fmtYM, fmtYMD, todayStr, yearsAgo } from '../date';
import { getLocal, setLocal } from '../local';
import { href } from '../router';
import { partnerOf, PERSON_NAME } from '../people';
import { useSession } from '../session';
import { useStore } from '../store';
import type { Note, Person } from '../types';

type Who = 'all' | 'me' | 'partner';
const WHO_KEY = 'futari.notes.who';
const PICK_KEY = 'futari.notes.showPick';

// 新しい日付が上。同じ日は書いた順
const sortNotes = (ns: Note[]) =>
  [...ns].sort((a, b) => b.date.localeCompare(a.date) || a.created_at.localeCompare(b.created_at));

export function Notes() {
  const { me } = useSession();
  const { data } = useStore();
  const [editing, setEditing] = useState<Note | 'new' | null>(null);
  const [query, setQuery] = useState('');
  const [who, setWhoState] = useState<Who>(() => getLocal<Who>(WHO_KEY, 'all'));
  const setWho = (w: Who) => {
    setWhoState(w);
    setLocal(WHO_KEY, w);
  };
  const [seed, setSeed] = useState(() => Math.random());
  // あの日のメモを出すかどうか（この端末に記憶）
  const [showPick, setShowPickState] = useState(() => getLocal(PICK_KEY, true));
  const setShowPick = (v: boolean) => {
    setShowPickState(v);
    setLocal(PICK_KEY, v);
  };

  const today = todayStr();
  const all = data!.notes;
  const hasPartnerNotes = all.some((n) => n.author !== me);
  const author: Person | null = !hasPartnerNotes || who === 'all' ? null : who === 'me' ? me : partnerOf(me);
  const byWho = useMemo(() => all.filter((n) => !author || n.author === author), [all, author]);
  const q = query.trim().toLowerCase();
  const shown = sortNotes(q ? byWho.filter((n) => n.body.toLowerCase().includes(q)) : byWho);

  // ふりかえり：○年前の今日のメモがあればそれ、なければ1週間より前のメモから1つ
  const pick = useMemo(() => {
    for (let y = 1; y <= 10; y++) {
      const hit = byWho.find((n) => n.date === yearsAgo(today, y));
      if (hit) return { label: `${y}年前の今日`, note: hit, more: false };
    }
    const old = byWho.filter((n) => n.date <= addDays(today, -7));
    if (!old.length) return null;
    return { label: 'あの日のメモ', note: old[Math.floor(seed * old.length)], more: old.length > 1 };
  }, [byWho, today, seed]);

  // 月ごとにまとめる
  const months: { ym: string; notes: Note[] }[] = [];
  for (const n of shown) {
    const ym = n.date.slice(0, 7);
    if (months.at(-1)?.ym !== ym) months.push({ ym, notes: [] });
    months.at(-1)!.notes.push(n);
  }
  const days = new Set(byWho.map((n) => n.date)).size;

  return (
    <>
      <header className="page-head">
        <a href={href({ name: 'home' })} className="icon-btn" aria-label="ホームに戻る">
          <Icon name="back" />
        </a>
        <div className="grow">
          <h1>日々のメモ</h1>
          <p className="sub">{days ? `${days}日分の記録` : '心に残った言葉を残しておく場所'}</p>
        </div>
      </header>

      {all.length > 0 && (
        <label className="search">
          <Icon name="search" size={20} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ことばで探す"
            aria-label="メモを検索" enterKeyHint="search" />
        </label>
      )}

      {hasPartnerNotes && (
        <div className="chips" role="radiogroup" aria-label="書いた人で絞り込み">
          {(['all', 'me', 'partner'] as Who[]).map((w) => (
            <button key={w} type="button" role="radio" aria-checked={who === w}
              className={'chip' + (who === w ? ' on' : '')} onClick={() => setWho(w)}>
              {w === 'all' ? 'すべて' : w === 'me' ? '自分' : PERSON_NAME[partnerOf(me)]}
            </button>
          ))}
        </div>
      )}

      {!q && pick && !showPick && (
        <button type="button" className="link-btn pick-show" onClick={() => setShowPick(true)}>
          {pick.label}を表示
        </button>
      )}
      {!q && pick && showPick && (
        <section className="note-pick" aria-label="ふりかえり">
          <div className="note-pick-head">
            <span className="note-pick-label">{pick.label}</span>
            <button type="button" className="note-pick-date" onClick={() => setEditing(pick.note)}>
              {fmtYMD(pick.note.date)}
            </button>
            <button type="button" className="note-pick-hide" onClick={() => setShowPick(false)} aria-label="隠す">
              <Icon name="close" size={18} />
            </button>
          </div>
          <p className="note-body">{pick.note.body}</p>
          {pick.more && (
            <button type="button" className="link-btn" onClick={() => setSeed(Math.random())}>別の日を見る</button>
          )}
        </section>
      )}

      {all.length === 0 && (
        <p className="empty">まだメモがありません。<br />右下の＋から、今日心に残った言葉を書いてみましょう</p>
      )}
      {q && <p className="note search-count">「{query.trim()}」を含むメモ：{shown.length}件</p>}

      {months.map((m) => (
        <section key={m.ym} className="section">
          <h2 className="section-title">{fmtYM(m.ym)}</h2>
          <ul className="note-list">
            {m.notes.map((n) => (
              <li key={n.id}>
                <button type="button" className="note-card" onClick={() => setEditing(n)}>
                  <span className="note-meta">
                    <span className="note-date">{fmtDayW(n.date)}</span>
                    {hasPartnerNotes && (
                      <span className={'pill ' + (n.author === me ? 'who-me' : 'who-partner')}>
                        {n.author === me ? '自分' : PERSON_NAME[n.author]}
                      </span>
                    )}
                  </span>
                  <span className="note-body">{n.body}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Fab label="メモを書く" onClick={() => setEditing('new')} />
      {editing && <NoteSheet note={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  );
}
