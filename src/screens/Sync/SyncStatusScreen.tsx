import React, { useEffect } from "react";
import { View, FlatList, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useSyncStore } from "../../store/syncStore";
import { SyncStatusItem } from "../../components/sync/SyncStatusItem";
import { AppButton } from "../../components/core/AppButton";
import { EmptyView } from "../../components/core/EmptyView";
import { AppText } from "../../components/core/AppText";
import { RowView } from "../../components/core/RowView";
import { SyncStatus } from "../../types/enums";
import { formatDateTime } from "../../utils/date";

export default function SyncStatusScreen() {
  const { t } = useTranslation();
  const {
    observations,
    isSyncing,
    lastSyncedAt,
    loadObservations,
    syncAll,
    retryOne,
  } = useSyncStore();

  useEffect(() => {
    loadObservations();
  }, []);

  const pendingCount = observations.filter(
    (o) => o.syncStatus === SyncStatus.PENDING,
  ).length;
  const failedCount = observations.filter(
    (o) => o.syncStatus === SyncStatus.FAILED,
  ).length;
  const syncedCount = observations.filter(
    (o) => o.syncStatus === SyncStatus.SYNCED,
  ).length;

  return (
    <View style={styles.container}>
      {/* Summary Bar */}
      <View style={styles.summary}>
        <RowView style={styles.statsRow}>
          <View style={styles.stat}>
            <AppText style={[styles.statNum, { color: "#F59E0B" }]}>
              {pendingCount}
            </AppText>
            <AppText style={styles.statLabel}>{t("sync.pending")}</AppText>
          </View>
          <View style={styles.stat}>
            <AppText style={[styles.statNum, { color: "#EF4444" }]}>
              {failedCount}
            </AppText>
            <AppText style={styles.statLabel}>{t("sync.failed")}</AppText>
          </View>
          <View style={styles.stat}>
            <AppText style={[styles.statNum, { color: "#10B981" }]}>
              {syncedCount}
            </AppText>
            <AppText style={styles.statLabel}>{t("sync.synced")}</AppText>
          </View>
        </RowView>

        {lastSyncedAt && (
          <AppText style={styles.lastSync}>
            {t('sync.lastSynced')}: {formatDateTime(lastSyncedAt)}
          </AppText>
        )}

        <RowView style={styles.actions}>
          <AppButton
            label={t("sync.syncNow")}
            onPress={syncAll}
            loading={isSyncing}
            disabled={pendingCount === 0 && failedCount === 0}
            style={styles.syncBtn}
          />
          {failedCount > 0 && (
            <AppButton
              label={t("sync.retryAll")}
              onPress={syncAll}
              variant="danger"
              disabled={isSyncing}
              style={styles.syncBtn}
            />
          )}
        </RowView>
      </View>

      {/* Observation List */}
      <FlatList
        data={[...observations].reverse()}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SyncStatusItem observation={item} onRetry={retryOne} />
        )}
        contentContainerStyle={[
          styles.list,
          observations.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <EmptyView message={t("sync.noObservations")} icon="🗂️" />
        }
        onRefresh={loadObservations}
        refreshing={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  summary: {
    margin: 16,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statsRow: { justifyContent: "space-around", marginBottom: 12 },
  stat: { alignItems: "center", gap: 4 },
  statNum: { fontSize: 26, fontWeight: "700" },
  statLabel: { fontSize: 12, color: "#8E8E93" },
  lastSync: {
    fontSize: 12,
    color: "#C7C7CC",
    textAlign: "center",
    marginBottom: 12,
  },
  actions: { gap: 10 },
  syncBtn: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  listEmpty: { flex: 1 },
});
