"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionToken } from "@/features/auth/current";
import { endedPath } from "@/features/auth/flow";
import { SESSION_COOKIE } from "@/features/auth/session";
import { decideApproval } from "@/lib/core";
import { parseDecision } from "./decision";

export type DecisionState = { error?: string; done?: boolean };

export async function decideAction(_prev: DecisionState, form: FormData): Promise<DecisionState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const id = String(form.get("approvalId") ?? "");
  const parsed = parseDecision(form);
  if (!id || !parsed.ok) return { error: parsed.ok ? "Something went wrong. Please try again." : parsed.error };

  const result = await decideApproval(token, id, parsed.input);
  if (result.ok) {
    refresh();
    return { done: true };
  }
  const ended = endedPath(result.error);
  if (ended) {
    (await cookies()).delete(SESSION_COOKIE);
    redirect(ended);
  }
  // Already decided (409) means the list is out of date: show the real state.
  if (result.error.code === "already_decided") refresh();
  return { error: result.error.message };
}
