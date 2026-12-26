import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ContactFields } from '../components/ContactFields';
import { Icon } from '../components/Icon';
import { KeyCard } from '../components/KeyCard';
import { TopBar } from '../components/Layout';
import { Row, Section } from '../components/Section';
import * as flow from '../domain/flow';
import { dateTime } from '../domain/format';
import { showPhone } from '../domain/phone';
import type { User } from '../domain/types';
import { useStore } from '../state/store';
import { ROLE_NAME } from './TeamPage';

export function MePage() {
  const { me } = useStore();
  // ออกจากเครื่องแล้วกลับหน้าแรก
  return me ? <Me key={me.uid} me={me} /> : <Navigate to="/" replace />;
}

function Me({ me }: { me: User }) {
  const { close } = useStore();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showing, setShowing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const donor = me.role === 'donor';
  return (
    <>
      <TopBar title="บัญชีของฉัน" back="/" />
      <main className="page">
        <Section title="ข้อมูลของคุณ" hint="มูลนิธิใช้ติดต่อคุณเท่านั้น คนอื่นไม่เห็น">
          {editing ? <Edit me={me} onDone={(ok) => { setEditing(false); setSaved(ok); }} /> : (
            <>
              <dl className="facts">
                <Row label="ชื่อ" value={me.name} />
                <Row label="เบอร์มือถือ" value={showPhone(me.phone)} />
                <Row label="อีเมล" value={me.email || 'ยังไม่ได้ใส่'} />
                {!donor && <Row label="หน้าที่" value={ROLE_NAME[me.role]} />}
              </dl>
              {saved && <p className="ok" role="status"><Icon name="check" weight={2.6} />บันทึกแล้ว</p>}
              <button className="btn navy wide" onClick={() => { setSaved(false); setEditing(true); }}>แก้ข้อมูล</button>
            </>
          )}
          {me.edits.length > 0 && <p className="hint">แก้ล่าสุด {dateTime(me.edits.at(-1)!.at)} ({me.edits.at(-1)!.fields.join(' ')})</p>}
        </Section>
        {donor && (
          <Section title="กุญแจบุญ" hint="ใช้เปิดบุญของคุณเมื่อเปลี่ยนมือถือ">
            {showing ? <KeyCard value={me.key} /> : <button className="btn vote wide" onClick={() => setShowing(true)}>ดูกุญแจบุญ</button>}
          </Section>
        )}
        <Section title="ออกจากเครื่องนี้" hint="ใช้เมื่อขายมือถือหรือใช้เครื่องร่วมกับคนอื่น">
          {leaving ? (
            <>
              {donor && <p className="warn"><Icon name="lock" size={28} /><span><b>จดกุญแจบุญไว้แล้วหรือยัง</b><br />ถ้าไม่มีกุญแจ คุณจะเปิดบุญของตัวเองอีกไม่ได้</span></p>}
              <button className="btn navy wide" onClick={close}>ออกเลย</button>
              <button className="btn vote wide" onClick={() => setLeaving(false)}>ไม่ออก</button>
            </>
          ) : (
            <button className="btn vote wide" onClick={() => setLeaving(true)}>ออกจากเครื่องนี้</button>
          )}
        </Section>
        <Link className="btn vote wide" to="/demo">สลับบทบาทในโหมดทดลอง</Link>
      </main>
    </>
  );
}

function Edit({ me, onDone }: { me: User; onDone: (saved: boolean) => void }) {
  const { run } = useStore();
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(me.phone);
  const [email, setEmail] = useState(me.email);
  const [error, setError] = useState('');
  const save = (e: FormEvent) => {
    e.preventDefault();
    run((w, u, n) => flow.editContact(w, u, { name, phone, email }, n)).then(
      () => onDone(true),
      (x: unknown) => setError(x instanceof flow.RuleError ? x.message : 'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง'),
    );
  };
  return (
    <form className="stack" noValidate onSubmit={save}>
      <ContactFields name={name} phone={phone} onName={(v) => { setName(v); setError(''); }} onPhone={(v) => { setPhone(v); setError(''); }} />
      <label htmlFor="email">อีเมล (ไม่ใส่ก็ได้)</label>
      <input id="email" className="field" type="email" inputMode="email" autoComplete="email" maxLength={100} value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} />
      <p className="minus" role="alert">{error && <b>{error}</b>}</p>
      <button className="btn gold wide">บันทึก</button>
      <button type="button" className="btn vote wide" onClick={() => onDone(false)}>ไม่แก้แล้ว</button>
    </form>
  );
}
