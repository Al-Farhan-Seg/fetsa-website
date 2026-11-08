/** A price in Ugandan shillings: "UGX 45,000". Shillings have no minor unit in use. */
export function formatUGX(amount: number): string {
  return `UGX ${new Intl.NumberFormat('en').format(Math.round(amount))}`
}

/** A file size as a student wants to read it before tapping: "48 KB", "3.2 MB". */
export function formatFileSize(kb: number): string {
  if (kb < 1000) return `${String(Math.max(1, Math.round(kb)))} KB`
  const mb = kb / 1024
  return `${mb < 10 ? mb.toFixed(1) : String(Math.round(mb))} MB`
}
