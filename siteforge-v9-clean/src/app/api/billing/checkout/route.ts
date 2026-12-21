import { NextResponse } from "next/server";
export async function POST(){return NextResponse.json({error:"Paid subscriptions are not available during the beta."},{status:503,headers:{"Cache-Control":"no-store"}});}
