import { Suspense } from "react";
import { Bone, FormMessage } from "@/components/ui/form";
import { AuthShell, Heading } from "@/features/auth/auth-shell";
import { requireClient } from "@/features/auth/current";
import { LogoutButton } from "@/features/auth/logout-button";
import { PasscodeForm } from "@/features/auth/passcode-form";

export const metadata = { title: "Set your passcode | Ivoro Client Portal" };

export default function WelcomePage() {
  return (
    <AuthShell>
      <Heading title="Set your passcode">Choose one only you know, at least 10 characters.</Heading>
      <Suspense fallback={<Bone className="h-64" />}>
        <Content />
      </Suspense>
    </AuthShell>
  );
}

async function Content() {
  const state = await requireClient("welcome");
  return (
    <>
      {"error" in state ? <FormMessage state={state} /> : <PasscodeForm username={state.me.user.username} />}
      <LogoutButton />
    </>
  );
}
