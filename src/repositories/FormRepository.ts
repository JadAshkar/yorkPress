import { IFormRepository } from "./interfaces/IFormRepository";
import { mockFormProvider } from "../data/mock/mockFormProvider";
import { CreateFormRequest } from "../types/api";
import { Form, Question } from "../types/models";

export class FormRepository implements IFormRepository {
  async getFormsByStudyId(studyId: string): Promise<Form[]> {
    return mockFormProvider.getFormsByStudyId(studyId);
  }

  async getFormById(id: string): Promise<Form> {
    return mockFormProvider.getFormById(id);
  }

  async getQuestionsByFormId(formId: string): Promise<Question[]> {
    return mockFormProvider.getQuestionsByFormId(formId);
  }

  async createForm(request: CreateFormRequest): Promise<Form> {
    return mockFormProvider.createForm(request);
  }

  async updateForm(
    id: string,
    request: Partial<CreateFormRequest>,
  ): Promise<Form> {
    return mockFormProvider.updateForm(id, request);
  }
}
