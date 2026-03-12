import React from "react";
import { AppText } from "./core/AppText";
import { useLanguage } from "../i18n/useLanguage";
import { TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";

export const LanguageToggle = () => {
  const { currentLang, isChanging, switchLanguage } = useLanguage();
  const nextLang = currentLang === "en" ? "ar" : "en";
  const label = currentLang === "en" ? "عربي" : "English";

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => switchLanguage(nextLang)}
      disabled={isChanging}
    >
      {isChanging ? (
        <ActivityIndicator size="small" />
      ) : (
        <AppText style={styles.label}>{label}</AppText>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  label: { fontSize: 14, fontWeight: "600" },
});
