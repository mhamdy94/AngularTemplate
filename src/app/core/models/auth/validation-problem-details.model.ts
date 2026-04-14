import { ProblemDetails } from './problem-details.model';

export interface ValidationProblemDetails extends ProblemDetails {
  errors: Record<string, string[]>;
}
