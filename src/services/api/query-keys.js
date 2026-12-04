export const QUERY_KEYS = {
  auth: {
    sessions: ['auth', 'sessions'],
  },
  users: {
    me: ['users', 'me'],
    list: (params = {}) => ['users', 'list', params],
    detail: (id) => ['users', 'detail', String(id)],
  },
  categories: {
    active: ['categories', 'active'],
    all: ['categories', 'all'],
    detail: (id) => ['categories', 'detail', String(id)],
  },
  assistants: {
    meServices: ['assistants', 'me', 'services'],
    meAvailabilitySlots: ['assistants', 'me', 'availability-slots'],
    list: (params = {}) => ['assistants', 'list', params],
    detail: (id) => ['assistants', 'detail', String(id)],
  },
  verification: {
    me: ['verification', 'me'],
    list: (params = {}) => ['verification', 'list', params],
  },
  tasks: {
    list: (params = {}) => ['tasks', 'list', params],
    detail: (id) => ['tasks', 'detail', String(id)],
    steps: (taskId) => ['tasks', 'steps', String(taskId)],
    expenses: (taskId) => ['tasks', 'expenses', String(taskId)],
  },
  chat: {
    rooms: (params = {}) => ['chat', 'rooms', params],
    messages: (taskId, params = {}) => ['chat', 'messages', String(taskId), params],
  },
  notifications: {
    list: (params = {}) => ['notifications', 'list', params],
    unreadCount: ['notifications', 'unread-count'],
    preferences: ['notifications', 'preferences'],
  },
  payments: {
    list: (params = {}) => ['payments', 'list', params],
  },
  wallet: {
    me: ['wallet', 'me'],
    transactions: (params = {}) => ['wallet', 'transactions', params],
    settlements: (params = {}) => ['wallet', 'settlements', params],
    adminSettlements: (params = {}) => ['wallet', 'settlements', 'admin', params],
  },
  reviews: {
    assistant: (assistantId, params = {}) => [
      'reviews',
      'assistant',
      String(assistantId),
      params,
    ],
  },
  supportTickets: {
    list: (params = {}) => ['support-tickets', 'list', params],
    detail: (id) => ['support-tickets', 'detail', String(id)],
  },
  admin: {
    overview: (days = 30) => ['admin', 'analytics', 'overview', days],
    operationsSummary: (days = 30) => ['admin', 'operations', 'summary', days],
    operationsRequests: (params = {}) => ['admin', 'operations', 'requests', params],
    accountsSummary: ['admin', 'accounts', 'summary'],
    accounts: (params = {}) => ['admin', 'accounts', params],
    financeSummary: (days = 30) => ['admin', 'finance', 'summary', days],
    financeTransactions: (params = {}) => ['admin', 'finance', 'transactions', params],
    settlementsSummary: ['admin', 'finance', 'settlements', 'summary'],
    quality: (params = {}) => ['admin', 'quality', params],
  },
};

export default QUERY_KEYS;
