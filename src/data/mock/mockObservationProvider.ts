import {
  SubmitObservationRequest,
  SubmitObservationResponse,
} from "../../types/api";
import { StudyStatus } from "../../types/enums";
import { Observation } from "../../types/models";
import { getMockStudies } from "./mockData";
import { simulateNetwork } from "./mockNetwork";

// Tracks submitted idempotency keys — prevents duplicate submissions on retry
const submittedKeys = new Set<string>();
// Simulated remote observations store
const remoteObservations: Observation[] = [];

export const mockObservationProvider = {
  async submitObservation(
    request: SubmitObservationRequest,
  ): Promise<SubmitObservationResponse> {
    await simulateNetwork(); // includes 10% random failure

    const { observation } = request;

    // Idempotency check
    if (submittedKeys.has(observation.idempotencyKey)) {
      // Safe to return success — same key means same request already processed
      return { success: true, serverId: observation.id };
    }

    // Business rule: only ACTIVE studies
    // Mock enforces this at the data layer, same as a real backend would
    const allStudies = getMockStudies();
    const study = allStudies.find((s) => s.id === observation.studyId);
    if (!study || study.status !== StudyStatus.ACTIVE) {
      throw new Error("Observations can only be submitted to ACTIVE studies.");
    }

    // Persist 
    submittedKeys.add(observation.idempotencyKey);
    remoteObservations.push(observation);

    return { success: true, serverId: observation.id };
  },
};
