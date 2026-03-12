import { getMockForms, getMockQuestions } from './mockData';
import { simulateNetwork } from "./mockNetwork";
import { generateId } from "../../utils/uuid";
import { CreateFormRequest } from "../../types/api";
import { Form, Question } from "../../types/models";
import { registerCacheReset } from './mockCache';

let forms: Form[] | null = null;
let questions: Question[] | null = null;

const getForms = (): Form[] => {
  if (!forms) forms = [...getMockForms()];
  return forms;
};

const getQuestions = (): Question[] => {
  if (!questions) questions = [...getMockQuestions()];
  return questions;
};

export const mockFormProvider = {
  async getFormsByStudyId(studyId: string): Promise<Form[]> {
    await simulateNetwork();
    return getForms().filter((f) => f.studyId === studyId);
  },

  async getFormById(id: string): Promise<Form> {
    await simulateNetwork();
    const form = getForms().find((f) => f.id === id);
    if (!form) throw new Error(`Form with id "${id}" not found.`);
    return form;
  },

  async getQuestionsByFormId(formId: string): Promise<Question[]> {
    await simulateNetwork();
    return getQuestions()
      .filter((q) => q.formId === formId)
      .sort((a, b) => a.order - b.order);
  },

  async createForm(request: CreateFormRequest): Promise<Form> {
    await simulateNetwork();

    const formId = generateId();
    const newForm: Form = {
      id: formId,
      studyId: request.studyId,
      title: request.title,
      version: 1,
      isActive: true,
    };

    const newQuestions: Question[] = request.questions.map(
      (q, index) =>
        ({
          ...q,
          id: generateId(),
          formId,
          order: index + 1,
        }) as Question,
    );

    getForms().push(newForm);
    getQuestions().push(...newQuestions);
    return newForm;
  },

  async updateForm(
    id: string,
    request: Partial<CreateFormRequest>,
  ): Promise<Form> {
    await simulateNetwork();

    const index = getForms().findIndex((f) => f.id === id);
    if (index === -1) throw new Error(`Form with id "${id}" not found.`);

    getForms()[index] = {
      ...getForms()[index],
      ...(request.title ? { title: request.title } : {}),
      version: getForms()[index].version + 1,
    };

    // Replace questions if provided
    if (request.questions) {
      questions = getQuestions().filter((q) => q.formId !== id);
      const newQuestions: Question[] = request.questions.map(
        (q, index) =>
          ({
            ...q,
            id: generateId(),
            formId: id,
            order: index + 1,
          }) as Question,
      );
      questions.push(...newQuestions);
    }

    return getForms()[index];
  },
};

registerCacheReset(() => { forms = null; questions = null; });
