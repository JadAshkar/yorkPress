import { mockStudyProvider } from "../data/mock/mockStudyProvider";
import {
  GetStudiesParams,
  CreateStudyRequest,
  UpdateStudyRequest,
} from "../types/api";
import { Study } from "../types/models";
import { IStudyRepository } from "./interfaces/IStudyRepository";   

export class StudyRepository implements IStudyRepository {
  async getStudies(params?: GetStudiesParams): Promise<Study[]> {
    return mockStudyProvider.getStudies(params);
  }

  async getStudyById(id: string): Promise<Study> {
    return mockStudyProvider.getStudyById(id);
  }

  async createStudy(request: CreateStudyRequest): Promise<Study> {
    return mockStudyProvider.createStudy(request);
  }

  async updateStudy(id: string, request: UpdateStudyRequest): Promise<Study> {
    return mockStudyProvider.updateStudy(id, request);
  }
}
