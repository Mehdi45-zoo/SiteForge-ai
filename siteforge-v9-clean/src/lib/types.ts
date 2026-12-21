export const templateIds = ["nexus", "aether", "form-space", "maison", "the-table", "orbit"] as const;
export type TemplateId = typeof templateIds[number];
export type SiteSection = {
  type: "hero" | "features" | "about" | "services" | "gallery" | "testimonials" | "contact" | "footer";
  variant?: "cards" | "list" | "spotlight";
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  items?: { title: string; description: string }[];
  buttonText?: string;
  buttonHref?: string;
};
export type SiteDocument = {
  templateId?: TemplateId;
  language?: "en" | "fr";
  contactForm?: boolean;
  translation?: {
    language: "en" | "fr";
    enabled: boolean;
    siteName: string;
    businessType: string;
    description: string;
    sections: SiteSection[];
  };
  design?: {
    layout: "split" | "centered" | "editorial";
    typography: "modern" | "serif";
    visual: TemplateId | "none";
    style?: "minimal" | "bento" | "editorial" | "classic";
    navigation?: "single" | "pages";
    brandMark?: string;
    spacing?: "compact" | "balanced" | "airy";
  };
  siteName: string;
  businessType: string;
  description: string;
  theme: { primary: string; background: string; text: string; accent: string };
  sections: SiteSection[];
};
