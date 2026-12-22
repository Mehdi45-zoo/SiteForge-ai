import { siteSchema } from "./site-schema";
import type { SiteDocument } from "./types";

export const MAX_BACKUP_BYTES = 3_010_000;
export const MAX_DRAFT_REQUEST_BYTES = 60_000;
export type ImportEntry = { index: number; name: string; site?: SiteDocument; problem?: string };

const bytes = (value: string) => new TextEncoder().encode(value).byteLength;
const object = (input: unknown): input is Record<string, unknown> =>
  !!input && typeof input === "object" && !Array.isArray(input);

/** Accept only the versioned SiteForge backup format. Never trust owners or source IDs. */
export function readDraftBackup(text: string): ImportEntry[] {
  if (bytes(text) > MAX_BACKUP_BYTES) throw new Error("This backup exceeds the 3 MB import limit.");
  let input: unknown;
  try { input = JSON.parse(text); } catch { throw new Error("This file is not valid JSON."); }
  if (!object(input) || input.format !== "siteforge-draft-backup" || input.version !== 1 || !Array.isArray(input.projects)) {
    throw new Error("Choose a version 1 SiteForge saved-drafts backup.");
  }
  if (!input.projects.length) throw new Error("This backup contains no projects.");
  if (input.projects.length > 5000) throw new Error("This file has too many entries to review at once. Download individual draft backups instead.");
  // Each entry must be individually valid; an unsupported entry must not block valid siblings.
  return input.projects.map((entry: unknown, index: number): ImportEntry => {
    const result = siteSchema.safeParse(object(entry) ? entry.site_data : null);
    if (!result.success) return { index, name: "Draft " + (index + 1), problem: "Invalid or unsupported website format." };
    const site = result.data;
    const name = site.siteName;
    if (!name.trim()) return { index, name: "Draft " + (index + 1), problem: "The website name is empty." };
    if (bytes(JSON.stringify({ site })) > MAX_DRAFT_REQUEST_BYTES) return { index, name, problem: "This draft exceeds the current save size limit." };
    return { index, name, site };
  });
}
