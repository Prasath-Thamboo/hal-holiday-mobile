/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#2B1F14',
    background: '#FBF6EE',
    backgroundElement: '#F1E6D3',
    backgroundSelected: '#EADFC8',
    textSecondary: '#7A6650',
    primary: '#0E6E52',
    onPrimary: '#FDFBF6',
    border: '#E7D6B8',
    destructive: '#B3261E',
    terracotta: '#C1552E',
    onTerracotta: '#FDFBF6',
    gold: '#C9972E',
    onGold: '#2B1F14',
  },
  dark: {
    text: '#F6EEE1',
    background: '#1B140D',
    backgroundElement: '#2A2015',
    backgroundSelected: '#38291A',
    textSecondary: '#C3A98A',
    primary: '#29A67D',
    onPrimary: '#05170F',
    border: '#38291A',
    destructive: '#FF7A63',
    terracotta: '#E2864F',
    onTerracotta: '#1B0F06',
    gold: '#E0B65A',
    onGold: '#1B140D',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
// On web, NativeTabs renders as a floating top bar positioned absolutely over the
// content instead of taking up layout space, so screens must reserve room for it manually.
export const WebTopBarInset = Platform.select({ web: 76, default: 0 });
export const MaxContentWidth = 800;
