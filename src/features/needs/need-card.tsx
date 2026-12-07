"use client";

import { useState, useTransition } from "react";
import { Button, Card, Chip } from "@/components/ui/form";
import type { Need } from "@/lib/core";
import { formatDate } from "@/features/projects/format";
import { UpdateBody } from "@/features/projects/updates";
import { markSentAction } from "./actions";
import { NeedUpload } from "./need-upload";
import { formatBytes } from "./upload";

export function NeedCard({ need: n, projectId }: { need: Need; projectId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const open = n.status === "open";

  function markSent() {
    setError(null);
    startTransition(async () => {
      const result = await markSentAction(n.id);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 text-[15px] font-semibold break-words">{n.title}</h2>
        {open && <Chip tone="accent">Needed</Chip>}
        {n.status === "sent" && <Chip>Sent, we are checking</Chip>}
        {n.status === "done" && <Chip tone="success">Done</Chip>}
      </div>
      {n.dueOn && n.status !== "done" && <p className="mt-1 text-xs text-muted">Due {formatDate(n.dueOn)}</p>}
      {n.details && (
        <div className="mt-2">
          <UpdateBody body={n.details} />
        </div>
      )}
      {n.files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1 text-sm">
          {n.files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-baseline gap-x-2">
              <a href={`/files/${f.id}/download`} className="min-w-0 break-all underline">
                {f.name}
              </a>
              <span className="text-xs text-muted">
                {formatBytes(f.sizeBytes)}, {formatDate(f.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {n.status !== "done" && (
        <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          <NeedUpload projectId={projectId} needId={n.id} />
          {open && (
            <div>
              <Button variant="primary" pending={pending} onClick={markSent}>
                Mark as sent
              </Button>
              <span className="ml-3 text-xs text-muted">Press this when you have sent everything for this one.</span>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
