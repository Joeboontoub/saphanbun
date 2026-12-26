import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Art } from '../components/Art';
import { Icon, Logo } from '../components/Icon';
import { Progress, TabBar } from '../components/Layout';
import { Row, Section } from '../components/Section';
import { APP_NAME } from '../config';
import { longDate, money } from '../domain/format';
import { totalsOf, waitingForMe } from '../state/select';
import { useStore } from '../state/store';

export function HomePage() {
  const { state, me, reset } = useStore();
  const [asking, setAsking] = useState(false);
  const waiting = waitingForMe(state, me);
  return (
    <>
      <header className="brand">
        <span className="brandmark"><Logo /></span>
        <h1>{APP_NAME}</h1>
        <Link className="helpbtn" to="/help">วิธีใช้</Link>
      </header>
      <main className="page">
        {me ? (
          <Link className="who" to="/me"><Icon name="user" size={28} /><span>สวัสดี <b>คุณ{me.name}</b></span><u>บัญชีของฉัน</u></Link>
        ) : (
          <Link className="btn navy wide" to="/login"><Icon name="user" size={28} />เข้าสู่ระบบด้วยเบอร์โทร</Link>
        )}
        {waiting.length > 0 && (
          <Section title="เรื่องที่รอคุณตัดสินใจ">
            {waiting.map((r) => (
              <div key={r.id} className="todo">
                <p>มูลนิธิขอใช้เงิน <b>{money(r.amount)} บาท</b><br />เพื่อใช้กับ{r.purpose}</p>
                <p>ตอบได้ถึงวันที่ {longDate(r.closesAt)}</p>
                <Link className="btn gold wide" to={`/request/${r.id}`}>อ่านและโหวต</Link>
              </div>
            ))}
          </Section>
        )}
        <Section title="เลือกงานบุญ" hint="กดปุ่มใต้รูปเพื่อดูรายละเอียด">
          {state.projects.map((p) => {
            const { received } = totalsOf(state, p.id);
            const pct = Math.floor((received / p.goal) * 100);
            const closed = p.status === 'closed';
            return (
              <article key={p.id} className="card">
                <div className="cover"><Art name={p.art} /></div>
                <div className="cardbody">
                  <h3>{p.title}</h3>
                  {closed ? (
                    <p className="ok"><Icon name="check" size={24} weight={2.6} />ทำเสร็จแล้ว มีใบเสร็จครบ</p>
                  ) : (
                    <div><Progress value={pct} /><p>ได้เงินแล้ว {pct} ส่วนใน 100 ส่วน</p></div>
                  )}
                  <dl className="plain">
                    <Row label="ได้รับแล้ว" value={`${money(received)} บาท`} strong />
                    <Row label="ต้องการทั้งหมด" value={`${money(p.goal)} บาท`} />
                    <Row label="คนร่วมบุญ" value={`${p.donorCount} คน`} />
                  </dl>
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
          <button className="textbtn" onClick={() => setAsking(true)}>เริ่มข้อมูลตัวอย่างใหม่</button>
        )}
      </main>
      <TabBar />
    </>
  );
}
