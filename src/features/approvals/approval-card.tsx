"use client";

import { useActionState, useState } from "react";
import { Button, buttonClass, Card, Chip, Field, FormMessage, inputClass } from "@/components/ui/form";
import type { Approval } from "@/lib/core";
import { formatDate } from "@/features/projects/format";
import { UpdateBody } from "@/features/projects/updates";
import { decideAction, type DecisionState } from "./actions";
import { NOTE_MAX } from "./decision";

type Choice = "approved" | "changes_requested";

export function ApprovalCard({ approval: a, link }: { approval: Approval; link: string | null }) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 text-[15px] font-semibold break-words">{a.title}</h2>
        {a.status === "pending" && <Chip tone="accent">Waiting for you</Chip>}
        {a.status === "approved" && <Chip tone="success">Approved</Chip>}
        {a.status === "changes_requested" && <Chip>Changes requested</Chip>}
      </div>
      {a.details && (
        <div className="mt-2">
          <UpdateBody body={a.details} />
        </div>
      )}
      {(link || a.file) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>
              Open link
            </a>
          )}
          {a.file && (
            <a href={`/files/${a.file.id}/download`} className={buttonClass("secondary")}>
              Download {a.file.name}
            </a>
          )}
        </div>
      )}
      {a.status === "pending" ? (
        <Decide id={a.id} />
      ) : (
        <div className="mt-4 border-t border-border pt-3 text-sm">
          <p className="text-muted">
            {a.status === "approved" ? "Approved" : "Changes requested"}
            {a.decidedBy && ` by ${a.decidedBy}`}
            {a.decidedAt && ` on ${formatDate(a.decidedAt)}`}
          </p>
          {a.clientNote && <p className="mt-1 whitespace-pre-line text-body break-words">{a.clientNote}</p>}
        </div>
      )}
    </Card>
  );
}

function Decide({ id }: { id: string }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [state, action, pending] = useActionState<DecisionState, FormData>(decideAction, {});

  if (!choice) {
    return (
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => setChoice("approved")}>
          Approve
        </Button>
        <Button onClick={() => setChoice("changes_requested")}>Request changes</Button>
        {state.error && <FormMessage state={state} />}
      </div>
    );
  }

  const approving = choice === "approved";
  return (
    <form action={action} className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
      <input type="hidden" name="approvalId" value={id} />
      <input type="hidden" name="decision" value={choice} />
      <Field
        label={approving ? "Note (optional)" : "What should we change?"}
        hint={approving ? "Once you approve, this can't be changed." : "We will take a look and send you an updated version."}
      >
        <textarea name="note" rows={4} maxLength={NOTE_MAX} required={!approving} className={inputClass} autoFocus />
      </Field>
      <FormMessage state={state} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant={approving ? "primary" : "solid"} pending={pending}>
          {approving ? "Yes, approve this" : "Send change request"}
        </Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={() => setChoice(null)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
