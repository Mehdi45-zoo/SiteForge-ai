import type {SiteDocument} from "./types";
import {siteSchema} from "./site-schema";
import {languageSite} from "./languages";

const esc=(value:string|undefined)=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const para=(value:string|undefined)=>value?"<p>"+esc(value)+"</p>":"";
/** Static, self-contained HTML; never executes untrusted content or remote code. */
export function staticExport(input:SiteDocument,alternate=false){
 const site=languageSite(siteSchema.parse(input),alternate);
 const t=site.theme;
 const contact=site.sections.findIndex(s=>s.type==="contact");
 const fallback=site.sections.findIndex(s=>s.type==="services"||s.type==="features");
 const target=contact>=0?contact:fallback;
 const nav=site.sections.map((s,i)=>["about","services","contact","features"].includes(s.type)?'<a href="#section-'+i+'">'+esc(s.title||s.type)+'</a>':"").join("");
 const sections=site.sections.map((s,i)=>{
 const heading=s.type==="hero"?"h1":"h2";
 const button=s.buttonText?(target>=0?'<a class="button" href="#section-'+target+'">'+esc(s.buttonText)+"</a>":'<span class="button">'+esc(s.buttonText)+"</span>"):"";
 return '<section id="section-'+i+'" class="'+esc(s.type)+'">'+(s.eyebrow?'<div class="eyebrow">'+esc(s.eyebrow)+'</div>':"")+(s.title?"<"+heading+">"+esc(s.title)+"</"+heading+">":"")+para(s.subtitle)+para(s.body)+button+(s.items?.length?'<div class="items">'+s.items.map(item=>'<article><h3>'+esc(item.title)+'</h3>'+para(item.description)+'</article>').join("")+"</div>":"")+'</section>';
 }).join("");
 return '<!doctype html>\n<html lang="'+(site.language||"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="'+esc(site.description)+'"><title>'+esc(site.siteName)+'</title><style>:root{--bg:'+t.background+';--text:'+t.text+';--primary:'+t.primary+';--accent:'+t.accent+'}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:var(--text);background:var(--bg);font:16px/1.65 '+(site.design?.typography==="serif"?'Georgia,serif':'system-ui,sans-serif')+'}header,section,footer{padding:clamp(24px,6vw,85px) max(24px,calc((100% - 1100px)/2))}header{padding-top:24px;padding-bottom:24px;display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:center;border-bottom:1px solid currentColor}nav{display:flex;flex-wrap:wrap;gap:18px}a{color:inherit;text-underline-offset:4px}a:focus-visible{outline:2px solid var(--primary);outline-offset:4px}h1,h2,h3{line-height:1.15;overflow-wrap:anywhere}h1{font-size:clamp(40px,7vw,90px);letter-spacing:-.055em;margin:20px 0}h2{font-size:clamp(26px,4vw,48px);letter-spacing:-.035em;margin:8px 0 20px}p{max-width:75ch;white-space:pre-wrap;overflow-wrap:anywhere}.hero{padding-top:clamp(60px,10vw,150px);padding-bottom:clamp(60px,10vw,150px);background:linear-gradient(125deg,color-mix(in srgb,var(--primary) 10%,transparent),var(--bg));'+(site.design?.layout==="centered"?"text-align:center;":"")+'}.hero p{margin-inline:'+(site.design?.layout==="centered"?"auto":"0")+'}.eyebrow{font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:12px;color:var(--primary)}.button{display:inline-block;border:2px solid var(--primary);padding:12px 20px;border-radius:8px;font-weight:700;margin:16px 0}.items{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px;margin-top:26px}article{border:1px solid currentColor;border-radius:14px;padding:22px}.footer,footer{border-top:1px solid currentColor}footer{text-align:center;font-size:12px}</style></head><body><header><strong>'+esc(site.siteName)+'</strong><nav aria-label="Website navigation">'+nav+'</nav></header><main>'+sections+'</main><footer>Made with SiteForge.</footer></body></html>';
}
