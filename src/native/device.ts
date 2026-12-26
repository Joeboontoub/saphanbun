import { App } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

/** true เฉพาะตอนเปิดเป็นแอปที่ติดตั้งในมือถือ เปิดในเว็บจะเป็น false */
export const isApp = Capacitor.isNativePlatform();

const CHANNEL = 'ship-bell';
const TEST_ID = 1;
export const TEST_SECONDS = 15;

export type Permission = 'granted' | 'denied' | 'ask';

/** เรียกครั้งเดียวตอนเปิดแอป คืนฟังก์ชันสำหรับเลิกฟัง */
export function startDevice(open: (path: string) => void): () => void {
  if (!isApp) return () => {};
  // Android ให้ตั้งเสียงได้ครั้งเดียวต่อช่อง ถ้าจะเปลี่ยนเสียงต้องเปลี่ยนชื่อช่องด้วย
  void LocalNotifications.createChannel({
    id: CHANNEL,
    name: 'ความคืบหน้างานบุญ',
    description: 'เรื่องที่รอคุณโหวต และการใช้เงินทุกขั้น',
    importance: 4,
    sound: 'ship_bell.wav',
    vibration: true,
  });
  // หัวแอปเป็นสีเข้ม ไอคอนแถบบนจึงต้องสว่าง ส่วนแถบล่างขึ้นกับว่าหน้าเว็บวาดถึงขอบจอหรือไม่
  void SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar });
  setTimeout(() => {
    const notice = document.querySelector('.notice');
    const toEdge = !!notice && parseFloat(getComputedStyle(notice).paddingTop) > 6;
    void SystemBars.setStyle({ style: toEdge ? SystemBarsStyle.Light : SystemBarsStyle.Dark, bar: SystemBarType.NavigationBar });
  }, 800);
  const listeners = [
    App.addListener('backButton', ({ canGoBack }) => (canGoBack ? window.history.back() : void App.minimizeApp())),
    LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) =>
      open(typeof notification.extra?.path === 'string' ? notification.extra.path : '/alerts'),
    ),
  ];
  return () => listeners.forEach((l) => void l.then((h) => h.remove()));
}

const read = (display: string): Permission => (display === 'granted' || display === 'denied' ? display : 'ask');
export const permission = async (): Promise<Permission> => read((await LocalNotifications.checkPermissions()).display);
export const askPermission = async (): Promise<Permission> => read((await LocalNotifications.requestPermissions()).display);

let nextId = 100;
/** เด้งและส่งเสียงทันที ถ้าผู้ใช้ยังไม่อนุญาตจะไม่ทำอะไร */
export async function notify(title: string, body: string, path: string): Promise<void> {
  if (!isApp || (await permission()) !== 'granted') return;
  await LocalNotifications.schedule({
    notifications: [{ id: nextId++, title, body, largeBody: body, channelId: CHANNEL, extra: { path }, isExactNotification: false }],
  });
}

/** ตั้งเตือนล่วงหน้า ให้ผู้ใช้มีเวลาปิดแอปแล้วฟังเสียง */
export async function testLater(): Promise<void> {
  await LocalNotifications.schedule({
    notifications: [{
      id: TEST_ID,
      title: 'ทดลองเสียงเตือน',
      body: 'ได้ยินเสียงระฆังไหม แตะที่นี่เพื่อกลับเข้าแอป',
      channelId: CHANNEL,
      extra: { path: '/alerts' },
      schedule: { at: new Date(Date.now() + TEST_SECONDS * 1000), allowWhileIdle: true },
    }],
  });
}
