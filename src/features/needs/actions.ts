"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionToken } from "@/features/auth/current";
import { endedPath } from "@/features/auth/flow";
import { SESSION_COOKIE } from "@/features/auth/session";
import { completeUpload, markNeedSent, startUpload, type CoreError } from "@/lib/core";
import { checkFile } from "./upload";

export type ActionResult = { ok: true } | { ok: false; error: string };
export type StartResult = { ok: true; fileId: string; uploadUrl: string } | { ok: false; error: string };

async function token() {
  const t = await sessionToken();
  if (!t) redirect("/login");
  return t;
}

async function failure(error: CoreError): Promise<{ ok: false; error: string }> {
  const ended = endedPath(error);
  if (ended) {
    (await cookies()).delete(SESSION_COOKIE);
    redirect(ended);
  }
  return { ok: false, error: error.message };
}

export async function markSentAction(needId: string): Promise<ActionResult> {
  const result = await markNeedSent(await token(), needId);
  if (result.ok) {
    refresh();
    return { ok: true };
  }
  // Done already (409) means the list is out of date: show the real state.
  if (result.error.code === "already_done") refresh();
  return failure(result.error);
}

export async function startUploadAction(input: { projectId: string; needId?: string; name: string; sizeBytes: number; mime: string }): Promise<StartResult> {
  const problem = checkFile({ name: input.name, size: input.sizeBytes });
  if (problem) return { ok: false, error: problem };
  const result = await startUpload(await token(), input);
  if (!result.ok) return failure(result.error);
  return { ok: true, fileId: result.data.fileId, uploadUrl: result.data.uploadUrl };
}

export async function completeUploadAction(fileId: string): Promise<ActionResult> {
  const result = await completeUpload(await token(), fileId);
  if (!result.ok) return failure(result.error);
  refresh();
  return { ok: true };
}
