import { MOCK_LATENCY_MIN, MOCK_LATENCY_MAX, MOCK_FAILURE_RATE } from '../../constants';

export async function simulateNetwork(): Promise<void> {
  const delay =
    Math.random() * (MOCK_LATENCY_MAX - MOCK_LATENCY_MIN) + MOCK_LATENCY_MIN;
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (Math.random() < MOCK_FAILURE_RATE) {
    throw new Error('Simulated network failure. Please try again.');
  }
}

// Use this when you want latency but NO random failure (e.g., local reads)
export async function simulateLatency(): Promise<void> {
  const delay =
    Math.random() * (MOCK_LATENCY_MAX - MOCK_LATENCY_MIN) + MOCK_LATENCY_MIN;
  await new Promise((resolve) => setTimeout(resolve, delay));
}
