import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { AppText } from "../core/AppText";
import { RowView } from "../core/RowView";
import { MultiChoiceQuestion as MQ } from "../../types/models";

interface Props {
  question: MQ;
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
}

export const MultiChoiceQuestion = ({
  question,
  value,
  onChange,
  error,
}: Props) => {
  const { t } = useTranslation();

  const toggle = (option: string) => {
    onChange(
      value.includes(option)
        ? value.filter((v) => v !== option)
        : [...value, option],
    );
  };

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>
        {question.label}
        {question.required ? " *" : ""}
      </AppText>
      <AppText style={styles.hint}>{t("forms.multiChoiceHint")}</AppText>
      {question.options.map((option) => {
        const selected = value.includes(option);
        return (
          <TouchableOpacity
            key={option}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => toggle(option)}
          >
            <RowView style={styles.optionRow}>
              <View
                style={[styles.checkbox, selected && styles.checkboxSelected]}
              >
                {selected && <AppText style={styles.checkmark}>✓</AppText>}
              </View>
              <AppText
                style={[
                  styles.optionText,
                  selected && styles.optionTextSelected,
                ]}
              >
                {option}
              </AppText>
            </RowView>
          </TouchableOpacity>
        );
      })}
      {error && <AppText style={styles.error}>{error}</AppText>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "500", color: "#3C3C43", marginBottom: 4 },
  hint: { fontSize: 12, color: "#8E8E93", marginBottom: 10 },
  option: {
    borderWidth: 1,
    borderColor: "#C7C7CC",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  optionSelected: { borderColor: "#007AFF", backgroundColor: "#EBF5FF" },
  optionRow: { gap: 10 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#C7C7CC",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: { backgroundColor: "#007AFF", borderColor: "#007AFF" },
  checkmark: { color: "#fff", fontSize: 12, fontWeight: "700" },
  optionText: { fontSize: 15, color: "#3C3C43" },
  optionTextSelected: { color: "#007AFF", fontWeight: "500" },
  error: { fontSize: 12, color: "#FF3B30", marginTop: 4 },
});
