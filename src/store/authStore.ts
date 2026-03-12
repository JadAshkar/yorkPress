import { create } from 'zustand';
import { AuthService } from '../services/AuthService';
import { LoginRequest } from '../types/api';
import { User } from '../types/models';


interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;       // initial session restore
  isSubmitting: boolean;    // login/logout in progress
  error: string | null;

  // Actions
  restoreSession: () => Promise<void>;
  login: (request: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isSubmitting: false,
  error: null,

  restoreSession: async () => {
    set({ isLoading: true, error: null });
    try {
      const session = await AuthService.restoreSession();
      if (session) {
        set({ user: session.user, isAuthenticated: true });
      }
    } catch {
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (request: LoginRequest) => {
    set({ isSubmitting: true, error: null });
    try {
      const response = await AuthService.login(request);
      set({ user: response.user, isAuthenticated: true });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isSubmitting: false });
    }
  },

  logout: async () => {
    set({ isSubmitting: true });
    try {
      await AuthService.logout();
    } finally {
      set({ user: null, isAuthenticated: false, isSubmitting: false });
    }
  },

  clearError: () => set({ error: null }),
}));
