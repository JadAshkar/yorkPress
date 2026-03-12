import React from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { AppText } from "../core/AppText";
import { StatusBadge } from "./StatusBadge";
import { RowView } from "../core/RowView";
import { Study } from "../../types/models";
import { formatDate } from "../../utils/date";

interface Props {
  study: Study;
  onPress: () => void;
}

export const StudyCard = ({ study, onPress }: Props) => {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <RowView style={styles.header}>
        <AppText style={styles.title} numberOfLines={2}>
          {study.title}
        </AppText>
        <StatusBadge status={study.status} />
      </RowView>
      <AppText style={styles.description} numberOfLines={2}>
        {study.description}
      </AppText>
      <AppText style={styles.date}>
        {t("studies.updatedAt")}: {formatDate(study.updatedAt)}
      </AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  header: { justifyContent: "space-between", marginBottom: 8, gap: 8 },
  title: { fontSize: 16, fontWeight: "600", color: "#1C1C1E", flex: 1 },
  description: {
    fontSize: 14,
    color: "#8E8E93",
    marginBottom: 10,
    lineHeight: 20,
  },
  date: { fontSize: 12, color: "#C7C7CC" },
});
