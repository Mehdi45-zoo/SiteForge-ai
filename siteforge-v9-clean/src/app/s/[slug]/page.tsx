import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/site-renderer";
import { publicDocument } from "@/lib/publishing";
import { validPage,pageTitle } from "@/lib/site-navigation";
export const dynamic="force-dynamic";
const load=cache(async(slug:string)=>{
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length<3||slug.length>60)return null;
 const supabase=await createClient();const {data,error}=await supabase.rpc("siteforge_get_public",{p_slug:slug});
 const parsed=siteSchema.safeParse(data);return error||!parsed.success?null:publicDocument(parsed.data);
});
export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{page?:string}>}):Promise<Metadata>{
 const site=await load((await params).slug);
 const page=site?.design?.navigation==="pages"?validPage(site,(await searchParams).page):"home";
 const title=site?page==="home"?site.siteName:pageTitle[page]+" | "+site.siteName:"Website unavailable";
 return site?{title,description:site.description,robots:{index:false,follow:true},openGraph:{title,description:site.description,type:"website"}}:{title:"Website unavailable",robots:{index:false,follow:false}};
}
export default async function PublicSite({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{page?:string}>}){
 const slug=(await params).slug;const site=await load(slug);if(!site)notFound();
 const supabase=await createClient();
 try{await supabase.rpc("siteforge_record_load",{p_slug:slug});}catch{/* Optional analytics must never stop the public page from loading. */}
 return <SiteRenderer site={site} publicSlug={slug} standalone pageParam={(await searchParams).page}/>;
}
