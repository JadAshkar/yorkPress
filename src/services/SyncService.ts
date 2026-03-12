import { observationStorage } from '../data/storage/observationStorage';
import { observationRepository } from '../repositories';
import { SyncStatus } from '../types/enums';
import { NotificationService } from './NotificationService';

export const SyncService = {
  async syncAll(): Promise<void> {
    const pending = await observationStorage.getPending();
    if (pending.length === 0) return;

    let syncedCount = 0;
    let failedCount = 0;

    for (const observation of pending) {
      try {
        await observationStorage.updateStatus(observation.id, SyncStatus.SYNCING);
        await observationRepository.submitObservation({ observation });
        await observationStorage.updateStatus(observation.id, SyncStatus.SYNCED);
        syncedCount++;
      } catch (e: any) {
        await observationStorage.updateStatus(
          observation.id,
          SyncStatus.FAILED,
          e.message
        );
        failedCount++;
      }
    }

    // Fire notification after all observations processed
    if (syncedCount > 0 && failedCount === 0) {
      await NotificationService.notifySyncComplete(syncedCount).catch(() => {});
    } else if (failedCount > 0) {
      await NotificationService.notifySyncFailed(failedCount).catch(() => {});
    }
  },

  async retryOne(observationId: string): Promise<void> {
    await observationStorage.updateStatus(observationId, SyncStatus.PENDING);
    await SyncService.syncAll();
  },
};
