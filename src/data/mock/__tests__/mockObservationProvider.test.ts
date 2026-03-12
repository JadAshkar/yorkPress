import { mockObservationProvider } from "../mockObservationProvider";

import { generateId } from "../../../utils/uuid";
import { nowISO } from "../../../utils/date";
import { SyncStatus } from "../../../types/enums";
import { Observation } from "../../../types/models";

jest.mock("../mockNetwork", () => ({
  simulateNetwork: jest.fn().mockResolvedValue(undefined),
}));

// Override MOCK_STUDIES to include a controllable ACTIVE study
jest.mock('../mockData', () => ({
  ...jest.requireActual('../mockData'),
  getMockStudies: () => [
    {
      id: 'study-active',
      title: 'Active Study',
      description: '',
      status: 'ACTIVE',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'study-draft',
      title: 'Draft Study',
      description: '',
      status: 'DRAFT',
      createdAt: '',
      updatedAt: '',
    },
  ],
}));


const makeObservation = (overrides?: Partial<Observation>): Observation => ({
  id: generateId(),
  studyId: "study-active",
  formId: "form-001",
  answers: {},
  photoUris: [],
  createdAt: nowISO(),
  syncStatus: SyncStatus.PENDING,
  idempotencyKey: generateId(),
  ...overrides,
});

describe("mockObservationProvider.submitObservation", () => {
  it("successfully submits to an ACTIVE study", async () => {
    const obs = makeObservation();
    const result = await mockObservationProvider.submitObservation({
      observation: obs,
    });
    expect(result.success).toBe(true);
  });

  it("rejects submission to a DRAFT study", async () => {
    const obs = makeObservation({ studyId: "study-draft" });
    await expect(
      mockObservationProvider.submitObservation({ observation: obs }),
    ).rejects.toThrow("ACTIVE");
  });

  it("is idempotent — same idempotencyKey returns success without duplicating", async () => {
    const obs = makeObservation();
    // First submission
    const first = await mockObservationProvider.submitObservation({
      observation: obs,
    });
    expect(first.success).toBe(true);

    // Second submission with same idempotencyKey — should NOT throw
    const second = await mockObservationProvider.submitObservation({
      observation: obs,
    });
    expect(second.success).toBe(true);
    expect(second.serverId).toBe(obs.id);
  });

  it("allows two different observations with different idempotencyKeys", async () => {
    const obs1 = makeObservation({ idempotencyKey: generateId() });
    const obs2 = makeObservation({ idempotencyKey: generateId() });

    const r1 = await mockObservationProvider.submitObservation({
      observation: obs1,
    });
    const r2 = await mockObservationProvider.submitObservation({
      observation: obs2,
    });

    expect(r1.success).toBe(true);
    expect(r2.success).toBe(true);
  });
});
