import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from '../App';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { TabBar, TopBar } from '../components/Layout';
import { MoneyBar } from '../components/Money';
import { Section } from '../components/Section';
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
      <div className="cover tall"><Art name={project.art} /></div>
      <main className="page sheet">
        <div className="headline">
          <h2 className="question">{project.title}</h2>
          <p className="people"><Icon name="user" size={24} />{project.donorCount} คนร่วมบุญ</p>
        </div>
        <Section title="เงินของงานบุญนี้">
          <div className="panel">
            <MoneyBar {...t} />
            <p className="hint">ต้องการทั้งหมด {money(project.goal)} บาท</p>
          </div>
        </Section>
        {request && (
          <Section title={voting ? 'มูลนิธิกำลังขอใช้เงิน' : 'การใช้เงินครั้งล่าสุด'}>
            <div className="todo">
              <p className="todohead"><span><Icon name="vote" size={30} /></span>{voting ? 'กำลังรอผลโหวต' : 'ดูว่าถึงขั้นไหนแล้ว'}</p>
              <p><strong>{money(request.amount)} บาท</strong>เพื่อใช้กับ{request.purpose}</p>
              <Link className="btn navy wide" to={`/request/${request.id}`}>{voting ? 'ดูและโหวตคำขอใช้เงิน' : 'ดูคำขอใช้เงิน'}</Link>
            </div>
          </Section>
        )}
        <Section title="รายการเงินเข้าและเงินออก" hint="รายการล่าสุดอยู่บนสุด">
          <ul className="moves">
            {rows.map((e) => (
              <li key={e.id} className={e.amount < 0 ? 'spent' : 'got'}>
                <p className="move"><span className="tag"><i><Icon name={e.amount < 0 ? 'out' : 'in'} size={24} weight={2.4} /></i>{e.kind === 'refund' ? 'คืนเงิน' : e.amount < 0 ? 'เงินออก' : 'เงินเข้า'}</span><b>{e.amount < 0 ? '−' : '+'}{money(Math.abs(e.amount))} บาท</b></p>
                <p>{e.label}{e.kind === 'payout' ? '' : ` (${e.detail})`}</p>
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
        {open && <div className="dock"><Link className="btn gold wide" to={`/project/${id}/donate`}><Icon name="heart" size={28} />ร่วมบุญ</Link></div>}
      </main>
      {!open && <TabBar />}
    </>
  );
}
