import { EmptyState } from "@/components/ui/form";
import type { Approval } from "@/lib/core";
import { safePaymentUrl } from "@/features/projects/format";
import { ApprovalCard } from "./approval-card";

/** Waiting ones first; the rest keep Core's order. */
export const pendingFirst = (list: Approval[]) =>
  [...list.filter((a) => a.status === "pending"), ...list.filter((a) => a.status !== "pending")];

export function Approvals({ approvals }: { approvals: Approval[] }) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-semibold tracking-[-0.02em]">Approvals</h1>
      {approvals.length === 0 ? (
        <EmptyState title="Nothing to approve yet">When we need your yes on something, it will show up here.</EmptyState>
      ) : (
        pendingFirst(approvals).map((a) => <ApprovalCard key={a.id} approval={a} link={safePaymentUrl(a.linkUrl)} />)
      )}
    </>
  );
}
