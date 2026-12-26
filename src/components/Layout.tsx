import { Link, NavLink } from 'react-router-dom';
import { refundsFor, tasksFor, unread } from '../state/select';
import { useStore } from '../state/store';
import { Icon, type IconName } from './Icon';

export function TopBar({ title, back, onBack }: { title: string; back: string; onBack?: () => void }) {
  return (
    <header className="topbar">
      {onBack ? (
        <button className="backbtn" onClick={onBack}><Icon name="back" />กลับ</button>
      ) : (
        <Link className="backbtn" to={back}><Icon name="back" />กลับ</Link>
      )}
      <h1>{title}</h1>
    </header>
  );
}

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'หน้าแรก', icon: 'home' },
  { to: '/mine', label: 'บุญของฉัน', icon: 'book' },
  { to: '/alerts', label: 'แจ้งเตือน', icon: 'bell' },
];

const TEAM = { to: '/team', label: 'งานของฉัน', icon: 'sign' } as const;

export function TabBar() {
  const { state, me } = useStore();
  const team = me !== null && me.role !== 'donor';
  const tabs = team ? TABS.map((t) => (t.to === '/mine' ? TEAM : t)) : TABS;
  const count: Record<string, number> = { '/alerts': unread(state, me), '/team': tasksFor(state, me).length + refundsFor(state, me).length };
  return (
    <nav className="tabbar" aria-label="เมนูหลัก">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end>
          <span className="pill"><Icon name={t.icon} size={28} />{!!count[t.to] && <em aria-label={`${count[t.to]} เรื่อง`}>{count[t.to]}</em>}</span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function Progress({ value }: { value: number }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="progress" role="progressbar" aria-label="ยอดบริจาคเทียบเป้าหมาย" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${v}%` }} />
    </div>
  );
}
