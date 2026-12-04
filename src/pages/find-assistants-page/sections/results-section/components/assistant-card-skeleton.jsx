/**
 * Loading skeleton matching AssistantCard geometry.
 * Ready for immediate use once backend React Query hooks are connected.
 */
export function AssistantCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col justify-between rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5"
    >
      <div>
        <div className="flex items-start gap-3.5">
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-[var(--color-primary-soft)]" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-4 w-2/3 rounded bg-[var(--color-primary-soft-hover)]" />
            <div className="h-3 w-1/2 rounded bg-[var(--color-background-secondary)]" />
          </div>
        </div>
        <div className="mt-4 h-3 w-3/4 rounded bg-[var(--color-background-secondary)]" />
        <div className="mt-3 space-y-2">
          <div className="h-3 w-1/3 rounded bg-[var(--color-background-secondary)]" />
          <div className="h-3 w-2/5 rounded bg-[var(--color-background-secondary)]" />
        </div>
        <div className="mt-4 flex gap-2">
          <div className="h-6 w-20 rounded-lg bg-[var(--color-primary-soft)]" />
          <div className="h-6 w-24 rounded-lg bg-[var(--color-background-secondary)]" />
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between border-t border-[var(--color-divider)] pt-4">
        <div className="space-y-1.5">
          <div className="h-2.5 w-16 rounded bg-[var(--color-background-secondary)]" />
          <div className="h-5 w-20 rounded bg-[var(--color-primary-soft-hover)]" />
        </div>
        <div className="h-10 w-24 rounded-xl bg-[var(--color-primary-soft)]" />
      </div>
    </div>
  );
}

export default AssistantCardSkeleton;
