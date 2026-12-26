import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator, getAuth, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber, signOut, type User,
} from 'firebase/auth';
import { parsePhone, toE164 } from '../domain/phone';
import { AuthError, type AuthPort, type Session } from './port.ts';

const MESSAGES: Record<string, string> = {
  'auth/invalid-verification-code': 'รหัสไม่ถูกต้อง ลองดูอีกครั้ง',
  'auth/code-expired': 'รหัสหมดอายุ กดขอรหัสใหม่',
  'auth/too-many-requests': 'ขอรหัสบ่อยเกินไป รอสักครู่แล้วลองใหม่',
  'auth/quota-exceeded': 'วันนี้ส่งรหัสครบจำนวนแล้ว ลองใหม่พรุ่งนี้',
  'auth/invalid-phone-number': 'เบอร์โทรไม่ถูกต้อง',
  'auth/network-request-failed': 'ไม่มีอินเทอร์เน็ต ตรวจสัญญาณแล้วลองใหม่',
};
const friendly = (e: unknown): AuthError => {
  const code = (e as { code?: string }).code ?? '';
  return new AuthError(MESSAGES[code] ?? 'ส่งรหัสไม่สำเร็จ ลองใหม่อีกครั้ง');
};
const session = (u: User): Session => ({ uid: u.uid, phone: parsePhone(u.phoneNumber ?? '') ?? '' });

export function firebaseAuth(env: ImportMetaEnv): AuthPort {
  const auth = getAuth(
    initializeApp({ apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID }),
  );
  auth.languageCode = 'th';
  if (env.VITE_AUTH_EMULATOR) {
    connectAuthEmulator(auth, env.VITE_AUTH_EMULATOR, { disableWarnings: true });
    auth.settings.appVerificationDisabledForTesting = true;
  }
  let verifier: RecaptchaVerifier | null = null;
  return {
    demo: false,
    async sendCode(phone) {
      try {
        verifier?.clear();
        const box = document.createElement('div');
        document.body.append(box);
        verifier = new RecaptchaVerifier(auth, box, { size: 'invisible' });
        const pending = await signInWithPhoneNumber(auth, toE164(phone), verifier);
        return {
          async confirm(code) {
            try {
              return session((await pending.confirm(code)).user);
            } catch (e) {
              throw friendly(e);
            }
          },
        };
      } catch (e) {
        throw friendly(e);
      }
    },
    watch: (f) => onAuthStateChanged(auth, (u) => f(u ? session(u) : null)),
    signOut: () => signOut(auth),
  };
}
