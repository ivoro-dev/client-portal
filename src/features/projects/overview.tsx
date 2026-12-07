import Link from "next/link";
import { Card, Chip, EmptyState } from "@/components/ui/form";
import type { ProjectOverview } from "@/lib/core";
import { formatDate, formatMoney, MILESTONE_STATUS, PROJECT_STATUS, paymentLabel } from "./format";

export function Overview({ data }: { data: ProjectOverview }) {
  const { project, currentMilestone: milestone, latestUpdate, counts } = data;
  const dates = [
    project.startedOn && `Started ${formatDate(project.startedOn)}`,
    project.targetDate && `Target ${formatDate(project.targetDate)}`,
  ].filter(Boolean);

  return (
    <>
      <div className="mb-3">
        <Chip tone={project.status === "active" ? "accent" : "neutral"}>{PROJECT_STATUS[project.status]}</Chip>
        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em] break-words">{project.name}</h1>
        {dates.length > 0 && <p className="mt-1.5 text-sm text-muted">{dates.join(" · ")}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Where we are">
          <p className="text-sm text-body">{project.phase ?? "We will share the phase soon."}</p>
        </Card>
        <Card title="Next step">
          <p className="text-sm text-body">{project.nextStep ?? "We will share the next step soon."}</p>
        </Card>
      </div>

      <Card title="Current milestone">
        {milestone ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium break-words">{milestone.title}</p>
              <Chip tone={milestone.status === "awaiting_approval" ? "accent" : "neutral"}>{MILESTONE_STATUS[milestone.status]}</Chip>
            </div>
            {milestone.scope && <p className="text-sm whitespace-pre-line text-body">{milestone.scope}</p>}
            <p className="text-sm text-muted">
              {formatMoney(milestone.amountCents, milestone.currency)} · {paymentLabel(milestone)}
              {milestone.dueOn && ` · Due ${formatDate(milestone.dueOn)}`}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">No open milestone right now.</p>
        )}
      </Card>

      <Card title="Latest update" description={latestUpdate ? formatDate(latestUpdate.publishedAt) : undefined}>
        {latestUpdate ? (
          <p className="text-sm whitespace-pre-line text-body break-words">{latestUpdate.body}</p>
        ) : (
          <p className="text-sm text-muted">No updates yet. We will post one here as work moves.</p>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Approvals">
          <CountLink href={`/p/${project.id}/approvals`} count={counts.pendingApprovals} one="thing waiting for your yes" many="things waiting for your yes" none="Nothing waiting for you." />
        </Card>
        <Card title="What we need from you">
          <CountLink href={`/p/${project.id}/needs`} count={counts.openNeeds} one="thing we need from you" many="things we need from you" none="We have everything we need." />
        </Card>
      </div>
    </>
  );
}

export function NoProject() {
  return (
    <EmptyState title="Your project is being set up">
      We have not added your project yet. It will show here as soon as it is ready.
    </EmptyState>
  );
}

function CountLink({ href, count, one, many, none }: { href: string; count: number; one: string; many: string; none: string }) {
  if (count === 0) return <p className="text-sm text-muted">{none}</p>;
  return (
    <Link href={href} className="text-sm text-body underline">
      {count} {count === 1 ? one : many}
    </Link>
  );
}
