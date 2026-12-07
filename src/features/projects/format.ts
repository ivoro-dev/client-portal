import type { Milestone, MilestoneStatus, ProjectStatus } from "@/lib/core";

export const PROJECT_STATUS: Record<ProjectStatus, string> = {
  planning: "Planning",
  active: "In progress",
  paused: "On hold",
  done: "Done",
};

export const MILESTONE_STATUS: Record<MilestoneStatus, string> = {
  planned: "Planned",
  in_progress: "In progress",
  awaiting_approval: "Waiting for your approval",
  approved: "Approved",
};

/** "2026-12-06" or an ISO time to "6 Dec 2026". Empty for anything else. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function formatMoney(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

export const paymentLabel = (m: Pick<Milestone, "paymentStatus" | "paidOn">) =>
  m.paymentStatus === "paid" ? `Paid${m.paidOn ? ` on ${formatDate(m.paidOn)}` : ""}` : m.paymentStatus === "invoiced" ? "Invoiced" : "Not due yet";

/** A payment link is only shown as a button if it is a plain web address. */
export function safePaymentUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch {
    return null;
  }
}
