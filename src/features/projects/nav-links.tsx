"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavLink = { href: string; label: string };

/** The project nav. The page you are on is marked, for sight and for screen readers. */
export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Project" className="mb-6 flex gap-1 overflow-x-auto pb-1">
      {links.map((l) => {
        const current = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-[10px] px-3 py-2 text-sm whitespace-nowrap hover:bg-raised hover:text-foreground",
              current ? "bg-raised font-semibold text-foreground" : "text-muted",
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
