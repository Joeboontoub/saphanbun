import { useState, type FormEvent } from 'react';
import { APP_NAME } from '../config';
import * as flow from '../domain/flow';
import { longDate, money } from '../domain/format';
import type { Donation, User } from '../domain/types';
import { useStore } from '../state/store';
import { Scene } from './Art';

/** ใบบุญ ส่งต่อให้คนอื่นดูได้ จึงไม่มีเบอร์ อีเมล บัญชีธนาคาร หรือกุญแจบุญ */
export function Slip({ d, name, project }: { d: Donation; name: string; project: string }) {
  return (
    <section className="slip" aria-label="ใบบุญ">
      <div className="sliphead"><p>ใบบุญ</p><b>{APP_NAME}</b><Scene /></div>
      <div className="slipbody">
        <p>คุณ{name}<br />ร่วมบุญ</p>
        <strong>{money(d.amount)} บาท</strong>
        <p><b>{project}</b></p>
        <p className="muted">{longDate(d.at)}<br />เลขรายการ {d.id}</p>
        <p className="slipnote">ตัวอย่างทดลอง ไม่ใช่ใบเสร็จ</p>
      </div>
    </section>
  );
}

/** ชวนใส่อีเมลหลังทำบุญเสร็จ ข้ามได้ */
export function EmailAsk({ me }: { me: User }) {
  const { run } = useStore();
  const [state, setState] = useState<'ask' | 'later' | 'saved' | 'had'>(me.email ? 'had' : 'ask');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  if (state === 'had') return null;
  if (state === 'saved') return <p className="answer" role="status"><b>บันทึกอีเมลแล้ว</b><br />{me.email}</p>;
  if (state === 'later') return <p className="hint">เพิ่มอีเมลทีหลังได้ที่ บัญชีของฉัน</p>;
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setError('กรุณาใส่อีเมล หรือกดไว้ทีหลัง');
    run((w, u, n) => flow.editContact(w, u, { name: me.name, phone: me.phone, email }, n)).then(
      () => setState('saved'),
      (x: unknown) => setError(x instanceof flow.RuleError ? x.message : 'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง'),
    );
  };
  return (
    <form className="panel stack" noValidate onSubmit={save}>
      <h3>เพิ่มอีเมลไหม (ไม่ใส่ก็ได้)</h3>
      <p>เผื่อมูลนิธิโทรหาคุณไม่ติด เช่น ตอนคืนเงิน</p>
      <label htmlFor="slip-email">อีเมล</label>
      <input id="slip-email" className="field" type="email" inputMode="email" autoComplete="email" maxLength={100} value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} />
      <p className="minus" role="alert">{error && <b>{error}</b>}</p>
      <button className="btn navy wide">เพิ่มอีเมล</button>
      <button type="button" className="btn vote wide" onClick={() => setState('later')}>ไว้ทีหลัง</button>
    </form>
  );
}
