import {
  isAllowedPublicRegistrationRole,
  useAuthStore,
} from '../../store/auth-store';
import apiClient, { refreshAccessToken } from './client';
import { ApiError } from './error-handler';

export const AUTH_ENDPOINTS = {
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  SESSIONS: '/auth/sessions',
  LOGOUT: '/auth/logout',
  LOGOUT_OTHERS: '/auth/logout-others',
};

/**
 * POST /auth/register
 * Postman contract: { firstName, lastName, phone, password, role }
 * Allowed public roles: CLIENT | ASSISTANT
 */
export async function register({
  firstName,
  lastName,
  fullName,
  phone,
  password,
  role = 'CLIENT',
}) {
  if (!isAllowedPublicRegistrationRole(role)) {
    throw new ApiError({
      statusCode: 400,
      code: 'INVALID_ROLE',
      messageKey: 'common:errors.validation',
    });
  }

  let resolvedFirstName = typeof firstName === 'string' ? firstName.trim() : '';
  let resolvedLastName = typeof lastName === 'string' ? lastName.trim() : '';

  if ((!resolvedFirstName || !resolvedLastName) && typeof fullName === 'string') {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    resolvedFirstName = resolvedFirstName || parts[0] || '';
    resolvedLastName = resolvedLastName || parts.slice(1).join(' ') || resolvedFirstName;
  }

  const response = await apiClient.post(
    AUTH_ENDPOINTS.REGISTER,
    {
      firstName: resolvedFirstName,
      lastName: resolvedLastName,
      phone: phone.trim(),
      password,
      role,
    },
    {
      _skipAuth: true,
      _skipAuthRefresh: true,
    }
  );

  if (!response?.data?.success || !response?.data?.data) {
    throw new ApiError({
      statusCode: response?.status || 500,
      code: 'INVALID_RESPONSE',
      messageKey: 'common:errors.generic',
    });
  }

  return response.data.data;
}

/**
 * POST /auth/login
 */
export async function login({ phone, password }) {
  const response = await apiClient.post(
    AUTH_ENDPOINTS.LOGIN,
    {
      phone: phone.trim(),
      password,
    },
    {
      _skipAuth: true,
      _skipAuthRefresh: true,
    }
  );

  const data = response?.data?.data;
  if (
    !response?.data?.success ||
    !data?.user ||
    !data?.accessToken ||
    !data?.refreshToken
  ) {
    throw new ApiError({
      statusCode: response?.status || 500,
      code: 'INVALID_RESPONSE',
      messageKey: 'common:errors.generic',
    });
  }

  return data;
}

/**
 * POST /auth/refresh
 * Delegates to the single shared refresh operation to prevent concurrent
 * refresh requests with the same rotated refresh token.
 */
export async function refreshTokens() {
  const accessToken = await refreshAccessToken();
  const state = useAuthStore.getState();
  return {
    accessToken,
    refreshToken: state.refreshToken,
    expiresAt: state.expiresAt,
  };
}

/**
 * GET /auth/sessions
 */
export async function getSessions() {
  const response = await apiClient.get(AUTH_ENDPOINTS.SESSIONS);

  if (!response?.data?.success || !Array.isArray(response?.data?.data)) {
    throw new ApiError({
      statusCode: response?.status || 500,
      code: 'INVALID_RESPONSE',
      messageKey: 'common:errors.generic',
    });
  }

  return response.data.data;
}

/**
 * POST /auth/logout
 */
export async function logout() {
  const response = await apiClient.post(AUTH_ENDPOINTS.LOGOUT, undefined, {
    _skipAuthRefresh: true,
  });

  return response?.data || { success: true };
}

/**
 * POST /auth/logout-others
 */
export async function logoutOthers() {
  const response = await apiClient.post(AUTH_ENDPOINTS.LOGOUT_OTHERS);

  if (!response?.data?.success) {
    throw new ApiError({
      statusCode: response?.status || 500,
      code: 'INVALID_RESPONSE',
      messageKey: 'common:errors.generic',
    });
  }

  return response.data;
}
