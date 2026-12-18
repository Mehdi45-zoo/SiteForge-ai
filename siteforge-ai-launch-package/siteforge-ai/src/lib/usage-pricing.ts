// Published standard rates (USD/million tokens) checked 2026-12-18.
// https://developers.openai.com/api/docs/models/gpt-6.1-terra
// Rate-based calculations are not provider invoices.
export const modelRate = {
  model: "gpt-6.1-terra", input: 1, cachedInput: 0.05, output: 5,
  cacheWrite30m: 1.25, cacheWrite12h: 2.50, verifiedOn: "2026-12-18"
} as const;
export const maxOutputTokens = 4096;
export const maxRequestBytes = 48_000;
export type Usage = { input: number; cached: number; output: number; reasoning: number; write30m: number; write12h: number };
function validCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
export function readUsage(raw: unknown): Usage | null {
  if (typeof raw !== "object" || raw === null) return null;
  const row = raw as Record<string, unknown>;
  if (!validCount(row.input_tokens) || !validCount(row.output_tokens)) return null;
  const inputDetails = (row.input_tokens_details || {}) as Record<string, unknown>;
  const outputDetails = (row.output_tokens_details || {}) as Record<string, unknown>;
  const cached = inputDetails.cached_tokens ?? 0;
  const reasoning = outputDetails.reasoning_tokens ?? 0;
  if (!validCount(cached) || cached > row.input_tokens || !validCount(reasoning) || reasoning > row.output_tokens) return null;
  return { input: row.input_tokens, cached, output: row.output_tokens, reasoning, write30m: 0, write12h: 0 };
}
export function ratedUsd(usage: Usage): number {
  // Reasoning tokens are included in output. Cache-write surcharges are not
  // inferred when the provider does not report a retention breakdown.
  return ((usage.input - usage.cached) * modelRate.input + usage.cached * modelRate.cachedInput +
    usage.output * modelRate.output + usage.write30m * modelRate.cacheWrite30m +
    usage.write12h * modelRate.cacheWrite12h) / 1_000_000;
}
