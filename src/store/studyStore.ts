import { create } from "zustand";
import { studyRepository } from "../repositories";
import { GetStudiesParams } from "../types/api";
import { StudyStatus } from "../types/enums";
import { Study } from "../types/models";

interface StudyState {
  studies: Study[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  activeFilter: StudyStatus | "ALL";

  fetchStudies: () => Promise<void>;
  setSearch: (q: string) => void;
  setFilter: (f: StudyStatus | "ALL") => void;
}

export const useStudyStore = create<StudyState>((set, get) => ({
  studies: [],
  isLoading: false,
  error: null,
  searchQuery: "",
  activeFilter: "ALL",

  fetchStudies: async () => {
    set({ isLoading: true, error: null });
    try {
      const params: GetStudiesParams = {};
      const { activeFilter, searchQuery } = get();
      if (activeFilter !== "ALL") params.status = activeFilter;
      if (searchQuery.trim()) params.search = searchQuery;
      const studies = await studyRepository.getStudies(params);
      set({ studies });
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ isLoading: false });
    }
  },

  setSearch: (searchQuery) => set({ searchQuery }),
  setFilter: (activeFilter) => set({ activeFilter }),
}));
