import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from '../App';
import { Icon } from '../components/Icon';
import { TopBar } from '../components/Layout';
import { RequireUser } from '../components/RequireUser';
import { Row } from '../components/Section';
import { Stage } from '../components/Stage';
import * as flow from '../domain/flow';
import { baht, money } from '../domain/format';
import type { ConsentMode, User } from '../domain/types';
import { totalsOf } from '../state/select';
import { useStore } from '../state/store';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'ลบ'];
const CHOICES: { mode: ConsentMode; title: string; text: string }[] = [
  { mode: 'plan', title: 'ยินยอมตามแผน', text: 'ถ้ามูลนิธิขอใช้เงินตามแผนข้างล่าง แอปนับว่าคุณยินยอมให้เลย คุณเปลี่ยนใจได้ก่อนปิดโหวต ถ้าขอใช้นอกแผน คุณต้องโหวตใหม่' },
  { mode: 'self', title: 'โหวตเองทุกครั้ง', text: 'แอปจะถามคุณทุกครั้งที่มูลนิธิขอใช้เงิน ถ้าคุณไม่ตอบ จะไม่นับว่ายินยอม' },
];

export const DonatePage = () => <RequireUser>{(me) => <Donate me={me} />}</RequireUser>;

function Donate({ me }: { me: User }) {
  const { id = '' } = useParams();
  const { state, run } = useStore();
  const [amount, setAmount] = useState(0);
  const [step, setStep] = useState<'amount' | 'consent' | 'done'>('amount');
  const [consent, setConsent] = useState<ConsentMode | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);
  const project = state.projects.find((p) => p.id === id);
  if (!project) return <NotFound />;
  const text = amount.toLocaleString('en-US');

  if (step === 'done') {
    return (
      <main className="page">
        <div className="finish">
          <span className="seal"><Icon name="check" size={48} weight={2.6} /></span>
          <h1>ร่วมบุญสำเร็จ<br />{money(baht(amount))} บาท</h1>
          <p>นี่คือการทดลอง ไม่มีการตัดเงินจริง</p>
        </div>
        <h2>ต่อไปจะเกิดอะไรขึ้น</h2>
        <ol className="steps">
          <li><div><b>มูลนิธิขอใช้เงิน</b><p>แอปจะแจ้งให้คุณรู้</p></div></li>
          <li><div><b>{consent === 'plan' ? 'นับเสียงตามที่คุณเลือก' : 'คุณโหวต'}</b><p>{consent === 'plan' ? 'ถ้าตรงตามแผน นับว่าคุณยินยอม' : 'ยินยอมหรือไม่ยินยอม คุณเลือกเอง'}</p></div></li>
          <li><div><b>คุณดูใบเสร็จ</b><p>เห็นว่าเงินถูกใช้ทำอะไร</p></div></li>
        </ol>
        <Link className="btn gold wide" to={`/project/${id}`}>ดูบัญชีของงานบุญนี้</Link>
        <Link className="btn vote wide" to="/">กลับหน้าแรก</Link>
      </main>
    );
  }

  const left = Math.max(0, Math.floor((project.goal - totalsOf(state, id).received) / 100));
  const over = amount > left;

  if (me.role !== 'donor') {
    return (
      <>
        <TopBar title="ร่วมบุญ" back={`/project/${id}`} />
        <main className="page center"><h2>บัญชีของมูลนิธิร่วมบุญและโหวตไม่ได้</h2><p>เพื่อไม่ให้คนที่ใช้เงินโหวตให้ตัวเอง</p><Link className="btn gold wide" to="/">กลับหน้าแรก</Link></main>
      </>
    );
  }

  if (project.status !== 'open' || left === 0) {
    return (
      <>
        <TopBar title="ร่วมบุญ" back={`/project/${id}`} />
        <main className="page center"><h2>งานบุญนี้ปิดรับเงินแล้ว</h2><Link className="btn gold wide" to="/">ดูงานบุญอื่น</Link></main>
      </>
    );
  }

  if (step === 'amount') {
    const press = (k: string) => setAmount((n) => (k === 'ลบ' ? Math.floor(n / 10) : Math.min(9_999_999, Number(`${n}${k}`))));
    return (
      <>
        <TopBar title="ร่วมบุญ" back={`/project/${id}`} />
        <main className="page">
          <Stage now={1} title="ใส่จำนวนเงิน" />
          <p>งานบุญ: <b>{project.title}</b></p>
          <div className={over ? 'entry bad' : 'entry'}>
            <span>จำนวนเงินของคุณ</span>
            <strong aria-live="polite">{text} บาท</strong>
          </div>
          {over && <p className="minus" role="alert"><b>เงินเกินที่ต้องการ รับได้อีกไม่เกิน {left.toLocaleString('en-US')} บาท</b></p>}
          <h3>กดเลือกจำนวนเงิน</h3>
          <div className="quick">
            {[20, 100, 500, 1000].map((v) => <button key={v} aria-pressed={amount === v} onClick={() => setAmount(v)}>{v.toLocaleString('en-US')} บาท</button>)}
          </div>
          <h3>หรือกดตัวเลขเอง</h3>
          <div className="keys">
            {KEYS.map((k) => <button key={k} aria-label={k === 'ลบ' ? 'ลบตัวเลขท้าย' : k} onClick={() => press(k)}>{k}</button>)}
          </div>
          <div className="dock">
            {amount < 1 && <p>ใส่จำนวนเงินก่อน จึงกดปุ่มนี้ได้</p>}
            <button className="btn gold wide" disabled={amount < 1 || over} onClick={() => setStep('consent')}>ไปขั้นที่ 2</button>
          </div>
        </main>
      </>
    );
  }

  const pay = async () => {
    if (!consent || busy) return;
    setBusy(true);
    try {
      // ค้างปุ่มไว้ครู่หนึ่ง กันการแตะซ้ำไปโดนปุ่มของหน้าถัดไป
      await Promise.all([run((w, uid, now) => flow.donate(w, uid, { projectId: id, amount: baht(amount), consent }, now)), new Promise((ok) => setTimeout(ok, 700))]);
      setStep('done');
    } catch (e) {
      setError(e instanceof flow.RuleError ? e.message : 'บันทึกไม่สำเร็จ ลองอีกครั้ง');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar title="ร่วมบุญ" back="" onBack={() => setStep('amount')} />
      <main className="page">
        <Stage now={2} title="เลือกวิธีตัดสินใจ" />
        <p>เมื่อมูลนิธิจะใช้เงิน ต้องถามผู้ร่วมบุญก่อน คุณอยากตอบแบบไหน</p>
        {CHOICES.map((c, i) => (
          <button key={c.mode} className="choice" aria-pressed={consent === c.mode} onClick={() => setConsent(c.mode)}>
            <span className="radio">{consent === c.mode && <Icon name="check" size={22} weight={3} />}</span>
            <span><b>แบบที่ {i + 1}: {c.title}</b>{c.text}{consent === c.mode && <em>คุณเลือกแบบนี้</em>}</span>
          </button>
        ))}
        <h3>แผนการใช้เงินของงานบุญนี้</h3>
        <dl className="facts">
          {project.budget.map((b) => <Row key={b.id} label={b.name} value={`${money(b.amount)} บาท`} />)}
          <Row label="รวมทั้งหมด" value={`${money(project.goal)} บาท`} strong />
        </dl>
        <p className="hint">สิ่งที่คุณเลือกใช้กับคำขอครั้งต่อไป ไม่เปลี่ยนคำขอที่กำลังโหวตอยู่</p>
        {error && <p className="minus" role="alert">{error}</p>}
        <div className="dock">
          {!consent && <p>เลือกแบบที่ 1 หรือ 2 ก่อน จึงกดปุ่มนี้ได้</p>}
          <button className="btn gold wide" disabled={!consent || busy} onClick={() => void pay()}>{busy ? 'กำลังบันทึก รอสักครู่' : `ทดลองโอน ${text} บาท`}</button>
        </div>
      </main>
    </>
  );
}
