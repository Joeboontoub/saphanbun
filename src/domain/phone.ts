/** รับเบอร์มือถือไทยได้หลายรูปแบบ คืน 0812345678 หรือ null ถ้าไม่ใช่เบอร์มือถือ */
export function parsePhone(input: string): string | null {
  const thaiDigits = input.replace(/[๐-๙]/g, (d) => String(d.charCodeAt(0) - 0x0e50));
  let d = thaiDigits.replace(/[^\d+]/g, '');
  if (d.startsWith('+66')) d = `0${d.slice(3)}`;
  else if (d.startsWith('66') && d.length === 11) d = `0${d.slice(2)}`;
  return /^0[689]\d{8}$/.test(d) ? d : null;
}

export const toE164 = (phone: string): string => `+66${phone.slice(1)}`;
export const showPhone = (p: string): string => `${p.slice(0, 3)}-${p.slice(3, 6)}-${p.slice(6)}`;
export const maskPhone = (p: string): string => `${p.slice(0, 3)}-xxx-${p.slice(6)}`;

export const parseCode = (input: string): string =>
  input.replace(/[๐-๙]/g, (d) => String(d.charCodeAt(0) - 0x0e50)).replace(/\D/g, '').slice(0, 6);
