import type { CapacitorConfig } from '@capacitor/cli';
import { APP_NAME } from './src/config.ts';

const config: CapacitorConfig = {
  appId: 'app.web.jojocode.saphanbun',
  appName: APP_NAME,
  webDir: 'dist-android',
  backgroundColor: '#F4F7FA',
  plugins: {
    SystemBars: { style: 'LIGHT', initialViewportFitValueHint: 'cover' },
    LocalNotifications: { smallIcon: 'ic_stat_bridge', iconColor: '#16365F' },
  },
};

export default config;
