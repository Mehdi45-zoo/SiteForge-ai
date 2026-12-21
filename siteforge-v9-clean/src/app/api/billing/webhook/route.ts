import { NextResponse } from "next/server";
export async function POST(){return NextResponse.json({error:"Billing is not active."},{status:503,headers:{"Cache-Control":"no-store"}});}
