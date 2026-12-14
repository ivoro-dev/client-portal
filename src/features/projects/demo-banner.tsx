import { meOnce, sessionToken } from "@/features/auth/current";

/** Shown on every page of the demo client, so a sales demo is never mistaken for a real project. */
export async function DemoBanner() {
  const result = await meOnce(await sessionToken());
  if (!result.ok || !result.data.client.isDemo) return null;
  return (
    <p role="note" className="mb-4 rounded-[10px] border border-accent/50 bg-raised px-3 py-2 text-center text-xs font-medium text-foreground">
      Demo account. Everything here is sample data.
    </p>
  );
}
