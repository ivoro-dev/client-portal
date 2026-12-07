"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/form";
import { completeUploadAction, startUploadAction } from "./actions";
import { checkFile } from "./upload";

/** The browser sends the bytes straight to storage; the portal only asks Core for the link and confirms. */
export function NeedUpload({ projectId, needId }: { projectId: string; needId?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onPick(file: File | undefined) {
    if (!file) return;
    setError(null);
    const problem = checkFile(file);
    if (problem) return setError(problem);

    startTransition(async () => {
      try {
        const begun = await startUploadAction({ projectId, needId, name: file.name, sizeBytes: file.size, mime: file.type || "application/octet-stream" });
        if (!begun.ok) return setError(begun.error);

        const body = new FormData();
        body.append("cacheControl", "3600");
        body.append("", file);
        const res = await fetch(begun.uploadUrl, { method: "PUT", body });
        if (!res.ok) return setError("The upload failed. Please try again.");

        const done = await completeUploadAction(begun.fileId);
        if (!done.ok) return setError(done.error);
      } catch {
        setError("The upload failed. Check your connection and try again.");
      } finally {
        if (input.current) input.current.value = "";
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <input ref={input} type="file" className="sr-only" tabIndex={-1} onChange={(e) => onPick(e.target.files?.[0])} />
      <div>
        <Button pending={pending} onClick={() => input.current?.click()}>
          Upload a file
        </Button>
        <span className="ml-3 text-xs text-muted">Up to 25 MB</span>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
