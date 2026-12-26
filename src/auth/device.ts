// ผู้ร่วมบุญไม่ต้องสมัครหรือใช้รหัสผ่าน เครื่องจำไว้ว่าเป็นใคร ถ้าเปลี่ยนเครื่องใช้กุญแจบุญ
// รุ่นที่ใช้ฐานข้อมูลกลางจะเปลี่ยนไฟล์นี้เป็นบัญชีไม่ระบุตัวตนของ Firebase โดยไม่ต้องแก้หน้าจอ
const KEY = 'saphanbun:session';

export interface DeviceAuth {
  current(): string | null;
  open(uid: string): void;
  close(): void;
}

export const newUid = (): string => `p-${crypto.randomUUID()}`;

export function deviceAuth(): DeviceAuth {
  let uid: string | null = null;
  try {
    uid = (JSON.parse(localStorage.getItem(KEY) ?? 'null') as { uid?: string } | null)?.uid ?? null;
  } catch {
    /* ใช้ได้โดยไม่จำหลังปิดหน้า */
  }
  const keep = () => {
    try {
      if (uid) localStorage.setItem(KEY, JSON.stringify({ uid }));
      else localStorage.removeItem(KEY);
    } catch {
      /* ไม่เป็นไร */
    }
  };
  return {
    current: () => uid,
    open(next) {
      uid = next;
      keep();
    },
    close() {
      uid = null;
      keep();
    },
  };
}
