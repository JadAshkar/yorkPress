import { QuestionType } from '../../types/enums';
import { Question, AnswersMap } from '../../types/models';
import { getMissingRequiredQuestions, hasPhotoRequiredQuestion } from '../validation';


const makeQuestion = (
  overrides: Partial<Question> & { type: QuestionType }
): Question =>
  ({
    id: 'q1',
    formId: 'f1',
    label: 'Test',
    required: true,
    order: 1,
    ...overrides,
  } as Question);

describe('getMissingRequiredQuestions', () => {
  it('returns required TEXT question when answer is missing', () => {
    const questions = [makeQuestion({ id: 'q1', type: QuestionType.TEXT })];
    const answers: AnswersMap = {};
    expect(getMissingRequiredQuestions(questions, answers)).toHaveLength(1);
  });

  it('returns required TEXT question when answer is empty string', () => {
    const questions = [makeQuestion({ id: 'q1', type: QuestionType.TEXT })];
    const answers: AnswersMap = { q1: { type: QuestionType.TEXT, value: '  ' } };
    expect(getMissingRequiredQuestions(questions, answers)).toHaveLength(1);
  });

  it('does NOT flag optional questions', () => {
    const questions = [makeQuestion({ id: 'q1', type: QuestionType.TEXT, required: false })];
    const answers: AnswersMap = {};
    expect(getMissingRequiredQuestions(questions, answers)).toHaveLength(0);
  });

  it('does NOT flag PHOTO_REQUIRED questions (handled separately)', () => {
    const questions = [makeQuestion({ id: 'q1', type: QuestionType.PHOTO_REQUIRED })];
    const answers: AnswersMap = {};
    expect(getMissingRequiredQuestions(questions, answers)).toHaveLength(0);
  });

  it('returns MULTI_CHOICE question when selection is empty', () => {
    const questions = [
      makeQuestion({ id: 'q1', type: QuestionType.MULTI_CHOICE, options: ['A', 'B'] }),
    ];
    const answers: AnswersMap = { q1: { type: QuestionType.MULTI_CHOICE, value: [] } };
    expect(getMissingRequiredQuestions(questions, answers)).toHaveLength(1);
  });

  it('does NOT flag MULTI_CHOICE question when at least one option selected', () => {
    const questions = [
      makeQuestion({ id: 'q1', type: QuestionType.MULTI_CHOICE, options: ['A', 'B'] }),
    ];
    const answers: AnswersMap = { q1: { type: QuestionType.MULTI_CHOICE, value: ['A'] } };
    expect(getMissingRequiredQuestions(questions, answers)).toHaveLength(0);
  });

  it('handles mix of answered and unanswered questions', () => {
    const questions = [
      makeQuestion({ id: 'q1', type: QuestionType.TEXT }),
      makeQuestion({ id: 'q2', type: QuestionType.NUMBER }),
    ];
    const answers: AnswersMap = { q1: { type: QuestionType.TEXT, value: 'Hello' } };
    const missing = getMissingRequiredQuestions(questions, answers);
    expect(missing).toHaveLength(1);
    expect(missing[0].id).toBe('q2');
  });
});

describe('hasPhotoRequiredQuestion', () => {
  it('returns true when form has PHOTO_REQUIRED question', () => {
    const questions = [makeQuestion({ type: QuestionType.PHOTO_REQUIRED })];
    expect(hasPhotoRequiredQuestion(questions)).toBe(true);
  });

  it('returns false when form has no PHOTO_REQUIRED question', () => {
    const questions = [makeQuestion({ type: QuestionType.TEXT })];
    expect(hasPhotoRequiredQuestion(questions)).toBe(false);
  });

  it('returns false for empty question list', () => {
    expect(hasPhotoRequiredQuestion([])).toBe(false);
  });
});
