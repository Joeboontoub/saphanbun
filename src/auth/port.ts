export interface Session {
  uid: string;
  phone: string;
}

export interface Pending {
  confirm(code: string): Promise<Session>;
  /** มีเฉพาะรุ่นทดลอง ใช้แสดงรหัสบนหน้าจอแทน SMS */
  demoCode?: string;
}

/** ช่องต่อระบบล็อกอิน เปลี่ยนตัวจริงกับตัวทดลองได้โดยไม่แก้หน้าจอ */
export interface AuthPort {
  readonly demo: boolean;
  sendCode(phone: string): Promise<Pending>;
  watch(onChange: (s: Session | null) => void): () => void;
  signOut(): Promise<void>;
}

export class AuthError extends Error {}
export const RESEND_SECONDS = 60;
