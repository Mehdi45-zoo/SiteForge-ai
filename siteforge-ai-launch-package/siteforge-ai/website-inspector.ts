import type { SiteDocument } from "./types";
export type Check={name:string;ok:boolean;detail:string};
function lum(hex:string){
 if(!/^#[0-9a-f]{6}$/i.test(hex))return 0;
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
export function inspect(site:SiteDocument):Check[]{
 const hero=site.sections.filter(s=>s.type==="hero");
 const contact=site.sections.find(s=>s.type==="contact");
 const feature=site.sections.some(s=>s.type==="services"||s.type==="features");
 const templateMode=!!(site.design||site.templateId);
 const buttonIssues=site.sections.filter(s=>s.buttonText&&(templateMode?(s.type!=="hero"||!feature):!contact));
 const emptyTitles=site.sections.filter(s=>s.type!=="footer"&&!s.title?.trim());
 const text=JSON.stringify(site.sections);
 const contrast=(Math.max(lum(site.theme.text),lum(site.theme.background))+.05)/(Math.min(lum(site.theme.text),lum(site.theme.background))+.05);
 return [
  {name:"Main heading",ok:hero.length===1&&!!hero[0]?.title?.trim(),detail:"Use exactly one clear hero heading."},
  {name:"Search description",ok:site.description.trim().length>=40&&site.description.length<=160,detail:"Aim for a specific 40–160 character description."},
  {name:"Contact information",ok:!!contact?.body?.trim()&&!/add your|placeholder|insert your|contact details here/i.test(contact.body),detail:"Review contact details and avoid private or invented information."},
  {name:"Sample content",ok:!/add (your|details|a description)|describe (your|this)|introduce your|fictional|illustrative menu|placeholder/i.test(text),detail:"Replace template sample copy before sharing."},
  {name:"Text contrast",ok:contrast>=4.5,detail:`Main text/background contrast: ${contrast.toFixed(2)}:1. Check other elements visually.`},
  {name:"Section headings",ok:emptyTitles.length===0,detail:emptyTitles.length?emptyTitles.length+" section(s) need meaningful headings.":"Every non-footer section has a heading."},
  {name:"Internal navigation",ok:buttonIssues.length===0,detail:buttonIssues.length?buttonIssues.length+" button label(s) have no rendered link. Template hero buttons need a services or features section; other layouts need a contact section.":"Current rendered buttons have an internal destination."},
  {name:"Mobile content review",ok:site.sections.every(s=>(s.title?.length||0)<=90),detail:"Long headings can wrap on narrow screens. Review the mobile preview; this is not a layout measurement."},
  {name:"Alternate language",ok:!site.translation||site.translation.enabled,detail:site.translation&&!site.translation.enabled?"An unpublished alternate language draft remains. Review it before enabling.":"No unreviewed alternate language is enabled."},
  {name:"Illustrative visuals",ok:site.design?.visual==="none"||!site.design?.visual,detail:"Review stock-style images and label them appropriately; they may not depict the real business."}
 ];
}
