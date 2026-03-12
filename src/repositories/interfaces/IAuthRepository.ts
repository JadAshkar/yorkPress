import { LoginRequest } from "../../types/api";
import { LoginResponse } from "../../types/api";
import { AuthTokens } from "../../types/api";

export interface IAuthRepository {
  login(request: LoginRequest): Promise<LoginResponse>;
  refreshTokens(refreshToken: string): Promise<AuthTokens>;
  logout(): Promise<void>;
}
