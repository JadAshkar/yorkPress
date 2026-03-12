import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { useTranslation } from "react-i18next";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { formRepository } from "../../repositories";
import { generateId } from "../../utils/uuid";
import { AppText } from "../../components/core/AppText";
import { AppButton } from "../../components/core/AppButton";
import { AppInput } from "../../components/core/AppInput";
import { LoadingView } from "../../components/core/LoadingView";
import { RowView } from "../../components/core/RowView";
import { AdminStackParamList } from "../../navigation/type";
import { QuestionType } from "../../types/enums";

import { Question, Form } from "../../types/models";

type Props = NativeStackScreenProps<AdminStackParamList, "ManageForms">;

type DraftQuestion = Omit<Question, "id" | "formId"> & { tempId: string };

const QUESTION_TYPES = Object.values(QuestionType);

const buildEmptyQuestion = (): DraftQuestion => ({
  tempId: generateId(),
  type: QuestionType.TEXT,
  label: "",
  required: true,
  order: 0,
  options: [],
});

export default function ManageFormsScreen({ route }: Props) {
  const { t } = useTranslation();
  const { studyId } = route.params;

  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingForm, setEditingForm] = useState<Form | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([
    buildEmptyQuestion(),
  ]);

  const load = async () => {
    setIsLoading(true);
    formRepository
      .getFormsByStudyId(studyId)
      .then(setForms)
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, [studyId]);

  const openCreate = () => {
    setFormTitle("");
    setDraftQuestions([buildEmptyQuestion()]);
    setEditingForm(null);
    setIsCreating(true);
  };

  const openEdit = async (form: Form) => {
    const questions = await formRepository.getQuestionsByFormId(form.id);
    setFormTitle(form.title);
    setDraftQuestions(
      questions.map((q) => ({
        ...q,
        tempId: q.id,
        options: (q as any).options ?? [],
      })),
    );
    setEditingForm(form);
    setIsCreating(true);
  };

  // ─── Question Helpers ──────────────────────────────────────────────────────
  const updateQuestion = (tempId: string, patch: Partial<DraftQuestion>) => {
    setDraftQuestions((prev) =>
      prev.map((q) => (q.tempId === tempId ? { ...q, ...patch } : q)),
    );
  };

  const removeQuestion = (tempId: string) => {
    setDraftQuestions((prev) => prev.filter((q) => q.tempId !== tempId));
  };

  const addQuestion = () => {
    setDraftQuestions((prev) => [...prev, buildEmptyQuestion()]);
  };

  // ─── Save ─────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!formTitle.trim()) {
      Alert.alert(t("common.error"), t("common.requiredField"));
      return;
    }
    if (draftQuestions.some((q) => !q.label.trim())) {
      Alert.alert(
        t("common.error"),
        t("admin.questionLabel") + " " + t("common.requiredField"),
      );
      return;
    }

    const questions = draftQuestions.map((q, index) => ({
      type: q.type,
      label: q.label,
      required: q.required,
      order: index + 1,
      ...(q.options && q.options.length > 0 ? { options: q.options } : {}),
    }));

    try {
      if (editingForm) {
        await formRepository.updateForm(editingForm.id, {
          title: formTitle,
          questions: questions as any,
        });
        Alert.alert(t("common.ok"), t("admin.formUpdated"));
      } else {
        await formRepository.createForm({
          studyId,
          title: formTitle,
          questions: questions as any,
        });
        Alert.alert(t("common.ok"), t("admin.formCreated"));
      }
      setIsCreating(false);
      load();
    } catch (e: any) {
      Alert.alert(t("common.error"), e.message);
    }
  };

  if (isLoading) return <LoadingView />;

  // Form Builder UI 
  if (isCreating) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.formContent}
      >
        {/* Form Title */}
        <AppInput
          label={`${t("admin.formTitle")} *`}
          placeholder={t("admin.formTitlePlaceholder")}
          value={formTitle}
          onChangeText={setFormTitle}
        />

        {/* Questions */}
        <AppText style={styles.sectionTitle}>{t("admin.addQuestion")}</AppText>
        {draftQuestions.map((q, index) => (
          <View key={q.tempId} style={styles.questionCard}>
            <RowView style={styles.questionHeader}>
              <AppText style={styles.questionNum}> {t('admin.questionNumber', { number: index + 1 })}</AppText>
              <TouchableOpacity onPress={() => removeQuestion(q.tempId)}>
                <AppText style={styles.removeQ}>{t("common.delete")}</AppText>
              </TouchableOpacity>
            </RowView>

            {/* Label */}
            <AppInput
              label={t("admin.questionLabel") + " *"}
              placeholder={t("admin.questionLabel")}
              value={q.label}
              onChangeText={(v) => updateQuestion(q.tempId, { label: v })}
            />

            {/* Type Selector */}
            <AppText style={styles.fieldLabel}>
              {t("admin.questionType")}
            </AppText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.typeScroll}
            >
              <RowView style={styles.typeRow}>
                {QUESTION_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      q.type === type && styles.typeChipActive,
                    ]}
                    onPress={() => updateQuestion(q.tempId, { type })}
                  >
                    <AppText
                      style={[
                        styles.typeChipText,
                        q.type === type && styles.typeChipTextActive,
                      ]}
                    >
                      {type}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </RowView>
            </ScrollView>

            {/* Options (for choice types) */}
            {(q.type === QuestionType.SINGLE_CHOICE ||
              q.type === QuestionType.MULTI_CHOICE) && (
              <AppInput
                label={t("admin.questionOptions")}
                placeholder={t('admin.questionOptionsPlaceholder')}
                value={(q.options ?? []).join(", ")}
                onChangeText={(v) =>
                  updateQuestion(q.tempId, {
                    options: v
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            )}

            {/* Required Toggle */}
            <RowView style={styles.requiredRow}>
              <AppText style={styles.fieldLabel}>
                {t("admin.questionRequired")}
              </AppText>
              <TouchableOpacity
                style={[styles.toggle, q.required && styles.toggleActive]}
                onPress={() =>
                  updateQuestion(q.tempId, { required: !q.required })
                }
              >
                <AppText
                  style={[
                    styles.toggleText,
                    q.required && styles.toggleTextActive,
                  ]}
                >
                  {q.required ? t("common.yes") : t("common.no")}
                </AppText>
              </TouchableOpacity>
            </RowView>
          </View>
        ))}

        {/* Add Question */}
        <AppButton
          label={`+ ${t("admin.addQuestion")}`}
          onPress={addQuestion}
          variant="secondary"
          style={styles.addQ}
        />

        {/* Actions */}
        <RowView style={styles.formActions}>
          <AppButton
            label={t("common.cancel")}
            onPress={() => setIsCreating(false)}
            variant="secondary"
            style={styles.actionBtn}
          />
          <AppButton
            label={editingForm ? t("admin.saveForm") : t("admin.createForm")}
            onPress={handleSave}
            style={styles.actionBtn}
          />
        </RowView>
      </ScrollView>
    );
  }

  // Forms List
  return (
    <View style={styles.container}>
      <AppButton
        label={`+ ${t("admin.createForm")}`}
        onPress={openCreate}
        style={styles.createBtn}
      />
      <FlatList
        data={forms}
        keyExtractor={(f) => f.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => openEdit(item)}>
            <RowView style={styles.cardRow}>
              <View style={styles.cardInfo}>
                <AppText style={styles.cardTitle}>{item.title}</AppText>
                <AppText style={styles.cardMeta}>
                  {t("forms.version")} {item.version} ·{" "}
                  {item.isActive
                    ? t("studies.filterActive")
                    : t("common.noData")}
                </AppText>
              </View>
              <AppText style={styles.cardEdit}>{t('common.edit')} {t('common.arrow')}</AppText>
            </RowView>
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
  cardRow: { justifyContent: "space-between" },
  cardInfo: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 15, fontWeight: "600", color: "#1C1C1E" },
  cardMeta: { fontSize: 12, color: "#8E8E93" },
  cardEdit: { fontSize: 13, color: "#007AFF" },
  formContent: { padding: 16, paddingBottom: 48 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8E8E93",
    textTransform: "uppercase",
    marginBottom: 12,
  },
  questionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  questionHeader: { justifyContent: "space-between", marginBottom: 12 },
  questionNum: { fontSize: 14, fontWeight: "700", color: "#007AFF" },
  removeQ: { fontSize: 13, color: "#FF3B30" },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#3C3C43",
    marginBottom: 8,
  },
  typeScroll: { marginBottom: 14 },
  typeRow: { gap: 8 },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#C7C7CC",
    backgroundColor: "#F2F2F7",
  },
  typeChipActive: { borderColor: "#007AFF", backgroundColor: "#EBF5FF" },
  typeChipText: { fontSize: 12, color: "#3C3C43" },
  typeChipTextActive: { color: "#007AFF", fontWeight: "600" },
  requiredRow: { justifyContent: "space-between", marginTop: 4 },
  toggle: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#C7C7CC",
  },
  toggleActive: { borderColor: "#007AFF", backgroundColor: "#EBF5FF" },
  toggleText: { fontSize: 13, color: "#8E8E93" },
  toggleTextActive: { color: "#007AFF", fontWeight: "600" },
  addQ: { marginBottom: 20 },
  formActions: { gap: 12 },
  actionBtn: { flex: 1 },
});
