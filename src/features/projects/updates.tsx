import { Card, EmptyState } from "@/components/ui/form";
import type { ProjectUpdate } from "@/lib/core";
import { formatDate } from "./format";
import { splitLinks } from "./linkify";

export function Updates({ updates }: { updates: ProjectUpdate[] }) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-semibold tracking-[-0.02em]">Updates</h1>
      {updates.length === 0 ? (
        <EmptyState title="No updates yet">We will post a short note here as work moves.</EmptyState>
      ) : (
        updates.map((u) => (
          <Card key={u.id}>
            <p className="mb-2 text-xs text-muted">{formatDate(u.publishedAt)}</p>
            <UpdateBody body={u.body} />
          </Card>
        ))
      )}
    </>
  );
}

/** Plain text: line breaks kept, web addresses become links. Never HTML. */
export function UpdateBody({ body }: { body: string }) {
  return (
    <p className="text-sm whitespace-pre-line text-body break-words">
      {splitLinks(body).map((piece, i) =>
        piece.href ? (
          <a key={i} href={piece.href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
            {piece.text}
          </a>
        ) : (
          piece.text
        ),
      )}
    </p>
  );
}
