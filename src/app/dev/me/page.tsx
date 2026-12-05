import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Bone, Card, Chip } from "@/components/ui/form";
import { getMe } from "@/lib/core";

// Developer check that the portal reaches Core. Not found in production.
export default function DevMePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-4">
      <Card title="GET /api/portal/me" description="Called from the portal server without a session token.">
        <Suspense fallback={<Bone className="h-16" />}>
          <Answer />
        </Suspense>
      </Card>
    </main>
  );
}

async function Answer() {
  await connection();
  const result = await getMe();

  if (result.ok) {
    return <pre className="overflow-x-auto text-xs">{JSON.stringify(result.data, null, 2)}</pre>;
  }
  const { status, code, message } = result.error;
  return (
    <div className="flex flex-col items-start gap-2">
      <Chip tone="danger">{status ? `${status} ${code}` : code}</Chip>
      <p className="text-sm text-foreground">{message}</p>
    </div>
  );
}
