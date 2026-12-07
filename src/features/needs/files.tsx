import { Card, EmptyState } from "@/components/ui/form";
import type { PortalFile } from "@/lib/core";
import { formatDate } from "@/features/projects/format";
import { NeedUpload } from "./need-upload";
import { formatBytes } from "./upload";

export function Files({ files, projectId }: { files: PortalFile[]; projectId: string }) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-semibold tracking-[-0.02em]">Files</h1>
      <Card title="Send us a file" description="Anything that helps the project, such as logos, photos or documents.">
        <NeedUpload projectId={projectId} />
      </Card>
      {files.length === 0 ? (
        <EmptyState title="No files yet">Files you send, and files we share with you, will show here.</EmptyState>
      ) : (
        <Card>
          <ul className="flex flex-col divide-y divide-border">
            {files.map((f) => (
              <li key={f.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5 first:pt-0 last:pb-0">
                <a href={`/files/${f.id}/download`} className="min-w-0 text-sm break-all underline">
                  {f.name}
                </a>
                <span className="text-xs text-muted">
                  {f.uploadedBy === "ivoro" ? "From Ivoro" : "From you"} · {formatBytes(f.sizeBytes)} · {formatDate(f.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
