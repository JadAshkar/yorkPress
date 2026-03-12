import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { studyRepository } from "../../repositories";
import { AppText } from "../../components/core/AppText";
import { AppButton } from "../../components/core/AppButton";
import { AppInput } from "../../components/core/AppInput";
import { StatusBadge } from "../../components/studies/StatusBadge";
import { LoadingView } from "../../components/core/LoadingView";
import { RowView } from "../../components/core/RowView";
import { AdminStackParamList } from "../../navigation/type";
import { CreateStudyRequest } from "../../types/api";
import { StudyStatus } from "../../types/enums";
import { Study } from "../../types/models";

type Props = NativeStackScreenProps<AdminStackParamList, "ManageStudies">;

const STATUS_OPTIONS = [
  StudyStatus.DRAFT,
  StudyStatus.ACTIVE,
  StudyStatus.ARCHIVED,
];

export default function ManageStudiesScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [studies, setStudies] = useState<Study[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingStudy, setEditingStudy] = useState<Study | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<CreateStudyRequest>({
    title: "",
    description: "",
    status: StudyStatus.DRAFT,
  });

  const load = async () => {
    setIsLoading(true);
    studyRepository
      .getStudies()
      .then(setStudies)
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm({ title: "", description: "", status: StudyStatus.DRAFT });
    setEditingStudy(null);
    setIsCreating(true);
  };

  const openEdit = (study: Study) => {
    setForm({
      title: study.title,
      description: study.description,
      status: study.status,
    });
    setEditingStudy(study);
    setIsCreating(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      Alert.alert(t("common.error"), t("common.requiredField"));
      return;
    }
    try {
      if (editingStudy) {
        await studyRepository.updateStudy(editingStudy.id, form);
        Alert.alert(t("common.ok"), t("admin.studyUpdated"));
      } else {
        await studyRepository.createStudy(form);
        Alert.alert(t("common.ok"), t("admin.studyCreated"));
      }
      setIsCreating(false);
      load();
    } catch (e: any) {
      Alert.alert(t("common.error"), e.message);
    }
  };

  if (isLoading) return <LoadingView />;

  if (isCreating) {
    return (
      <View style={styles.formContainer}>
        <AppInput
          label={t("admin.studyTitle") + " *"}
          placeholder={t("admin.studyTitlePlaceholder")}
          value={form.title}
          onChangeText={(v) => setForm((p) => ({ ...p, title: v }))}
        />
        <AppInput
          label={t("admin.studyDescription")}
          placeholder={t("admin.studyDescriptionPlaceholder")}
          value={form.description}
          onChangeText={(v) => setForm((p) => ({ ...p, description: v }))}
          multiline
          numberOfLines={4}
        />
        <AppText style={styles.fieldLabel}>{t("admin.studyStatus")}</AppText>
        <RowView style={styles.statusRow}>
          {STATUS_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.statusOpt,
                form.status === s && styles.statusOptActive,
              ]}
              onPress={() => setForm((p) => ({ ...p, status: s }))}
            >
              <AppText
                style={[
                  styles.statusOptText,
                  form.status === s && styles.statusOptTextActive,
                ]}
              >
                {t(`studies.status_${s}`)}
              </AppText>
            </TouchableOpacity>
          ))}
        </RowView>
        <RowView style={styles.formActions}>
          <AppButton
            label={t("common.cancel")}
            onPress={() => setIsCreating(false)}
            variant="secondary"
            style={styles.actionBtn}
          />
          <AppButton
            label={editingStudy ? t("admin.saveStudy") : t("admin.createStudy")}
            onPress={handleSave}
            style={styles.actionBtn}
          />
        </RowView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppButton
        label={`+ ${t("admin.createStudy")}`}
        onPress={openCreate}
        style={styles.createBtn}
      />
      <FlatList
        data={studies}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => openEdit(item)}>
            <RowView style={styles.cardRow}>
              <AppText style={styles.cardTitle}>{item.title}</AppText>
              <StatusBadge status={item.status} />
            </RowView>
            <AppText style={styles.cardEdit}>{t('common.edit')} {t('common.arrow')}</AppText>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  createBtn: { margin: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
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
  cardRow: { justifyContent: "space-between", marginBottom: 6 },
  cardTitle: { fontSize: 15, fontWeight: "600", color: "#1C1C1E", flex: 1 },
  cardEdit: { fontSize: 13, color: "#007AFF" },
  formContainer: { flex: 1, backgroundColor: "#F2F2F7", padding: 16 },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#3C3C43",
    marginBottom: 8,
  },
  statusRow: { gap: 8, marginBottom: 20 },
  statusOpt: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#C7C7CC",
    alignItems: "center",
  },
  statusOptActive: { borderColor: "#007AFF", backgroundColor: "#EBF5FF" },
  statusOptText: { fontSize: 13, color: "#3C3C43" },
  statusOptTextActive: { color: "#007AFF", fontWeight: "600" },
  formActions: { gap: 12 },
  actionBtn: { flex: 1 },
});
