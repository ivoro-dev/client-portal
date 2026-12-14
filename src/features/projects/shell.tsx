import Image from "next/image";
import Link from "next/link";
import { LogoutButton } from "@/features/auth/logout-button";
import { Suspense } from "react";
import { DemoBanner } from "./demo-banner";
import { NavLinks } from "./nav-links";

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
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-[10px] focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:text-foreground"
      >
        Skip to content
      </a>
      <Suspense fallback={null}>
        <DemoBanner />
      </Suspense>
      <header className="flex items-center justify-between gap-3 py-6">
        <Link href="/" aria-label="Ivoro home">
          <Image src="/brand/ivoro-wordmark-gold.svg" alt="Ivoro" width={96} height={20} className="h-5 w-auto" priority />
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/help" className="rounded-[10px] px-3 py-2 text-sm text-muted hover:bg-raised hover:text-foreground">
            Help
          </Link>
          <LogoutButton compact />
        </div>
      </header>
      {links.length > 0 && <NavLinks links={links} />}
      <main id="main" tabIndex={-1} className="flex flex-col gap-4 outline-none">{children}</main>
    </div>
  );
}
