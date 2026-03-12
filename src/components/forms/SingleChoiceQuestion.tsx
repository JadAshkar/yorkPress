import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { AppText } from "../core/AppText";
import { RowView } from "../core/RowView";
import { SingleChoiceQuestion as SQ } from "../../types/models";

interface Props {
  question: SQ;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

export const SingleChoiceQuestion = ({
  question,
  value,
  onChange,
  error,
}: Props) => (
  <View style={styles.container}>
    <AppText style={styles.label}>
      {question.label}
      {question.required ? " *" : ""}
    </AppText>
    {question.options.map((option) => (
      <TouchableOpacity
        key={option}
        style={[styles.option, value === option && styles.optionSelected]}
        onPress={() => onChange(option)}
      >
        <RowView style={styles.optionRow}>
          <View
            style={[styles.radio, value === option && styles.radioSelected]}
          />
          <AppText
            style={[
              styles.optionText,
              value === option && styles.optionTextSelected,
            ]}
          >
            {option}
          </AppText>
        </RowView>
      </TouchableOpacity>
    ))}
    {error && <AppText style={styles.error}>{error}</AppText>}
  </View>
);

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#3C3C43",
    marginBottom: 10,
  },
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
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#C7C7CC",
  },
  radioSelected: { borderColor: "#007AFF", backgroundColor: "#007AFF" },
  optionText: { fontSize: 15, color: "#3C3C43" },
  optionTextSelected: { color: "#007AFF", fontWeight: "500" },
  error: { fontSize: 12, color: "#FF3B30", marginTop: 4 },
});
