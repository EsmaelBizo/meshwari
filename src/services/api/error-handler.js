/**
 * Centralized API error normalization.
 * Maps NestJS error responses:
 * { success: false, statusCode, message, timestamp, path }
 * and Axios network/timeout errors into safe, localized UI error descriptors
 * without exposing stack traces, tokens, or internal server details.
 */

export class ApiError extends Error {
  constructor({
    statusCode = 0,
    code = 'UNKNOWN_ERROR',
    messageKey = 'common:errors.generic',
    serverMessage = '',
    errors = [],
    isNetworkError = false,
    isRateLimited = false,
  }) {
    super(serverMessage || code);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.messageKey = messageKey;
    this.serverMessage = serverMessage;
    this.errors = Array.isArray(errors) ? errors.filter((item) => typeof item === 'string' && item.trim()) : [];
    this.isNetworkError = isNetworkError;
    this.isRateLimited = isRateLimited;
  }
}

function extractValidationStrings(value) {
  if (!value) return [];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(extractValidationStrings);
  }
  if (typeof value === 'object') {
    const collected = [];
    if (typeof value.message === 'string' && value.message.trim()) {
      collected.push(value.message.trim());
    } else if (Array.isArray(value.message)) {
      collected.push(...extractValidationStrings(value.message));
    }
    if (value.constraints && typeof value.constraints === 'object') {
      collected.push(...extractValidationStrings(Object.values(value.constraints)));
    }
    if (Array.isArray(value.children) && value.children.length > 0) {
      collected.push(...extractValidationStrings(value.children));
    }
    return collected;
  }
  return [];
}

function extractSafeServerMessage(data) {
  if (!data || typeof data !== 'object') return '';
  const messages = extractValidationStrings(data.message);
  if (messages.length > 0) {
    return Array.from(new Set(messages)).join(' · ');
  }
  if (typeof data.error === 'string' && data.error.trim()) {
    return data.error.trim();
  }
  return '';
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  const response = error?.response;
  if (!response) {
    return new ApiError({
      statusCode: 0,
      code: 'NETWORK_ERROR',
      messageKey: 'common:errors.network',
      isNetworkError: true,
    });
  }

  const data = response.data;
  const statusCode =
    (typeof data?.statusCode === 'number' ? data.statusCode : null) ??
    response.status ??
    0;
  const serverMessage = extractSafeServerMessage(data);
  const errors = Array.from(
    new Set(extractValidationStrings(data?.errors))
  );

  switch (statusCode) {
    case 400:
      return new ApiError({
        statusCode,
        code: 'VALIDATION_ERROR',
        messageKey: 'common:errors.validation',
        serverMessage,
        errors,
      });
    case 401:
      return new ApiError({
        statusCode,
        code: 'UNAUTHORIZED',
        messageKey: 'common:errors.unauthorized',
        serverMessage,
      });
    case 403:
      return new ApiError({
        statusCode,
        code: 'FORBIDDEN',
        messageKey: 'common:errors.forbidden',
        serverMessage,
      });
    case 409:
      return new ApiError({
        statusCode,
        code: 'CONFLICT',
        messageKey: 'common:errors.conflict',
        serverMessage,
      });
    case 429:
      return new ApiError({
        statusCode,
        code: 'RATE_LIMITED',
        messageKey: 'common:errors.rateLimited',
        serverMessage,
        isRateLimited: true,
      });
    default:
      if (statusCode >= 500) {
        return new ApiError({
          statusCode,
          code: 'SERVER_ERROR',
          messageKey: 'common:errors.server',
        });
      }
      return new ApiError({
        statusCode,
        code: 'REQUEST_FAILED',
        messageKey: 'common:errors.generic',
        serverMessage,
      });
  }
}

/**
 * Resolves a localized user-facing message for an ApiError or unknown error.
 * Prefers specific localized keys for known HTTP status codes so both EN and AR
 * users see clear, natural guidance.
 */
export function getLocalizedApiErrorMessage(error, t, overrides = {}) {
  const normalized = normalizeApiError(error);

  if (overrides[normalized.statusCode]) {
    return t(overrides[normalized.statusCode]);
  }

  if (normalized.isNetworkError && overrides.network) {
    return t(overrides.network);
  }

  const base = t(normalized.messageKey);
  if (normalized.errors?.length) {
    return `${base} ${normalized.errors.join(' · ')}`;
  }
  if (
    (normalized.statusCode === 400 || normalized.statusCode === 409) &&
    normalized.serverMessage
  ) {
    return `${base} ${normalized.serverMessage}`;
  }
  return base;
}
