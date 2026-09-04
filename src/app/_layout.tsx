import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';
import { AuthProvider } from '@/lib/auth-context';
import { I18nProvider, useI18n } from '@/lib/i18n';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

const AppLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.light.primary,
    background: Colors.light.background,
    card: Colors.light.backgroundElement,
    text: Colors.light.text,
    border: Colors.light.border,
    notification: Colors.light.destructive,
  },
};

const AppDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.dark.primary,
    background: Colors.dark.background,
    card: Colors.dark.backgroundElement,
    text: Colors.dark.text,
    border: Colors.dark.border,
    notification: Colors.dark.destructive,
  },
};

function RootStack() {
  const { t } = useI18n();
  return (
    <>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="place/[slug]" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="sejour/[id]" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="promos/[id]" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="favorites" options={{ headerShown: true, title: t('favorites.title') }} />
        <Stack.Screen name="account/index" options={{ headerShown: true, title: t('account.title') }} />
        <Stack.Screen name="legal/privacy" options={{ headerShown: true, title: t('legal.privacy_nav') }} />
        <Stack.Screen name="legal/terms" options={{ headerShown: true, title: t('legal.terms_nav') }} />
        <Stack.Screen name="admin" />
        <Stack.Screen
          name="auth/login"
          options={{ headerShown: true, title: t('auth.login_title'), presentation: 'modal' }}
        />
        <Stack.Screen
          name="auth/register"
          options={{ headerShown: true, title: t('auth.register_title'), presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? AppDarkTheme : AppLightTheme}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <I18nProvider>
            <RootStack />
          </I18nProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
