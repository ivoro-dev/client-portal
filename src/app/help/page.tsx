import Link from "next/link";
import { Card } from "@/components/ui/form";
import { PortalShell } from "@/features/projects/shell";

export const metadata = { title: "Help" };

const topics: { title: string; body: string }[] = [
  { title: "Logging in", body: "Use the username and passcode we sent you. The first time, you will be asked to choose your own passcode (10 characters or more). Five wrong tries lock the login for 15 minutes." },
  { title: "Forgot your passcode", body: "Message us and we will make you a new one. Your old one stops working and you choose your own again at the next login." },
  { title: "Overview", body: "Where your project stands: the current phase, the next step and what is waiting on you." },
  { title: "Milestones", body: "The steps of your project, what each covers, when it is due and its payment status. A Pay button appears when a payment is due." },
  { title: "Approvals", body: "Things we need you to say yes or no to. Choose Approve, or ask for changes and tell us what you want different. A decision cannot be changed afterwards, so message us if you need to." },
  { title: "What we need", body: "A checklist of things we need from you, like logos or text. Upload files into an item, then press Mark as sent when you have sent everything for it." },
  { title: "Files", body: "Everything shared both ways. Files can be up to 25 MB. Download links work for 5 minutes, then just press Download again." },
  { title: "Updates", body: "Short notes from us as work moves, newest first." },
];

export default function HelpPage() {
  return (
    <PortalShell>
      <h1 className="mb-1 text-2xl font-semibold tracking-[-0.02em]">Help</h1>
      <p className="mb-3 text-sm text-muted">How the portal works. If something is not covered here, message us and we will help.</p>
      {topics.map((t) => (
        <Card key={t.title}>
          <h2 className="mb-1 text-[15px] font-semibold">{t.title}</h2>
          <p className="text-sm leading-relaxed text-body">{t.body}</p>
        </Card>
      ))}
      <p className="text-sm text-muted">
        <Link href="/" className="underline underline-offset-2 hover:text-foreground">
          Back to your project
        </Link>
      </p>
    </PortalShell>
  );
}
