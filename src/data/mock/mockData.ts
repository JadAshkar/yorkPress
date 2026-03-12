
import i18n from '../../i18n';
import { Role, StudyStatus, QuestionType } from '../../types/enums';
import { User, Study, Form, Question } from '../../types/models';

const t = (key: string) => i18n.t(key);

export const MOCK_CREDENTIALS: Record<string, string> = {
  'user@research.com': 'password123',
  'admin@research.com': 'admin123',
};

// Users
export const getMockUsers = (): User[] => [
  {
    id: 'user-001',
    email: 'user@research.com',
    name: 'Sara Ahmed',
    role: Role.USER,
  },
  {
    id: 'admin-001',
    email: 'admin@research.com',
    name: 'Dr. Khalid Omar',
    role: Role.ADMIN,
  },
];

//  Studies
export const getMockStudies = (): Study[] => [
  {
    id: 'study-001',
    title: t('mockData.studies.study001Title'),
    description: t('mockData.studies.study001Description'),
    status: StudyStatus.ACTIVE,
    createdAt: '2026-01-10T08:00:00.000Z',
    updatedAt: '2026-02-15T10:30:00.000Z',
  },
  {
    id: 'study-002',
    title: t('mockData.studies.study002Title'),
    description: t('mockData.studies.study002Description'),
    status: StudyStatus.ACTIVE,
    createdAt: '2026-01-20T09:00:00.000Z',
    updatedAt: '2026-02-20T11:00:00.000Z',
  },
  {
    id: 'study-003',
    title: t('mockData.studies.study003Title'),
    description: t('mockData.studies.study003Description'),
    status: StudyStatus.DRAFT,
    createdAt: '2026-02-01T07:30:00.000Z',
    updatedAt: '2026-02-01T07:30:00.000Z',
  },
  {
    id: 'study-004',
    title: t('mockData.studies.study004Title'),
    description: t('mockData.studies.study004Description'),
    status: StudyStatus.ARCHIVED,
    createdAt: '2025-06-01T08:00:00.000Z',
    updatedAt: '2025-12-31T23:59:00.000Z',
  },
];

//  Forms
export const getMockForms = (): Form[] => [
  { id: 'form-001', studyId: 'study-001', title: t('mockData.forms.form001Title'), version: 1, isActive: true },
  { id: 'form-002', studyId: 'study-001', title: t('mockData.forms.form002Title'), version: 2, isActive: true },
  { id: 'form-003', studyId: 'study-001', title: t('mockData.forms.form003Title'), version: 1, isActive: false },
  { id: 'form-004', studyId: 'study-002', title: t('mockData.forms.form004Title'), version: 1, isActive: true },
  { id: 'form-005', studyId: 'study-002', title: t('mockData.forms.form005Title'), version: 1, isActive: true },
  { id: 'form-006', studyId: 'study-003', title: t('mockData.forms.form006Title'), version: 1, isActive: true },
];

//  Questions
export const getMockQuestions = (): Question[] => [
  // form-001: Daily Air Reading
  {
    id: 'q-001', formId: 'form-001',
    type: QuestionType.NUMBER,
    label: t('mockData.questions.q001Label'),
    required: true, order: 1,
  },
  {
    id: 'q-002', formId: 'form-001',
    type: QuestionType.SINGLE_CHOICE,
    label: t('mockData.questions.q002Label'),
    required: true, order: 2,
    options: [
      t('mockData.questions.q002Opt1'),
      t('mockData.questions.q002Opt2'),
      t('mockData.questions.q002Opt3'),
      t('mockData.questions.q002Opt4'),
    ],
  },
  {
    id: 'q-003', formId: 'form-001',
    type: QuestionType.BOOLEAN,
    label: t('mockData.questions.q003Label'),
    required: true, order: 3,
  },
  {
    id: 'q-004', formId: 'form-001',
    type: QuestionType.PHOTO_REQUIRED,
    label: t('mockData.questions.q004Label'),
    required: true, order: 4,
  },
  {
    id: 'q-005', formId: 'form-001',
    type: QuestionType.TEXT,
    label: t('mockData.questions.q005Label'),
    required: false, order: 5,
  },

  // form-004: Meal Intake Form
  {
    id: 'q-006', formId: 'form-004',
    type: QuestionType.TEXT,
    label: t('mockData.questions.q006Label'),
    required: true, order: 1,
  },
  {
    id: 'q-007', formId: 'form-004',
    type: QuestionType.MULTI_CHOICE,
    label: t('mockData.questions.q007Label'),
    required: true, order: 2,
    options: [
      t('mockData.questions.q007Opt1'),
      t('mockData.questions.q007Opt2'),
      t('mockData.questions.q007Opt3'),
      t('mockData.questions.q007Opt4'),
      t('mockData.questions.q007Opt5'),
      t('mockData.questions.q007Opt6'),
    ],
  },
  {
    id: 'q-008', formId: 'form-004',
    type: QuestionType.NUMBER,
    label: t('mockData.questions.q008Label'),
    required: true, order: 3,
  },
  {
    id: 'q-009', formId: 'form-004',
    type: QuestionType.BOOLEAN,
    label: t('mockData.questions.q009Label'),
    required: false, order: 4,
  },
  {
    id: 'q-010', formId: 'form-004',
    type: QuestionType.PHOTO_REQUIRED,
    label: t('mockData.questions.q010Label'),
    required: true, order: 5,
  },

  // form-006: Baseline Questionnaire
  {
    id: 'q-011', formId: 'form-006',
    type: QuestionType.TEXT,
    label: t('mockData.questions.q011Label'),
    required: true, order: 1,
  },
  {
    id: 'q-012', formId: 'form-006',
    type: QuestionType.SINGLE_CHOICE,
    label: t('mockData.questions.q012Label'),
    required: true, order: 2,
    options: [
      t('mockData.questions.q012Opt1'),
      t('mockData.questions.q012Opt2'),
      t('mockData.questions.q012Opt3'),
      t('mockData.questions.q012Opt4'),
    ],
  },
];
