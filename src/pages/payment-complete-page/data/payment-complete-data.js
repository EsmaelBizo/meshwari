/**
 * Local mock data for PaymentCompletePage.
 * Labels and copy are resolved through i18next keys in `dashboard:paymentComplete.*` and `common:status.*`.
 */

export const REVIEW_COMMENT_MAX_LENGTH = 500;

export const RATING_LABEL_KEYS = {
  1: 'paymentComplete.review.ratings.1',
  2: 'paymentComplete.review.ratings.2',
  3: 'paymentComplete.review.ratings.3',
  4: 'paymentComplete.review.ratings.4',
  5: 'paymentComplete.review.ratings.5',
};

export const DEFAULT_PAYMENT_RECEIPT = {
  receiptNumber: 'RC-10284',
  bookingReference: 'MW-10284',
  statusKey: 'common:status.paid',
  paymentDateKey: 'dashboard:paymentComplete.receipt.paymentDateValue',
  serviceNameKey: 'dashboard:paymentComplete.receipt.serviceName',
  currency: 'USD',
  assistant: {
    id: 'ast-maya-collins',
    name: 'Maya Collins',
    firstName: 'Maya',
    initials: 'MC',
    taskStatusKey: 'dashboard:paymentComplete.review.taskCompleted',
  },
  lineItems: [
    {
      id: 'assistant-service-fee',
      labelKey: 'bookingPayment.amountDue.lineItems.serviceFee.label',
      descriptionKey: 'bookingPayment.amountDue.lineItems.serviceFee.description',
      amount: 18.0,
    },
    {
      id: 'purchases',
      labelKey: 'bookingPayment.amountDue.lineItems.purchases.label',
      descriptionKey: 'bookingPayment.amountDue.lineItems.purchases.description',
      amount: 32.4,
    },
    {
      id: 'approved-expenses',
      labelKey: 'bookingPayment.amountDue.lineItems.expenses.label',
      descriptionKey: 'bookingPayment.amountDue.lineItems.expenses.description',
      amount: 3.5,
    },
  ],
  totalPaid: 53.9,
  previewNoteKey: 'dashboard:paymentComplete.receipt.previewNote',
};
