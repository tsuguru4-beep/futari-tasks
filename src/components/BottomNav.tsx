import { href, type Route } from '../router';
import { Icon, type IconName } from './Icon';

const TABS: { to: Route; icon: IconName; label: string; match: Route['name'][] }[] = [
  { to: { name: 'home' }, icon: 'home', label: 'ホーム', match: ['home', 'review'] },
  { to: { name: 'projects' }, icon: 'folder', label: 'プロジェクト', match: ['projects', 'project'] },
  { to: { name: 'notes' }, icon: 'book', label: 'メモ', match: ['notes'] },
];

export function BottomNav({ route }: { route: Route }) {
  return (
    <nav className="bottom-nav">
      {TABS.map((t) => {
        const on = t.match.includes(route.name);
        return (
          <a key={t.label} href={href(t.to)} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
