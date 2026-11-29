import { useState } from 'react';
import { fmtLong, todayStr } from '../date';
import { useSession } from '../session';
import { useStore } from '../store';
import type { Note } from '../types';
import { Sheet } from './Sheet';

// note があれば編集、なければ新規
export function NoteSheet({ note, onClose }: { note?: Note; onClose(): void }) {
  const { me } = useSession();
  const { saveNote, deleteNote } = useStore();
  const [date, setDate] = useState(note?.date ?? todayStr());
  const [body, setBody] = useState(note?.body ?? '');
  const canSave = !!body.trim() && !!date;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    const now = new Date().toISOString();
    saveNote({
      id: note?.id ?? crypto.randomUUID(),
      author: note?.author ?? me,
      date,
      body: body.replace(/\s+$/, ''),
      created_at: note?.created_at ?? now,
      updated_at: now,
    });
    onClose();
  };

  const remove = () => {
    if (!note || !confirm('このメモを削除しますか？')) return;
    deleteNote(note.id);
    onClose();
  };

  return (
    <Sheet title={note ? 'メモを編集' : 'メモを書く'} onClose={onClose}>
      <form onSubmit={save} className="form">
        <label className="field">
          <span>日付 {date && <em className="field-note">{fmtLong(date)}</em>}</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label className="field">
          <span>心に残った言葉・気づき</span>
          <textarea className="note-input" value={body} onChange={(e) => setBody(e.target.value)} rows={8}
            maxLength={5000} autoFocus={!note} placeholder="例：考えたようにはならない、行ったようになる" />
        </label>
        <div className="form-actions">
          {note && <button type="button" className="btn danger" onClick={remove}>削除</button>}
          <button type="submit" className="btn primary" disabled={!canSave}>{note ? '保存' : '残す'}</button>
        </div>
      </form>
    </Sheet>
  );
}
