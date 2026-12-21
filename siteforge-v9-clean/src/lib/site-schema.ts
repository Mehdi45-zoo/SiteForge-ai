import { z } from "zod";
import { templateIds } from "./types";

const section = z.object({
  type: z.enum(["hero", "features", "about", "services", "gallery", "testimonials", "contact", "footer"]),
  variant: z.enum(["cards","list","spotlight"]).optional(),
  eyebrow: z.string().max(100).optional(),
  title: z.string().max(180).optional(),
  subtitle: z.string().max(180).optional(),
  body: z.string().max(2000).optional(),
  items: z.array(z.object({ title: z.string().max(120), description: z.string().max(600) })).max(8).optional(),
  buttonText: z.string().max(80).optional(),
  buttonHref: z.string().max(300).optional()
});

export const siteSchema = z.object({
  templateId: z.enum(templateIds).optional(),
  language: z.enum(["en","fr"]).optional(),
  contactForm: z.boolean().optional(),
  translation: z.object({
    language: z.enum(["en","fr"]),
    enabled: z.boolean(),
    siteName: z.string().min(1).max(80),
    businessType: z.string().min(1).max(80),
    description: z.string().max(500),
    sections: z.array(section).min(3).max(12)
  }).optional(),
  design: z.object({
    layout: z.enum(["split", "centered", "editorial"]),
    typography: z.enum(["modern", "serif"]),
    visual: z.enum([...templateIds, "none"] as const),
    style: z.enum(["minimal","bento","editorial","classic"]).optional(),
    navigation: z.enum(["single","pages"]).optional(),
    brandMark: z.string().max(6).optional(),
    spacing: z.enum(["compact","balanced","airy"]).optional()
  }).optional(),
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
