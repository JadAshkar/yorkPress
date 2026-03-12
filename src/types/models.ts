import { Role, StudyStatus, QuestionType, SyncStatus } from './enums';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface Study {
  id: string;
  title: string;
  description: string;
  status: StudyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Form {
  id: string;
  studyId: string;
  title: string;
  version: number;
  isActive: boolean;
}

interface BaseQuestion {
  id: string;
  formId: string;
  label: string;
  required: boolean;
  order: number;
}

export interface TextQuestion extends BaseQuestion {
  type: QuestionType.TEXT;
  options?: never;
}

export interface NumberQuestion extends BaseQuestion {
  type: QuestionType.NUMBER;
  options?: never;
}

export interface BooleanQuestion extends BaseQuestion {
  type: QuestionType.BOOLEAN;
  options?: never;
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: QuestionType.SINGLE_CHOICE;
  options: string[];
}

export interface MultiChoiceQuestion extends BaseQuestion {
  type: QuestionType.MULTI_CHOICE;
  options: string[];
}

export interface PhotoRequiredQuestion extends BaseQuestion {
  type: QuestionType.PHOTO_REQUIRED;
  options?: never;
}

// Single union type used everywhere
export type Question =
  | TextQuestion
  | NumberQuestion
  | BooleanQuestion
  | SingleChoiceQuestion
  | MultiChoiceQuestion
  | PhotoRequiredQuestion;

// Answers (discriminated union by question type)
export type AnswerValue =
  | { type: QuestionType.TEXT; value: string }
  | { type: QuestionType.NUMBER; value: number }
  | { type: QuestionType.BOOLEAN; value: boolean }
  | { type: QuestionType.SINGLE_CHOICE; value: string }
  | { type: QuestionType.MULTI_CHOICE; value: string[] }
  | { type: QuestionType.PHOTO_REQUIRED; value: null }; // photo tracked via photoUris

// Map of questionId → answer
export type AnswersMap = Record<string, AnswerValue>;

// Observation
export interface Observation {
  id: string;             // UUID v4
  studyId: string;
  formId: string;
  answers: AnswersMap;
  photoUris: string[];    // local file URIs
  createdAt: string;      // ISO 8601
  syncStatus: SyncStatus;
  idempotencyKey: string; // UUID v4 — never changes after creation
  errorMessage?: string;  // populated on FAILED
}
