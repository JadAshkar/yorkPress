import i18n from "../i18n";
import { User } from "../types/models";
import { authRepository } from "../repositories";
import { tokenStorage } from "../data/storage/tokenStorage";
import { LoginRequest, LoginResponse, AuthTokens } from "../types/api";
import { isAccessTokenExpired, isRefreshTokenExpired } from "../utils/token";

export const AuthService = {
  async login(request: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await authRepository.login(request);
      await tokenStorage.saveTokens(response.tokens);
      await tokenStorage.saveUser(response.user);
      return response;
    } catch (error: any) {
      // Re-throw with translated message
      throw new Error(
        error.message?.includes("Invalid")
          ? i18n.t("auth.invalidCredentials")
          : i18n.t("auth.loginError"),
      );
    }
  },

  async logout(): Promise<void> {
    try {
      await authRepository.logout();
    } finally {
      // Always clear local storage even if network call fails
      await tokenStorage.clearAll();
    }
  },

  // Returns a valid access token — auto-refreshes if expired
  async getValidAccessToken(): Promise<string> {
    const tokens = await tokenStorage.getTokens();
    if (!tokens) throw new Error(i18n.t("auth.sessionExpired"));

    // Access token still valid — return it immediately
    if (!isAccessTokenExpired(tokens)) {
      return tokens.accessToken;
    }

    // Access token expired — check refresh token
    if (isRefreshTokenExpired(tokens)) {
      await tokenStorage.clearAll();
      throw new Error(i18n.t("auth.sessionExpired"));
    }

    // Attempt silent refresh
    try {
      const newTokens = await authRepository.refreshTokens(tokens.refreshToken);
      await tokenStorage.saveTokens(newTokens);
      return newTokens.accessToken;
    } catch {
      await tokenStorage.clearAll();
      throw new Error(i18n.t("auth.tokenRefreshFailed"));
    }
  },

  async restoreSession(): Promise<{ user: User; tokens: AuthTokens } | null> {
    try {
      const tokens = await tokenStorage.getTokens();
      const user = await tokenStorage.getUser<User>();
      if (!tokens || !user) return null;

      // Refresh token is completely expired — force re-login
      if (isRefreshTokenExpired(tokens)) {
        await tokenStorage.clearAll();
        return null;
      }

      // Silently refresh access token if needed
      if (isAccessTokenExpired(tokens)) {
        const newTokens = await authRepository.refreshTokens(
          tokens.refreshToken,
        );
        await tokenStorage.saveTokens(newTokens);
        return { user, tokens: newTokens };
      }

      return { user, tokens };
    } catch {
      await tokenStorage.clearAll();
      return null;
    }
  },

  assertAdmin(user: User): void {
    if (user.role !== "ADMIN") {
      throw new Error(i18n.t("admin.accessDeniedMessage"));
    }
  },
};
