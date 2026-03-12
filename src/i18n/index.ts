import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './locales/en.json';
import ar from './locales/ar.json';

export const LANGUAGE_KEY = '@app_language';
export const SUPPORTED_LANGUAGES = ['en', 'ar'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

// Called once at boot — reads persisted language and applies RTL synchronously
export async function initI18n(): Promise<void> {
  const storedLang = await AsyncStorage.getItem(LANGUAGE_KEY) as AppLanguage | null;
  const language: AppLanguage = storedLang ?? 'en';

  const isRTL = language === 'ar';

  // Apply RTL BEFORE i18n init and BEFORE any component mounts
  I18nManager.allowRTL(isRTL);
  I18nManager.forceRTL(isRTL);

  await i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, ar: { translation: ar } },
    lng: language,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    compatibilityJSON: 'v4', // required for Android Hermes
  });
}

export default i18n;
