import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/site-renderer";
export const dynamic="force-dynamic";
const load=cache(async(slug:string)=>{
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length<3||slug.length>60)return null;
 const supabase=await createClient();const {data,error}=await supabase.rpc("siteforge_get_public",{p_slug:slug});
 const parsed=siteSchema.safeParse(data);return error||!parsed.success?null:parsed.data;
});
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const site=await load((await params).slug);
 return site?{title:site.siteName,description:site.description,robots:{index:false,follow:true}}:{title:"Website unavailable",robots:{index:false,follow:false}};
}
export default async function PublicSite({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{page?:string}>}){
 const slug=(await params).slug;const site=await load(slug);if(!site)notFound();
 const supabase=await createClient();
 await supabase.rpc("siteforge_record_load",{p_slug:slug});
 return <SiteRenderer site={site} publicSlug={slug} standalone pageParam={(await searchParams).page}/>;
}
