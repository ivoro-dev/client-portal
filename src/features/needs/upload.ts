// Pure rules for client uploads, shared by the form and the server action.

export const MAX_FILE_BYTES = 26_214_400; // 25 MB, same as Core's limit

export function checkFile(file: { name: string; size: number }): string | null {
  if (!file.name || file.size <= 0) return "Choose a file first.";
  if (file.size > MAX_FILE_BYTES) return "That file is over 25 MB.";
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
