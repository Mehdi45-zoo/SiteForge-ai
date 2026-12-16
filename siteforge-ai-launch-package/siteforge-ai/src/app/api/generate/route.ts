import { NextResponse } from "next/server";
import { z } from "zod";
import { openai } from "@/lib/openai";
import { siteSchema } from "@/lib/site-schema";
import { requireUser } from "@/lib/require-user";

const inputSchema=z.object({
  prompt:z.string().min(8).max(4000),
  business:z.string().max(100).optional(),
  projectId:z.string().uuid().optional().or(z.literal("")),
  existingSite:siteSchema.nullable().optional()
});

export async function POST(request:Request) {
  try {
    const {supabase,user}=await requireUser();
    const parsed=inputSchema.safeParse(await request.json());
    if(!parsed.success)return NextResponse.json({error:"Please provide a more detailed description."},{status:400});
    if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"AI generation is not configured yet. Add OPENAI_API_KEY to your environment."},{status:503});
    const {prompt,business,projectId,existingSite}=parsed.data;
    if(projectId){
      const {data:owned}=await supabase.from("projects").select("id").eq("id",projectId).eq("user_id",user.id).single();
      if(!owned)return NextResponse.json({error:"Project not found."},{status:404});
    }
    const instructions=`You are a senior web designer. Create clean, conversion-focused small-business website content and design. Return ONLY valid JSON matching this schema: {"siteName":string,"businessType":string,"description":string,"theme":{"primary":"#RRGGBB","background":"#RRGGBB","text":"#RRGGBB","accent":"#RRGGBB"},"sections":[{"type":"hero|features|about|services|gallery|testimonials|contact|footer","eyebrow"?:string,"title"?:string,"subtitle"?:string,"body"?:string,"items"?:[{"title":string,"description":string}],"buttonText"?:string,"buttonHref"?:string}]}. Use 4-8 sections. Keep claims factual; never invent address, phone, opening hours, testimonials, awards or credentials. Use placeholders such as "Add your phone number" when missing. No external scripts, HTML, CSS or executable code.`;
    const userPrompt=existingSite
      ? `Update this existing website based on the user's change request. Preserve information that was not asked to change. Existing site JSON: ${JSON.stringify(existingSite)}\nChange request: ${prompt}`
      : `Business name: ${business||"Not provided"}\nWebsite brief: ${prompt}`;
    const completion=await openai.chat.completions.create({
      model:process.env.OPENAI_MODEL||"gpt-4.1-mini",
      temperature:0.7,
      response_format:{type:"json_object"},
      messages:[{role:"system",content:instructions},{role:"user",content:userPrompt}]
    });
    const raw=completion.choices[0]?.message?.content;
    if(!raw)throw new Error("The AI returned an empty response.");
    const site=siteSchema.parse(JSON.parse(raw));
    const name=site.siteName.slice(0,80);
    let saved;
    if(projectId){
      const result=await supabase.from("projects").update({name,site_data:site,updated_at:new Date().toISOString()}).eq("id",projectId).eq("user_id",user.id).select("id").single();
      if(result.error)throw result.error;saved=result.data;
    }else{
      const result=await supabase.from("projects").insert({user_id:user.id,name,site_data:site}).select("id").single();
      if(result.error)throw result.error;saved=result.data;
    }
    return NextResponse.json({site,projectId:saved.id});
  }catch(error){
    console.error("generation_error",error);
    return NextResponse.json({error:error instanceof Error?error.message:"Website generation failed."},{status:500});
  }
}
