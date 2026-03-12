// Holds references to the lazy-init variables in each provider
// Each provider registers its reset function here

type ResetFn = () => void;
const resetFunctions: ResetFn[] = [];

export function registerCacheReset(fn: ResetFn): void {
  resetFunctions.push(fn);
}

export function resetMockCache(): void {
  resetFunctions.forEach((fn) => fn());
}
