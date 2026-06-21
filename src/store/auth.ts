import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@shared/types';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

const MOCK_USERS: Record<string, { user: User; token: string; password: string }> = {
  admin: {
    password: '123456',
    token: 'mock-token-admin',
    user: {
      id: '1',
      username: 'admin',
      realName: '系统管理员',
      role: 'admin',
      publicKey: '0x1234567890abcdef',
      createdAt: '2024-01-01T00:00:00Z',
      lastLoginAt: '2024-06-01T00:00:00Z',
      status: 'active',
    },
  },
  investigator: {
    password: '123456',
    token: 'mock-token-investigator',
    user: {
      id: '2',
      username: 'investigator',
      realName: '张调查员',
      role: 'investigator',
      publicKey: '0xabcdef1234567890',
      createdAt: '2024-01-01T00:00:00Z',
      lastLoginAt: '2024-06-01T00:00:00Z',
      status: 'active',
    },
  },
  evidence_manager: {
    password: '123456',
    token: 'mock-token-evidence-manager',
    user: {
      id: '3',
      username: 'evidence_manager',
      realName: '李证据管理员',
      role: 'evidence_manager',
      publicKey: '0x2345678901abcdef',
      createdAt: '2024-01-01T00:00:00Z',
      lastLoginAt: '2024-06-01T00:00:00Z',
      status: 'active',
    },
  },
  lawyer: {
    password: '123456',
    token: 'mock-token-lawyer',
    user: {
      id: '4',
      username: 'lawyer',
      realName: '王律师',
      role: 'lawyer',
      publicKey: '0x3456789012abcdef',
      createdAt: '2024-01-01T00:00:00Z',
      lastLoginAt: '2024-06-01T00:00:00Z',
      status: 'active',
    },
  },
  judge: {
    password: '123456',
    token: 'mock-token-judge',
    user: {
      id: '5',
      username: 'judge',
      realName: '刘法官',
      role: 'judge',
      publicKey: '0x4567890123abcdef',
      createdAt: '2024-01-01T00:00:00Z',
      lastLoginAt: '2024-06-01T00:00:00Z',
      status: 'active',
    },
  },
  auditor: {
    password: '123456',
    token: 'mock-token-auditor',
    user: {
      id: '6',
      username: 'auditor',
      realName: '陈审计员',
      role: 'auditor',
      publicKey: '0x5678901234abcdef',
      createdAt: '2024-01-01T00:00:00Z',
      lastLoginAt: '2024-06-01T00:00:00Z',
      status: 'active',
    },
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      login: (user: User, token: string) => {
        set({ user, token });
      },
      logout: () => {
        set({ user: null, token: null });
      },
      isAuthenticated: () => {
        return !!get().token && !!get().user;
      },
    }),
    {
      name: 'judicial-evidence-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

export { MOCK_USERS };
