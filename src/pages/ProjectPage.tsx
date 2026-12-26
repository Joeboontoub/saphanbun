import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from '../App';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { TabBar, TopBar } from '../components/Layout';
import { Row, Section } from '../components/Section';
import { longDate, money } from '../domain/format';
import { findTampered, withBalance } from '../domain/ledger';
import { activeRequest, entriesOf, totalsOf } from '../state/select';
import { useStore } from '../state/store';

export function ProjectPage() {
  const { id = '' } = useParams();
  const { state, me } = useStore();
  const [check, setCheck] = useState<'idle' | 'ok' | 'bad'>('idle');
  const project = state.projects.find((p) => p.id === id);
  if (!project) return <NotFound />;
  const t = totalsOf(state, id);
  const request = activeRequest(state, id);
  const open = project.status === 'open' && (!me || me.role === 'donor');
  const voting = request?.status === 'voting';
  const rows = withBalance(entriesOf(state, id)).reverse();
  return (
    <>
      <TopBar title="รายละเอียดงานบุญ" back="/" />
      <div className="cover short"><Art name={project.art} /></div>
      <main className="page">
        <h2 className="question">{project.title}</h2>
        {(open || request) && (
          <Section title="คุณทำอะไรได้บ้าง">
            {open && <Link className="btn gold wide" to={`/project/${id}/donate`}>ร่วมบุญ</Link>}
            {request && (
              <>
                <Link className="btn navy wide" to={`/request/${request.id}`}>{voting ? 'ดูและโหวตคำขอใช้เงิน' : 'ดูคำขอใช้เงิน'}</Link>
                <p className="hint">มูลนิธิขอใช้เงิน {money(request.amount)} บาท {voting ? 'กำลังรอผลโหวต' : 'ดูว่าถึงขั้นไหนแล้ว'}</p>
              </>
            )}
          </Section>
        )}
        <Section title="สรุปเงินของงานบุญนี้">
          <dl className="facts">
            <Row label="ได้รับบริจาค" value={`${money(t.received)} บาท`} />
            <Row label="ใช้ไปแล้ว" value={`${money(t.spent)} บาท`} />
            <Row label="เหลืออยู่" value={`${money(t.balance)} บาท`} strong />
            <Row label="คนร่วมบุญ" value={`${project.donorCount} คน`} />
          </dl>
        </Section>
        <Section title="รายการเงินเข้าและเงินออก" hint="รายการล่าสุดอยู่บนสุด">
          <ul className="moves">
            {rows.map((e) => (
              <li key={e.id} className={e.amount < 0 ? 'spent' : 'got'}>
                <p className="move"><span className="tag"><Icon name={e.amount < 0 ? 'out' : 'in'} size={20} weight={2.6} />{e.amount < 0 ? 'เงินออก' : 'เงินเข้า'}</span><b>{money(Math.abs(e.amount))} บาท</b></p>
                <p>{e.label}{e.kind === 'donation' ? ` (${e.detail})` : ''}</p>
                <p className="muted">วันที่ {longDate(e.at)}<br />หลังรายการนี้เหลือ {money(e.balance)} บาท</p>
                {e.requestId && state.evidence.some((x) => x.requestId === e.requestId) && <Link className="btn vote wide" to={`/evidence/${e.requestId}`}>ดูใบเสร็จและรูป</Link>}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="ตรวจว่ามีใครแอบแก้บัญชีไหม" hint="กดปุ่ม แล้วแอปจะตรวจทุกรายการให้">
          <button className="btn vote wide" onClick={() => void findTampered(state.book).then((bad) => setCheck(bad ? 'bad' : 'ok'))}>
            <Icon name="lock" />ตรวจบัญชีตอนนี้
          </button>
          <div role="status">
            {check === 'ok' && <p className="ok"><Icon name="check" weight={2.6} />ตรวจแล้ว ไม่พบการแก้ไข</p>}
            {check === 'bad' && <p className="minus"><b>พบรายการที่ถูกแก้ไข โปรดแจ้งผู้ตรวจสอบ</b></p>}
          </div>
        </Section>
      </main>
      <TabBar />
    </>
  );
}
