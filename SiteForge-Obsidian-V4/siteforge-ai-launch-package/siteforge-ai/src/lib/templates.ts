import { templateIds, type TemplateId, type SiteDocument } from "./types";

export type TemplateCategory = "Technology" | "Business" | "Lifestyle";
type TemplateItem = {
  id: TemplateId; name: string; category: TemplateCategory; label: string; eyebrow: string;
  headline: string; subtitle: string; action: string; imageAlt: string;
  theme: SiteDocument["theme"]; featuresTitle: string;
  features: { title: string; description: string }[];
  aboutTitle: string; about: string; contactTitle: string;
};
export const templates: TemplateItem[] = [
  {
    id: "nexus", name: "Nexus", category: "Technology", label: "AI & SaaS", eyebrow: "Intelligent software",
    headline: "Intelligence, reimagined.", subtitle: "A new perspective on the way teams build, connect and create with intelligence.",
    action: "Explore the platform", imageAlt: "Glowing violet glass rings in a midnight studio",
    theme: { primary: "#A78BFA", background: "#100D1D", text: "#F7F4FF", accent: "#D8B4FE" },
    featuresTitle: "A more connected way to create.",
    features: [{ title: "Unified workspace", description: "Bring your ideas, tools and workflows together in one considered experience." }, { title: "Intuitive design", description: "A clean interface that puts the important things first." }, { title: "Room to evolve", description: "Start with what matters and shape the experience around your goals." }],
    aboutTitle: "Make the complex feel simple.", about: "Nexus is a fictional design concept for an AI software platform. Its clear typography, luminous visuals and modular layout give technology a more human face.",
    contactTitle: "The next idea starts here."
  },
  {
    id: "aether", name: "Aether", category: "Technology", label: "Technology & Product", eyebrow: "Next-generation hardware",
    headline: "Designed for tomorrow.", subtitle: "Considered technology. Beautiful materials. An effortless place in everyday life.",
    action: "Discover the design", imageAlt: "A brushed silver circular device on a sunlit stone plinth",
    theme: { primary: "#242420", background: "#F1EDE6", text: "#282621", accent: "#B5A383" },
    featuresTitle: "Every detail has a purpose.",
    features: [{ title: "Pure form", description: "Quiet shapes and understated materials, designed to complement a space." }, { title: "Seamless experience", description: "Thoughtful interactions that keep the focus on what you want to do." }, { title: "Made to belong", description: "A design language built around simplicity, clarity and lasting appeal." }],
    aboutTitle: "Beautiful by intention.", about: "Aether is a fictional product design concept exploring the meeting point of technology and craftsmanship. The spacious layout leaves room for the product to speak.",
    contactTitle: "Discover a different kind of technology."
  },
  {
    id: "form-space", name: "Form / Space", category: "Business", label: "Architecture & Design", eyebrow: "Architecture & interiors",
    headline: "Space, with intention.", subtitle: "Considered places for the way we live, work and experience the world.",
    action: "Explore our approach", imageAlt: "Cantilevered glass and concrete home overlooking mountains at sunset",
    theme: { primary: "#51493C", background: "#F6F2EB", text: "#292724", accent: "#BCAD94" },
    featuresTitle: "Spaces for real life.",
    features: [{ title: "Architecture", description: "A dialogue between context, material and the people who inhabit a place." }, { title: "Interiors", description: "Natural textures and thoughtful proportions make every room feel distinct." }, { title: "Creative direction", description: "A coherent vision, from the first idea to the finishing details." }],
    aboutTitle: "Less noise. More meaning.", about: "Form / Space is a fictional studio concept for architects and interior designers. An editorial layout and rich architectural imagery showcase the work without distraction.",
    contactTitle: "Let's imagine a new space."
  },
  {
    id: "maison", name: "Maison", category: "Lifestyle", label: "Fashion & E-commerce", eyebrow: "The considered collection",
    headline: "Beyond ordinary.", subtitle: "Quiet elegance, sculptural silhouettes and the beauty of everyday simplicity.",
    action: "Explore the collection", imageAlt: "A sculptural camel wool coat on a mannequin in a sunlit showroom",
    theme: { primary: "#684B3B", background: "#F6F0E8", text: "#30241F", accent: "#B79B86" },
    featuresTitle: "A wardrobe, reconsidered.",
    features: [{ title: "The essentials", description: "A timeless palette of pieces that are easy to make your own." }, { title: "The statement", description: "Expressive forms and considered details with a quietly confident character." }, { title: "The edit", description: "A curated approach to dressing for the everyday and the extraordinary." }],
    aboutTitle: "Style that speaks softly.", about: "Maison is a fictional fashion concept with a calm, editorial look. The example showcases a collection; a live store and inventory are not connected.",
    contactTitle: "Find your next signature piece."
  },
  {
    id: "the-table", name: "The Table", category: "Lifestyle", label: "Restaurant & Hospitality", eyebrow: "A dining experience",
    headline: "Made to be savored.", subtitle: "Thoughtful ingredients, a welcoming table and the pleasure of slowing down.",
    action: "Discover the experience", imageAlt: "Fine-dining plate with vegetables and herbs on a warmly lit wood table",
    theme: { primary: "#D8AA74", background: "#211B16", text: "#F7EEE3", accent: "#E8CBA7" },
    featuresTitle: "A little more to savor.",
    features: [{ title: "Seasonal plates", description: "An illustrative menu focused on fresh flavors and texture." }, { title: "Thoughtful hospitality", description: "An inviting atmosphere and a considered dining experience." }, { title: "Shared moments", description: "A space for everyday occasions and meaningful gatherings." }],
    aboutTitle: "Good food. Good company.", about: "The Table is a fictional restaurant concept. Rich tones, refined typography and intimate food photography create a warm welcome. Menu, prices and reservations are not live.",
    contactTitle: "Make time for the table."
  },
  {
    id: "orbit", name: "Orbit", category: "Technology", label: "Software & Productivity", eyebrow: "Work in motion",
    headline: "Find your flow.", subtitle: "Bring projects, priorities and progress into focus. Make space for the work that matters.",
    action: "See how it works", imageAlt: "Silver chrome rings with luminous cyan light trails in a dark studio",
    theme: { primary: "#67E8F9", background: "#08171F", text: "#EFFBFF", accent: "#67B9F8" },
    featuresTitle: "Built around your best work.",
    features: [{ title: "Focus", description: "Keep the next step visible with a thoughtful, uncluttered workspace." }, { title: "Connect", description: "Give teams a shared understanding of priorities and progress." }, { title: "Organize", description: "Shape your projects around the way you naturally work." }],
    aboutTitle: "Clarity creates momentum.", about: "Orbit is a fictional productivity software concept. A cinematic blue palette and modular structure present a focused, contemporary product experience.",
    contactTitle: "Make room for what is next."
  }
];

export function getTemplateId(value: unknown): TemplateId | undefined {
  return typeof value === "string" && (templateIds as readonly string[]).includes(value) ? value as TemplateId : undefined;
}
export function getTemplate(value: unknown) {
  const id = getTemplateId(value);
  return templates.find(template => template.id === id);
}
export function templateImage(id: TemplateId) { return "/templates/" + id + ".webp"; }
export function templateQuery(id?: TemplateId) { return id ? "?template=" + id : ""; }

export function createTemplateSite(id: TemplateId): SiteDocument {
  const template = templates.find(t => t.id === id)!;
  return {
    templateId: id, siteName: template.name, businessType: template.label,
    description: template.subtitle, theme: { ...template.theme },
    sections: [
      { type: "hero", eyebrow: template.eyebrow, title: template.headline, subtitle: template.subtitle, buttonText: template.action, buttonHref: "#website-section-1" },
      { type: "features", title: template.featuresTitle, items: template.features.map(item => ({ ...item })) },
      { type: "about", title: template.aboutTitle, body: template.about },
      { type: "contact", title: template.contactTitle, body: "Add your business contact details here before sharing your website." },
      { type: "footer", title: template.name, body: "Design concept. All content can be reviewed before publishing." }
    ]
  };
}
