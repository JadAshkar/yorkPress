import { IAuthRepository } from "./interfaces/IAuthRepository";
import { mockAuthProvider } from "../data/mock/mockAuthProvider";
import { LoginRequest, LoginResponse, AuthTokens } from "../types/api";

export class AuthRepository implements IAuthRepository {
  async login(request: LoginRequest): Promise<LoginResponse> {
    return mockAuthProvider.login(request);
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    return mockAuthProvider.refreshTokens(refreshToken);
  }

  async logout(): Promise<void> {
    return mockAuthProvider.logout();
  }
}
