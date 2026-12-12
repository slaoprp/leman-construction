import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.saas-blueprint.mobile',
  appName: 'saas-blueprint-mobile',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
}

export default config
