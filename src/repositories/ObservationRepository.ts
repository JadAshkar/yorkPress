import { IObservationRepository } from './interfaces/IObservationRepository';
import { mockObservationProvider } from '../data/mock/mockObservationProvider';
import { SubmitObservationRequest, SubmitObservationResponse } from '../types/api';

export class ObservationRepository implements IObservationRepository {
  async submitObservation(
    request: SubmitObservationRequest
  ): Promise<SubmitObservationResponse> {
    return mockObservationProvider.submitObservation(request);
  }
}
