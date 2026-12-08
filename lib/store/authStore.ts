import { create } from 'zustand';

import type { User } from '@/types/user';

type AuthStore = {
  isAuthenticated: boolean;
  isAuthResolved: boolean;
  user: User | null;
  setUser: (user: User) => void;
  clearIsAuthenticated: () => void;
};

export const useAuthStore = create<AuthStore>()(set => ({
  isAuthenticated: false,
  isAuthResolved: false,
  user: null,
  setUser: (user: User) => {
    set({ user, isAuthenticated: true, isAuthResolved: true });
  },
  clearIsAuthenticated: () => {
    set({ user: null, isAuthenticated: false, isAuthResolved: true });
  },
}));
