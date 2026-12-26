import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { TabBar } from '../components/Layout';
import { RequireUser } from '../components/RequireUser';
import { Row, Section } from '../components/Section';
import * as flow from '../domain/flow';
import { baht, money } from '../domain/format';
import type { Refund, SpendRequest, User } from '../domain/types';
import { tally } from '../domain/vote';
import { refundsFor, tasksFor } from '../state/select';
import { useStore } from '../state/store';
import { REASONS } from './RefundPage';

export const ROLE_NAME = { donor: 'ผู้ร่วมบุญ', staff: 'เจ้าหน้าที่มูลนิธิ', board: 'กรรมการ', auditor: 'ผู้ตรวจสอบ' } as const;
const DUTY = {
  donor: '',
  staff: 'ขอใช้เงิน บันทึกการโอน และส่งใบเสร็จ',
  board: `อนุมัติหลังผู้ร่วมบุญโหวตผ่าน ต้องครบ ${flow.APPROVALS_NEEDED} คน`,
  auditor: 'เทียบยอดเงินกับใบเสร็จ',
} as const;

export const TeamPage = () => <RequireUser only="team">{(me) => <Team me={me} />}</RequireUser>;

function Team({ me }: { me: User }) {
  const { state } = useStore();
  const tasks = tasksFor(state, me);
  const refunds = refundsFor(state, me);
  return (
    <>
      <main className="page">
        <h1 className="title">งานของฉัน</h1>
        <p className="answer"><b>{ROLE_NAME[me.role]}</b><br />{DUTY[me.role]}</p>
        <Section title="งานที่รอคุณ">
          {tasks.length + refunds.length === 0 && <p className="answer">ไม่มีงานค้าง</p>}
          {tasks.map((r) => <Task key={`${r.id}-${r.status}`} r={r} me={me} />)}
          {refunds.map((x) => <RefundTask key={`${x.id}-${x.status}`} x={x} me={me} />)}
        </Section>
        {me.role === 'staff' && <NewRequestForm />}
        <Link className="btn vote wide" to="/demo">สลับบทบาท</Link>
        <DemoTools />
      </main>
      <TabBar />
    </>
  );
}

/** ปุ่มที่สั่งงานแล้วแสดงข้อผิดพลาดให้เห็น */
function useRun() {
  const { run } = useStore();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (c: Parameters<typeof run>[0]): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    setError('');
    try {
      await run(c);
      return true;
    } catch (e) {
      setError(e instanceof flow.RuleError ? e.message : 'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { go, busy, problem: <p className="minus" role="alert">{error && <b>{error}</b>}</p> };
}

function Task({ r, me }: { r: SpendRequest; me: User }) {
  const { state } = useStore();
  const { go, busy, problem } = useRun();
  const [receipt, setReceipt] = useState('');
  const p = state.projects.find((x) => x.id === r.projectId)!;
  const ev = state.evidence.find((e) => e.requestId === r.id);
  const t = tally(r);
  let body: ReactNode = null;
  if (me.role === 'board') {
    body = (
      <>
        <dl className="plain"><Row label="ยินยอม" value={`${t.yes} จาก ${t.eligible} คน`} /><Row label="กรรมการอนุมัติแล้ว" value={`${r.approvals.length} จาก ${flow.APPROVALS_NEEDED} คน`} /></dl>
        <button className="btn gold wide" disabled={busy} onClick={() => void go((w, u, n) => flow.approve(w, u, r.id, n))}>อนุมัติ</button>
        <Reason label="เหตุผลที่ไม่อนุมัติ" action="ไม่อนุมัติ" onSend={(reason) => go((w, u, n) => flow.reject(w, u, { requestId: r.id, reason }, n))} />
      </>
    );
  } else if (me.role === 'auditor' && ev) {
    const same = ev.paid === ev.receipt;
    body = (
      <>
        <dl className="plain"><Row label="อนุมัติให้ใช้" value={`${money(ev.approved)} บาท`} /><Row label="โอนจริง" value={`${money(ev.paid)} บาท`} /><Row label="ยอดในใบเสร็จ" value={`${money(ev.receipt)} บาท`} tone={same ? 'okc' : 'minus'} /></dl>
        {!same && <p className="minus"><b>ยอดไม่ตรงกัน จึงกดผ่านไม่ได้</b></p>}
        <button className="btn gold wide" disabled={busy || !same} onClick={() => void go((w, u, n) => flow.verify(w, u, r.id, n))}>ยอดตรง ตรวจผ่าน</button>
        <Reason label="ต้องแก้อะไร" action="ส่งกลับให้แก้" onSend={(reason) => go((w, u, n) => flow.sendBack(w, u, { requestId: r.id, reason }, n))} />
      </>
    );
  } else if (r.status === 'paying') {
    body = <><p>โอนเงินจากบัญชีมูลนิธิให้ {r.payee} ก่อน แล้วจึงกดปุ่มนี้</p><button className="btn gold wide" disabled={busy} onClick={() => void go((w, u, n) => flow.recordPayment(w, u, r.id, n))}>บันทึกว่าโอนแล้ว</button></>;
  } else if (r.status === 'evidence') {
    const send = (e: FormEvent) => {
      e.preventDefault();
      void go((w, u, n) => flow.submitEvidence(w, u, { requestId: r.id, receipt: baht(Number(receipt.replaceAll(',', ''))) }, n));
    };
    body = (
      <form className="stack" onSubmit={send}>
        {r.note && <p className="minus"><b>ผู้ตรวจสอบแจ้งว่า: {r.note}</b></p>}
        <label htmlFor={`rc-${r.id}`}>ยอดเงินในใบเสร็จ (บาท)</label>
        <input id={`rc-${r.id}`} className="bigfield" inputMode="decimal" value={receipt} onChange={(e) => setReceipt(e.target.value)} />
        <button className="btn gold wide" disabled={busy || !receipt}>ส่งใบเสร็จให้ตรวจ</button>
      </form>
    );
  }
  return (
    <article className="card"><div className="cardbody">
      <h3>{money(r.amount)} บาท<br />{r.purpose}</h3>
      <p>งานบุญ: {p.title} (ครั้งที่ {r.round})</p>
      {body}{problem}
      <Link className="btn vote wide" to={`/request/${r.id}`}>ดูรายละเอียด</Link>
    </div></article>
  );
}

function RefundTask({ x, me }: { x: Refund; me: User }) {
  const { state } = useStore();
  const { go, busy, problem } = useRun();
  const p = state.projects.find((y) => y.id === x.projectId)!;
  return (
    <article className="card"><div className="cardbody">
      <h3>คืนเงิน {money(x.amount)} บาท</h3>
      <dl className="plain">
        <Row label="งานบุญ" value={p.title} />
        <Row label="เลขรายการเดิม" value={x.donationId} />
        <Row label="เหตุผล" value={REASONS[x.reason]} />
        <Row label="คืนเข้า" value={x.payTo} />
      </dl>
      {me.role === 'board' ? (
        <>
          <p>กรรมการอนุมัติแล้ว {x.approvals.length} จาก {flow.APPROVALS_NEEDED} คน</p>
          <button className="btn gold wide" disabled={busy} onClick={() => void go((w, u, n) => flow.approveRefund(w, u, x.id, n))}>อนุมัติคืนเงิน</button>
          <Reason label="เหตุผลที่คืนไม่ได้" action="ไม่คืนเงิน" onSend={(reason) => go((w, u, n) => flow.rejectRefund(w, u, { id: x.id, reason }, n))} />
        </>
      ) : (
        <><p>โอนเข้าบัญชีเดิมข้างบนก่อน แล้วจึงกดปุ่มนี้</p><button className="btn gold wide" disabled={busy} onClick={() => void go((w, u, n) => flow.payRefund(w, u, x.id, n))}>บันทึกว่าโอนคืนแล้ว</button></>
      )}
      {problem}
    </div></article>
  );
}

function Reason({ label, action, onSend }: { label: string; action: string; onSend: (text: string) => Promise<boolean> }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  if (!open) return <button className="btn vote wide" onClick={() => setOpen(true)}>{action}</button>;
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); void onSend(text); }}>
      <label htmlFor={`why-${action}`}>{label} (ผู้ร่วมบุญจะเห็นข้อความนี้)</label>
      <textarea id={`why-${action}`} rows={3} maxLength={200} autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn navy wide" disabled={!text.trim()}>ยืนยัน{action}</button>
      <button type="button" className="btn vote wide" onClick={() => setOpen(false)}>ยกเลิก</button>
    </form>
  );
}

const OUTSIDE = 'outside';

function NewRequestForm() {
  const { state } = useStore();
  const { go, busy, problem } = useRun();
  const free = state.projects.filter((p) => p.status === 'open' && !state.requests.some((r) => r.projectId === p.id && flow.isActive(r)));
  const [projectId, setProjectId] = useState('');
  const [item, setItem] = useState('');
  const [purpose, setPurpose] = useState('');
  const [amount, setAmount] = useState('');
  const [payee, setPayee] = useState('');
  const [documents, setDocuments] = useState('');
  const [sent, setSent] = useState(false);
  const p = free.find((x) => x.id === projectId);
  const pick = (id: string) => {
    setItem(id);
    const b = p?.budget.find((x) => x.id === id);
    if (b && p) {
      setPurpose(b.name);
      setAmount(String(Math.min(flow.budgetLeft(state, p, id), flow.availableOf(state, p.id)) / 100));
    }
  };
  const value = baht(Number(amount.replaceAll(',', '')));
  const outside = !!p && !!item && (item === OUTSIDE || value > flow.budgetLeft(state, p, item));
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await go((w, u, n) => flow.createRequest(w, u, { projectId, budgetItemId: item === OUTSIDE ? null : item, purpose, amount: value, payee, documents }, n));
    if (ok) {
      setSent(true);
      setProjectId(''); setItem(''); setPurpose(''); setAmount(''); setPayee(''); setDocuments('');
    }
  };
  return (
    <Section title="ขอใช้เงินครั้งใหม่" hint="ส่งแล้วแก้ไม่ได้ ผู้ร่วมบุญทุกคนจะเห็นข้อมูลนี้">
      {sent && <p className="answer" role="status"><b>ส่งคำขอแล้ว</b><br />เปิดโหวต {flow.VOTING_DAYS} วัน</p>}
      {free.length === 0 ? <p className="answer">ทุกงานบุญมีคำขอค้างอยู่ ต้องทำให้เสร็จก่อนจึงขอใหม่ได้</p> : (
        <form className="stack" onSubmit={(e) => void send(e)}>
          <label htmlFor="rq-p">งานบุญ</label>
          <select id="rq-p" className="field" value={projectId} onChange={(e) => { setProjectId(e.target.value); setItem(''); setSent(false); }}>
            <option value="">เลือกงานบุญ</option>
            {free.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </select>
          {p && (
            <>
              <p>เงินเหลืออยู่ <b>{money(flow.availableOf(state, p.id))} บาท</b></p>
              <label htmlFor="rq-i">ใช้กับรายการไหนในแผน</label>
              <select id="rq-i" className="field" value={item} onChange={(e) => pick(e.target.value)}>
                <option value="">เลือกรายการ</option>
                {p.budget.map((b) => <option key={b.id} value={b.id}>{b.name} (ขอได้อีก {money(flow.budgetLeft(state, p, b.id))} บาท)</option>)}
                <option value={OUTSIDE}>ไม่อยู่ในแผน</option>
              </select>
              <label htmlFor="rq-w">ใช้ทำอะไร</label>
              <input id="rq-w" className="field" maxLength={80} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
              <label htmlFor="rq-a">จำนวนเงิน (บาท)</label>
              <input id="rq-a" className="field" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
              {outside && <p className="minus"><b>คำขอนี้อยู่นอกแผน ผู้ร่วมบุญทุกคนต้องโหวตใหม่</b></p>}
              <label htmlFor="rq-y">จ่ายให้ใคร</label>
              <input id="rq-y" className="field" maxLength={80} value={payee} onChange={(e) => setPayee(e.target.value)} />
              <label htmlFor="rq-d">เอกสารที่มี เช่น ใบเสนอราคา 3 ร้าน</label>
              <input id="rq-d" className="field" maxLength={80} value={documents} onChange={(e) => setDocuments(e.target.value)} />
              {problem}
              <button className="btn gold wide" disabled={busy || !item}>ส่งให้ผู้ร่วมบุญโหวต</button>
            </>
          )}
        </form>
      )}
    </Section>
  );
}

function DemoTools() {
  const { state, demo } = useStore();
  const open = state.requests.filter((r) => r.status === 'voting');
  return (
    <section className="demo">
      <h3>เครื่องมือทดลอง</h3>
      <p>มีเฉพาะรุ่นทดลอง รุ่นจริงไม่มีใครเพิ่มเสียงหรือปิดโหวตก่อนเวลาได้</p>
      {open.length === 0 && <p>ไม่มีคำขอที่กำลังโหวต</p>}
      {open.map((r) => (
        <div key={r.id} className="stack">
          <b>{r.purpose}: {tally(r).yes} จาก {r.eligible} คน</b>
          <button className="btn vote wide" disabled={tally(r).passed} onClick={() => void demo.passVote(r.id)}>จำลองคนยินยอมจนเกิน 60%</button>
          <button className="btn vote wide" onClick={() => void demo.endVote(r.id)}>จำลองหมดเวลาโหวต</button>
        </div>
      ))}
    </section>
  );
}
