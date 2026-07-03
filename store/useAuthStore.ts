import { create } from 'zustand';
import { clearAccessToken, setAccessToken, getAccessToken } from '@/lib/fetcher';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  preferredVoiceId?: string;
}

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  login: (accessToken: string, user: UserProfile) => void;
  logout: () => Promise<void>;
  checkSession: () => Promise<UserProfile | null>;
}

function decodeJwt(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),

  login: (accessToken, user) => {
    setAccessToken(accessToken);
    set({ user, loading: false, initialized: true });
  },

  logout: async () => {
    set({ loading: true });
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Failed to call logout endpoint:', e);
    }
    clearAccessToken();
    set({ user: null, loading: false, initialized: true });
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },

  checkSession: async () => {
    const token = getAccessToken();
    if (!token) {
      set({ user: null, loading: false, initialized: true });
      return null;
    }

    // Try decoding the JWT to pre-populate state
    const decoded = decodeJwt(token);
    if (decoded) {
      const decodedUser: UserProfile = {
        id: decoded.userId,
        email: decoded.email,
        name: decoded.name || 'User',
        role: decoded.role || 'user',
      };
      set({ user: decodedUser, loading: false });
    }

    // Always fetch fresh profile details from API
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const freshUser: UserProfile = {
          id: data.user._id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          preferredVoiceId: data.user.preferredVoiceId,
        };
        set({ user: freshUser, loading: false, initialized: true });
        return freshUser;
      } else if (response.status === 401) {
        // Token might be expired, try refreshing
        const refreshResponse = await fetch('/api/auth/refresh', { method: 'POST' });
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          setAccessToken(refreshData.accessToken);
          const freshUser: UserProfile = {
            id: refreshData.user.id,
            name: refreshData.user.name,
            email: refreshData.user.email,
            role: refreshData.user.role,
          };
          set({ user: freshUser, loading: false, initialized: true });
          return freshUser;
        } else {
          // Refresh failed
          clearAccessToken();
          set({ user: null, loading: false, initialized: true });
          return null;
        }
      }
    } catch (error) {
      console.error('Session check failed:', error);
    }

    set({ loading: false, initialized: true });
    return get().user;
  },
}));
