import { AuthError, type AuthPort, type Session } from './port.ts';

const KEY = 'saphanbun:session';
export const MAX_TRIES = 5;
export const CODE_LIFE_MS = 5 * 60_000;

function randomCode(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000;
  return String(n).padStart(6, '0');
}

/** ล็อกอินทดลอง ไม่ส่ง SMS และไม่ส่งเบอร์ออกจากเครื่อง */
export function demoAuth(now: () => number = Date.now): AuthPort {
  const listeners = new Set<(s: Session | null) => void>();
  let session: Session | null = null;
  try {
    session = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null;
  } catch {
    /* ใช้ได้โดยไม่จำการล็อกอิน */
  }
  const set = (s: Session | null) => {
    session = s;
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch {
      /* ไม่เป็นไร */
    }
    listeners.forEach((f) => f(s));
  };
  return {
    demo: true,
    async sendCode(phone) {
      const code = randomCode();
      const until = now() + CODE_LIFE_MS;
      let tries = 0;
      let used = false;
      return {
        demoCode: code,
        async confirm(input) {
          if (used || now() > until) throw new AuthError('รหัสหมดอายุ กดขอรหัสใหม่');
          if (tries >= MAX_TRIES) throw new AuthError('ใส่รหัสผิดหลายครั้ง กดขอรหัสใหม่');
          tries++;
          if (input !== code) throw new AuthError('รหัสไม่ถูกต้อง ลองดูอีกครั้ง');
          used = true;
          const s = { uid: `demo-${phone}`, phone };
          set(s);
          return s;
        },
      };
    },
    watch(f) {
      listeners.add(f);
      f(session);
      return () => listeners.delete(f);
    },
    async signOut() {
      set(null);
    },
  };
}
