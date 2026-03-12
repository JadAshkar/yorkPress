import { useState } from "react";
import { I18nManager, Platform, Alert, DevSettings } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Updates from "expo-updates";
import i18n, { LANGUAGE_KEY, AppLanguage } from "./index";
import { resetMockCache } from "../data/mock/mockCache";

export function useLanguage() {
  const [isChanging, setIsChanging] = useState(false);
  const currentLang = i18n.language as AppLanguage;
  const isRTL = I18nManager.isRTL;

  // Works in both Expo Go (dev) and production builds
  const reloadApp = async () => {
    if (__DEV__) {
      // Expo Go / development mode — DevSettings.reload() is the correct API
      DevSettings.reload();
    } else {
      // Production build — use expo-updates
      await Updates.reloadAsync();
    }
  };

  async function switchLanguage(lang: AppLanguage) {
    if (lang === currentLang) return;
    setIsChanging(true);

    try {
      const shouldBeRTL = lang === "ar";

      // 1. Persist BEFORE reload so boot gate reads correct language
      await AsyncStorage.setItem(LANGUAGE_KEY, lang);

      // 2. Apply RTL flags
      I18nManager.allowRTL(shouldBeRTL);
      I18nManager.forceRTL(shouldBeRTL);

      // 3. Reset mock data cache so translated content reloads
      resetMockCache();

      // 4. If direction changes — must reload for layout to update
      if (shouldBeRTL !== isRTL) {
        Alert.alert(
          lang === "ar" ? "إعادة تشغيل" : "Restart Required",
          lang === "ar"
            ? "سيتم إعادة تشغيل التطبيق لتطبيق اتجاه النص الجديد."
            : "The app will restart to apply the new text direction.",
          [
            {
              text: lang === "ar" ? "حسناً" : "OK",
              onPress: reloadApp,
            },
          ],
        );
      } else {
        // Same direction — just switch language without reload
        await i18n.changeLanguage(lang);
        setIsChanging(false);
      }
    } catch (e) {
      setIsChanging(false);
    }
  }

  return { currentLang, isRTL, isChanging, switchLanguage };
}
