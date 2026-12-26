import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from '../App';
import { Icon } from '../components/Icon';
import { TopBar } from '../components/Layout';
import { Row, Section } from '../components/Section';
import * as flow from '../domain/flow';
import { dateTime, money } from '../domain/format';
import type { RequestStatus, VoteChoice } from '../domain/types';
import { isVotingOpen, tally } from '../domain/vote';
import { useStore } from '../state/store';

const ORDER: { status: RequestStatus; now: string; past: string }[] = [
  { status: 'voting', now: 'กำลังโหวต', past: 'ผู้ร่วมบุญโหวตผ่าน' },
  { status: 'approving', now: 'รอกรรมการ 2 คนอนุมัติ', past: 'กรรมการ 2 คนอนุมัติ' },
  { status: 'paying', now: 'รอโอนเงินให้ผู้ขาย', past: 'โอนเงินให้ผู้ขาย' },
  { status: 'evidence', now: 'รอใบเสร็จ', past: 'ส่งใบเสร็จ' },
  { status: 'checking', now: 'รอผู้ตรวจสอบ', past: 'ตรวจผ่าน' },
];

export function VotePage() {
  const { id = '' } = useParams();
  const { state, me, run } = useStore();
  const [error, setError] = useState('');
  const r = state.requests.find((x) => x.id === id);
  const project = state.projects.find((p) => p.id === r?.projectId);
  if (!r || !project) return <NotFound />;
  const t = tally(r);
  const open = isVotingOpen(r, new Date());
  const pressed = me ? r.votes[me.uid] : undefined;
  const byPlan = !!me && !pressed && r.planUids.includes(me.uid);
  const mine: VoteChoice | undefined = pressed ?? (byPlan ? 'yes' : undefined);
  const allowed = !!me && me.role === 'donor' && r.eligibleUids.includes(me.uid);
  const send = (choice: VoteChoice) => {
    setError('');
    run((w, uid, now) => flow.vote(w, uid, { requestId: id, choice }, now)).catch((e: unknown) =>
      setError(e instanceof flow.RuleError ? e.message : 'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง'),
    );
  };
  const step = ORDER.findIndex((o) => o.status === r.status);
  const hasEvidence = state.evidence.some((e) => e.requestId === id);
  return (
    <>
      <TopBar title="คำขอใช้เงิน" back={`/project/${project.id}`} />
      <main className="page">
        <Section title="มูลนิธิขอใช้เงินทำอะไร">
          <div className="ask"><span>ขอใช้เงิน</span><strong>{money(r.amount)} บาท</strong></div>
          <dl className="facts">
            <Row label="งานบุญ" value={project.title} />
            <Row label="ใช้กับ" value={r.purpose} />
            <Row label="จ่ายให้" value={r.payee} />
            <Row label="ตรงตามแผนไหม" value={r.inPlan ? 'ตรงตามแผน' : 'ไม่ตรงตามแผน'} tone={r.inPlan ? 'okc' : 'minus'} />
            <Row label="เอกสารที่แนบ" value={r.documents} />
          </dl>
        </Section>
        {open && (
          <Section title="คุณยินยอมให้ใช้เงินนี้ไหม">
            {allowed ? (
              <>
                <button className="btn yes wide" aria-pressed={mine === 'yes'} onClick={() => send('yes')}><Icon name="check" size={28} weight={2.8} />ยินยอม</button>
                <button className="btn no wide" aria-pressed={mine === 'no'} onClick={() => send('no')}><Icon name="cross" size={28} weight={2.8} />ไม่ยินยอม</button>
                <p className="answer" role="status">
                  {byPlan ? <><b>ตอนนี้นับว่าคุณยินยอม</b><br />เพราะคุณเลือกยินยอมตามแผน ถ้าไม่เห็นด้วยให้กดไม่ยินยอม</>
                    : mine ? <><b>คุณตอบว่า {mine === 'yes' ? 'ยินยอม' : 'ไม่ยินยอม'}</b><br />บันทึกแล้ว เปลี่ยนใจได้โดยกดอีกปุ่ม</>
                    : 'คุณยังไม่ได้ตอบ'}
                </p>
                {error && <p className="minus" role="alert"><b>{error}</b></p>}
                <p className="hint">ตอบได้ถึง {dateTime(r.closesAt)}</p>
              </>
            ) : me ? (
              <p className="answer">{me.role === 'donor' ? 'ตอบได้เฉพาะคนที่ร่วมบุญก่อนเปิดโหวต' : 'บัญชีของมูลนิธิโหวตไม่ได้'}</p>
            ) : (
              <><Link className="btn gold wide" to="/open" state={{ next: `/request/${id}` }}>เปิดบุญของฉันเพื่อโหวต</Link><p className="hint">โหวตได้เฉพาะคนที่ร่วมบุญก่อนเปิดโหวต</p></>
            )}
          </Section>
        )}
        <Section title={open ? 'ตอนนี้มีคนยินยอมกี่คน' : 'ผลโหวต'} hint="ทุกคนมี 1 เสียงเท่ากัน ไม่ว่าร่วมบุญเท่าไร">
          <div className="gauge">
            <div className="arch">
              <svg aria-hidden="true" viewBox="0 0 300 182" fill="none">
                <path d="M20 172A130 130 0 0 1 280 172" stroke="#2C4A70" strokeWidth="22" />
                <path className="fill" d="M20 172A130 130 0 0 1 280 172" pathLength={100} stroke="#D9B45B" strokeWidth="22" strokeDasharray={`${t.percent} 100`} />
                <path d="M184.6 65.5L195.7 31.2" stroke="#FFFFFF" strokeWidth="5" />
              </svg>
              <span className="mark">ต้องเลยขีดนี้</span>
              <div className="reading"><span>ยินยอมแล้ว</span><strong>{t.yes} คน</strong></div>
            </div>
            <p>ต้องได้อย่างน้อย {t.needed} คน<br /><b>{t.passed ? 'เสียงครบแล้ว' : `ยังขาดอีก ${t.missing} คน`}</b></p>
          </div>
          <dl className="facts">
            <Row label="ยินยอมล่วงหน้าตามแผน" value={`${t.plan} คน`} />
            <Row label="กดยินยอมรอบนี้" value={`${t.pressed} คน`} />
            <Row label="ไม่ยินยอม" value={`${t.no} คน`} />
            <Row label="ยังไม่ได้ตอบ" value={`${t.waiting} คน`} />
            <Row label="มีสิทธิ์โหวตทั้งหมด" value={`${t.eligible} คน`} strong />
          </dl>
        </Section>
        <Section title="ตอนนี้ถึงขั้นไหนแล้ว">
          {r.status === 'rejected' ? (
            <p className="answer"><b>ไม่มีการใช้เงิน</b><br />{r.note}</p>
          ) : (
            <ol className="track">
              {ORDER.map((o, i) => {
                const state = r.status === 'done' || i < step ? 'past' : i === step ? 'now' : 'next';
                return <li key={o.status} className={state} aria-current={state === 'now' ? 'step' : undefined}><span>{state === 'past' ? <Icon name="check" size={22} weight={3} /> : i + 1}</span><b>{state === 'now' ? o.now : o.past}{state === 'now' && <em>ตอนนี้</em>}</b></li>;
              })}
            </ol>
          )}
          {hasEvidence && <Link className="btn navy wide" to={`/evidence/${id}`}>ดูใบเสร็จและรูป</Link>}
        </Section>
      </main>
    </>
  );
}
