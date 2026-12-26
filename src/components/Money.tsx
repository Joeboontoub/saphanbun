import { money } from '../domain/format';

/** แถบสรุปเงิน: ใช้ไปแล้วกับที่เหลือ มีคำและตัวเลขกำกับ ไม่พึ่งสีอย่างเดียว */
export function MoneyBar({ received, spent, balance }: { received: number; spent: number; balance: number }) {
  const used = received > 0 ? (spent / received) * 100 : 0;
  return (
    <div className="moneybar">
      <p className="total"><span>ได้รับบริจาคทั้งหมด</span><strong>{money(received)} บาท</strong></p>
      <div className="split" aria-hidden="true"><i style={{ width: `${used}%` }} /></div>
      <dl>
        <div><dt><i className="usedkey" />ใช้ไปแล้ว</dt><dd>{money(spent)} บาท</dd></div>
        <div><dt><i className="leftkey" />เหลืออยู่</dt><dd>{money(balance)} บาท</dd></div>
      </dl>
    </div>
  );
}
