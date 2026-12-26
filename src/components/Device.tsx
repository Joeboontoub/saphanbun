import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { askPermission, isApp, notify, permission, startDevice, TEST_SECONDS, testLater, type Permission } from '../native/device';
import { noticesFor } from '../state/select';
import { useStore } from '../state/store';
import { Section } from './Section';

/** ต่อแอปกับตัวเครื่อง: ปุ่มย้อนกลับ การแตะแจ้งเตือน และเสียงเมื่อมีเรื่องใหม่ */
export function DeviceLink() {
  const go = useNavigate();
  const { state, me } = useStore();
  const seen = useRef<{ uid: string; ids: Set<string> } | null>(null);

  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => startDevice((path) => goRef.current(path)), []);

  useEffect(() => {
    if (!isApp) return;
    // คนของมูลนิธิเห็นทุกเรื่องอยู่แล้ว ไม่ต้องดังทุกครั้งที่ตัวเองกดงาน
    if (me?.role !== 'donor') {
      seen.current = null;
      return;
    }
    const list = noticesFor(state, me);
    const before = seen.current;
    seen.current = { uid: me.uid, ids: new Set(list.map((n) => n.id)) };
    if (before?.uid !== me.uid) return;
    for (const n of list.filter((x) => !before.ids.has(x.id))) void notify(n.title, n.detail, '/alerts');
  }, [state, me]);
  return null;
}

/** ส่วน "เสียงเตือน" ในหน้าแจ้งเตือน เห็นเฉพาะในแอปที่ติดตั้ง */
export function SoundSection() {
  const [allowed, setAllowed] = useState<Permission>();
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!isApp) return;
    const check = () => void permission().then(setAllowed);
    check();
    // ผู้ใช้อาจไปเปิดสิทธิ์ในการตั้งค่าแล้วกลับมา
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
  if (!isApp || !allowed) return null;

  const test = () =>
    testLater().then(
      () => setMessage(`อีก ${TEST_SECONDS} วินาทีจะมีเสียงระฆัง ปิดหน้าจอหรือออกจากแอปได้เลย`),
      () => setMessage('ตั้งเตือนไม่สำเร็จ กรุณาลองอีกครั้ง'),
    );
  return (
    <Section title="เสียงเตือนบนเครื่องนี้">
      {allowed === 'granted' && <button className="btn vote wide" onClick={() => void test()}>ลองฟังเสียงเตือน</button>}
      {allowed === 'ask' && (
        <>
          <p>เปิดไว้ เพื่อให้เครื่องส่งเสียงเมื่อมีเรื่องใหม่</p>
          <button className="btn gold wide" onClick={() => void askPermission().then(setAllowed)}>เปิดเสียงเตือน</button>
        </>
      )}
      {allowed === 'denied' && <p className="answer">เสียงเตือนปิดอยู่ เปิดได้ที่ การตั้งค่าของเครื่อง แล้วเลือก แอป แอปนี้ และ การแจ้งเตือน</p>}
      {message && <p className="answer" role="status">{message}</p>}
    </Section>
  );
}
