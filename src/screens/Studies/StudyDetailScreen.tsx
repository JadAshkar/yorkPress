import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { studyRepository } from "../../repositories";
import { formRepository } from "../../repositories";
import { AppText } from "../../components/core/AppText";
import { StatusBadge } from "../../components/studies/StatusBadge";
import { LoadingView } from "../../components/core/LoadingView";
import { ErrorView } from "../../components/core/ErrorView";
import { EmptyView } from "../../components/core/EmptyView";
import { RowView } from "../../components/core/RowView";
import { AppStackParamList } from "../../navigation/type";
import { StudyStatus } from "../../types/enums";
import { Study, Form } from "../../types/models";
import { formatDate } from "../../utils/date";

type Props = NativeStackScreenProps<AppStackParamList, "StudyDetail">;

export default function StudyDetailScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const { studyId } = route.params;

  const [study, setStudy] = useState<Study | null>(null);
  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [s, f] = await Promise.all([
        studyRepository.getStudyById(studyId),
        formRepository.getFormsByStudyId(studyId),
      ]);
      setStudy(s);
      setForms(f.filter((form) => form.isActive));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [studyId]);

  if (isLoading) return <LoadingView />;
  if (error || !study)
    return <ErrorView message={error ?? undefined} onRetry={loadData} />;

  const isSubmittable = study.status === StudyStatus.ACTIVE;

  return (
    <View style={styles.container}>
      {/* Study Metadata */}
      <View style={styles.metaCard}>
        <RowView style={styles.metaHeader}>
          <AppText style={styles.studyTitle}>{study.title}</AppText>
          <StatusBadge status={study.status} />
        </RowView>
        <AppText style={styles.description}>{study.description}</AppText>
        <AppText style={styles.date}>
          {t("studies.updatedAt")}: {formatDate(study.updatedAt)}
        </AppText>
      </View>

      {/* Status Warning */}
      {!isSubmittable && (
        <View style={styles.warning}>
          <AppText style={styles.warningText}>
            {study.status === StudyStatus.DRAFT
              ? t("studies.draftWarning")
              : t("studies.archivedWarning")}
          </AppText>
        </View>
      )}

      {/* Forms */}
      <AppText style={styles.sectionTitle}>{t("studies.formsSection")}</AppText>
      <FlatList
        data={forms}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          forms.length === 0 && styles.listEmpty,
        ]}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.formCard, !isSubmittable && styles.formCardDisabled]}
            onPress={() =>
              isSubmittable &&
              navigation.navigate("FormFill", { studyId, formId: item.id })
            }
            activeOpacity={isSubmittable ? 0.75 : 1}
          >
            <RowView style={styles.formRow}>
              <AppText style={styles.formTitle}>{item.title}</AppText>
              <AppText style={styles.formVersion}>
                {t("forms.version")} {item.version}
              </AppText>
            </RowView>
            {isSubmittable && (
              <AppText style={styles.formAction}>
                 {t('common.arrow')} {t('forms.submitObservation')}
              </AppText>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <EmptyView message={t("studies.noForms")} icon="📋" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  metaCard: {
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
  metaHeader: { justifyContent: "space-between", marginBottom: 10, gap: 8 },
  studyTitle: { fontSize: 18, fontWeight: "700", color: "#1C1C1E", flex: 1 },
  description: {
    fontSize: 14,
    color: "#3C3C43",
    lineHeight: 22,
    marginBottom: 10,
  },
  date: { fontSize: 12, color: "#C7C7CC" },
  warning: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 12,
  },
  warningText: { fontSize: 13, color: "#92400E" },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8E8E93",
    marginHorizontal: 16,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  listEmpty: { flex: 1 },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  formCardDisabled: { opacity: 0.5 },
  formRow: { justifyContent: "space-between", marginBottom: 6 },
  formTitle: { fontSize: 15, fontWeight: "600", color: "#1C1C1E" },
  formVersion: { fontSize: 12, color: "#8E8E93" },
  formAction: { fontSize: 13, color: "#007AFF" },
});
