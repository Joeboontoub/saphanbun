import { Link } from 'react-router-dom';
import { TopBar } from '../components/Layout';

const STEPS = [
  ['คุณร่วมบุญ', 'เลือกงานบุญ ใส่จำนวนเงิน เงินเข้าบัญชีของมูลนิธิ'],
  ['มูลนิธิขอใช้เงิน', 'บอกว่าจะใช้เท่าไร ซื้ออะไร จ่ายให้ใคร'],
  ['ผู้ร่วมบุญโหวต', 'ต้องมีคนยินยอมเกิน 60 คนใน 100 คน จึงใช้เงินได้'],
  ['คุณดูใบเสร็จ', 'ใช้เงินแล้วต้องมีใบเสร็จและรูปให้ทุกคนตรวจ'],
] as const;

export function HelpPage() {
  return (
    <>
      <TopBar title="วิธีใช้" back="/" />
      <main className="page">
        <h2 className="question">เงินบุญของคุณ<br />เดินทาง 4 ขั้น</h2>
        <ol className="steps">
          {STEPS.map(([t, d]) => <li key={t}><div><b>{t}</b><p>{d}</p></div></li>)}
        </ol>
        <p>ทุกขั้นแอปจะแจ้งให้คุณรู้ ดูได้ที่ปุ่ม <b>แจ้งเตือน</b> มุมขวาล่าง</p>
        <Link className="btn gold wide" to="/">เข้าใจแล้ว ไปหน้าแรก</Link>
      </main>
    </>
  );
}
