import { getTemplate } from "./templates";
import type { SiteDocument, SiteSection, TemplateId } from "./types";
import { siteSchema } from "./site-schema";
import { applyDirection } from "./design-directions";
import { reorderLinks } from "./site-navigation";
import { insertBlock,type BlockId } from "./studio-tools";

type Input = { prompt: string; business?: string; existingSite?: SiteDocument | null; projectId?: string };
type Theme = SiteDocument["theme"];
type Direction = NonNullable<SiteDocument["design"]>;
type Profile={match:RegExp;type:string;visual:TemplateId|"none";title:string;subtitle:string;action:string;heading:string;items:string[];theme:Theme;style:NonNullable<Direction["style"]>};
const palette=(primary:string,background:string,text:string,accent:string):Theme=>({primary,background,text,accent});
const profiles:Profile[]=[
 {match:/bakery|boulangerie|pastry|pâtisserie|cake/,type:"Bakery",visual:"none",title:"A little joy, freshly made.",subtitle:"Explore our bakery and find something for every occasion.",action:"Explore the selection",heading:"From the bakery",items:["Pastries & treats","Special occasions","Seasonal selection"],theme:palette("#84522E","#FFF8EF","#33251B","#D8A979"),style:"editorial"},
 {match:/restaurant|bistro|dining|café|cafe|food|cuisine/,type:"Restaurant",visual:"the-table",title:"Make time for the table.",subtitle:"Discover the menu, the atmosphere and everything you need to plan your visit.",action:"Explore the menu",heading:"An experience to discover",items:["Menu","Dining experience","Private occasions"],theme:palette("#D8AA74","#211B16","#F7EEE3","#E8CBA7"),style:"editorial"},
 {match:/architect|interior|real estate|immobilier/,type:"Architecture & Design",visual:"form-space",title:"Spaces with intention.",subtitle:"Explore our design perspective and imagine the possibilities for your next space.",action:"Explore our approach",heading:"Create a space that feels right",items:["Architecture","Interior design","Project planning"],theme:palette("#51493C","#F6F2EB","#292724","#BCAD94"),style:"editorial"},
 {match:/fashion|clothing|apparel|boutique|vêtement/,type:"Fashion",visual:"maison",title:"Beyond the ordinary.",subtitle:"Discover a considered collection and a new perspective on everyday style.",action:"Discover the collection",heading:"The collection",items:["Everyday pieces","The collection","Style inspiration"],theme:palette("#684B3B","#F6F0E8","#30241F","#B79B86"),style:"editorial"},
 {match:/hardware|device|electronics|technology product/,type:"Technology",visual:"aether",title:"Designed for tomorrow.",subtitle:"Explore the product, its purpose and the details that shape the experience.",action:"Discover the product",heading:"Every detail has a purpose",items:["Product overview","Design philosophy","Support"],theme:palette("#242420","#F1EDE6","#282621","#B5A383"),style:"minimal"},
 {match:/software|saas|artificial intelligence|\bai\b|app development|startup|technology/,type:"Software & Technology",visual:"nexus",title:"A smarter way forward.",subtitle:"Explore the platform, discover its possibilities and find the right way to get started.",action:"Explore the platform",heading:"Built around your workflow",items:["Platform overview","Workflow","Getting started"],theme:palette("#A78BFA","#100D1D","#F7F4FF","#D8B4FE"),style:"bento"},
 {match:/construction|renovat|contractor|roofing|entrepreneur/,type:"Construction",visual:"none",title:"Build with confidence.",subtitle:"Explore your options, plan your next project and get in touch to discuss the details.",action:"Explore our services",heading:"From concept to completion",items:["Construction","Renovation","Project planning"],theme:palette("#E8A34D","#151A22","#F2F4F8","#A9B8C9"),style:"classic"},
 {match:/cleaning|nettoyage/,type:"Cleaning",visual:"none",title:"A fresh start.",subtitle:"Find out about our services and discuss what your space needs.",action:"Explore cleaning services",heading:"A cleaner space",items:["Residential cleaning","Commercial cleaning","Request a quote"],theme:palette("#146C91","#F1F9FC","#173243","#79B7C9"),style:"minimal"},
 {match:/mechanic|automotive|garage|auto repair/,type:"Automotive",visual:"none",title:"Care for the road ahead.",subtitle:"Explore service options and get in touch about your vehicle.",action:"Explore our services",heading:"Vehicle care",items:["Maintenance","Diagnostics","Repairs"],theme:palette("#C5D3E7","#171B24","#F5F7FA","#7B90AE"),style:"classic"},
 {match:/landscap|jardin|garden/,type:"Landscaping",visual:"none",title:"Make room for nature.",subtitle:"Imagine your outdoor space and explore ways to plan your next project.",action:"Explore our approach",heading:"Outdoor spaces",items:["Design","Planting","Maintenance"],theme:palette("#23734D","#F1F7F0","#172B20","#90B69A"),style:"editorial"},
 {match:/hotel|guesthouse|lodging|hospitality/,type:"Hospitality",visual:"none",title:"A place to feel at home.",subtitle:"Explore the stay, the surroundings and the details for planning your visit.",action:"Explore the stay",heading:"Make your stay your own",items:["Accommodation","Guest services","Plan your visit"],theme:palette("#765438","#F8F1E6","#332820","#C3AE8C"),style:"editorial"},
 {match:/consultant|consulting|accounting|agency|professional firm/,type:"Consulting",visual:"none",title:"Make your next move with clarity.",subtitle:"Discover our approach, explore available services and discuss your goals.",action:"Explore services",heading:"How we can help",items:["Consultation","Project support","Next steps"],theme:palette("#2C527B","#F3F6FA","#182A40","#9DB8D3"),style:"classic"},
 {match:/nonprofit|charity|community organisation|association/,type:"Community Organization",visual:"none",title:"Make a meaningful difference.",subtitle:"Learn about our mission, activities and ways to get involved.",action:"Explore our mission",heading:"Get involved",items:["Our mission","Community activities","Connect with us"],theme:palette("#267153","#EFF7F1","#203C31","#92C1A5"),style:"minimal"},
 {match:/event|conference|wedding planner/,type:"Event Services",visual:"none",title:"Create moments worth remembering.",subtitle:"Explore possibilities for your event and get in touch to discuss your plans.",action:"Explore event services",heading:"Plan something memorable",items:["Event planning","Creative direction","Guest experience"],theme:palette("#815777","#FBF5F9","#362C36","#D7B4CF"),style:"editorial"},
 {match:/portfolio|photograph|creative|designer/,type:"Creative Studio",visual:"none",title:"Ideas made visible.",subtitle:"Explore the work, the process and the ideas behind the studio.",action:"View the work",heading:"A creative perspective",items:["Selected work","Creative services","Collaborate"],theme:palette("#A25736","#F8F4EF","#292421","#CEAB99"),style:"editorial"},
 {match:/education|tutor|school|learning/,type:"Education",visual:"none",title:"Make space to learn.",subtitle:"Explore learning opportunities and find information about getting started.",action:"Explore programs",heading:"Learning opportunities",items:["Programs","Learning resources","Get in touch"],theme:palette("#315FA6","#F4F7FE","#202E46","#9CB6E7"),style:"minimal"},
];
const fallback:Profile={match:/$a/,type:"Professional Services",visual:"none",title:"A better way to get started.",subtitle:"Explore our approach, learn about our services and discuss what comes next.",action:"Explore our services",heading:"What we offer",items:["Our services","Our approach","Get in touch"],theme:palette("#315FA6","#F7F8FA","#171B25","#93B4DE"),style:"minimal"};
const colors=[["orange","#B45309"],["green","#16845B"],["red","#B91C1C"],["purple","#7E22CE"],["violet","#7C3AED"],["blue","#2563EB"],["pink","#BE185D"],["gold","#AC7B35"],["noir","#1F2937"]] as const;
const heading=(text:string)=>text.trim().slice(0,180);
function briefField(prompt:string,label:string){return prompt.split(/\r?\n/).find(line=>line.toLowerCase().startsWith(label.toLowerCase()+":"))?.slice(label.length+1).trim();}
export function localGenerate(input:Input):SiteDocument{
 const text=input.prompt.split(/\r?\n/).filter(line=>!/^\s*(business|headline|tagline|description|services|about|contact|cta):/i.test(line)).join("\n").toLowerCase();
 const profile=profiles.find(p=>p.match.test(input.prompt.toLowerCase()))||fallback;
 const name=(input.business?.trim()||briefField(input.prompt,"Business")||profile.type).slice(0,80);
 const color=colors.find(([word])=>new RegExp("\\b"+word+"\\b").test(text))?.[1];
 const explicitColor=input.prompt.split(/\r?\n/).filter(line=>!/^\s*(business|headline|tagline|description|services|about|contact|cta):/i.test(line)).join("\n").match(/(?:primary color|accent color|couleur)\s*(?:to|:|=)?\s*(#[0-9a-f]{6})\b/i)?.[1];
 const dark=/\bdark\b|\bsombre\b/.test(text),light=/\blight\b|\bclair\b/.test(text);
 const style:Direction["style"]=/bento|futuristic|dark technology|next.gen/.test(text)?"bento":/editorial|luxury|elegant|warm and welcoming/.test(text)?"editorial":/corporate|classic/.test(text)?"classic":/minimal|modern/.test(text)?"minimal":undefined;
 const layout:Direction["layout"]|undefined=/centered|centred|center layout/.test(text)?"centered":/editorial|luxury|elegant/.test(text)?"editorial":/split layout/.test(text)?"split":undefined;
 const pages=/multi.?page|multiple pages|separate pages/.test(text);
 const single=/single.?page|one.?page/.test(text);
 let site:SiteDocument;
 if(input.existingSite){
  site=structuredClone(input.existingSite);
  if(!input.projectId&&input.business?.trim()){site.siteName=name;site.sections=site.sections.map(s=>s.type==="footer"?{...s,title:name}:s);}
  if(style||layout||pages||single){site.design={layout:"split",typography:"modern",visual:site.templateId||"none",...site.design,...(layout?{layout}:{}),...(style?{style,typography:style==="editorial"?"serif":"modern"}:{}),...(pages||single?{navigation:pages?"pages":"single"}:{})};}
  const change=input.prompt.match(/(?:hero|main) (?:title|heading|headline)\s+(?:to|:)\s*["“]?(.+?)["”]?$/i);
  if(change)site.sections=site.sections.map(s=>s.type==="hero"?{...s,title:heading(change[1])}:s);
  const tagline=briefField(input.prompt,"Tagline");if(tagline)site.sections=site.sections.map(s=>s.type==="hero"?{...s,subtitle:heading(tagline)}:s);
  const description=briefField(input.prompt,"Description");if(description)site.description=description.slice(0,500);
  const cta=briefField(input.prompt,"CTA");if(cta)site.sections=site.sections.map(s=>s.type==="hero"?{...s,buttonText:cta.slice(0,80)}:s);
  const headline=briefField(input.prompt,"Headline");if(headline)site.sections=site.sections.map(s=>s.type==="hero"?{...s,title:heading(headline)}:s);
  const about=briefField(input.prompt,"About");if(about)site.sections=site.sections.map(s=>s.type==="about"?{...s,body:about.slice(0,2000)}:s);
  const contactCopy=briefField(input.prompt,"Contact");if(contactCopy)site.sections=site.sections.map(s=>s.type==="contact"?{...s,body:contactCopy.slice(0,2000)}:s);
  const newName=briefField(input.prompt,"Business");if(newName){const old=site.siteName;site.siteName=newName.slice(0,80);site.sections=site.sections.map(s=>s.type==="footer"&&s.title===old?{...s,title:site.siteName}:s);}
  const services=briefField(input.prompt,"Services")?.split(/[,;|]/).map(x=>x.trim().slice(0,120)).filter(Boolean).slice(0,8);
  if(services?.length)site.sections=site.sections.map(s=>s.type==="services"?{...s,items:services.map(title=>({title,description:s.items?.find(i=>i.title===title)?.description||"Add the actual details for this offering."}))}:s);
  const add=text.match(/\badd (?:a |an )?(gallery|features|about|services)\b/);
  if(add&&site.sections.length<12&&!site.sections.some(s=>s.type===add[1])){const type=add[1] as SiteSection["type"],at=Math.max(1,site.sections.length-1);const copy=site.sections.slice();copy.splice(at,0,{type,title:type[0].toUpperCase()+type.slice(1),body:"Add the actual details for this section."});site.sections=reorderLinks(copy,i=>i>=at?i+1:i);}
  const remove=text.match(/\bremove (?:the )?(gallery|features|about|services)\b/);
  if(remove&&site.sections.length>3){const index=site.sections.findIndex(s=>s.type===remove[1]);if(index>=0)site.sections=reorderLinks(site.sections.filter((_,i)=>i!==index),i=>i===index?-1:i>index?i-1:i);}
  const direction=text.match(/\b(?:use|apply) (?:the )?(aurora|atelier|clarity|monument)(?: design| direction)?\b/);
  if(direction)site=applyDirection(site,direction[1]);

 }else{
  const chosen=style||profile.style;
  const visuals=profile.visual;
  const selectedTheme=style==="bento"&&profile.visual==="none"?palette("#A78BFA","#100D1D","#F7F4FF","#D8B4FE"):profile.theme;
  const providedServices=briefField(input.prompt,"Services")?.split(/[,;|]/).map(v=>v.trim().slice(0,120)).filter(Boolean).slice(0,8);
  const offerings=providedServices?.length?providedServices:profile.items;
  const aboutCopy=briefField(input.prompt,"About");
  const contactCopy=briefField(input.prompt,"Contact");
  const heroCopy=briefField(input.prompt,"Headline");
  const sections:SiteSection[]=[
   {type:"hero",eyebrow:profile.type,title:heroCopy?heading(heroCopy):profile===fallback?`Discover ${name}.`:profile.title,subtitle:briefField(input.prompt,"Tagline")?heading(briefField(input.prompt,"Tagline")!):profile.subtitle,buttonText:briefField(input.prompt,"CTA")?.slice(0,80)||profile.action,buttonHref:"#services"},
   {type:"services",title:profile.heading,subtitle:"Explore the possibilities and choose what fits your needs.",variant:chosen==="bento"?"spotlight":chosen==="editorial"?"list":"cards",items:offerings.map(t=>({title:t,description:`Add your actual ${t.toLowerCase()} details here, including what visitors can expect.`}))},
   {type:"about",title:`Meet ${name}`,eyebrow:"Our story",body:aboutCopy?aboutCopy.slice(0,2000):"Introduce your business, the people behind it and your approach. Replace this sample copy with your own story.",buttonText:"Get in touch",buttonHref:"#contact"},
   {type:"features",title:"Let's plan the next step",variant:"list",items:[{title:"Explore",description:"Learn about our services and decide what works for you."},{title:"Connect",description:"Share your requirements and ask any questions."},{title:"Plan",description:"Discuss the details, timing and next steps directly with us."}]},
   ...( /\bgallery\b|selected work|portfolio/.test(text)?[{type:"gallery",title:"Selected work",body:"Add real project images and descriptions before sharing.",variant:"spotlight",items:[{title:"Project showcase",description:"Describe a real project or collection here."}]} as SiteSection]:[]),
   {type:"contact",title:"Let's start a conversation.",body:contactCopy?contactCopy.slice(0,2000):"Add your business email, location and opening hours before sharing."},
   {type:"footer",title:name,body:"Review all website information before publishing."}
  ];
  site={siteName:name,businessType:profile.type,description:(briefField(input.prompt,"Description")||`${name} — ${profile.subtitle}`).slice(0,500),theme:{...selectedTheme},design:{layout:layout||(chosen==="editorial"?"editorial":"split"),typography:chosen==="editorial"?"serif":"modern",visual:visuals,style:chosen,navigation:pages?"pages":"single",spacing:chosen==="editorial"?"airy":"balanced"},sections};
 }
 const requestedBlocks: [RegExp,BlockId][]=[
  [/\b(?:add|include|create) (?:a |an )?(?:faq|frequently asked questions)\b/,"faq"],
  [/\b(?:add|include|create) (?:a |an )?(?:process|how it works)\b/,"process"],
  [/\b(?:add|include|create) (?:a |an )?(?:showcase|project showcase)\b/,"showcase"]
 ];
 for(const [pattern,id] of requestedBlocks){if(pattern.test(text)){const block=insertBlock(site,id);if(block)site=block.site;}}
 const spacing=/\b(?:make|use|set) (?:the (?:site|design|spacing) )?(?:more )?(?:compact|dense)\b/.test(text)?"compact":/\b(?:make|use|set) (?:the (?:site|design|spacing) )?(?:more )?(?:spacious|airy)\b/.test(text)?"airy":undefined;
 if(spacing)site.design={layout:"split",typography:"modern",visual:site.templateId||"none",...site.design,spacing};
 const serviceVariant=text.match(/\b(?:use|make|set) (?:the )?(?:service|services) (?:as |to )?(cards|list|spotlight)\b/)?.[1] as SiteSection["variant"];
 if(serviceVariant)site.sections=site.sections.map(s=>s.type==="services"?{...s,variant:serviceVariant}:s);
 if(explicitColor||color&&(!input.existingSite||/color|colour|accent|primary|theme/.test(text)))site.theme.primary=explicitColor||color!;
 if(dark){site.theme.background="#111827";site.theme.text="#F8FAFC";}
 else if(light){site.theme.background="#FFFFFF";site.theme.text="#111827";}
 if(site.design?.visual!=="none"&&site.design?.visual&&!getTemplate(site.design.visual))site.design.visual="none";
 return siteSchema.parse(site);
}
