import { Link } from 'react-router-dom';
import { Art } from '../components/Art';
import { TabBar } from '../components/Layout';
import { RequireUser } from '../components/RequireUser';
import { Row, Section } from '../components/Section';
import { money } from '../domain/format';
import type { User } from '../domain/types';
import { useStore } from '../state/store';

export const MinePage = () => <RequireUser>{(me) => <Mine me={me} />}</RequireUser>;

function Mine({ me }: { me: User }) {
  const { state } = useStore();
  const gifts = state.donations.filter((d) => d.uid === me.uid);
  const total = gifts.reduce((a, d) => a + d.amount, 0);
  const mine = state.projects.filter((p) => gifts.some((d) => d.projectId === p.id));
  return (
    <>
      <main className="page">
        <h1 className="title">บุญของฉัน</h1>
        <Section title="คุณร่วมบุญไปแล้วเท่าไร">
          <div className="ask"><span>รวมทั้งหมด</span><strong>{money(total)} บาท</strong></div>
        </Section>
        <Section title="งานบุญที่คุณช่วย">
          {mine.length === 0 && <><p className="answer">คุณยังไม่ได้ร่วมบุญ</p><Link className="btn gold wide" to="/">เลือกงานบุญ</Link></>}
          {mine.map((p) => (
            <article key={p.id} className="card">
              <div className="cover short"><Art name={p.art} /></div>
              <div className="cardbody">
                <h3>{p.title}</h3>
                <dl className="plain">
                  <Row label="คุณร่วมบุญ" value={`${money(gifts.filter((d) => d.projectId === p.id).reduce((a, d) => a + d.amount, 0))} บาท`} strong />
                  <Row label="วิธีตัดสินใจ" value={state.consent[me.uid]?.[p.id] === 'plan' ? 'ยินยอมตามแผน' : 'โหวตเองทุกครั้ง'} />
                </dl>
                <Link className="btn navy wide" to={`/project/${p.id}`} aria-label={`ดูว่าเงินไปไหน ${p.title}`}>ดูว่าเงินไปไหน</Link>
              </div>
            </article>
          ))}
        </Section>
      </main>
      <TabBar />
    </>
  );
}
