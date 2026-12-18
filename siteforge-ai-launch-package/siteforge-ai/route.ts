import { NextResponse } from "next/server";
import Stripe from "stripe";
import { requireUser } from "@/lib/require-user";
import { z } from "zod";

const bodySchema=z.object({plan:z.enum(["starter","pro"])});
export async function POST(request:Request){
  try{
    const {user}=await requireUser();
    if(!process.env.STRIPE_SECRET_KEY)return NextResponse.json({error:"Billing is not configured."},{status:503});
    const parsed=bodySchema.safeParse(await request.json());
    if(!parsed.success)return NextResponse.json({error:"Invalid plan."},{status:400});
    const priceId=parsed.data.plan==="starter"?process.env.STRIPE_PRICE_STARTER:process.env.STRIPE_PRICE_PRO;
    if(!priceId)return NextResponse.json({error:"This plan is not configured."},{status:503});
    const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
    const session=await stripe.checkout.sessions.create({
      mode:"subscription",customer_email:user.email,
      line_items:[{price:priceId,quantity:1}],
      success_url:`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?billing=success`,
      cancel_url:`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?billing=cancelled`,
      client_reference_id:user.id,metadata:{supabase_user_id:user.id}
    });
    return NextResponse.json({url:session.url});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to start checkout."},{status:500});}
}
