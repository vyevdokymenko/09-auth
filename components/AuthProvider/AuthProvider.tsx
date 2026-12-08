'use client';

import { useAuthStore } from '@/lib/store/authStore';
import { useEffect } from 'react';
import { checkSession, getMe } from '@/lib/api/clientApi';

interface AuthProviderProps {
  children: React.ReactNode;
}

function AuthProvider({ children }: AuthProviderProps) {
  const setUser = useAuthStore(state => state.setUser);
  const clearIsAuthenticated = useAuthStore(state => state.clearIsAuthenticated);

  useEffect(() => {
    async function fetchUser() {
      try {
        const isAuthenticated = await checkSession();

        if (!isAuthenticated) {
          clearIsAuthenticated();
          return;
        }

        const user = await getMe();
        setUser(user);
      } catch {
        clearIsAuthenticated();
      }
    }

    fetchUser();
  }, [clearIsAuthenticated, setUser]);

  return children;
}

export default AuthProvider;
