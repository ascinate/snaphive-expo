/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const primary = '#E91E63';
const secondary = '#9C27B0';
const primaryGradient = ['#FF0080', '#7928CA'] as const; // More vibrant Pink to Purple

export const Colors = {
  light: {
    text: '#11181C',
    background: '#FFFFFF',
    tint: primary,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: primary,
    primary: primary,
    secondary: secondary,
    primaryGradient: primaryGradient,
    surface: '#F8F8F8',
    border: '#E5E5E5',
    error: '#FF3B30',
    success: '#34C759',
    surfaceSubtle: 'rgba(150, 150, 150, 0.05)',
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000',
    tint: primary,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: primary,
    primary: primary,
    secondary: secondary,
    primaryGradient: primaryGradient,
    surface: '#121212',
    border: '#2C2C2E',
    error: '#FF453A',
    success: '#32D74B',
    surfaceSubtle: 'rgba(255, 255, 255, 0.05)',
  },
};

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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
