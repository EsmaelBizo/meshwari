import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Loader2, MessageSquare, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../ui/button';
import Modal from '../ui/modal';
import {
  useMarkTaskMessagesRead,
  useSendTaskMessage,
  useTaskMessages,
} from '../../hooks/chat/use-chat';
import { formatTime } from '../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import { useAuthStore } from '../../store/auth-store';
import { getPersonDisplayName } from '../auth/auth-navigation';

export function TaskChatDrawer({
  isOpen,
  onClose,
  taskId,
  taskCode,
  participantName,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const currentUser = useAuthStore((state) => state.user);

  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const endRef = useRef(null);
  const lastMarkedKeyRef = useRef('');

  const messagesQuery = useTaskMessages(
    taskId,
    { limit: 50 },
    {
      enabled: isOpen && Boolean(taskId),
      refetchInterval: isOpen ? 4000 : false,
    }
  );
  const sendMessageMutation = useSendTaskMessage(taskId);
  const { mutate: markTaskMessagesRead } = useMarkTaskMessagesRead(taskId);

  const rawMessages = messagesQuery.data?.messages;
  const messages = useMemo(
    () => (Array.isArray(rawMessages) ? rawMessages : []),
    [rawMessages]
  );

  useEffect(() => {
    if (!isOpen || !taskId) {
      lastMarkedKeyRef.current = '';
      return;
    }
    const latestId = messages.length > 0 ? messages[messages.length - 1]?.id : 'empty';
    const marker = `${taskId}:${latestId}`;
    if (lastMarkedKeyRef.current !== marker) {
      lastMarkedKeyRef.current = marker;
      markTaskMessagesRead();
    }
  }, [isOpen, markTaskMessagesRead, messages, taskId]);

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length]);

  const handleSend = async (event) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !taskId || sendMessageMutation.isPending) return;
    setSendError('');
    try {
      await sendMessageMutation.mutateAsync(trimmed);
      setDraft('');
    } catch (error) {
      setSendError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const title = participantName
    ? t('dashboard:taskChat.titleWithPerson', { name: participantName })
    : t('dashboard:taskChat.title');

  const subtitle = taskCode
    ? t('dashboard:taskChat.subtitleWithCode', { code: taskCode })
    : t('dashboard:taskChat.subtitle');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      size="md"
    >
      <div className="flex h-[420px] flex-col">
        {/* Messages Thread */}
        <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] p-4">
          {messagesQuery.isLoading ? (
            <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-muted)]">
              <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t('common:states.loading', { defaultValue: 'Loading...' })}</span>
            </div>
          ) : messagesQuery.isError ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-xs text-[var(--color-error)]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
              <p>{getLocalizedApiErrorMessage(messagesQuery.error, t)}</p>
              <Button variant="outline" size="xs" onClick={() => messagesQuery.refetch()}>
                {t('common:actions.retry', { defaultValue: 'Retry' })}
              </Button>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                {t('dashboard:taskChat.emptyTitle')}
              </p>
              <p className="mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
                {t('dashboard:taskChat.emptySubtitle')}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const senderId = msg.senderId ?? msg.sender?.id;
              const isMine =
                currentUser?.id != null &&
                senderId != null &&
                String(senderId) === String(currentUser.id);
              const senderName = isMine
                ? t('dashboard:taskChat.you')
                : getPersonDisplayName(msg.sender, participantName || '');

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-[var(--shadow-xs)] ${
                      isMine
                        ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                        : 'border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-primary)]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                  <span className="mt-1 px-1 text-[11px] text-[var(--color-text-muted)]">
                    {senderName}
                    {msg.createdAt
                      ? ` · ${formatTime(msg.createdAt, { language, hour: 'numeric', minute: '2-digit' })}`
                      : ''}
                  </span>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Compose Form */}
        <form onSubmit={handleSend} className="mt-3 space-y-2">
          {sendError && (
            <p role="alert" className="text-xs text-[var(--color-error)]">
              {sendError}
            </p>
          )}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('dashboard:taskChat.inputPlaceholder')}
              disabled={sendMessageMutation.isPending || !taskId}
              className="msw-input h-10 flex-1 px-3.5 text-sm"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!draft.trim() || sendMessageMutation.isPending || !taskId}
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
              )}
              <span>{t('dashboard:taskChat.send')}</span>
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default TaskChatDrawer;
