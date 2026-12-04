import { getPersonDisplayName } from '../../../components/auth/auth-navigation';
import { centsToUnits, formatDate, formatTime } from '../../../i18n/formatters';

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function mapTaskStatusToAdminBadge(status) {
  switch (String(status || '').toUpperCase()) {
    case 'PENDING':
      return 'matching';
    case 'ACCEPTED':
    case 'ON_THE_WAY':
    case 'IN_PROGRESS':
      return 'inProgress';
    case 'PENDING_CLIENT_REVIEW':
    case 'AWAITING_PAYMENT':
      return 'awaitingConfirmation';
    case 'COMPLETED':
      return 'completed';
    case 'CANCELLED':
    case 'REJECTED':
      return 'cancelled';
    default:
      return 'matching';
  }
}

export function mapAdminRequestRow(task, lang = 'en', labels = {}) {
  const customerName =
    getPersonDisplayName(task.client, '') || task.clientName || labels.customer || '';
  const assistantName =
    getPersonDisplayName(task.assistant, '') || task.assistantName || null;
  const serviceName =
    task.category?.name || task.serviceName || labels.errand || `#${task.id}`;

  return {
    id: `MW-${task.id}`,
    rawId: task.id,
    serviceCode: serviceName.slice(0, 2).toUpperCase(),
    serviceColor: 'teal',
    service: serviceName,
    serviceDetail: task.preferredStore || task.description || '',
    customerInitials: getInitials(customerName),
    customer: customerName,
    location: task.address || '',
    area: task.area || task.address || '',
    captainInitials: assistantName ? getInitials(assistantName) : null,
    captain: assistantName,
    value: centsToUnits(task.totalPrice ?? task.estimatedBudget ?? 0),
    status: mapTaskStatusToAdminBadge(task.status),
    rawStatus: task.status,
    createdAt: task.createdAt
      ? `${formatDate(task.createdAt, { language: lang })} · ${formatTime(task.createdAt, { language: lang })}`
      : '',
    notes: task.description || '',
  };
}

export function mapAdminAccountRow(account, fallbackName = '') {
  const fullName = getPersonDisplayName(account, fallbackName);
  const ap = account.assistantProfile || {};
  const rawStatus = String(account.userStatus || account.status || 'ACTIVE').toUpperCase();
  const status =
    rawStatus === 'BANNED' || rawStatus === 'BLOCKED' || rawStatus === 'SUSPENDED'
      ? 'suspended'
      : 'active';
  const verificationRaw = String(
    ap.verificationStatus || (ap.isVerified ? 'APPROVED' : 'PENDING')
  ).toUpperCase();
  const verification =
    verificationRaw === 'APPROVED' || ap.isVerified
      ? 'verified'
      : verificationRaw === 'REJECTED'
        ? 'rejected'
        : 'pending';

  return {
    id: String(account.id),
    name: fullName,
    initials: getInitials(fullName),
    phone: account.phone || '',
    role: account.role || 'CLIENT',
    skills: Array.isArray(ap.extraServices) ? ap.extraServices.join(', ') : '',
    area: ap.workArea || ap.city || '',
    status,
    verification,
    rating: Number(ap.averageRating ?? 0),
    completedTasks: Number(ap.completedTasksCount ?? 0),
    raw: account,
  };
}

export function mapAdminTransactionRow(tx, lang = 'en', labels = {}) {
  const amountCents = Number(tx.amount ?? 0);
  const amountUnits = centsToUnits(Math.abs(amountCents));
  const typeRaw = String(tx.type || 'EARNING').toUpperCase();
  const userName =
    getPersonDisplayName(tx.user, '') ||
    getPersonDisplayName(tx.wallet?.user, '') ||
    tx.assistantName ||
    labels.assistant ||
    '';

  const partyLabel = tx.clientName || userName;

  return {
    txnRef: `TXN-${tx.id}`,
    rawId: tx.id,
    booking: tx.taskId ? `MW-${tx.taskId}` : '—',
    dateTime: tx.createdAt
      ? `${formatDate(tx.createdAt, { language: lang })} · ${formatTime(tx.createdAt, { language: lang })}`
      : '',
    type: typeRaw,
    customer: tx.clientName || '—',
    customerInitials: getInitials(partyLabel),
    assistant: userName,
    gross: amountUnits,
    fee: typeRaw === 'COMMISSION' ? amountUnits : 0,
    netPayout: typeRaw === 'EARNING' ? amountUnits : 0,
    status: String(tx.status || 'completed').toLowerCase(),
  };
}
