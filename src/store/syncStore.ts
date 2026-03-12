import { create } from "zustand";
import { observationStorage } from "../data/storage/observationStorage";
import { Observation } from "../types/models";
import { SyncService } from "../services/SyncService";
import { nowISO } from "../utils/date";

interface SyncState {
  observations: Observation[];
  isSyncing: boolean;
  lastSyncedAt: string | null;

  loadObservations: () => Promise<void>;
  syncAll: () => Promise<void>;
  retryOne: (id: string) => Promise<void>;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  observations: [],
  isSyncing: false,
  lastSyncedAt: null,

  loadObservations: async () => {
    const all = await observationStorage.getAll();
    set({ observations: all });
  },

  syncAll: async () => {
    set({ isSyncing: true });
    try {
      await SyncService.syncAll();
    } finally {
      const observations = await observationStorage.getAll();
      set({ isSyncing: false, lastSyncedAt: nowISO(), observations });
    }
  },
  retryOne: async (id: string) => {
    set({ isSyncing: true });
    try {
      await SyncService.retryOne(id);
    } finally {
      const observations = await observationStorage.getAll();
      set({ isSyncing: false, observations });
    }
  },
}));
