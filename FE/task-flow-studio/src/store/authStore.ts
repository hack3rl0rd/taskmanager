import { create } from 'zustand';
import type { User, Role } from '@/types';
import { decodeJwtToken } from '@/lib/jwt';

const USER_STORAGE_KEY = 'taskflow_user';

function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as User;
      if (parsed?.role) return parsed;
    }
  } catch {
    /* ignore */
  }
  return null;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
  isAdmin: () => boolean;
  isLeader: () => boolean;
  isUser: () => boolean;
  isAdminOrLeader: () => boolean;
}

const storedToken = localStorage.getItem('token');
const storedUser = getStoredUser();
const decodedUser = storedToken && !storedUser ? decodeJwtToken(storedToken) : null;
const initialUser = storedUser ?? decodedUser ?? null;

export const useAuthStore = create<AuthState>((set, get) => ({
  token: storedToken,
  user: initialUser,
  isAuthenticated: !!storedToken && !!initialUser,
  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },
  setUser: (user) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem(USER_STORAGE_KEY);
    set({ token: null, user: null, isAuthenticated: false });
  },
  hydrate: async () => {
    const { token, user } = get();
    if (!token || user?.role) return;
    const { authApi } = await import('@/services/authApi');
    try {
      const me = await authApi.getMe();
      if (me?.role) {
        get().setUser({ ...me, createdAt: me.createdAt ?? new Date().toISOString() });
      }
    } catch {
      get().logout();
    }
  },
  isAdmin: () => get().user?.role === 'ADMIN',
  isLeader: () => get().user?.role === 'ADMIN_LEADER',
  isUser: () => get().user?.role === 'USER',
  isAdminOrLeader: () => get().user?.role === 'ADMIN' || get().user?.role === 'ADMIN_LEADER',
}));
