import {
  CreateStudyRequest,
  GetStudiesParams,
  UpdateStudyRequest,
} from "../../types/api";
import { Study } from "../../types/models";

export interface IStudyRepository {
  getStudies(params?: GetStudiesParams): Promise<Study[]>;
  getStudyById(id: string): Promise<Study>;
  createStudy(request: CreateStudyRequest): Promise<Study>;
  updateStudy(id: string, request: UpdateStudyRequest): Promise<Study>;
}
