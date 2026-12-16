export type SiteSection = {
  type: "hero" | "features" | "about" | "services" | "gallery" | "testimonials" | "contact" | "footer";
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  items?: { title: string; description: string }[];
  buttonText?: string;
  buttonHref?: string;
};
export type SiteDocument = {
  siteName: string;
  businessType: string;
  description: string;
  theme: { primary: string; background: string; text: string; accent: string };
  sections: SiteSection[];
};
