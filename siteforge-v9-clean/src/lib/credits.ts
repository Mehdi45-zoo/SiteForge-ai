import { z } from "zod";
export const creditBalanceSchema=z.object({daily_limit:z.number().int().nonnegative(),monthly_limit:z.number().int().nonnegative(),daily_remaining:z.number().int().nonnegative(),monthly_remaining:z.number().int().nonnegative(),daily_reset:z.string(),monthly_reset:z.string(),plan:z.literal("free")});
export type CreditBalance=z.infer<typeof creditBalanceSchema>;
