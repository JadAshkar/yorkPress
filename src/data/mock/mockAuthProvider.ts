import { TOKEN_EXPIRY_MS, REFRESH_TOKEN_EXPIRY_MS } from "../../constants";
import { AuthTokens, LoginRequest, LoginResponse } from "../../types/api";
import { nowMs } from "../../utils/date";
import { createMockToken } from "../../utils/token";
import { MOCK_CREDENTIALS, getMockUsers } from "./mockData";
import { simulateNetwork } from "./mockNetwork";


// Track refresh tokens in memory (would be DB in real backend)
const activeRefreshTokens = new Map<string, string>(); // refreshToken → userId

function buildTokens(userId: string): AuthTokens {
  const now = nowMs();
  const accessTokenExpiresAt = now + TOKEN_EXPIRY_MS;
  const refreshTokenExpiresAt = now + REFRESH_TOKEN_EXPIRY_MS;

  const accessToken = createMockToken({
    sub: userId,
    exp: accessTokenExpiresAt,
    iat: now,
  });

  const refreshToken = createMockToken({
    sub: userId,
    exp: refreshTokenExpiresAt,
    iat: now,
    type: 'refresh',
  });

  activeRefreshTokens.set(refreshToken, userId);

  return { accessToken, refreshToken, accessTokenExpiresAt, refreshTokenExpiresAt };
}

export const mockAuthProvider = {
  async login(request: LoginRequest): Promise<LoginResponse> {
    await simulateNetwork();

    const expectedPassword = MOCK_CREDENTIALS[request.email];
    if (!expectedPassword || expectedPassword !== request.password) {
      throw new Error('Invalid email or password.');
    }

    const user = getMockUsers().find((u) => u.email === request.email)!;
    const tokens = buildTokens(user.id);

    return { user, tokens };
  },

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    await simulateNetwork();

    const userId = activeRefreshTokens.get(refreshToken);
    if (!userId) throw new Error('Invalid or expired refresh token.');

    // Invalidate old refresh token (rotation)
    activeRefreshTokens.delete(refreshToken);

    return buildTokens(userId);
  },

  async logout(): Promise<void> {
    // In a real backend, this would blacklist the tokens
    await simulateNetwork();
  },
};
