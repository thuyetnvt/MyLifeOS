"use client";

import { ErrorState } from "@/components/status-state";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
      <ErrorState
        title="Dashboard could not load"
        message="Something interrupted this view. Retry keeps you in the same workspace."
        action={
          <button onClick={reset} className="h-10 rounded-md bg-ink px-4 text-sm font-semibold text-panel">
            Try again
          </button>
        }
      />
    </div>
  );
}
