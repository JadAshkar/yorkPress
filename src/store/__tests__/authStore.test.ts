import { act, renderHook } from '@testing-library/react-native';
import { useAuthStore } from '../authStore';
import { Role } from '../../types/enums';


const mockLogin = jest.fn();
const mockLogout = jest.fn();
const mockRestore = jest.fn();

jest.mock('../../services/AuthService', () => ({
  AuthService: {
    login: (...args: any[]) => mockLogin(...args),
    logout: () => mockLogout(),
    restoreSession: () => mockRestore(),
  },
}));

const mockUser = { id: 'u1', email: 'user@research.com', name: 'Test', role: Role.USER };

beforeEach(() => {
  jest.clearAllMocks();
  useAuthStore.setState({
    user: null, isAuthenticated: false,
    isLoading: false, isSubmitting: false, error: null,
  });
});

describe('useAuthStore.login', () => {
  it('sets user and isAuthenticated on success', async () => {
    mockLogin.mockResolvedValue({ user: mockUser, tokens: {} });

    const { result } = renderHook(() => useAuthStore());
    await act(async () => {
      await result.current.login({ email: 'user@research.com', password: 'password123' });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('sets error message on login failure', async () => {
    mockLogin.mockRejectedValue(new Error('Invalid email or password.'));

    const { result } = renderHook(() => useAuthStore());
    await act(async () => {
      await result.current.login({ email: 'x@x.com', password: 'wrong' });
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.error).toBe('Invalid email or password.');
  });

  it('clears error after clearError is called', async () => {
    useAuthStore.setState({ error: 'Some error' });

    const { result } = renderHook(() => useAuthStore());
    act(() => { result.current.clearError(); });

    expect(result.current.error).toBeNull();
  });
});

describe('useAuthStore.logout', () => {
  it('clears user and isAuthenticated', async () => {
    useAuthStore.setState({ user: mockUser, isAuthenticated: true });
    mockLogout.mockResolvedValue(undefined);

    const { result } = renderHook(() => useAuthStore());
    await act(async () => { await result.current.logout(); });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});

describe('useAuthStore.restoreSession', () => {
  it('restores session when valid session exists', async () => {
    mockRestore.mockResolvedValue({ user: mockUser, tokens: {} });

    const { result } = renderHook(() => useAuthStore());
    await act(async () => { await result.current.restoreSession(); });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('stays unauthenticated when no session found', async () => {
    mockRestore.mockResolvedValue(null);

    const { result } = renderHook(() => useAuthStore());
    await act(async () => { await result.current.restoreSession(); });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });
});
