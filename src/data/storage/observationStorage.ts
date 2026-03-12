import AsyncStorage from "@react-native-async-storage/async-storage";
import { OBSERVATIONS_STORAGE_KEY } from "../../constants";
import { SyncStatus } from "../../types/enums";
import { Observation } from "../../types/models";

export const observationStorage = {
  async getAll(): Promise<Observation[]> {
    const raw = await AsyncStorage.getItem(OBSERVATIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Observation[]) : [];
  },

  async save(observation: Observation): Promise<void> {
    const all = await observationStorage.getAll();
    const existingIndex = all.findIndex((o) => o.id === observation.id);

    if (existingIndex >= 0) {
      all[existingIndex] = observation;
    } else {
      all.push(observation);
    }

    await AsyncStorage.setItem(OBSERVATIONS_STORAGE_KEY, JSON.stringify(all));
  },

  async updateStatus(
    id: string,
    syncStatus: SyncStatus,
    errorMessage?: string,
  ): Promise<void> {
    const all = await observationStorage.getAll();
    const index = all.findIndex((o) => o.id === id);
    if (index === -1) return;

    all[index] = { ...all[index], syncStatus, errorMessage };
    await AsyncStorage.setItem(OBSERVATIONS_STORAGE_KEY, JSON.stringify(all));
  },

  async getPending(): Promise<Observation[]> {
    const all = await observationStorage.getAll();
    return all.filter(
      (o) =>
        o.syncStatus === SyncStatus.PENDING ||
        o.syncStatus === SyncStatus.FAILED,
    );
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(OBSERVATIONS_STORAGE_KEY);
  },
};
