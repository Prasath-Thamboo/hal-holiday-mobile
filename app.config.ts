import type { ExpoConfig } from 'expo/config';

const androidGoogleMapsApiKey = process.env.ANDROID_GOOGLE_MAPS_API_KEY;

const config: ExpoConfig = {
  name: 'Hal-Holiday',
  slug: 'hal-holiday',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'halholiday',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.halholiday.app',
    icon: './assets/expo.icon',
    supportsTablet: false,
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "Hal-Holiday utilise votre position pour trouver les lieux halal les plus proches de vous.",
    },
  },
  android: {
    package: 'com.halholiday.app',
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'],
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-build-properties',
      {
        android: {
          usesCleartextTraffic: true,
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#208AEF',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    'expo-secure-store',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Hal-Holiday utilise votre position pour trouver les lieux halal les plus proches de vous.',
      },
    ],
    [
      'react-native-maps',
      androidGoogleMapsApiKey ? { androidGoogleMapsApiKey } : {},
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    eas: {
      projectId: '3267fee2-880a-4d64-8522-cfd494484e88',
    },
  },
};

export default config;
