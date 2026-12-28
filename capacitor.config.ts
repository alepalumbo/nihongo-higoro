import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.nihongohigoro.app',
  appName: 'Nihongo Higoro',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1000,
      backgroundColor: '#fdf5e6',
      showSpinner: false,
    },
  },
}

export default config
