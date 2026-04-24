export type DocType = "deed" | "appraisal" | "inspection" | "lease" | "unknown";

export function classifyDoc(filename: string, text: string): DocType {
  const lower = (filename + text.slice(0, 500)).toLowerCase();
  if (lower.includes("deed") || lower.includes("grant")) return "deed";
  if (lower.includes("appraisal") || lower.includes("market value")) return "appraisal";
  if (lower.includes("inspection") || lower.includes("inspector")) return "inspection";
  if (lower.includes("lease") || lower.includes("tenant") || lower.includes("landlord")) return "lease";
  return "unknown";
}
