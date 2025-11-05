import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import translation files
import he from '../locales/he.json';
import en from '../locales/en.json';

const LANGUAGE_KEY = '@basketball_coach_language';

// Get stored language or device language
const getInitialLanguage = async () => {
  try {
    const storedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (storedLanguage) {
      return storedLanguage;
    }
    // Default to device language, or Hebrew if not supported
    const locales = Localization.getLocales();
    const deviceLanguage = locales[0]?.languageCode || 'he';
    return ['he', 'en'].includes(deviceLanguage) ? deviceLanguage : 'he';
  } catch (error) {
    return 'he'; // Default to Hebrew
  }
};

// Initialize i18n
const initI18n = async () => {
  const initialLanguage = await getInitialLanguage();

  i18n
    .use(initReactI18next)
    .init({
      resources: {
        he: { translation: he },
        en: { translation: en },
      },
      lng: initialLanguage,
      fallbackLng: 'he',
      interpolation: {
        escapeValue: false,
      },
    });
};

// Initialize on app start
initI18n();

// Function to change language
export const changeLanguage = async (language: string) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
    await i18n.changeLanguage(language);
  } catch (error) {
    console.error('Error changing language:', error);
  }
};

// Function to get current language
export const getCurrentLanguage = () => i18n.language;

// Function to check if RTL
export const isRTL = () => i18n.language === 'he';

export default i18n;
