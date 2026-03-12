import { AuthRepository } from './AuthRepository';
import { StudyRepository } from './StudyRepository';
import { FormRepository } from './FormRepository';
import { ObservationRepository } from './ObservationRepository';

// Singleton instances
export const authRepository = new AuthRepository();
export const studyRepository = new StudyRepository();
export const formRepository = new FormRepository();
export const observationRepository = new ObservationRepository();
