import React from "react";
import { View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { AppText } from "../core/AppText";
import { AppButton } from "../core/AppButton";
import { RowView } from "../core/RowView";
import { SyncStatus } from "../../types/enums";
import { Observation } from "../../types/models";
import { formatDateTime } from "../../utils/date";

const STATUS_CONFIG = {
  [SyncStatus.PENDING]: { color: "#F59E0B", icon: "⏳" },
  [SyncStatus.SYNCING]: { color: "#3B82F6", icon: "🔄" },
  [SyncStatus.SYNCED]: { color: "#10B981", icon: "✅" },
  [SyncStatus.FAILED]: { color: "#EF4444", icon: "❌" },
};

interface Props {
  observation: Observation;
  onRetry: (id: string) => void;
}

export const SyncStatusItem = ({ observation, onRetry }: Props) => {
  const { t } = useTranslation();
  const { color, icon } = STATUS_CONFIG[observation.syncStatus];

  return (
    <View style={styles.card}>
      <RowView style={styles.row}>
        <AppText style={styles.icon}>{icon}</AppText>
        <View style={styles.info}>
          <AppText style={styles.id} numberOfLines={1}>
            {t('sync.observationId')}: {observation.id.slice(0, 8)}{t('common.truncated')}
          </AppText>
          <AppText style={styles.date}>
            {t('sync.createdAt')}: {formatDateTime(observation.createdAt)}
          </AppText>
          <AppText style={[styles.status, { color }]}>
            {t(`sync.${observation.syncStatus.toLowerCase()}`)}
          </AppText>
          {observation.errorMessage && (
            <AppText style={styles.error}>
              {t("sync.errorLabel")}: {observation.errorMessage}
            </AppText>
          )}
        </View>
        {observation.syncStatus === SyncStatus.FAILED && (
          <AppButton
            label={t("sync.retryOne")}
            onPress={() => onRetry(observation.id)}
            variant="secondary"
            style={styles.retryBtn}
            textStyle={styles.retryText}
          />
        )}
      </RowView>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  row: { gap: 12, alignItems: "flex-start" },
  icon: { fontSize: 22, marginTop: 2 },
  info: { flex: 1, gap: 3 },
  id: { fontSize: 13, fontWeight: "600", color: "#1C1C1E" },
  date: { fontSize: 12, color: "#8E8E93" },
  status: { fontSize: 13, fontWeight: "500" },
  error: { fontSize: 12, color: "#EF4444", marginTop: 2 },
  retryBtn: { paddingVertical: 6, paddingHorizontal: 12, minHeight: 36 },
  retryText: { fontSize: 13 },
});
