import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Art, Scene } from '../components/Art';
import { AskCard } from '../components/AskCard';
import { Icon, Logo } from '../components/Icon';
import { Progress, TabBar } from '../components/Layout';
import { MoneyBar } from '../components/Money';
import { Section } from '../components/Section';
import { APP_NAME } from '../config';
import { money } from '../domain/format';
import { totals } from '../domain/ledger';
import { activeRequest, totalsOf, waitingForMe } from '../state/select';
import { useStore } from '../state/store';

export function HomePage() {
  const { state, me, reset } = useStore();
  const [asking, setAsking] = useState(false);
  const waiting = waitingForMe(state, me);
  return (
    <>
      <header className="hero">
        <div className="brand">
          <span className="brandmark"><Logo /></span>
          <h1>{APP_NAME}</h1>
          <Link className="helpbtn" to="/help">วิธีใช้</Link>
        </div>
        <p className="slogan">{me ? <>สวัสดี คุณ{me.name}</> : <>ร่วมบุญแล้ว<br />ตามเงินได้ทุกบาท</>}</p>
        <Scene />
      </header>
      <main className="page lift">
        <div className="panel">
          <MoneyBar {...totals(state.book)} />
          <p className="hint">รวมทุกงานบุญในแอปนี้ (ข้อมูลสมมติ)</p>
        </div>
        {me ? (
          <Link className="who" to="/me"><Icon name="user" size={28} /><span>บัญชีของฉัน</span><Icon name="chev" /></Link>
        ) : (
          <>
            
            <ol className="trio" aria-label="แอปนี้ทำงานอย่างไร">
              <li><span><Icon name="heart" size={30} /></span>ร่วมบุญ</li>
              <li><span><Icon name="vote" size={30} /></span>โหวต</li>
              <li><span><Icon name="paper" size={30} /></span>ดูใบเสร็จ</li>
            </ol>
            <Link className="who" to="/open"><Icon name="lock" size={28} /><span>เคยทำบุญแล้ว เปิดบุญของฉัน</span><Icon name="chev" /></Link>
          </>
        )}
        {waiting.length > 0 && (
          <Section title="เรื่องที่รอคุณตัดสินใจ">
            {waiting.map((r) => <AskCard key={r.id} request={r} />)}
          </Section>
        )}
        <Section title="เลือกงานบุญ" hint="กดปุ่มใต้รูปเพื่อดูรายละเอียด">
          {state.projects.map((p) => {
            const { received } = totalsOf(state, p.id);
            const pct = Math.floor((received / p.goal) * 100);
            const closed = p.status === 'closed';
            const voting = activeRequest(state, p.id)?.status === 'voting';
            return (
              <article key={p.id} className="card">
                <div className="cover"><Art name={p.art} /><span className={closed ? 'chip done' : 'chip'}>{closed ? 'ทำเสร็จแล้ว' : voting ? 'กำลังโหวตใช้เงิน' : 'เปิดรับบุญ'}</span></div>
                <div className="cardbody">
                  <h3>{p.title}</h3>
                  {closed ? (
                    <p className="ok"><Icon name="check" size={24} weight={2.6} />มีใบเสร็จครบทุกรายการ</p>
                  ) : (
                    <div className="goal">
                      <p><strong>{money(received)} บาท</strong><span>ได้แล้ว {pct}%</span></p>
                      <Progress value={pct} />
                      <p className="muted">จากที่ต้องการ {money(p.goal)} บาท</p>
                    </div>
                  )}
                  <p className="people"><Icon name="user" size={24} />{p.donorCount} คนร่วมบุญ</p>
                  <Link className={`btn wide ${closed ? 'vote' : 'navy'}`} to={`/project/${p.id}`} aria-label={`${closed ? 'ดูการใช้เงิน' : 'ดูรายละเอียดและร่วมบุญ'} ${p.title}`}>
                    {closed ? 'ดูการใช้เงิน' : 'ดูรายละเอียดและร่วมบุญ'}
                  </Link>
                </div>
              </article>
            );
          })}
        </Section>
        {asking ? (
          <div className="stack">
            <p>รายการที่คุณลองกดไว้จะหายไป</p>
            <button className="btn vote wide" onClick={() => setAsking(false)}>ไม่ล้าง</button>
            <button className="btn gold wide" onClick={() => void reset().then(() => setAsking(false))}>ล้างและเริ่มใหม่</button>
          </div>
        ) : (
          <>
            <Link className="textbtn" to="/demo">โหมดทดลอง สลับบทบาท</Link>
            <button className="textbtn" onClick={() => setAsking(true)}>เริ่มข้อมูลตัวอย่างใหม่</button>
          </>
        )}
      </main>
      <TabBar />
    </>
  );
}
