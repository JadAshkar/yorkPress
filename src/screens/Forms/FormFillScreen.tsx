import React, { useEffect, useState, useCallback } from "react";
import { View, ScrollView, StyleSheet, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { formRepository } from "../../repositories";
import { observationStorage } from "../../data/storage/observationStorage";
import {
  getMissingRequiredQuestions,
  hasPhotoRequiredQuestion,
} from "../../utils/validation";
import { generateId } from "../../utils/uuid";
import { nowISO } from "../../utils/date";
import { QuestionRenderer } from "../../components/forms/QuestionRenderer";
import { PhotoQuestion } from "../../components/forms/PhotoQuestion";
import { AppButton } from "../../components/core/AppButton";
import { LoadingView } from "../../components/core/LoadingView";
import { ErrorView } from "../../components/core/ErrorView";
import { AppStackParamList } from "../../navigation/type";
import { SyncStatus, QuestionType } from "../../types/enums";
import { Question, AnswersMap, AnswerValue } from "../../types/models";
import { savePhotoToPermanentStorage, deleteAllPhotosForObservation } from "../../utils/fileStorage";

type Props = NativeStackScreenProps<AppStackParamList, "FormFill">;

export default function FormFillScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const { studyId, formId } = route.params;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [photoUris, setPhotoUris] = useState<string[]>([]); // temp URIs from picker
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    formRepository
      .getQuestionsByFormId(formId)
      .then(setQuestions)
      .catch((e) => setFetchError(e.message))
      .finally(() => setIsLoading(false));
  }, [formId]);

  const setAnswer = useCallback((questionId: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setErrors((prev) => ({ ...prev, [questionId]: "" }));
  }, []);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const missing = getMissingRequiredQuestions(questions, answers);
    missing.forEach((q) => {
      newErrors[q.id] = t("common.requiredField");
    });

    if (hasPhotoRequiredQuestion(questions) && photoUris.length === 0) {
      newErrors["__photos__"] = t("forms.photoRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sanitizeAnswers = (raw: AnswersMap): AnswersMap => {
    const sanitized: AnswersMap = {};
    for (const [questionId, answer] of Object.entries(raw)) {
      if (answer.type === QuestionType.NUMBER) {
        sanitized[questionId] = {
          type: QuestionType.NUMBER,
          value: Number(answer.value),
        };
      } else {
        sanitized[questionId] = answer;
      }
    }
    return sanitized;
  };

  // Copy all temp picker URIs to permanent app storage
  const persistPhotos = async (tempUris: string[]): Promise<string[]> => {
    const permanentUris = await Promise.all(
      tempUris.map((uri) => savePhotoToPermanentStorage(uri))
    );
    return permanentUris;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      Alert.alert(t("common.error"), t("forms.validationFailed"));
      return;
    }

    setIsSubmitting(true);
    let permanentUris: string[] = [];

    try {
      // Persist photos to permanent storage before saving observation
      permanentUris = await persistPhotos(photoUris);

      const observation = {
        id: generateId(),
        studyId,
        formId,
        answers: sanitizeAnswers(answers),
        photoUris: permanentUris, // ← permanent URIs, safe from OS cleanup
        createdAt: nowISO(),
        syncStatus: SyncStatus.PENDING,
        idempotencyKey: generateId(),
      };

      // Save locally first — offline-first approach
      await observationStorage.save(observation);

      Alert.alert(t("common.ok"), t("forms.observationSaved"), [
        { text: t("common.ok"), onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      // If observation save failed after photos were copied,
      // clean up the permanent files to avoid orphaned photos
      if (permanentUris.length > 0) {
        deleteAllPhotosForObservation(permanentUris);
      }
      Alert.alert(t("common.error"), e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const needsPhoto = hasPhotoRequiredQuestion(questions);
  const isFormValid =
    getMissingRequiredQuestions(questions, answers).length === 0 &&
    (!needsPhoto || photoUris.length > 0);

  if (isLoading) return <LoadingView />;
  if (fetchError) return <ErrorView message={fetchError} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {questions
        .filter((q) => q.type !== QuestionType.PHOTO_REQUIRED)
        .map((q) => (
          <QuestionRenderer
            key={q.id}
            question={q}
            value={answers[q.id]}
            onChange={(v) => setAnswer(q.id, v)}
            error={errors[q.id]}
          />
        ))}

      {needsPhoto && (
        <PhotoQuestion
          photoUris={photoUris}
          onChange={setPhotoUris}
          error={errors["__photos__"]}
        />
      )}

      <AppButton
        label={t("forms.submitObservation")}
        onPress={handleSubmit}
        loading={isSubmitting}
        disabled={!isFormValid}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  content: { padding: 16, paddingBottom: 48 },
  submitBtn: { marginTop: 8 },
});
