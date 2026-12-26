import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SoundSection } from '../components/Device';
import { Icon } from '../components/Icon';
import { TabBar } from '../components/Layout';
import { RequireUser } from '../components/RequireUser';
import { Section } from '../components/Section';
import { longDate, money } from '../domain/format';
import type { User } from '../domain/types';
import { noticesFor, waitingForMe } from '../state/select';
import { useStore } from '../state/store';

export const AlertsPage = () => <RequireUser>{(me) => <Alerts me={me} />}</RequireUser>;

function Alerts({ me }: { me: User }) {
  const { state, markRead } = useStore();
  useEffect(() => markRead, [markRead]);
  const waiting = waitingForMe(state, me);
  const seen = state.readAt[me.uid] ?? me.acceptedAt;
  const mine = noticesFor(state, me);
  const groups = state.projects
    .map((p) => ({ p, list: mine.filter((n) => n.projectId === p.id).reverse() }))
    .filter((g) => g.list.length > 0);
  return (
    <>
      <main className="page">
        <h1 className="title">แจ้งเตือน</h1>
        <Section title="เรื่องที่รอคุณตอบ">
          {waiting.length === 0 && <p className="answer">ไม่มีเรื่องที่ต้องตอบ</p>}
          {waiting.map((r) => (
            <div key={r.id} className="todo">
              <p>มูลนิธิขอใช้เงิน <b>{money(r.amount)} บาท</b></p>
              <p>ตอบได้ถึงวันที่ {longDate(r.closesAt)}</p>
              <Link className="btn gold wide" to={`/request/${r.id}`}>อ่านและโหวต</Link>
            </div>
          ))}
        </Section>
        <Section title="สิ่งที่เกิดขึ้นแล้ว" hint="เรื่องล่าสุดอยู่บนสุด">
          {groups.length === 0 && <p className="answer">ยังไม่มีเรื่องใหม่ เมื่อคุณร่วมบุญ แอปจะแจ้งทุกขั้นที่นี่</p>}
          {groups.map(({ p, list }) => (
            <div key={p.id}>
              <h3>{p.title}</h3>
              <ol className="timeline">
                {list.map((n) => (
                  <li key={n.id}>
                    <span className="dot"><Icon name={n.icon} size={24} /></span>
                    <div><b>{n.title}</b>{n.at > seen && <em>ใหม่</em>}<p>{n.detail}</p><p className="muted">{longDate(n.at)}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </Section>
        <SoundSection />
      </main>
      <TabBar />
    </>
  );
}
