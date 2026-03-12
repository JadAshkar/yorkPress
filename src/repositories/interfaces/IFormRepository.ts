import { CreateFormRequest } from "../../types/api";
import { Form, Question } from "../../types/models";


export interface IFormRepository {
  getFormsByStudyId(studyId: string): Promise<Form[]>;
  getFormById(id: string): Promise<Form>;
  getQuestionsByFormId(formId: string): Promise<Question[]>;
  createForm(request: CreateFormRequest): Promise<Form>;
  updateForm(id: string, request: Partial<CreateFormRequest>): Promise<Form>;
}
