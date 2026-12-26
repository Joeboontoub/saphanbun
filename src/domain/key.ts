// ตัดตัวที่อ่านสับสนออก เช่น 0 กับ O และ 1 กับ I
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LENGTH = 12;

/** สุ่มกุญแจบุญ 12 ตัว (60 บิต) */
export function newKey(): string {
  return [...crypto.getRandomValues(new Uint8Array(LENGTH))].map((b) => LETTERS[b % LETTERS.length]).join('');
}
export const showKey = (k: string): string => k.replace(/(.{4})(?=.)/g, '$1-');
/** รับแบบมีขีด เว้นวรรค หรือตัวพิมพ์เล็กได้ */
export function parseKey(input: string): string | null {
  const k = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return k.length === LENGTH && [...k].every((c) => LETTERS.includes(c)) ? k : null;
}

export function parseEmail(input: string): string | null {
  const e = input.trim();
  return e.length <= 100 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(e) ? e : null;
}
