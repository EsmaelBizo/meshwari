/**
 * Local mock data for BookingPaymentPage.
 * Labels and copy are resolved through i18next keys in `dashboard:bookingPayment.*`.
 */

export const PAYMENT_METHODS = {
  SHAM_CASH: 'sham-cash',
};

export const MOCK_BOOKING_PAYMENT = {
  bookingReference: 'MW-10284',
  statusKey: 'common:status.completed',
  completedOnKey: 'dashboard:bookingPayment.bookingDetails.completedOnDemo',
  currency: 'USD',
  isDemoValue: true,
  totalAmount: 53.9,
  lineItems: [
    {
      id: 'service-fee',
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
      id: 'expenses',
      labelKey: 'bookingPayment.amountDue.lineItems.expenses.label',
      descriptionKey: 'bookingPayment.amountDue.lineItems.expenses.description',
      amount: 3.5,
    },
  ],
  assistant: {
    name: 'Maya Collins',
    initials: 'MC',
    serviceCategoryKey: 'bookingPayment.bookingDetails.assistant.serviceCategory',
    verifiedLabelKey: 'bookingPayment.bookingDetails.assistant.verifiedLabel',
    rating: '4.9',
    completedTasks: 142,
  },
  taskDetails: {
    titleKey: 'bookingPayment.taskModal.title',
    pickupLocationKey: 'bookingPayment.taskModal.pickupLocation',
    dropoffLocationKey: 'bookingPayment.taskModal.dropoffLocation',
    timingKey: 'bookingPayment.taskModal.timing',
    notesKey: 'bookingPayment.taskModal.notes',
    purchasedItems: [
      { id: 'item-1', nameKey: 'bookingPayment.taskModal.items.item1', price: 21.6 },
      { id: 'item-2', nameKey: 'bookingPayment.taskModal.items.item2', price: 10.8 },
    ],
  },
  shamCashWallet: {
    accountHolderKey: 'bookingPayment.methods.shamCash.accountHolderValue',
    accountNumber: 'DEMO-0000-0000',
    isDemoAccount: true,
  },
};
