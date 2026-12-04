import { ROUTES } from '../../constants/route-name';

export function getDefaultRouteForRole(role) {
  switch (role) {
    case 'ADMIN':
      return ROUTES.ADMIN_OVERVIEW;
    case 'ASSISTANT':
      return ROUTES.ASSISTANT_DASHBOARD;
    case 'CLIENT':
    default:
      return ROUTES.CUSTOMER_DASHBOARD;
  }
}

/**
 * Display name for a person record.
 * Task and account payloads from the API expose `fullName`.
 * Older or partial records may still send `firstName` and `lastName`.
 */
export function getPersonDisplayName(person, fallback = '') {
  if (typeof person === 'string') {
    const trimmed = person.trim();
    return trimmed || fallback;
  }
  if (!person || typeof person !== 'object') return fallback;

  const fullName = typeof person.fullName === 'string' ? person.fullName.trim() : '';
  if (fullName) return fullName;

  const combined = [person.firstName, person.lastName]
    .filter((part) => typeof part === 'string' && part.trim())
    .map((part) => part.trim())
    .join(' ');
  if (combined) return combined;

  const name = typeof person.name === 'string' ? person.name.trim() : '';
  return name || fallback;
}

export function getUserInitials(fullName = '') {
  const parts = String(fullName)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return 'MW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getShortName(fullName = '') {
  const parts = String(fullName)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}
