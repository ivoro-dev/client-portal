import Image from "next/image";
import Link from "next/link";
import { LogoutButton } from "@/features/auth/logout-button";

/** Header, nav and page width for every signed-in page. */
export function PortalShell({ children, projectId }: { children: React.ReactNode; projectId?: string }) {
  const links = projectId
    ? [
        { href: `/p/${projectId}`, label: "Overview" },
        { href: `/p/${projectId}/milestones`, label: "Milestones" },
        { href: `/p/${projectId}/approvals`, label: "Approvals" },
        { href: `/p/${projectId}/needs`, label: "What we need" },
        { href: `/p/${projectId}/files`, label: "Files" },
        { href: `/p/${projectId}/updates`, label: "Updates" },
      ]
    : [];
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
      <header className="flex items-center justify-between py-6">
        <Image src="/brand/ivoro-wordmark-gold.svg" alt="Ivoro" width={96} height={20} className="h-5 w-auto" priority />
        <LogoutButton compact />
      </header>
      {links.length > 0 && (
        <nav aria-label="Project" className="mb-6 flex gap-1 overflow-x-auto">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-[10px] px-3 py-1.5 text-sm text-muted hover:bg-raised hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
      <main className="flex flex-col gap-4">{children}</main>
    </div>
  );
}
