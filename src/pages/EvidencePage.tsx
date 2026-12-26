import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from '../App';
import { Icon } from '../components/Icon';
import { TopBar } from '../components/Layout';
import { Row, Section } from '../components/Section';
import * as flow from '../domain/flow';
import { dateTime, money } from '../domain/format';
import { useStore } from '../state/store';

export function EvidencePage() {
  const { id = '' } = useParams();
  const { state, me, run } = useStore();
  const [form, setForm] = useState(false);
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const ev = state.evidence.find((e) => e.requestId === id);
  const r = state.requests.find((x) => x.id === id);
  if (!ev || !r) return <NotFound />;
  const checked = ev.verifiedAt !== null;
  const match = ev.approved === ev.paid && ev.paid === ev.receipt;
  const hash = state.book.find((e) => e.requestId === id)?.hash ?? '';
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    void run((w, uid, now) => flow.report(w, uid, { requestId: id, text }, now)).then(() => {
      setForm(false);
      setText('');
      setSent(true);
    });
  };
  return (
    <>
      <TopBar title="ใบเสร็จและรูป" back={`/project/${r.projectId}`} />
      <main className="page">
        <h2 className="question">ใช้เงินครั้งที่ {r.round}<br />{r.purpose}</h2>
        <div className={match ? 'verdict' : 'verdict bad'}>
          <span><Icon name={match ? 'check' : 'flag'} size={30} weight={2.6} /></span>
          <p><b>{!match ? 'ยอดเงินไม่ตรงกัน' : checked ? 'ตรวจแล้ว ถูกต้อง' : 'ยอดตรง รอผู้ตรวจสอบยืนยัน'}</b>{match ? 'เงินทั้ง 3 ยอดตรงกัน' : 'โปรดรอผู้ตรวจสอบ'}</p>
        </div>
        <Section title="เทียบเงิน 3 ยอด" hint="ถ้าถูกต้อง ทั้ง 3 ยอดต้องเท่ากัน">
          <dl className="facts">
            <Row label="ผู้ร่วมบุญอนุมัติให้ใช้" value={`${money(ev.approved)} บาท`} />
            <Row label="โอนให้ร้านค้าจริง" value={`${money(ev.paid)} บาท`} />
            <Row label="ยอดในใบเสร็จ" value={`${money(ev.receipt)} บาท`} />
          </dl>
        </Section>
        <Section title="รูปและใบเสร็จ" hint="รุ่นทดลองยังไม่มีรูปจริง">
          <div className="photos"><div><Icon name="photo" size={40} />รูปก่อนทำ</div><div><Icon name="photo" size={40} />รูปหลังทำ</div><div><Icon name="paper" size={40} />ใบเสร็จ</div></div>
        </Section>
        <Section title="ตรวจเมื่อไร">
          <dl className="facts">
            <Row label="ส่งใบเสร็จ" value={dateTime(ev.submittedAt)} />
            <Row label="ตรวจผ่าน" value={ev.verifiedAt ? dateTime(ev.verifiedAt) : 'รอตรวจ'} />
          </dl>
          <p className="hint">รหัสป้องกันการแอบแก้ (สำหรับผู้ตรวจสอบ)<br /><code>{hash.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ')}</code></p>
        </Section>
        <Section title="เห็นอะไรผิดปกติไหม">
          {sent && <p className="ok" role="status"><Icon name="check" weight={2.6} />รับเรื่องแล้ว ดูได้ในแจ้งเตือน</p>}
          {!me ? (
            <Link className="btn vote wide" to="/open" state={{ next: `/evidence/${id}` }}>เปิดบุญของฉันเพื่อแจ้งเรื่อง</Link>
          ) : form ? (
            <form className="stack" onSubmit={submit}>
              <label htmlFor="why">พิมพ์บอกเราว่าพบอะไร</label>
              <textarea id="why" rows={4} maxLength={500} autoFocus value={text} onChange={(e) => setText(e.target.value)} />
              <button className="btn gold wide" disabled={!text.trim()}>ส่งเรื่อง</button>
              <button type="button" className="btn vote wide" onClick={() => setForm(false)}>ยกเลิก</button>
            </form>
          ) : (
            <button className="btn vote wide" onClick={() => { setSent(false); setForm(true); }}>แจ้งเรื่องผิดปกติ</button>
          )}
        </Section>
      </main>
    </>
  );
}
