import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Bone, FormMessage } from "@/components/ui/form";
import { Files } from "@/features/needs/files";
import { requireClient, sessionToken } from "@/features/auth/current";
import { endedPath } from "@/features/auth/flow";
import { PortalShell } from "@/features/projects/shell";
import { getFiles } from "@/lib/core";

export default async function FilesPage({ params }: { params: Promise<{ projectId: string }> }) {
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

  const result = await getFiles((await sessionToken())!, projectId);
  if (!result.ok) {
    const ended = endedPath(result.error);
    if (ended) redirect(ended);
    if (result.error.status === 404) notFound();
    return <PortalShell projectId={projectId}><FormMessage state={{ error: result.error.message }} /></PortalShell>;
  }
  return <PortalShell projectId={projectId}><Files files={result.data.files} projectId={projectId} /></PortalShell>;
}
