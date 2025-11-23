import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { Colors } from '@/constants/Colors';

/**
 * React Native Paper Theme Configuration
 * Customized for TrimGo's premium brand identity
 */

export const trimGoTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.primary.gold,
    primaryContainer: Colors.primary.goldMuted,
    secondary: Colors.primary.navy,
    secondaryContainer: Colors.background.secondary,
    tertiary: Colors.primary.goldMuted,
    surface: Colors.background.card,
    surfaceVariant: Colors.background.secondary,
    background: Colors.background.primary,
    error: Colors.semantic.error,
    errorContainer: '#4A1F1F',
    onPrimary: Colors.background.primary,
    onPrimaryContainer: Colors.text.primary,
    onSecondary: Colors.text.primary,
    onSecondaryContainer: Colors.text.primary,
    onTertiary: Colors.background.primary,
    onSurface: Colors.text.primary,
    onSurfaceVariant: Colors.text.secondary,
    onError: Colors.text.primary,
    onErrorContainer: Colors.semantic.error,
    outline: Colors.neutral.coolGray,
    outlineVariant: Colors.background.secondary,
    shadow: Colors.background.primary,
    scrim: Colors.background.overlay,
    inverseSurface: Colors.neutral.softWhite,
    inverseOnSurface: Colors.background.primary,
    inversePrimary: Colors.primary.gold,
    elevation: {
      level0: Colors.background.primary,
      level1: Colors.background.secondary,
      level2: '#252830',
      level3: '#2D3038',
      level4: '#333640',
      level5: '#383C48',
    },
  },
};

export type AppTheme = typeof trimGoTheme;

