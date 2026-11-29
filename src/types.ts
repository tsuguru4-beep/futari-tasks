export type Person = 'husband' | 'wife';
export type Assignee = Person | 'both';

export interface Project {
  id: string;
  name: string;
  emoji: string;
  color: string;
  sort: number;
  created_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  assignee: Assignee;
  due_date: string | null; // YYYY-MM-DD
  memo: string;
  done: boolean;
  done_at: string | null;
  canceled: boolean; // やめた（done も true にして完了欄に並べる）
  created_at: string;
  updated_at: string;
}

// 日々のメモ：ペアの2人で共有。author は書いた人
export interface Note {
  id: string;
  author: Person;
  date: string; // YYYY-MM-DD
  body: string;
  created_at: string;
  updated_at: string;
}

export interface Snapshot {
  projects: Project[];
  tasks: Task[];
  notes: Note[];
}

// 絞り込みは端末ごとに「自分から見て」で持つ
export type Filter = 'all' | 'me' | 'partner' | 'both';
