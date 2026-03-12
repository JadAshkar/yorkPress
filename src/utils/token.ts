import { AuthTokens } from "../types/api";
import { generateId } from "./uuid";

// Decodes the expiry timestamp we embed in the token payload
export function isTokenExpired(expiresAt: number): boolean {
  return Date.now() >= expiresAt;
}

export function isAccessTokenExpired(tokens: AuthTokens): boolean {
  return isTokenExpired(tokens.accessTokenExpiresAt);
}

export function isRefreshTokenExpired(tokens: AuthTokens): boolean {
  return isTokenExpired(tokens.refreshTokenExpiresAt);
}

// Simulate JWT structure: base64(header).base64(payload).signature
export function createMockToken(payload: object): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({jti: generateId(), ... payload}));
  return `${header}.${body}.mock_signature`;
}

export function decodeMockToken<T>(token: string): T {
  const parts = token.split('.');
  return JSON.parse(atob(parts[1])) as T;
}
