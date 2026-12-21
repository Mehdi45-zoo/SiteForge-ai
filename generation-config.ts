// The default remains non-billable local generation. No provider request is
// possible unless the operator has separately enabled the metered beta.
export function aiEnabled() {
  return process.env.SITEFORGE_AI_BETA === "enabled" &&
    Boolean(process.env.OPENAI_API_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
export function isUsageAdmin(userId: string) {
  return (process.env.SITEFORGE_ADMIN_USER_IDS || "").split(",").map(s => s.trim()).filter(Boolean).includes(userId);
}
