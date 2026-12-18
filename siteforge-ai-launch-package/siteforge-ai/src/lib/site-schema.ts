import { z } from "zod";
import { templateIds } from "./types";

const section = z.object({
  type: z.enum(["hero", "features", "about", "services", "gallery", "testimonials", "contact", "footer"]),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  body: z.string().optional(),
  items: z.array(z.object({ title: z.string(), description: z.string() })).max(8).optional(),
  buttonText: z.string().optional(),
  buttonHref: z.string().optional()
});

export const siteSchema = z.object({
  templateId: z.enum(templateIds).optional(),
  siteName: z.string().min(1).max(80),
  businessType: z.string().min(1).max(80),
  description: z.string().max(500),
  theme: z.object({
    primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    text: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/)
  }),
  sections: z.array(section).min(3).max(12)
});
