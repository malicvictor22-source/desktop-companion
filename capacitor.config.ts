import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.desktopOS',
  appName: 'DesktopOS',
  webDir: 'dist',
  server: {
    url: 'https://63144bed-1ecf-4c29-855a-2b758e497454.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
};

export default config;
