"use client";

import { Button, EmptyState } from "@/components/ui/form";

// Anything a page did not handle itself. No details shown: they stay in the server log.
export default function Error({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <EmptyState
        title="Something went wrong"
        action={
          <Button type="button" variant="solid" onClick={() => unstable_retry()}>
            Try again
          </Button>
        }
      >
        This is on our side. Please try again, and message us if it keeps happening.
      </EmptyState>
    </div>
  );
}
