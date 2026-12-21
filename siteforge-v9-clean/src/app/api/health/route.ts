import { NextResponse } from "next/server";
import { databaseReady } from "@/lib/readiness";
export const dynamic="force-dynamic";
export async function GET(){
 const ok=await databaseReady();
 return NextResponse.json({status:ok?"ok":"unavailable",release:"v21"},{status:ok?200:503,headers:{"Cache-Control":"no-store"}});
}
