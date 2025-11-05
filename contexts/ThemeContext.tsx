import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeColors, ThemeMode, getLightTheme, getDarkTheme, ACCENT_COLORS } from '../config/theme';

interface ThemeContextType {
  theme: ThemeColors;
  themeMode: ThemeMode;
  accentColor: string;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setAccentColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [accentColor, setAccentColorState] = useState<string>(ACCENT_COLORS.orange);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme settings
  useEffect(() => {
    loadThemeSettings();
  }, []);

  const loadThemeSettings = async () => {
    try {
      const [savedMode, savedColor] = await Promise.all([
        AsyncStorage.getItem('themeMode'),
        AsyncStorage.getItem('accentColor'),
      ]);

      if (savedMode) setThemeModeState(savedMode as ThemeMode);
      if (savedColor) setAccentColorState(savedColor);
    } catch (error) {
      console.error('Error loading theme settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem('themeMode', mode);
      setThemeModeState(mode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
    }
  };

  const setAccentColor = async (color: string) => {
    try {
      await AsyncStorage.setItem('accentColor', color);
      setAccentColorState(color);
    } catch (error) {
      console.error('Error saving accent color:', error);
    }
  };

  // Determine if dark mode should be active
  const isDark = themeMode === 'dark' || (themeMode === 'auto' && systemColorScheme === 'dark');

  // Get the appropriate theme
  const theme = isDark ? getDarkTheme(accentColor) : getLightTheme(accentColor);

  // Don't render until theme is loaded
  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        accentColor,
        isDark,
        setThemeMode,
        setAccentColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
