import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Scene } from '../components/Art';
import { TopBar } from '../components/Layout';
import { Section } from '../components/Section';
import { parseKey } from '../domain/key';
import { useStore } from '../state/store';

/** สำหรับคนที่เคยทำบุญแล้วแต่เปลี่ยนเครื่อง คนใหม่ไม่ต้องผ่านหน้านี้ */
export function OpenPage() {
  const { state, me, open } = useStore();
  const next = (useLocation().state as { next?: string } | null)?.next ?? '/mine';
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [lost, setLost] = useState(false);
  if (me) return <Navigate to={next} replace />;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const key = parseKey(text);
    if (!key) return setError('กุญแจบุญต้องมี 12 ตัว เป็นตัวอักษรอังกฤษและตัวเลข');
    const u = state.users.find((x) => x.key === key && x.role === 'donor');
    if (!u) return setError('ไม่พบกุญแจนี้ ลองดูว่าพิมพ์ถูกทุกตัวไหม');
    open(u.uid);
  };
  return (
    <>
      <TopBar title="บุญของฉัน" back="/" />
      <main className="page">
        <div className="mysum small"><p>ยังไม่มีบุญในเครื่องนี้</p><Scene /></div>
        <Section title="ยังไม่เคยทำบุญ" hint="ไม่ต้องสมัคร ใส่แค่ชื่อกับเบอร์ตอนทำบุญ">
          <Link className="btn gold wide" to="/">เลือกงานบุญ</Link>
        </Section>
        <Section title="เคยทำบุญแล้ว" hint="ใส่กุญแจบุญที่ได้ตอนทำบุญครั้งแรก">
          <form className="stack" noValidate onSubmit={submit}>
            <label htmlFor="key">กุญแจบุญ 12 ตัว</label>
            <input id="key" className="bigfield keyfield" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} placeholder="XXXX-XXXX-XXXX" value={text} aria-invalid={!!error} aria-describedby="key-error" onChange={(e) => { setText(e.target.value); setError(''); }} />
            <p id="key-error" className="minus" role="alert">{error && <b>{error}</b>}</p>
            <button className="btn navy wide">เปิดบุญของฉัน</button>
          </form>
          {lost ? (
            <div className="answer left"><b>กุญแจหายไม่เป็นไร เงินบุญไม่หาย</b>
              <p>ถ้าเคยใส่อีเมลไว้ มูลนิธิส่งกุญแจใหม่ให้ทางอีเมลได้ ถ้าไม่ได้ใส่ไว้ ให้เตรียมหลักฐานการโอนเงิน แล้วติดต่อมูลนิธิ</p>
              <p className="muted">รุ่นทดลองยังไม่มีการส่งอีเมลจริง</p></div>
          ) : <button className="textbtn" onClick={() => setLost(true)}>กุญแจบุญหาย ทำอย่างไร</button>}
        </Section>
        <Section title="อยากลองทุกหน้าที่" hint="ใช้บัญชีสมมติ ดูได้ทั้งผู้ร่วมบุญ เจ้าหน้าที่ และกรรมการ">
          <Link className="btn vote wide" to="/demo">เข้าโหมดทดลอง</Link>
        </Section>
      </main>
    </>
  );
}
