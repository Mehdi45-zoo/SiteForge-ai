import Stripe from "stripe";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request:Request){
  const secret=process.env.STRIPE_WEBHOOK_SECRET;
  if(!secret||!process.env.STRIPE_SECRET_KEY||!process.env.SUPABASE_SERVICE_ROLE_KEY)
    return NextResponse.json({error:"Webhook is not configured."},{status:503});
  const signature=request.headers.get("stripe-signature");
  if(!signature)return NextResponse.json({error:"Missing signature."},{status:400});
  const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
  const raw=await request.text();
  let event:Stripe.Event;
  try{event=stripe.webhooks.constructEvent(raw,signature,secret);}catch{return NextResponse.json({error:"Invalid signature."},{status:400});}
  const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY);
  if(event.type==="checkout.session.completed"){
    const session=event.data.object as Stripe.Checkout.Session;
    const userId=session.metadata?.supabase_user_id;
    if(userId)await admin.from("subscriptions").upsert({user_id:userId,stripe_customer_id:String(session.customer),stripe_subscription_id:String(session.subscription),status:"active"},{onConflict:"user_id"});
  }
  if(["customer.subscription.updated","customer.subscription.deleted"].includes(event.type)){
    const sub=event.data.object as Stripe.Subscription;
    await admin.from("subscriptions").update({status:sub.status}).eq("stripe_subscription_id",sub.id);
  }
  return NextResponse.json({received:true});
}
