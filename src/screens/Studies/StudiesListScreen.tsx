import React, { useEffect, useCallback } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useStudyStore } from "../../store/studyStore";
import { StudyCard } from "../../components/studies/StudyCard";
import { AppInput } from "../../components/core/AppInput";
import { LoadingView } from "../../components/core/LoadingView";
import { ErrorView } from "../../components/core/ErrorView";
import { EmptyView } from "../../components/core/EmptyView";
import { AppText } from "../../components/core/AppText";
import { RowView } from "../../components/core/RowView";
import { StudyStatus } from "../../types/enums";
import { AppStackParamList } from "../../navigation/type";

type Props = NativeStackScreenProps<AppStackParamList, "StudiesList">;

const FILTERS: Array<{ key: StudyStatus | "ALL"; labelKey: string }> = [
  { key: "ALL", labelKey: "studies.filterAll" },
  { key: StudyStatus.ACTIVE, labelKey: "studies.filterActive" },
  { key: StudyStatus.DRAFT, labelKey: "studies.filterDraft" },
  { key: StudyStatus.ARCHIVED, labelKey: "studies.filterArchived" },
];

export default function StudiesListScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const {
    studies,
    isLoading,
    error,
    searchQuery,
    activeFilter,
    fetchStudies,
    setSearch,
    setFilter,
  } = useStudyStore();

  useEffect(() => {
    fetchStudies();
  }, [activeFilter]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => fetchStudies(), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleStudyPress = useCallback(
    (studyId: string) => navigation.navigate("StudyDetail", { studyId }),
    [navigation],
  );

  if (isLoading && studies.length === 0) return <LoadingView />;
  if (error && studies.length === 0)
    return <ErrorView message={error} onRetry={fetchStudies} />;

  return (
    <View style={styles.container}>
      {/* Search */}
      <AppInput
        placeholder={t("studies.searchPlaceholder")}
        value={searchQuery}
        onChangeText={setSearch}
        containerStyle={styles.searchContainer}
      />

      {/* Filter Tabs */}
      <RowView style={styles.filters}>
        {FILTERS.map(({ key, labelKey }) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.filterTab,
              activeFilter === key && styles.filterTabActive,
            ]}
            onPress={() => setFilter(key)}
          >
            <AppText
              style={[
                styles.filterText,
                activeFilter === key && styles.filterTextActive,
              ]}
            >
              {t(labelKey)}
            </AppText>
          </TouchableOpacity>
        ))}
      </RowView>

      {/* List */}
      <FlatList
        data={studies}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <StudyCard study={item} onPress={() => handleStudyPress(item.id)} />
        )}
        contentContainerStyle={[
          styles.list,
          studies.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <EmptyView
            message={
              searchQuery ? t("studies.emptyFiltered") : t("studies.empty")
            }
            icon="🔬"
          />
        }
        onRefresh={fetchStudies}
        refreshing={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  searchContainer: { marginHorizontal: 16, marginTop: 16, marginBottom: 0 },
  filters: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#E5E5EA",
  },
  filterTabActive: { backgroundColor: "#007AFF" },
  filterText: { fontSize: 13, fontWeight: "500", color: "#3C3C43" },
  filterTextActive: { color: "#fff" },
  list: { padding: 16 },
  listEmpty: { flex: 1 },
});
