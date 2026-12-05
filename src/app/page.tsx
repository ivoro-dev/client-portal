import { Suspense } from "react";
import { Bone, FormMessage } from "@/components/ui/form";
import { AuthShell, Heading } from "@/features/auth/auth-shell";
import { requireClient } from "@/features/auth/current";
import { LogoutButton } from "@/features/auth/logout-button";

// Placeholder until Milestone 2 sends the client straight to their project overview.
export default function Home() {
  return (
    <AuthShell>
      <Suspense fallback={<Bone className="h-32" />}>
        <Content />
      </Suspense>
    </AuthShell>
  );
}

async function Content() {
  const state = await requireClient("home");
  return (
    <>
      {"error" in state ? (
        <FormMessage state={state} />
      ) : (
        <>
          <Heading title={state.me.client.company ?? state.me.client.name}>Signed in as {state.me.user.displayName}</Heading>
          <p className="text-sm text-body">Your project will appear here soon.</p>
        </>
      )}
      <LogoutButton />
    </>
  );
}
