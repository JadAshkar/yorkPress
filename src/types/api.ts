import { StudyStatus } from './enums';
import { Observation, Question, User } from './models';

// ─── Auth ────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number; // Unix timestamp (ms)
  refreshTokenExpiresAt: number;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

// ─── Studies ─────────────────────────────────────────────────────────────────
export interface GetStudiesParams {
  status?: StudyStatus;
  search?: string;
}

export interface CreateStudyRequest {
  title: string;
  description: string;
  status: StudyStatus;
}

export type UpdateStudyRequest = Partial<CreateStudyRequest>;

// ─── Forms ───────────────────────────────────────────────────────────────────
export interface CreateFormRequest {
  studyId: string;
  title: string;
  questions: Omit<Question, 'id' | 'formId'>[];
}

// ─── Observations ─────────────────────────────────────────────────────────────
export interface SubmitObservationRequest {
  observation: Observation;
}

export interface SubmitObservationResponse {
  success: boolean;
  serverId?: string;
}

// ─── Generic wrapper ─────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  error?: string;
}
