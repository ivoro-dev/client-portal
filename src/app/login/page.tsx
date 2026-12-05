import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Bone } from "@/components/ui/form";
import { AuthShell, Heading } from "@/features/auth/auth-shell";
import { sessionToken } from "@/features/auth/current";
import { LoginForm } from "@/features/auth/login-form";
import { getMe } from "@/lib/core";

export const metadata = { title: "Log in | Ivoro Client Portal" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell>
      <Heading title="Welcome">Log in to see your project.</Heading>
      <Suspense fallback={<Bone className="h-48" />}>
        <Form searchParams={searchParams} />
      </Suspense>
      <p className="mt-5 text-center text-sm text-muted">Lost your passcode? Message us and we&apos;ll reset it.</p>
    </AuthShell>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  // Only a session Core still accepts skips the form.
  const token = await sessionToken();
  if (token && (await getMe(token)).ok) redirect("/");

  const { reason } = await searchParams;
  return <LoginForm notice={reason === "disabled" ? "This login is turned off. Message us if you need it back." : undefined} />;
}
