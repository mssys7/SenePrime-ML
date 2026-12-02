import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ml.seneprime.app',
  appName: 'SenePrime ML',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#064e3b',
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
