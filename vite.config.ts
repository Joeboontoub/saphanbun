import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { APP_NAME, APP_NOTICE } from './src/config.ts';

// โหมด single รวมทุกอย่างเป็นไฟล์ HTML เดียว ใช้ทำหน้าตัวอย่าง
// โหมด android ไม่ใส่ตัวเก็บไฟล์ของ PWA เพราะไฟล์อยู่ในแอปแล้ว ถ้าใส่ อัปเดตแอปแล้วอาจยังเห็นรุ่นเก่า
export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: mode === 'single' ? false : 'public',
  build: { outDir: mode === 'single' ? 'dist-single' : mode === 'android' ? 'dist-android' : 'dist' },
  plugins: [
    react(),
    { name: 'app-name', transformIndexHtml: (html: string) => {
      const out = html.replaceAll('%APP_NAME%', APP_NAME);
      if (mode !== 'single') return out;
      return out
        .replace(/\s*<link rel="(icon|apple-touch-icon)"[^>]*>/g, '')
        .replace('</title>', '</title>\n    <meta name="claude:search" content="แอปบริจาคต้นแบบภาษาไทย เลือกโปรเจกต์ทำบุญ จำลองการโอน ดูสมุดบัญชีเงินเข้าออก โหวตให้เกิน 60% ก่อนใช้เงิน และตรวจหลักฐาน โทนน้ำเงินทหารเรือกับทองเหลือง ใช้ข้อมูลสมมติ ไม่รับเงินจริง">');
    } },
    mode === 'single'
      ? viteSingleFile()
      : mode !== 'android' && VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['icon.svg', 'apple-touch-icon.png'],
          workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
          manifest: {
            name: APP_NAME,
            short_name: APP_NAME,
            description: `บริจาคแล้วตามเงินได้ทุกบาท (${APP_NOTICE})`,
            lang: 'th',
            theme_color: '#0B1F3A',
            background_color: '#F4F7FA',
            display: 'standalone',
            icons: [
              { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
              { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
              { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            ],
          },
        }),
  ],
  test: { environment: 'node' },
}));
