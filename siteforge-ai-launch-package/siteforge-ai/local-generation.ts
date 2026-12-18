import { getTemplate } from "./templates";
import type { SiteDocument, TemplateId } from "./types";
import { siteSchema } from "./site-schema";

type Input = { prompt: string; business?: string; existingSite?: SiteDocument | null; projectId?: string };
const categories = [
  { match: /restaurant|bistro|dining|café|cafe|food|cuisine/, type: "Restaurant", visual: "the-table", title: "A place to savor.", items: ["Our menu", "The experience", "Visit us"] },
  { match: /bakery|boulangerie|pastry|pâtisserie|cake/, type: "Bakery", visual: "none", title: "Freshly made. Thoughtfully shared.", items: ["Fresh pastries", "Special occasions", "Our selection"] },
  { match: /architect|interior|real estate|immobilier/, type: "Architecture & Design", visual: "form-space", title: "Spaces with intention.", items: ["Design", "Planning", "Our approach"] },
  { match: /fashion|clothing|apparel|boutique|style|vêtement/, type: "Fashion", visual: "maison", title: "Beyond the ordinary.", items: ["The collection", "Everyday essentials", "Our approach"] },
  { match: /hardware|device|electronics|technology product/, type: "Technology", visual: "aether", title: "Designed for tomorrow.", items: ["Our products", "Design philosophy", "Product support"] },
  { match: /software|saas|artificial intelligence|\bai\b|app development|startup/, type: "Software & Technology", visual: "nexus", title: "A smarter way forward.", items: ["The platform", "Your workflow", "Explore the possibilities"] },
  { match: /construction|renovat|contractor|roofing|entrepreneur/, type: "Construction", visual: "none", title: "Build with confidence.", items: ["Construction", "Renovation", "Project planning"] },
  { match: /cleaning|nettoyage/, type: "Cleaning", visual: "none", title: "A fresh start.", items: ["Residential cleaning", "Commercial cleaning", "Request a quote"] },
  { match: /mechanic|automotive|garage|auto repair/, type: "Automotive", visual: "none", title: "Care for the road ahead.", items: ["Maintenance", "Diagnostics", "Repairs"] },
  { match: /fitness|sport|wellness|gym/, type: "Fitness & Wellness", visual: "none", title: "Find your momentum.", items: ["Explore services", "Our approach", "Get in touch"] },
  { match: /landscap|jardin|garden/, type: "Landscaping", visual: "none", title: "Make room for nature.", items: ["Design", "Planting", "Maintenance"] },
  { match: /portfolio|photograph|creative|designer/, type: "Creative Studio", visual: "none", title: "Ideas made visible.", items: ["Selected work", "Creative services", "Collaborate"] }
] as const;
const colors = [["orange","#F97316"],["green","#16845B"],["red","#DC2626"],["purple","#9333EA"],["violet","#8B5CF6"],["blue","#2563EB"],["pink","#DB2777"],["gold","#AC7B35"],["noir","#1F2937"]] as const;
export function localGenerate(input: Input): SiteDocument {
  const text = input.prompt.toLowerCase();
  const category = categories.find(c => c.match.test(text));
  const name = (input.business?.trim() || category?.type || "Your business").slice(0,80);
  const color = colors.find(([word])=>new RegExp(`\\b${word}\\b`).test(text))?.[1];
  const dark = /\bdark\b|\bsombre\b/.test(text);
  const light = /\blight\b|\bclair\b/.test(text);
  const layout = /centered|centred|center layout/.test(text) ? "centered" : /editorial|luxury|elegant|minimalist/.test(text) ? "editorial" : undefined;
  let site: SiteDocument;
  if (input.existingSite) {
    site = structuredClone(input.existingSite);
    if (!input.projectId && input.business?.trim()) {
      site.siteName = name;
      site.sections = site.sections.map(s=>s.type==="footer"?{...s,title:name}:s);
    }
    if (layout) site.design = { layout, typography: layout==="editorial"?"serif":"modern", visual: site.design?.visual || site.templateId || "none" };
    // Explicit, local text-edit command; not presented as natural-language AI.
    const heading = input.prompt.match(/(?:hero|main) (?:title|heading|headline)\s+(?:to|:)\s*["“]?(.+?)["”]?$/i);
    if (heading) site.sections = site.sections.map(s=>s.type==="hero"?{...s,title:heading[1].trim().slice(0,180)}:s);
  } else {
    const type=category?.type || "Professional Services";
    const visual=(category?.visual || "none") as TemplateId | "none";
    const base = getTemplate(visual);
    const theme = base?.theme || {primary:"#2563EB",background:"#F7F8FA",text:"#171B25",accent:"#93C5FD"};
    site = {
      siteName:name,businessType:type,description:`Explore ${name} and learn how to get in touch.`,theme:{...theme},
      design:{layout:layout || (visual==="none"?"centered":"split"),typography:layout==="editorial"?"serif":"modern",visual},
      sections:[
        {type:"hero",eyebrow:type,title:category?.title || `Welcome to ${name}`,subtitle:`Discover ${name}. Explore our approach and find the right next step for you.`,buttonText:"Explore our services",buttonHref:"#website-section-1"},
        {type:"services",title:"Explore our services",items:(category?.items || ["Our services","Our approach","Get in touch"]).map(title=>({title,description:"Add details about this offering and what visitors can expect."}))},
        {type:"about",title:`Meet ${name}`,body:"Introduce the business, your team and what makes your approach distinctive."},
        {type:"contact",title:"Let’s start a conversation.",body:"Add your contact details, location and opening hours before sharing."},
        {type:"footer",title:name,body:"Review all website information before publishing."}
      ]
    };
  }
  if (color) site.theme.primary=color;
  if (dark) {site.theme.background="#111827";site.theme.text="#FFFFFF";}
  else if(light) {site.theme.background="#FFFFFF";site.theme.text="#111827";}
  return siteSchema.parse(site);
}
