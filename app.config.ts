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
    icon: './assets/expo.icon',
    supportsTablet: false,
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "Hal-Holiday utilise votre position pour trouver les lieux halal les plus proches de vous.",
    },
  },
  android: {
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
};

export default config;
