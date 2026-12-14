import "server-only";
import { readEnv } from "./env";

// The only way the portal talks to Core. Contract: docs/PORTAL-API.md (change that file first).
// Calls never throw for anything Core or the network does: check `result.ok`.

/** `message` is plain English and safe to show to the client. `status` is 0 if Core never answered. */
export type CoreError = { status: number; code: string; message: string; retryAt?: string };
export type CoreResult<T> = { ok: true; data: T } | { ok: false; error: CoreError };

export type Me = {
  user: { displayName: string; username: string; mustChangePasscode: boolean };
  client: { name: string; company: string | null; isDemo: boolean };
};
export type Login = { token: string; expiresAt: string; mustChangePasscode: boolean };

const TIMEOUT_MS = 10_000;
const TRY_AGAIN = "Something went wrong. Please try again in a few minutes.";

type Options = { method?: "GET" | "POST"; token?: string; body?: unknown; visitorIp?: string };

/** A 204 answers with `data: undefined`. */
export async function callCore<T>(path: string, options: Options = {}): Promise<CoreResult<T>> {
  const { method = "GET", token, body, visitorIp } = options;
  const { coreUrl, apiSecret } = readEnv();

  const headers: Record<string, string> = { "x-portal-secret": apiSecret };
  if (token) headers.authorization = `Bearer ${token}`;
  if (visitorIp) headers["x-portal-client-ip"] = visitorIp;
  if (body !== undefined) headers["content-type"] = "application/json";

  const failed = (status: number, code: string, cause: unknown): CoreResult<T> => {
    // Never log headers or bodies: they hold the secret, tokens and passcodes.
    console.error(`[core] ${method} ${path}: ${code} (${status})`, cause);
    return { ok: false, error: { status, code, message: TRY_AGAIN } };
  };

  let response: Response;
  let text: string;
  try {
    response = await fetch(coreUrl + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      // A redirect would carry the secret to wherever it points.
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    text = await response.text();
  } catch (e) {
    return failed(0, "unreachable", e);
  }

  if (response.status === 204) return { ok: true, data: undefined as T };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    return failed(response.status, "bad_response", e);
  }
  if (response.ok) return { ok: true, data: json as T };

  const error = (json as { error?: Partial<CoreError> } | null)?.error;
  if (typeof error?.code !== "string" || typeof error.message !== "string") {
    return failed(response.status, "bad_response", "not the error shape");
  }
  // The client can do nothing about a wrong secret, so it has to show up in the logs.
  if (error.code === "bad_secret") console.error("[core] Core refused PORTAL_API_SECRET. Both apps need the same value.");
  const { code, message, retryAt } = error;
  return { ok: false, error: { status: response.status, code, message, ...(retryAt && { retryAt }) } };
}

export const getMe = (token?: string) => callCore<Me>("/api/portal/me", { token });

/** Without the visitor's IP every visitor shares one rate limit, so pass `visitorIp(await headers())`. */
export const login = (input: { username: string; passcode: string }, visitorIp: string | undefined) =>
  callCore<Login>("/api/portal/auth/login", { method: "POST", body: input, visitorIp });

/**
 * The visitor's IP, from the headers of their request to the portal. The last `x-forwarded-for` entry is the one
 * our own host added; the visitor can write the earlier ones. Check against the real host at deploy (M4.4).
 */
export function visitorIp(headers: Headers): string | undefined {
  const ip = headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return ip || undefined;
}

export const logout = (token: string) => callCore<undefined>("/api/portal/auth/logout", { method: "POST", token });

export const changePasscode = (token: string, input: { current: string; next: string }) =>
  callCore<undefined>("/api/portal/auth/passcode", { method: "POST", token, body: input });

export type ProjectStatus = "planning" | "active" | "paused" | "done";
export type MilestoneStatus = "planned" | "in_progress" | "awaiting_approval" | "approved";
export type PaymentStatus = "unpaid" | "invoiced" | "paid";
export type ProjectSummary = { id: string; name: string; status: ProjectStatus };
export type Milestone = {
  id: string;
  position: number;
  title: string;
  scope: string | null;
  amountCents: number;
  currency: string;
  status: MilestoneStatus;
  paymentStatus: PaymentStatus;
  paymentUrl: string | null;
  dueOn: string | null;
  paidOn: string | null;
};
export type ProjectOverview = {
  project: {
    id: string;
    name: string;
    status: ProjectStatus;
    phase: string | null;
    nextStep: string | null;
    startedOn: string | null;
    targetDate: string | null;
  };
  currentMilestone: Milestone | null;
  latestUpdate: { id: string; body: string; publishedAt: string } | null;
  counts: { pendingApprovals: number; openNeeds: number };
};

export const getProjects = (token: string) => callCore<{ projects: ProjectSummary[] }>("/api/portal/projects", { token });
export const getProject = (token: string, id: string) =>
  callCore<ProjectOverview>(`/api/portal/projects/${encodeURIComponent(id)}`, { token });

export const getMilestones = (token: string, projectId: string) =>
  callCore<{ milestones: Milestone[] }>(`/api/portal/projects/${encodeURIComponent(projectId)}/milestones`, { token });

export type ProjectUpdate = { id: string; body: string; publishedAt: string };

export const getUpdates = (token: string, projectId: string) =>
  callCore<{ updates: ProjectUpdate[] }>(`/api/portal/projects/${encodeURIComponent(projectId)}/updates`, { token });

export type ApprovalStatus = "pending" | "approved" | "changes_requested";
export type PortalFile = {
  id: string;
  name: string;
  sizeBytes: number;
  mime: string;
  uploadedBy: string;
  createdAt: string;
  needId: string | null;
};
export type Approval = {
  id: string;
  title: string;
  details: string | null;
  linkUrl: string | null;
  file: PortalFile | null;
  milestoneId: string | null;
  status: ApprovalStatus;
  clientNote: string | null;
  decidedAt: string | null;
  decidedBy: string | null;
};

export const getApprovals = (token: string, projectId: string) =>
  callCore<{ approvals: Approval[] }>(`/api/portal/projects/${encodeURIComponent(projectId)}/approvals`, { token });

export const decideApproval = (token: string, id: string, input: { decision: "approved" | "changes_requested"; note: string }) =>
  callCore<{ approval: Approval }>(`/api/portal/approvals/${encodeURIComponent(id)}/decision`, { method: "POST", token, body: input });

export const getDownloadUrl = (token: string, fileId: string) =>
  callCore<{ url: string; expiresAt: string }>(`/api/portal/files/${encodeURIComponent(fileId)}/download`, { token });

export type NeedStatus = "open" | "sent" | "done";
export type Need = {
  id: string;
  title: string;
  details: string | null;
  status: NeedStatus;
  dueOn: string | null;
  files: PortalFile[];
};

export const getNeeds = (token: string, projectId: string) =>
  callCore<{ needs: Need[] }>(`/api/portal/projects/${encodeURIComponent(projectId)}/needs`, { token });

export const markNeedSent = (token: string, id: string) =>
  callCore<{ need: Need }>(`/api/portal/needs/${encodeURIComponent(id)}/sent`, { method: "POST", token });

export type UploadStart = { fileId: string; uploadUrl: string; token: string };

export const startUpload = (token: string, input: { projectId: string; needId?: string; name: string; sizeBytes: number; mime: string }) =>
  callCore<UploadStart>("/api/portal/files/upload-url", { method: "POST", token, body: input });

export const completeUpload = (token: string, fileId: string) =>
  callCore<{ file: PortalFile }>(`/api/portal/files/${encodeURIComponent(fileId)}/complete`, { method: "POST", token });

export const getFiles = (token: string, projectId: string) =>
  callCore<{ files: PortalFile[] }>(`/api/portal/projects/${encodeURIComponent(projectId)}/files`, { token });
