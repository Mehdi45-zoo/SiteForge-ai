import type { SiteDocument } from "./types";
import { sectionTarget,sitePages } from "./site-navigation";
export type Check={name:string;ok:boolean;detail:string};
function lum(hex:string){
 if(!/^#[0-9a-f]{6}$/i.test(hex))return 0;
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
export function inspect(site:SiteDocument):Check[]{
 const hero=site.sections.filter(s=>s.type==="hero");
 const contact=site.sections.find(s=>s.type==="contact");
 const buttonIssues=site.sections.filter(s=>s.buttonText&&sectionTarget(site,s)<0);
 const emptyTitles=site.sections.filter(s=>s.type!=="footer"&&!s.title?.trim());
 const text=JSON.stringify(site.sections);
 const ratio=(a:string,b:string)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const contrast=ratio(site.theme.text,site.theme.background);
 const primary=site.theme.primary;
 const bright=(parseInt(primary.slice(1,3),16)*.299+parseInt(primary.slice(3,5),16)*.587+parseInt(primary.slice(5,7),16)*.114)>155;
 const buttonContrast=ratio(primary,(site.design||site.templateId)&&bright?"#121216":"#FFFFFF");
 return [
  {name:"Main heading",ok:hero.length===1&&!!hero[0]?.title?.trim(),detail:"Use exactly one clear hero heading."},
  {name:"Search description",ok:site.description.trim().length>=40&&site.description.length<=160,detail:"Aim for a specific 40–160 character description."},
  {name:"Contact information",ok:!!contact?.body?.trim()&&!/add your|placeholder|insert your|contact details here/i.test(contact.body),detail:"Review contact details and avoid private or invented information."},
  {name:"Sample content",ok:!/add (your|details|a description)|describe (your|this)|introduce your|fictional|illustrative menu|placeholder/i.test(text),detail:"Replace template sample copy before sharing."},
  {name:"Text contrast",ok:contrast>=4.5,detail:`Main text/background contrast: ${contrast.toFixed(2)}:1. Check other elements visually.`},
  {name:"Button contrast",ok:buttonContrast>=4.5,detail:`Primary button contrast: ${buttonContrast.toFixed(2)}:1. Choose a more legible primary color if needed.`},
  {name:"Section headings",ok:emptyTitles.length===0,detail:emptyTitles.length?emptyTitles.length+" section(s) need meaningful headings.":"Every non-footer section has a heading."},
  {name:"Internal navigation",ok:buttonIssues.length===0,detail:buttonIssues.length?buttonIssues.length+" button label(s) have no valid internal target. Select a destination in the visual editor.":"Current rendered buttons have an internal destination."},
  {name:"Page navigation",ok:site.design?.navigation!=="pages"||sitePages(site).length>1,detail:site.design?.navigation==="pages"?sitePages(site).length+" available page views. Review each view on desktop and mobile.":"Website uses a single scrolling page."},
  {name:"Mobile content review",ok:site.sections.every(s=>(s.title?.length||0)<=90),detail:"Long headings can wrap on narrow screens. Review the mobile preview; this is not a layout measurement."},
  {name:"Alternate language",ok:!site.translation||site.translation.enabled,detail:site.translation&&!site.translation.enabled?"An unpublished alternate language draft remains. Review it before enabling.":"No unreviewed alternate language is enabled."},
  {name:"Illustrative visuals",ok:site.design?.visual==="none"||!site.design?.visual,detail:"Review stock-style images and label them appropriately; they may not depict the real business."}
 ];
}
