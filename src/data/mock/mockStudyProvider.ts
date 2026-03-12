import { getMockStudies } from "./mockData";
import { simulateNetwork } from "./mockNetwork";
import { generateId } from "../../utils/uuid";
import { nowISO } from "../../utils/date";
import { Study } from "../../types/models";
import {
  GetStudiesParams,
  CreateStudyRequest,
  UpdateStudyRequest,
} from "../../types/api";
import { registerCacheReset } from "./mockCache";

// Mutable in-memory store (starts from seed data)
let studies: Study[] | null = null;

const getStudies = (): Study[] => {
  if (!studies) studies = [...getMockStudies()];
  return studies;
};

export const mockStudyProvider = {
  async getStudies(params?: GetStudiesParams): Promise<Study[]> {
    await simulateNetwork();

    let result = [...getStudies()];

    if (params?.status) {
      result = result.filter((s) => s.status === params.status);
    }
    if (params?.search?.trim()) {
      const q = params.search.toLowerCase();
      result = result.filter((s) => s.title.toLowerCase().includes(q));
    }
    return result;
  },

  async getStudyById(id: string): Promise<Study> {
    await simulateNetwork();
    const study = getStudies().find((s) => s.id === id);
    if (!study) throw new Error(`Study with id "${id}" not found.`);
    return study;
  },

  async createStudy(request: CreateStudyRequest): Promise<Study> {
    await simulateNetwork();
    const newStudy: Study = {
      id: generateId(),
      ...request,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    getStudies().push(newStudy);
    return newStudy;
  },

  async updateStudy(id: string, request: UpdateStudyRequest): Promise<Study> {
    await simulateNetwork();
    const list = getStudies();
    const index = list.findIndex((s) => s.id === id);
    if (index === -1) throw new Error(`Study with id "${id}" not found.`);
    list[index] = { ...list[index], ...request, updatedAt: nowISO() };
    return list[index];
  },
};

registerCacheReset(() => { studies = null; });