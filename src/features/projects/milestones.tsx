import { buttonClass, Card, Chip, EmptyState } from "@/components/ui/form";
import type { Milestone } from "@/lib/core";
import { formatDate, formatMoney, MILESTONE_STATUS, paymentLabel, safePaymentUrl } from "./format";

export function Milestones({ milestones }: { milestones: Milestone[] }) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-semibold tracking-[-0.02em]">Milestones and payments</h1>
      {milestones.length === 0 ? (
        <EmptyState title="No milestones yet">We will list the steps and their prices here once they are agreed.</EmptyState>
      ) : (
        milestones.map((m) => <Row key={m.id} milestone={m} />)
      )}
    </>
  );
}

function Row({ milestone: m }: { milestone: Milestone }) {
  const payUrl = m.paymentStatus === "paid" ? null : safePaymentUrl(m.paymentUrl);
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 text-[15px] font-semibold break-words">{m.title}</h2>
        <Chip tone={m.status === "awaiting_approval" ? "accent" : m.status === "approved" ? "success" : "neutral"}>
          {MILESTONE_STATUS[m.status]}
        </Chip>
      </div>
      {m.scope && <p className="mt-2 text-sm whitespace-pre-line text-body break-words">{m.scope}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium">{formatMoney(m.amountCents, m.currency)}</p>
          <p className="text-sm text-muted">
            {paymentLabel(m)}
            {m.dueOn && m.paymentStatus !== "paid" && ` · Due ${formatDate(m.dueOn)}`}
          </p>
        </div>
        {payUrl && (
          <a href={payUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary")}>
            Pay
          </a>
        )}
      </div>
    </Card>
  );
}
