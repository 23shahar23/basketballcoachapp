export type ThemeMode = 'light' | 'dark' | 'auto';

export interface ThemeColors {
  // Primary colors
  primary: string;
  primaryLight: string;
  primaryDark: string;

  // Background colors
  background: string;
  backgroundSecondary: string;
  cardBackground: string;

  // Text colors
  text: string;
  textSecondary: string;
  textLight: string;

  // UI colors
  border: string;
  divider: string;
  shadow: string;

  // Status colors
  success: string;
  error: string;
  warning: string;
  info: string;

  // Header
  headerBackground: string;
  headerText: string;
}

export const ACCENT_COLORS = {
  orange: '#F97316',
  blue: '#3B82F6',
  green: '#10B981',
  purple: '#8B5CF6',
  red: '#EF4444',
  pink: '#EC4899',
};

export const getLightTheme = (accentColor: string): ThemeColors => ({
  primary: accentColor,
  primaryLight: `${accentColor}15`,
  primaryDark: adjustBrightness(accentColor, -20),

  background: '#FFFFFF',
  backgroundSecondary: '#FFFFFF',
  cardBackground: '#FFFFFF',

  text: '#1F2937',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',

  border: '#E5E7EB',
  divider: '#F3F4F6',
  shadow: '#000000',

  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  headerBackground: '#FFFFFF',
  headerText: '#1F2937',
});

export const getDarkTheme = (accentColor: string): ThemeColors => ({
  primary: accentColor,
  primaryLight: `${accentColor}30`,
  primaryDark: adjustBrightness(accentColor, 20),

  background: '#111827',
  backgroundSecondary: '#1F2937',
  cardBackground: '#1F2937',

  text: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textLight: '#9CA3AF',

  border: '#374151',
  divider: '#374151',
  shadow: '#000000',

  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  headerBackground: accentColor,
  headerText: '#FFFFFF',
});

// Helper function to adjust brightness
function adjustBrightness(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;

  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1);
}
