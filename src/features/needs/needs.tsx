import { EmptyState } from "@/components/ui/form";
import type { Need } from "@/lib/core";
import { NeedCard } from "./need-card";

const ORDER = { open: 0, sent: 1, done: 2 } as const;

/** Things still needed first, then sent, then done. Core's order is kept inside each group. */
export const openFirst = (list: Need[]) => [...list].sort((a, b) => ORDER[a.status] - ORDER[b.status]);

export function Needs({ needs, projectId }: { needs: Need[]; projectId: string }) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-semibold tracking-[-0.02em]">What we need</h1>
      {needs.length === 0 ? (
        <EmptyState title="Nothing needed right now">When we need something from you, it will show up here.</EmptyState>
      ) : (
        openFirst(needs).map((n) => <NeedCard key={n.id} need={n} projectId={projectId} />)
      )}
    </>
  );
}
