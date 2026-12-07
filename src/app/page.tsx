import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Bone, FormMessage } from "@/components/ui/form";
import { endedPath } from "@/features/auth/flow";
import { requireClient, sessionToken } from "@/features/auth/current";
import { NoProject } from "@/features/projects/overview";
import { PortalShell } from "@/features/projects/shell";
import { getProjects } from "@/lib/core";

// One client has one project, so login lands straight on its overview.
export default function Home() {
  return (
    <PortalShell>
      <Suspense fallback={<Bone className="h-96" />}>
        <Content />
      </Suspense>
    </PortalShell>
  );
}

async function Content() {
  const state = await requireClient("home");
  if ("error" in state) return <FormMessage state={state} />;

  const result = await getProjects((await sessionToken())!);
  if (!result.ok) {
    const ended = endedPath(result.error);
    if (ended) redirect(ended);
    return <FormMessage state={{ error: result.error.message }} />;
  }
  const project = result.data.projects[0];
  if (project) redirect(`/p/${project.id}`);
  return <NoProject />;
}
