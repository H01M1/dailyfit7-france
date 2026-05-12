import type { TextStyle } from 'react-native';

export const appTheme = {
  colors: {
    background: '#F8FCFF',
    surface: '#FFFFFF',
    primary: '#BFEFFF',
    primaryLight: '#D8F4FF',
    primaryStrong: '#2F6F83',
    primarySoft: '#D8F4FF',
    accent: '#FFE8A3',
    accentLight: '#FFF3BF',
    text: '#2F2A2D',
    textPrimary: '#2F2A2D',
    mutedText: '#6F666B',
    textSecondary: '#6F666B',
    border: '#CFEAF5',
    warning: '#D96C6C',
    success: '#4F8F6B',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 20,
  },
  typography: {
    header: {
      fontSize: 22,
      fontWeight: '700',
    } satisfies TextStyle,
    title: {
      fontSize: 30,
      fontWeight: '700',
      lineHeight: 38,
    } satisfies TextStyle,
    body: {
      fontSize: 19,
      lineHeight: 29,
    } satisfies TextStyle,
    button: {
      fontSize: 20,
      fontWeight: '700',
    } satisfies TextStyle,
    tabLabel: {
      fontSize: 13,
      fontWeight: '700',
    } satisfies TextStyle,
  },
} as const;

export type AppTheme = typeof appTheme;
