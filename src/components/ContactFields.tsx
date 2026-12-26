import { parsePhone, showPhone } from '../domain/phone';

/** ช่องชื่อและเบอร์ ใช้ทั้งตอนทำบุญและตอนแก้ข้อมูล */
export function ContactFields({ name, phone, onName, onPhone }: { name: string; phone: string; onName: (v: string) => void; onPhone: (v: string) => void }) {
  const ok = parsePhone(phone);
  return (
    <>
      <label htmlFor="name">ชื่อของคุณ</label>
      <input id="name" className="bigfield" autoComplete="name" maxLength={60} value={name} onChange={(e) => onName(e.target.value)} />
      <label htmlFor="phone">เบอร์มือถือ 10 ตัว</label>
      <input id="phone" className="bigfield" type="tel" inputMode="tel" autoComplete="tel" placeholder="08x-xxx-xxxx" value={phone} aria-describedby="phone-check" onChange={(e) => onPhone(e.target.value)} />
      <p id="phone-check" role="status" className={ok ? 'answer' : 'hint'}>{ok ? <>เราจะติดต่อคุณที่เบอร์<br /><b>{showPhone(ok)}</b><br />ตรวจดูว่าถูกต้องไหม</> : 'ใช้ติดต่อกลับเมื่อมีปัญหาเท่านั้น คนอื่นไม่เห็น'}</p>
    </>
  );
}
