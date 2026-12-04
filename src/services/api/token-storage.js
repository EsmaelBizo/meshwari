/**
 * Centralized browser token & user session storage.
 */

const AUTH_STORAGE_KEY = 'meshwari-auth-session';

function getStorage(persistent) {
  if (typeof window === 'undefined') return null;
  return persistent ? window.localStorage : window.sessionStorage;
}

export function readStoredSession() {
  if (typeof window === 'undefined') return null;

  for (const persistent of [false, true]) {
    try {
      const storage = getStorage(persistent);
      const raw = storage?.getItem(AUTH_STORAGE_KEY);
      if (!raw) continue;

      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof parsed.accessToken === 'string' &&
        parsed.accessToken.length > 0 &&
        parsed.user &&
        typeof parsed.user === 'object'
      ) {
        return {
          user: parsed.user,
          accessToken: parsed.accessToken,
          refreshToken:
            typeof parsed.refreshToken === 'string' ? parsed.refreshToken : null,
          expiresAt:
            typeof parsed.expiresAt === 'number' ? parsed.expiresAt : null,
          rememberMe: Boolean(parsed.rememberMe ?? persistent),
        };
      }
    } catch {
      // Ignore malformed storage entries and continue
    }
  }

  return null;
}

export function writeStoredSession(session) {
  if (typeof window === 'undefined') return;
  clearStoredSession();

  if (!session?.accessToken || !session?.user) {
    return;
  }

  const persistent = Boolean(session.rememberMe);
  const payload = {
    user: {
      id: session.user.id,
      firstName: session.user.firstName || '',
      lastName: session.user.lastName || '',
      fullName: session.user.fullName || '',
      phone: session.user.phone || '',
      preferredLanguage: session.user.preferredLanguage,
      role: session.user.role,
    },
    accessToken: session.accessToken,
    refreshToken: session.refreshToken || null,
    expiresAt: session.expiresAt || null,
    rememberMe: persistent,
  };

  try {
    getStorage(persistent)?.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearStoredSession() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
