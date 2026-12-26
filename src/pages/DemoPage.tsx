import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { TopBar } from '../components/Layout';
import { DEMO_USERS, uidOf } from '../state/seed';
import { useStore } from '../state/store';

/** สลับบทบาทด้วยบัญชีสมมติ รุ่นใช้จริงคนของมูลนิธิต้องล็อกอินที่ผู้ดูแลตั้งให้ */
export function DemoPage() {
  const { me, open } = useStore();
  const go = useNavigate();
  return (
    <>
      <TopBar title="โหมดทดลอง" back="/" />
      <main className="page">
        <h2 className="question">อยากลองเป็นใคร</h2>
        <p>ทุกคนเป็นบัญชีสมมติ สลับไปมาได้ตลอดจากหน้านี้</p>
        <ul className="stack">
          {DEMO_USERS.map((u) => (
            <li key={u.phone}>
              <button className="choice role" onClick={() => { open(uidOf(u.phone)); go(u.role === 'donor' ? '/' : '/team'); }}>
                <span className="rolepic"><Icon name={u.role === 'donor' ? 'heart' : u.role === 'staff' ? 'out' : u.role === 'board' ? 'sign' : 'paper'} size={28} /></span>
                <span><b>{u.label}</b>{u.duty}{me?.uid === uidOf(u.phone) && <em>คุณกำลังเป็นคนนี้</em>}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="hint">รุ่นใช้จริงไม่มีหน้านี้ เจ้าหน้าที่และกรรมการต้องล็อกอินด้วยบัญชีที่ผู้ดูแลตั้งให้เท่านั้น</p>
      </main>
    </>
  );
}
