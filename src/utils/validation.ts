import { QuestionType } from "../types/enums";
import { AnswersMap, Question } from "../types/models";

export function getMissingRequiredQuestions(
  questions: Question[],
  answers: AnswersMap,
): Question[] {
  return questions.filter((q) => {
    if (!q.required) return false;
    if (q.type === QuestionType.PHOTO_REQUIRED) return false;

    const answer = answers[q.id];
    if (!answer) return true;

    switch (answer.type) {
      case QuestionType.TEXT:
        return !answer.value.trim();
      case QuestionType.NUMBER:
        // Catches empty string '', null, undefined, and NaN
        return (
          answer.value === null ||
          answer.value === undefined ||
          isNaN(Number(answer.value))
        );
      case QuestionType.MULTI_CHOICE:
        return answer.value.length === 0;
      default:
        return false;
    }
  });
}

export function hasPhotoRequiredQuestion(questions: Question[]): boolean {
  return questions.some((q) => q.type === QuestionType.PHOTO_REQUIRED);
}
