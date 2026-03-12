import { AuthTokens } from "../../types/api";
import {
  isTokenExpired,
  isAccessTokenExpired,
  isRefreshTokenExpired,
  createMockToken,
  decodeMockToken,
} from "../token";

describe("isTokenExpired", () => {
  it("returns true when expiry is in the past", () => {
    expect(isTokenExpired(Date.now() - 1000)).toBe(true);
  });

  it("returns false when expiry is in the future", () => {
    expect(isTokenExpired(Date.now() + 60_000)).toBe(false);
  });

  it("returns true when expiry equals now (boundary)", () => {
    expect(isTokenExpired(Date.now())).toBe(true);
  });
});

describe("isAccessTokenExpired / isRefreshTokenExpired", () => {
  const makeTokens = (
    accessOffset: number,
    refreshOffset: number,
  ): AuthTokens => ({
    accessToken: "tok",
    refreshToken: "rtok",
    accessTokenExpiresAt: Date.now() + accessOffset,
    refreshTokenExpiresAt: Date.now() + refreshOffset,
  });

  it("correctly detects expired access token", () => {
    expect(isAccessTokenExpired(makeTokens(-1000, 60_000))).toBe(true);
  });

  it("correctly detects valid access token", () => {
    expect(isAccessTokenExpired(makeTokens(60_000, 60_000))).toBe(false);
  });

  it("correctly detects expired refresh token", () => {
    expect(isRefreshTokenExpired(makeTokens(60_000, -1000))).toBe(true);
  });

  it("correctly detects valid refresh token", () => {
    expect(isRefreshTokenExpired(makeTokens(60_000, 60_000))).toBe(false);
  });
});

describe("createMockToken / decodeMockToken", () => {
  it("encodes and decodes payload correctly", () => {
    const payload = { sub: "user-001", exp: 9999999, role: "USER" };
    const token = createMockToken(payload);
    const decoded = decodeMockToken<typeof payload>(token);

    expect(decoded.sub).toBe("user-001");
    expect(decoded.role).toBe("USER");
    expect(decoded.exp).toBe(9999999);
  });

  it("produces a 3-part JWT-shaped token", () => {
    const token = createMockToken({ sub: "test" });
    expect(token.split(".")).toHaveLength(3);
  });
});
