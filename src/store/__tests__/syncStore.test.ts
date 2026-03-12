import { act, renderHook } from '@testing-library/react-native';
import { useSyncStore } from '../syncStore';
import { generateId } from '../../utils/uuid';
import { nowISO } from '../../utils/date';
import { SyncStatus } from '../../types/enums';

// Mock storage and repository
const mockGetAll = jest.fn();
const mockGetPending = jest.fn();
const mockUpdateStatus = jest.fn();
const mockSubmit = jest.fn();

jest.mock('../../data/storage/observationStorage', () => ({
  observationStorage: {
    getAll: () => mockGetAll(),
    getPending: () => mockGetPending(),
    updateStatus: (...args: any[]) => mockUpdateStatus(...args),
  },
}));

jest.mock('../../repositories', () => ({
  observationRepository: {
    submitObservation: (...args: any[]) => mockSubmit(...args),
  },
}));

const makeObs = (syncStatus = SyncStatus.PENDING) => ({
  id: generateId(),
  studyId: 'study-001',
  formId: 'form-001',
  answers: {},
  photoUris: [],
  createdAt: nowISO(),
  syncStatus,
  idempotencyKey: generateId(),
});

beforeEach(() => {
  jest.clearAllMocks();
  // Reset store state
  useSyncStore.setState({ observations: [], isSyncing: false, lastSyncedAt: null });
});

describe('useSyncStore.loadObservations', () => {
  it('loads all observations from storage', async () => {
    const obs = [makeObs(SyncStatus.SYNCED), makeObs(SyncStatus.PENDING)];
    mockGetAll.mockResolvedValue(obs);

    const { result } = renderHook(() => useSyncStore());
    await act(async () => { await result.current.loadObservations(); });

    expect(result.current.observations).toHaveLength(2);
  });
});

describe('useSyncStore.syncAll', () => {
  it('sets isSyncing to false after completion', async () => {
    const obs = makeObs(SyncStatus.PENDING);
    mockGetPending.mockResolvedValue([obs]);
    mockUpdateStatus.mockResolvedValue(undefined);
    mockSubmit.mockResolvedValue({ success: true });
    mockGetAll.mockResolvedValue([{ ...obs, syncStatus: SyncStatus.SYNCED }]);

    const { result } = renderHook(() => useSyncStore());
    await act(async () => { await result.current.syncAll(); });

    expect(result.current.isSyncing).toBe(false);
  });

  it('marks observation as SYNCED on success', async () => {
    const obs = makeObs();
    mockGetPending.mockResolvedValue([obs]);
    mockUpdateStatus.mockResolvedValue(undefined);
    mockSubmit.mockResolvedValue({ success: true });
    mockGetAll.mockResolvedValue([{ ...obs, syncStatus: SyncStatus.SYNCED }]);

    const { result } = renderHook(() => useSyncStore());
    await act(async () => { await result.current.syncAll(); });

    // updateStatus should be called with SYNCING then SYNCED
    expect(mockUpdateStatus).toHaveBeenCalledWith(obs.id, SyncStatus.SYNCING);
    expect(mockUpdateStatus).toHaveBeenCalledWith(obs.id, SyncStatus.SYNCED);
  });

  it('marks observation as FAILED on network error', async () => {
    const obs = makeObs();
    mockGetPending.mockResolvedValue([obs]);
    mockUpdateStatus.mockResolvedValue(undefined);
    mockSubmit.mockRejectedValue(new Error('Network failure'));
    mockGetAll.mockResolvedValue([{ ...obs, syncStatus: SyncStatus.FAILED }]);

    const { result } = renderHook(() => useSyncStore());
    await act(async () => { await result.current.syncAll(); });

    expect(mockUpdateStatus).toHaveBeenCalledWith(obs.id, SyncStatus.FAILED, 'Network failure');
  });

  it('sets lastSyncedAt after sync completes', async () => {
    mockGetPending.mockResolvedValue([]);
    mockGetAll.mockResolvedValue([]);

    const { result } = renderHook(() => useSyncStore());
    await act(async () => { await result.current.syncAll(); });

    expect(result.current.lastSyncedAt).not.toBeNull();
  });
});

describe('useSyncStore.retryOne', () => {
  it('resets observation to PENDING before syncing', async () => {
    const obs = makeObs(SyncStatus.FAILED);
    mockGetPending.mockResolvedValue([{ ...obs, syncStatus: SyncStatus.PENDING }]);
    mockUpdateStatus.mockResolvedValue(undefined);
    mockSubmit.mockResolvedValue({ success: true });
    mockGetAll.mockResolvedValue([]);

    const { result } = renderHook(() => useSyncStore());
    await act(async () => { await result.current.retryOne(obs.id); });

    expect(mockUpdateStatus).toHaveBeenCalledWith(obs.id, SyncStatus.PENDING);
  });
});
