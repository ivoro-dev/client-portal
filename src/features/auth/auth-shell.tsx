import Image from "next/image";
import { Monogram } from "@/components/brand/monogram";

/** The centred card behind login, the first-login passcode and the placeholder home page. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden p-4">
      {/* The one glow on this screen. */}
      <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 size-[36rem] -translate-1/2 rounded-full bg-glow blur-3xl" />
      <Monogram className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 text-foreground/[0.03]" />
      <div className="relative w-full max-w-sm rounded-3xl border border-border bg-surface/90 p-6 break-words backdrop-blur sm:p-8">
        <Image src="/brand/ivoro-wordmark-gold.svg" alt="Ivoro" width={96} height={20} className="mb-8 h-5 w-auto" priority />
        {children}
      </div>
    </main>
  );
}

export function Heading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
      {children && <p className="mt-1.5 text-sm text-muted">{children}</p>}
    </div>
  );
}
