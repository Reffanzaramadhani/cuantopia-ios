import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.cuantopia.app',
  appName: 'CuanTopia',
  webDir: 'dist',
  ios: {
    contentInset: 'never',
    backgroundColor: '#f9f9ff',
    preferredContentMode: 'mobile',
    allowsLinkPreview: false,
    scrollEnabled: true,
  },
};

export default config;
