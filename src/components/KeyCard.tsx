import { useState } from 'react';
import { showKey } from '../domain/key';
import { Icon } from './Icon';

/** กุญแจบุญ แสดงเฉพาะเจ้าของ แยกจากใบบุญที่แชร์ได้ */
export function KeyCard({ value }: { value: string }) {
  const [said, setSaid] = useState('');
  const copy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(showKey(value)))
      .then(() => setSaid('คัดลอกแล้ว'), () => setSaid('คัดลอกไม่ได้ กรุณาจดหรือจับภาพหน้าจอแทน'));
  return (
    <div className="keycard">
      <p className="todohead"><span><Icon name="lock" size={28} /></span>กุญแจบุญของคุณ</p>
      <strong className="keytext">{showKey(value)}</strong>
      <p>ใช้เปิดบุญของคุณเมื่อเปลี่ยนมือถือ จดไว้หรือจับภาพหน้าจอนี้เก็บไว้</p>
      <p className="minus"><b>อย่าส่งให้คนอื่น</b> ใครมีกุญแจนี้จะโหวตแทนคุณได้</p>
      <button className="btn vote wide" onClick={() => void copy()}>คัดลอกกุญแจ</button>
      <p role="status" className="ok">{said}</p>
    </div>
  );
}
