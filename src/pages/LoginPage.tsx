import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthError, RESEND_SECONDS, type Pending } from '../auth/port';
import { Icon, Logo } from '../components/Icon';
import { TopBar } from '../components/Layout';
import { Stage } from '../components/Stage';
import * as flow from '../domain/flow';
import { parseCode, parsePhone, showPhone } from '../domain/phone';
import { DEMO_USERS } from '../state/seed';
import { useStore } from '../state/store';

const say = (e: unknown): string => (e instanceof AuthError || e instanceof flow.RuleError ? e.message : 'ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง');

export function LoginPage() {
  const { auth, session, me } = useStore();
  const next = (useLocation().state as { next?: string } | null)?.next ?? '/';
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState<{ phone: string; pending: Pending; round: number } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (me) return <Navigate to={next} replace />;
  if (session) return <Welcome />;

  const send = async (raw: string) => {
    const ok = parsePhone(raw);
    if (!ok) return setError('เบอร์มือถือต้องมี 10 ตัว ขึ้นต้นด้วย 06 08 หรือ 09');
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      const pending = await auth.sendCode(ok);
      setSent((s) => ({ phone: ok, pending, round: (s?.round ?? 0) + 1 }));
    } catch (e) {
      setError(say(e));
    } finally {
      setBusy(false);
    }
  };

  if (sent) return <Code key={sent.round} {...sent} sendError={error} onAgain={() => void send(sent.phone)} onBack={() => { setSent(null); setError(''); }} />;

  return (
    <>
      <TopBar title="เข้าสู่ระบบ" back="/" />
      <main className="page">
        <div className="logline"><span className="brandmark"><Logo /></span><p>เข้าสู่ระบบเพื่อร่วมบุญและโหวต ไม่ต้องจำรหัสผ่าน</p></div>
        <Stage now={1} title="ใส่เบอร์มือถือของคุณ" />
        <form className="stack" noValidate onSubmit={(e) => { e.preventDefault(); void send(phone); }}>
          <label htmlFor="phone">เบอร์มือถือ 10 ตัว</label>
          <input id="phone" className="bigfield" type="tel" inputMode="tel" autoComplete="tel" placeholder="08x-xxx-xxxx" value={phone} aria-invalid={!!error} aria-describedby="phone-error" onChange={(e) => { setPhone(e.target.value); setError(''); }} />
          <p id="phone-error" className="minus" role="alert">{error && <b>{error}</b>}</p>
          <button className="btn gold wide" disabled={busy}>{busy ? 'กำลังส่งรหัส รอสักครู่' : 'ขอรหัสทาง SMS'}</button>
        </form>
        <h3>เราใช้เบอร์ของคุณทำอะไร</h3>
        <ul className="ticks">
          <li><Icon name="check" weight={2.6} />ยืนยันว่า 1 เบอร์ มี 1 เสียงโหวต</li>
          <li><Icon name="check" weight={2.6} />ติดต่อกลับเมื่อมีปัญหาเรื่องเงิน</li>
          <li><Icon name="lock" />คนอื่นไม่เห็นเบอร์ของคุณ</li>
        </ul>
        {auth.demo && (
          <section className="demo">
            <h3>สำหรับทดลอง: เลือกบัญชีตัวอย่าง</h3>
            <p>แต่ละบัญชีทำงานคนละหน้าที่ ไม่มีการส่ง SMS จริง</p>
            {DEMO_USERS.map((u) => <button key={u.phone} className="btn vote wide" disabled={busy} onClick={() => void send(u.phone)}>{u.label}</button>)}
          </section>
        )}
      </main>
    </>
  );
}

function Code({ phone, pending, sendError, onAgain, onBack }: { phone: string; pending: Pending; sendError: string; onAgain: () => void; onBack: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    field.current?.focus({ preventScroll: true });
    const end = Date.now() + RESEND_SECONDS * 1000;
    const t = setInterval(() => setWait(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 500);
    return () => clearInterval(t);
  }, []);

  const confirm = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return setError(`รหัสต้องมี 6 ตัว ตอนนี้ใส่ ${code.length} ตัว`);
    if (busy) return;
    setBusy(true);
    try {
      await pending.confirm(code); // สำเร็จแล้วหน้าจอจะเปลี่ยนเองเมื่อสถานะล็อกอินเปลี่ยน
    } catch (err) {
      setError(say(err));
      setCode('');
      field.current?.focus();
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar title="เข้าสู่ระบบ" back="" onBack={onBack} />
      <main className="page">
        <Stage now={2} title="ใส่รหัส 6 ตัว" />
        <p>{pending.demoCode ? 'รหัสของเบอร์' : 'เราส่ง SMS ไปที่เบอร์'} <b>{showPhone(phone)}</b></p>
        {pending.demoCode && <div className="demo"><p>รุ่นทดลองไม่ส่ง SMS จริง รหัสของคุณคือ</p><strong className="codeshow">{pending.demoCode}</strong></div>}
        <form className="stack" noValidate onSubmit={(e) => void confirm(e)}>
          <label htmlFor="otp">รหัส 6 ตัว</label>
          <input id="otp" ref={field} className="bigfield code" type="text" inputMode="numeric" autoComplete="one-time-code" value={code} aria-invalid={!!error} aria-describedby="otp-error" onChange={(e) => { setCode(parseCode(e.target.value)); setError(''); }} />
          <p id="otp-error" className="minus" role="alert">{(error || sendError) && <b>{error || sendError}</b>}</p>
          <button className="btn gold wide" disabled={busy}>{busy ? 'กำลังตรวจรหัส' : 'ยืนยันรหัส'}</button>
        </form>
        <p className="warn"><Icon name="lock" size={28} /><span><b>อย่าบอกรหัสนี้กับใคร</b><br />แม้คนนั้นอ้างว่าเป็นเจ้าหน้าที่มูลนิธิหรือตำรวจ</span></p>
        <h3>ไม่ได้รับรหัสใช่ไหม</h3>
        <button className="btn vote wide" disabled={wait > 0} onClick={onAgain}>{wait > 0 ? `ขอรหัสใหม่ได้ใน ${wait} วินาที` : 'ขอรหัสใหม่'}</button>
        <button className="btn vote wide" onClick={onBack}>แก้เบอร์มือถือ</button>
      </main>
    </>
  );
}

function Welcome() {
  const { session, auth, run } = useStore();
  const [name, setName] = useState('');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');
  const save = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await run((w, uid, now) => flow.register(w, { uid: uid!, phone: session!.phone, name }, ok, now));
    } catch (err) {
      setError(say(err));
    }
  };
  return (
    <>
      <TopBar title="เข้าสู่ระบบ" back="" onBack={() => void auth.signOut()} />
      <main className="page">
        <h2 className="question">ยืนยันเบอร์แล้ว<br />คุณชื่ออะไร</h2>
        <form className="stack" noValidate onSubmit={(e) => void save(e)}>
          <label htmlFor="name">ชื่อที่ให้เจ้าหน้าที่เรียก</label>
          <input id="name" className="bigfield" autoComplete="name" maxLength={60} value={name} onChange={(e) => { setName(e.target.value); setError(''); }} />
          <label className="agree"><input type="checkbox" checked={ok} onChange={(e) => { setOk(e.target.checked); setError(''); }} /><span>ฉันยินยอมให้มูลนิธิเก็บชื่อและเบอร์ เพื่อยืนยันตัวตนและติดต่อกลับเท่านั้น</span></label>
          <p className="minus" role="alert">{error && <b>{error}</b>}</p>
          <button className="btn gold wide">เริ่มใช้งาน</button>
        </form>
      </main>
    </>
  );
}
