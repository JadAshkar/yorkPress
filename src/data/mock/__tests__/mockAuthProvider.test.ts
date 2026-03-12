import { Role } from '../../../types/enums';
import { mockAuthProvider } from '../mockAuthProvider';


// Mock the network simulator to remove latency and randomness from tests
jest.mock('../mockNetwork', () => ({
  simulateNetwork: jest.fn().mockResolvedValue(undefined),
  simulateLatency: jest.fn().mockResolvedValue(undefined),
}));

describe('mockAuthProvider.login', () => {
  it('returns user and tokens on valid credentials', async () => {
    const result = await mockAuthProvider.login({
      email: 'user@research.com',
      password: 'password123',
    });

    expect(result.user.email).toBe('user@research.com');
    expect(result.user.role).toBe(Role.USER);
    expect(result.tokens.accessToken).toBeTruthy();
    expect(result.tokens.refreshToken).toBeTruthy();
    expect(result.tokens.accessTokenExpiresAt).toBeGreaterThan(Date.now());
  });

  it('returns ADMIN role for admin credentials', async () => {
    const result = await mockAuthProvider.login({
      email: 'admin@research.com',
      password: 'admin123',
    });
    expect(result.user.role).toBe(Role.ADMIN);
  });

  it('throws on wrong password', async () => {
    await expect(
      mockAuthProvider.login({ email: 'user@research.com', password: 'wrong' })
    ).rejects.toThrow('Invalid email or password.');
  });

  it('throws on unknown email', async () => {
    await expect(
      mockAuthProvider.login({ email: 'ghost@research.com', password: 'any' })
    ).rejects.toThrow('Invalid email or password.');
  });
});

describe('mockAuthProvider.refreshTokens', () => {
  it('returns new tokens on valid refresh token', async () => {
    const { tokens } = await mockAuthProvider.login({
      email: 'user@research.com',
      password: 'password123',
    });

    const newTokens = await mockAuthProvider.refreshTokens(tokens.refreshToken);
    expect(newTokens.accessToken).toBeTruthy();
    // New access token should be different from old one
    expect(newTokens.accessToken).not.toBe(tokens.accessToken);
  });

  it('throws on invalid or already-used refresh token', async () => {
    await expect(
      mockAuthProvider.refreshTokens('invalid-token')
    ).rejects.toThrow('Invalid or expired refresh token.');
  });

  it('invalidates old refresh token after rotation (cannot reuse)', async () => {
    const { tokens } = await mockAuthProvider.login({
      email: 'admin@research.com',
      password: 'admin123',
    });

    // Use the refresh token once
    await mockAuthProvider.refreshTokens(tokens.refreshToken);

    // Reusing same refresh token should fail (rotation)
    await expect(
      mockAuthProvider.refreshTokens(tokens.refreshToken)
    ).rejects.toThrow('Invalid or expired refresh token.');
  });
});
