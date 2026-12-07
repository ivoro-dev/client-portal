import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Bone, FormMessage } from "@/components/ui/form";
import { requireClient, sessionToken } from "@/features/auth/current";
import { endedPath } from "@/features/auth/flow";
import { Updates } from "@/features/projects/updates";
import { PortalShell } from "@/features/projects/shell";
import { getUpdates } from "@/lib/core";

export default async function UpdatesPage({ params }: { params: Promise<{ projectId: string }> }) {
  return (
    <Suspense fallback={<PortalShell><Bone className="h-96" /></PortalShell>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const state = await requireClient("home");
  if ("error" in state) return <PortalShell projectId={projectId}><FormMessage state={state} /></PortalShell>;

  const result = await getUpdates((await sessionToken())!, projectId);
  if (!result.ok) {
    const ended = endedPath(result.error);
    if (ended) redirect(ended);
    if (result.error.status === 404) notFound();
    return <PortalShell projectId={projectId}><FormMessage state={{ error: result.error.message }} /></PortalShell>;
  }
  return <PortalShell projectId={projectId}><Updates updates={result.data.updates} /></PortalShell>;
}
