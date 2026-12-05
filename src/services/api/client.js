import axios from 'axios';
import i18n from '../../i18n';
import { ROUTES } from '../../constants/route-name';
import { useAuthStore } from '../../store/auth-store';
import { normalizeApiError } from './error-handler';

const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://mushari-production.up.railway.app';

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

const SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

let refreshPromise = null;
let authFailureHandler = null;

export function registerAuthFailureHandler(handler) {
  authFailureHandler = typeof handler === 'function' ? handler : null;
}

function handleRefreshFailure() {
  useAuthStore.getState().clearSession();

  if (authFailureHandler) {
    authFailureHandler();
    return;
  }

  if (typeof window !== 'undefined') {
    const isAdminPath = window.location.pathname.startsWith(ROUTES.ADMIN_ROOT);
    const targetLogin = isAdminPath ? ROUTES.ADMIN_LOGIN : ROUTES.LOGIN;
    if (window.location.pathname !== targetLogin) {
      window.location.replace(targetLogin);
    }
  }
}

function shouldSkipRefresh(config) {
  if (!config || config._skipAuthRefresh) {
    return true;
  }
  const url = String(config.url || '');
  return SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

export async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  const currentRefreshToken = useAuthStore.getState().refreshToken;
  if (!currentRefreshToken) {
    handleRefreshFailure();
    return Promise.reject(
      normalizeApiError({
        response: { status: 401, data: { statusCode: 401 } },
      })
    );
  }

  refreshPromise = axios
    .post(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken: currentRefreshToken },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': i18n.resolvedLanguage || i18n.language || 'en',
        },
        timeout: 15000,
      }
    )
    .then((response) => {
      const payload = response?.data?.data;
      if (
        !response?.data?.success ||
        !payload?.accessToken ||
        !payload?.refreshToken
      ) {
        throw new Error('Invalid refresh response');
      }

      // Immediately replace both rotated tokens before unblocking queued requests
      useAuthStore.getState().setTokens({
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        expiresIn: payload.expiresIn,
      });

      return payload.accessToken;
    })
    .catch((error) => {
      handleRefreshFailure();
      throw normalizeApiError(error);
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const nextConfig = { ...config };
  nextConfig.headers = { ...(nextConfig.headers || {}) };

  if (typeof FormData !== 'undefined' && nextConfig.data instanceof FormData) {
    delete nextConfig.headers['Content-Type'];
    delete nextConfig.headers['content-type'];
  } else {
    nextConfig.headers['Content-Type'] =
      nextConfig.headers['Content-Type'] || 'application/json';
  }

  nextConfig.headers['Accept-Language'] =
    i18n.resolvedLanguage || i18n.language || 'en';

  if (!nextConfig._skipAuth) {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      nextConfig.headers.Authorization = `Bearer ${token}`;
    }
  }

  return nextConfig;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest)
    ) {
      originalRequest._retry = true;

      try {
        const nextAccessToken = await refreshAccessToken();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(normalizeApiError(refreshError));
      }
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export default apiClient;
