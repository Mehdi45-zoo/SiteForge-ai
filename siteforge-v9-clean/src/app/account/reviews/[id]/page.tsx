import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { SiteRenderer } from "@/components/site-renderer";
import { siteSchema } from "@/lib/site-schema";
import { z } from "zod";
export default async function Review({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{page?:string}>}){
 const {supabase}=await requireUser();const {id}=await params;if(!z.string().uuid().safeParse(id).success)notFound();
 const {data,error}=await supabase.from("site_design_reviews").select("site_data,expires_at").eq("id",id).maybeSingle();
 const parsed=siteSchema.safeParse(data?.site_data);
 if(error||!data||!parsed.success)notFound();
 return <main><div className="sf-review-toolbar"><Link href="/account/reviews" className="sf-button sf-secondary">Back to reviews</Link><strong>Private saved snapshot · Read only</strong><span className="sf-muted">Expires {new Date(data.expires_at).toLocaleDateString("en-US")}</span></div><SiteRenderer site={{...parsed.data,contactForm:false,translation:undefined}} standalone pageParam={(await searchParams).page}/></main>;
}
