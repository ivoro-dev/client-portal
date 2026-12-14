import Link from "next/link";
import { buttonClass, EmptyState } from "@/components/ui/form";

export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <EmptyState
        title="We could not find that page"
        action={
          <Link href="/" className={buttonClass("solid")}>
            Back to your project
          </Link>
        }
      >
        The link may be old, or it may belong to someone else.
      </EmptyState>
    </div>
  );
}
