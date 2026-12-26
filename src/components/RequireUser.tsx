import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { User } from '../domain/types';
import { useStore } from '../state/store';

/** หน้าที่ต้องล็อกอิน ถ้ายังไม่ล็อกอินให้ไปหน้าเข้าสู่ระบบ แล้วกลับมาหน้าเดิม */
export function RequireUser({ children, only }: { children: (me: User) => ReactNode; only?: 'team' }) {
  const { me } = useStore();
  const { pathname } = useLocation();
  if (!me) return <Navigate to="/login" replace state={{ next: pathname }} />;
  if (only === 'team' && me.role === 'donor') return <Navigate to="/" replace />;
  return <>{children(me)}</>;
}
