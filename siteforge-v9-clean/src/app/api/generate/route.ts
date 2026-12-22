import { requireDurableLimit } from "@/lib/durable-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { siteSchema } from "@/lib/site-schema";
import { createClient } from "@/lib/supabase/server";
import { localGenerate } from "@/lib/local-generation";
import { aiEnabled } from "@/lib/generation-config";
import { buildProviderRequest, runProvider } from "@/lib/ai-engine";
import { reserveUsage, finishUsage, linkUsage } from "@/lib/usage-server";
import type { SiteDocument } from "@/lib/types";
import { instructionHistorySchema } from "@/lib/generation-context";
import { readJson,limitBurst,RequestProblem } from "@/lib/request-guard";

import { revisionSchema,nextRevision,sameRevision,conflictMessage } from "@/lib/draft-revision";

export const maxDuration=60;
const inputSchema=z.object({
  history:instructionHistorySchema.optional(),prompt:z.string().trim().min(8).max(4000),business:z.string().max(100).optional(),
  projectId:z.string().uuid().optional().or(z.literal("")),existingSite:siteSchema.nullable().optional(),expectedUpdatedAt:revisionSchema.optional()
});
export async function POST(request:Request) {
  try {
    const supabase=await createClient();
    const {data:{user}}=await supabase.auth.getUser();
    if(!user)return NextResponse.json({error:"Sign in to create a website."},{status:401});

    const body=await readJson(request);
    const parsed=inputSchema.safeParse(body);
    if(!parsed.success)return NextResponse.json({error:"Please provide a detailed description within the supported size limits."},{status:400});
    limitBurst("generate:"+user.id,15);
    await requireDurableLimit(supabase,"generate");
    const {prompt,business,projectId,expectedUpdatedAt}=parsed.data;
    const conflict=()=>NextResponse.json({error:conflictMessage,code:"draft_conflict"},{status:409});
    let existingSite=parsed.data.existingSite||null;
    if(projectId){
      const {data:owned,error}=await supabase.from("projects").select("id,site_data,updated_at").eq("id",projectId).eq("user_id",user.id).single();
      if(error||!owned)return NextResponse.json({error:"Project not found."},{status:404});
      if(!sameRevision(expectedUpdatedAt,owned.updated_at))return conflict();
      const stored=siteSchema.safeParse(owned.site_data);
      if(!stored.success)return NextResponse.json({error:"This saved website could not be read."},{status:409});
      existingSite=stored.data;
    }
    let usageId:string|null=null;
    let site:SiteDocument;
    const useAi=aiEnabled() && !(existingSite?.templateId && !projectId && prompt==="Save this template as my website.");
    if(useAi){
      let providerBody:string;
      try {providerBody=buildProviderRequest({prompt,business,existingSite,history:parsed.data.history});}
      catch{return NextResponse.json({error:"The draft is too large for AI generation."},{status:413});}
      try {usageId=await reserveUsage(user.id,projectId||undefined,existingSite?"edit":"create");}
      catch{return NextResponse.json({error:"Usage tracking is unavailable. No AI request was made."},{status:503});}
      if(!usageId)return NextResponse.json({error:"The beta generation allowance has been reached."},{status:429});
      const result=await runProvider(providerBody,process.env.OPENAI_API_KEY!);
      // Even invalid, refused or failed responses may incur provider costs.
      // Record the available usage before attempting to save a website.
      try {await finishUsage(usageId,result);}
      catch{return NextResponse.json({error:"Usage could not be recorded. Your existing project is unchanged."},{status:503});}
      if(!result.site)return NextResponse.json({error:result.error||"Generation failed."},{status:502});
      site=result.site;
      // A primary-language AI edit must not silently delete the user's
      // translated draft or contact form preferences.
      if(existingSite?.translation)site.translation=existingSite.translation;
      if(existingSite?.language)site.language=existingSite.language;
      if(existingSite?.contactForm!==undefined)site.contactForm=existingSite.contactForm;
      if(existingSite?.templateId && !site.design)site.templateId=existingSite.templateId;
    }else{
      site=localGenerate({prompt,business,projectId,existingSite});
      if(projectId&&existingSite&&JSON.stringify(existingSite)===JSON.stringify(site)){
        return NextResponse.json({error:"No supported changes were detected. Try a specific color, layout, headline, Services: or About: request, or edit the website directly.",code:"no_change"},{status:422});
      }
    }
    if(existingSite?.translation?.enabled&&site.translation?.enabled&&(JSON.stringify(existingSite.sections)!==JSON.stringify(site.sections)||existingSite.siteName!==site.siteName||existingSite.description!==site.description||existingSite.businessType!==site.businessType))site={...site,translation:{...site.translation,enabled:false}};
    const projectName=site.siteName.slice(0,80);
    const result=projectId?
      await supabase.from("projects").update({name:projectName,site_data:site,updated_at:nextRevision(expectedUpdatedAt)}).eq("id",projectId).eq("user_id",user.id).eq("updated_at",expectedUpdatedAt!).select("id,updated_at").maybeSingle():
      await supabase.from("projects").insert({user_id:user.id,name:projectName,site_data:site}).select("id,updated_at").single();
    if(result.error?.code==="P0002")return NextResponse.json({error:"Draft write limit reached. Try again in a minute."},{status:429});
    if(result.error)throw new Error("Could not save draft.");
    if(!result.data)return conflict();
    if(usageId)await linkUsage(usageId,result.data.id);
    return NextResponse.json({site,projectId:result.data.id,updatedAt:result.data.updated_at,engine:useAi?"ai":"template"});
  }catch(err){
    if(err instanceof RequestProblem)return NextResponse.json({error:err.message},{status:err.status});
    console.error("SiteForge generation error",err instanceof Error ? err.name:"Unknown");
    return NextResponse.json({error:"Website generation or saving failed. Please try again."},{status:500});
  }
}
