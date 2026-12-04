import { create } from 'zustand';
import {
  clearStoredSession,
  readStoredSession,
  writeStoredSession,
} from '../services/api/token-storage';

const ALLOWED_PUBLIC_ROLES = new Set(['CLIENT', 'ASSISTANT']);
const KNOWN_ROLES = new Set(['CLIENT', 'ASSISTANT', 'ADMIN']);

function normalizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null;
  const role = KNOWN_ROLES.has(rawUser.role) ? rawUser.role : null;
  if (!role) return null;

  const firstName =
    typeof rawUser.firstName === 'string' ? rawUser.firstName.trim() : '';
  const lastName =
    typeof rawUser.lastName === 'string' ? rawUser.lastName.trim() : '';
  const computedFullName = [firstName, lastName].filter(Boolean).join(' ');
  const fullName =
    computedFullName ||
    (typeof rawUser.fullName === 'string' ? rawUser.fullName.trim() : '');

  return {
    id: rawUser.id,
    firstName,
    lastName,
    fullName,
    phone: typeof rawUser.phone === 'string' ? rawUser.phone : '',
    preferredLanguage:
      typeof rawUser.preferredLanguage === 'string'
        ? rawUser.preferredLanguage
        : undefined,
    role,
  };
}

function getInitialAuthState() {
  const stored = readStoredSession();
  const user = normalizeUser(stored?.user);

  if (!stored || !user || !stored.accessToken) {
    return {
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      rememberMe: false,
      isAuthenticated: false,
    };
  }

  return {
    user,
    accessToken: stored.accessToken,
    refreshToken: stored.refreshToken || null,
    expiresAt: stored.expiresAt || null,
    rememberMe: Boolean(stored.rememberMe),
    isAuthenticated: true,
  };
}

export const useAuthStore = create((set, get) => ({
  ...getInitialAuthState(),

  setAuthSession: ({
    user,
    accessToken,
    refreshToken,
    expiresIn,
    rememberMe,
  }) => {
    const normalizedUser = normalizeUser(user);
    if (!normalizedUser || !accessToken) {
      get().clearSession();
      return;
    }

    const persist =
      typeof rememberMe === 'boolean' ? rememberMe : get().rememberMe;
    const expiresAt =
      typeof expiresIn === 'number' && expiresIn > 0
        ? Date.now() + expiresIn * 1000
        : null;

    const nextSession = {
      user: normalizedUser,
      accessToken,
      refreshToken: refreshToken || null,
      expiresAt,
      rememberMe: persist,
    };

    writeStoredSession(nextSession);

    set({
      ...nextSession,
      isAuthenticated: true,
    });
  },

  updateUser: (partialUser) => {
    const current = get();
    if (!current.user || !current.accessToken) return;
    const merged = normalizeUser({ ...current.user, ...partialUser });
    if (!merged) return;

    writeStoredSession({
      user: merged,
      accessToken: current.accessToken,
      refreshToken: current.refreshToken,
      expiresAt: current.expiresAt,
      rememberMe: current.rememberMe,
    });

    set({ user: merged });
  },

  setTokens: ({ accessToken, refreshToken, expiresIn }) => {
    const current = get();
    if (!current.user || !accessToken) {
      current.clearSession();
      return;
    }

    const expiresAt =
      typeof expiresIn === 'number' && expiresIn > 0
        ? Date.now() + expiresIn * 1000
        : current.expiresAt;

    const nextSession = {
      user: current.user,
      accessToken,
      refreshToken: refreshToken ?? current.refreshToken,
      expiresAt,
      rememberMe: current.rememberMe,
    };

    writeStoredSession(nextSession);

    set({
      accessToken: nextSession.accessToken,
      refreshToken: nextSession.refreshToken,
      expiresAt: nextSession.expiresAt,
      isAuthenticated: true,
    });
  },

  clearSession: () => {
    clearStoredSession();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      rememberMe: false,
      isAuthenticated: false,
    });
  },
}));

export function isAllowedPublicRegistrationRole(role) {
  return ALLOWED_PUBLIC_ROLES.has(role);
}
