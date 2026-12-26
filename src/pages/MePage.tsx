import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { TopBar } from '../components/Layout';
import { Row, Section } from '../components/Section';
import { maskPhone } from '../domain/phone';
import type { User } from '../domain/types';
import { useStore } from '../state/store';
import { ROLE_NAME } from './TeamPage';

export function MePage() {
  const { me } = useStore();
  // ออกจากระบบแล้วกลับหน้าแรก ไม่ใช่หน้าเข้าสู่ระบบ
  return me ? <Me me={me} /> : <Navigate to="/" replace />;
}

function Me({ me }: { me: User }) {
  const { auth } = useStore();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <TopBar title="บัญชีของฉัน" back="/" />
      <main className="page">
        <Section title="ข้อมูลของคุณ" hint="มูลนิธิใช้ติดต่อคุณเท่านั้น คนอื่นไม่เห็น">
          <dl className="facts">
            <Row label="ชื่อ" value={me.name} />
            <Row label="เบอร์มือถือ" value={maskPhone(me.phone)} />
            <Row label="หน้าที่" value={ROLE_NAME[me.role]} />
          </dl>
        </Section>
        <Section title="ออกจากระบบ" hint="ถ้าใช้โทรศัพท์ร่วมกับคนอื่น ควรออกทุกครั้ง">
          {asking ? (
            <>
              <button className="btn navy wide" onClick={() => void auth.signOut()}>ใช่ ออกจากระบบ</button>
              <button className="btn vote wide" onClick={() => setAsking(false)}>ไม่ออก</button>
            </>
          ) : (
            <button className="btn vote wide" onClick={() => setAsking(true)}>ออกจากระบบ</button>
          )}
        </Section>
      </main>
    </>
  );
}
