import { SubmitObservationRequest, SubmitObservationResponse } from "../../types/api";


export interface IObservationRepository {
  submitObservation(request: SubmitObservationRequest): Promise<SubmitObservationResponse>;
}
