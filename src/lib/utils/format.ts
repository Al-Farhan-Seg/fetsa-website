/** A file size as a student wants to read it before tapping: "48 KB", "3.2 MB". */
export function formatFileSize(kb: number): string {
  if (kb < 1000) return `${String(Math.max(1, Math.round(kb)))} KB`
  const mb = kb / 1024
  return `${mb < 10 ? mb.toFixed(1) : String(Math.round(mb))} MB`
}
