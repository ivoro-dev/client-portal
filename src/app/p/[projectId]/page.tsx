import { Suspense } from "react";
import { Bone, FormMessage } from "@/components/ui/form";
import { endedPath } from "@/features/auth/flow";
import { requireClient, sessionToken } from "@/features/auth/current";
import { Overview } from "@/features/projects/overview";
import { PortalShell } from "@/features/projects/shell";
import { getProject } from "@/lib/core";
import { notFound, redirect } from "next/navigation";

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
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

  const result = await getProject((await sessionToken())!, projectId);
  if (!result.ok) {
    const ended = endedPath(result.error);
    if (ended) redirect(ended);
    if (result.error.status === 404) notFound();
    return <PortalShell projectId={projectId}><FormMessage state={{ error: result.error.message }} /></PortalShell>;
  }
  return <PortalShell projectId={projectId}><Overview data={result.data} /></PortalShell>;
}
