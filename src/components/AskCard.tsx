import { Link } from 'react-router-dom';
import { longDate, money } from '../domain/format';
import type { SpendRequest } from '../domain/types';
import { Icon } from './Icon';

/** การ์ดเรื่องที่รอผู้ร่วมบุญโหวต */
export const AskCard = ({ request: r }: { request: SpendRequest }) => (
  <div className="todo">
    <p className="todohead"><span><Icon name="vote" size={30} /></span>มูลนิธิขอใช้เงิน</p>
    <p><strong>{money(r.amount)} บาท</strong>เพื่อใช้กับ{r.purpose}</p>
    <p>ตอบได้ถึงวันที่ {longDate(r.closesAt)}</p>
    <Link className="btn navy wide" to={`/request/${r.id}`}>อ่านและโหวต</Link>
  </div>
);
