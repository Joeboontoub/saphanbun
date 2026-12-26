import { Link } from 'react-router-dom';
import { Art, Scene } from '../components/Art';
import { TabBar } from '../components/Layout';
import { RequireUser } from '../components/RequireUser';
import { Icon } from '../components/Icon';
import { Row, Section } from '../components/Section';
import * as flow from '../domain/flow';
import { longDate, money } from '../domain/format';
import type { User } from '../domain/types';
import { useStore } from '../state/store';

export const MinePage = () => <RequireUser>{(me) => <Mine me={me} />}</RequireUser>;

function Mine({ me }: { me: User }) {
  const { state } = useStore();
  const all = state.donations.filter((d) => d.uid === me.uid);
  const gifts = all.filter((d) => !flow.isRefunded(state, d.id));
  const refundOf = (id: string) => state.refunds.filter((x) => x.donationId === id).at(-1)?.status;
  const total = gifts.reduce((a, d) => a + d.amount, 0);
  const mine = state.projects.filter((p) => gifts.some((d) => d.projectId === p.id));
  return (
    <>
      <main className="page">
        <div className="mysum">
          <h1>บุญของฉัน</h1>
          <p>คุณร่วมบุญไปแล้ว</p>
          <strong>{money(total)} บาท</strong>
          <p>ช่วยไป {mine.length} งานบุญ</p>
          <Scene />
        </div>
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
        {all.length > 0 && (
          <Section title="รายการที่คุณโอน" hint="กดที่รายการ ถ้าโอนผิดและอยากขอเงินคืน">
            <ul className="gifts">
              {[...all].reverse().map((d) => {
                const s = refundOf(d.id);
                return (
                  <li key={d.id}>
                    <Link to={`/refund/${d.id}`} aria-label={`รายการ ${d.id} ${money(d.amount)} บาท ดูรายละเอียดหรือขอเงินคืน`}>
                      <span><b>{money(d.amount)} บาท</b>{state.projects.find((p) => p.id === d.projectId)?.title}<small>{longDate(d.at)}</small>
                        {s === 'paid' ? <em>คืนเงินแล้ว</em> : (s === 'approving' || s === 'paying') && <em>กำลังขอเงินคืน</em>}</span>
                      <Icon name="chev" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}
        <Link className="who" to="/me"><Icon name="user" size={28} /><span>แก้ชื่อ เบอร์ หรือดูกุญแจบุญ</span><Icon name="chev" /></Link>
      </main>
      <TabBar />
    </>
  );
}
