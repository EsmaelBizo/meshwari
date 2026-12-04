import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Headphones, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import StatusDot from '../../../../components/ui/status-dot';
import {
  useCreateSupportTicket,
  useSupportTickets,
} from '../../../../hooks/support/use-support-tickets';
import { formatDate } from '../../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import { SUPPORT_TOPICS } from '../../data/profile-support-data';

const MAX_MESSAGE_LENGTH = 500;
const MIN_MESSAGE_LENGTH = 10;

const TOPIC_TO_API = {
  'booking-question': 'BOOKING',
  'account-profile': 'ACCOUNT',
  'pricing-billing': 'PAYMENT',
  'assistant-feedback': 'OTHER',
  other: 'OTHER',
  BOOKING: 'BOOKING',
  PAYMENT: 'PAYMENT',
  ACCOUNT: 'ACCOUNT',
  OTHER: 'OTHER',
};

const API_TOPIC_KEY_MAP = {
  BOOKING: 'bookingQuestion',
  PAYMENT: 'pricingBilling',
  ACCOUNT: 'accountProfile',
  OTHER: 'other',
};

const TICKET_STATUS_KEY_MAP = {
  OPEN: 'open',
  ANSWERED: 'answered',
  CLOSED: 'closed',
};

/**
 * Contact support card connected to POST /support-tickets and GET /support-tickets.
 */
export function ContactSupportSection({ messageInputRef }) {
  const { t, i18n } = useTranslation(['profile', 'common']);
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0].value);
  const [message, setMessage] = useState('');
  const [errorKey, setErrorKey] = useState('');
  const [apiError, setApiError] = useState('');
  const [hasConfirmation, setHasConfirmation] = useState(false);

  const ticketsQuery = useSupportTickets({ page: 1, limit: 10 });
  const createTicketMutation = useCreateSupportTicket();

  const topicId = useId();
  const messageId = useId();
  const lang = i18n.resolvedLanguage || i18n.language;

  const trimmedMessage = message.trim();
  const tickets = ticketsQuery.data?.items || [];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');

    if (!trimmedMessage) {
      setErrorKey('messageRequired');
      setHasConfirmation(false);
      return;
    }

    if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
      setErrorKey('messageMinLength');
      setHasConfirmation(false);
      return;
    }

    try {
      await createTicketMutation.mutateAsync({
        topic: TOPIC_TO_API[topic] || 'OTHER',
        message: trimmedMessage,
      });
      setMessage('');
      setErrorKey('');
      setHasConfirmation(true);
    } catch (error) {
      setHasConfirmation(false);
      setApiError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const errorMessage = errorKey
    ? t(`customer.contactSupport.validation.${errorKey}`, { min: MIN_MESSAGE_LENGTH })
    : apiError;

  return (
    <Reveal delay={1} as="section" aria-labelledby="contact-support-heading">
      <div
        id="contact-support"
        className="rounded-2xl border border-[var(--color-border)]/90 bg-[var(--color-surface)] p-5 sm:p-6 lg:p-7 shadow-[var(--shadow-xs)]"
      >
        <div>
          <h2
            id="contact-support-heading"
            className="font-display text-base sm:text-[17px] font-bold tracking-[-0.01em] text-[var(--color-text-primary)]"
          >
            {t('customer.contactSupport.title')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('customer.contactSupport.subtitle')}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {/* Topic select */}
          <div>
            <label
              htmlFor={topicId}
              className="block text-sm font-medium text-[var(--color-text-secondary)]"
            >
              {t('customer.contactSupport.topicLabel')}
            </label>
            <div className="relative mt-2">
              <select
                id={topicId}
                name="topic"
                value={topic}
                onChange={(event) => {
                  setTopic(event.target.value);
                  if (hasConfirmation) setHasConfirmation(false);
                }}
                className="block min-h-[44px] w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 ps-3.5 pe-10 text-sm text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15 cursor-pointer"
              >
                {SUPPORT_TOPICS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {t(item.labelKey)}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
              />
            </div>
          </div>

          {/* Message textarea */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={messageId}
                className="block text-sm font-medium text-[var(--color-text-secondary)]"
              >
                {t('customer.contactSupport.messageLabel')}{' '}
                <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
              </label>
              <span
                dir="ltr"
                className={`text-xs ${
                  message.length > MAX_MESSAGE_LENGTH - 50 ? 'text-[var(--color-primary-text)] font-medium' : 'text-[var(--color-text-subtle)]'
                }`}
              >
                {message.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
            <textarea
              ref={messageInputRef}
              id={messageId}
              name="message"
              rows={4}
              maxLength={MAX_MESSAGE_LENGTH}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (errorKey) setErrorKey('');
                if (apiError) setApiError('');
                if (hasConfirmation) setHasConfirmation(false);
              }}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? `${messageId}-error` : undefined}
              placeholder={t('customer.contactSupport.messagePlaceholder')}
              className={`mt-2 block min-h-[112px] w-full resize-y rounded-xl border bg-[var(--color-surface)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2 ${
                errorMessage
                  ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/30'
                  : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
              }`}
            />
            {errorMessage && (
              <p
                id={`${messageId}-error`}
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>

          {/* Submit button */}
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={createTicketMutation.isPending}
            disabled={createTicketMutation.isPending}
            className="w-full"
          >
            <span>{t('customer.contactSupport.sendButton')}</span>
            <Send className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
          </Button>
        </form>

        {/* Submission confirmation */}
        {hasConfirmation && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-text-primary)]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{t('customer.contactSupport.confirmationNotice')}</span>
          </div>
        )}

        {/* Meshwari-branded launch market notice */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--color-primary-soft)]/85 px-4 py-3.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-[var(--shadow-xs)]">
            <Headphones className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 text-xs leading-relaxed text-[var(--color-text-primary)]">
            <div className="flex items-center gap-2 font-semibold text-[var(--color-primary-text)]">
              <StatusDot size="sm" />
              <span>{t('customer.contactSupport.availabilityTitle')}</span>
            </div>
            <p className="mt-0.5 text-[var(--color-text-secondary)]">
              {t('customer.contactSupport.marketNotice')}
            </p>
          </div>
        </div>

        {/* Submitted support tickets from GET /support-tickets */}
        {tickets.length > 0 && (
          <div className="mt-5 border-t border-[var(--color-divider)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
                {t('customer.contactSupport.previewQueueTitle', { count: tickets.length })}
              </h3>
            </div>
            <ul className="mt-2.5 space-y-2">
              {tickets.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                        {t(
                          `customer.contactSupport.topics.${
                            API_TOPIC_KEY_MAP[String(item.topic || 'OTHER').toUpperCase()] || 'other'
                          }`,
                          { defaultValue: item.topic }
                        )}
                      </span>
                      <Badge
                        intent={
                          item.status === 'ANSWERED' || item.status === 'CLOSED'
                            ? 'success'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {t(
                          `common:status.${
                            TICKET_STATUS_KEY_MAP[String(item.status || 'OPEN').toUpperCase()] || 'open'
                          }`,
                          { defaultValue: item.status }
                        )}
                      </Badge>
                      {item.createdAt && (
                        <span className="text-[11px] text-[var(--color-text-subtle)]">
                          {formatDate(item.createdAt, { language: lang })}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 break-words text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {item.message}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Reveal>
  );
}

export default ContactSupportSection;
