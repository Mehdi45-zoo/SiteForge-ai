import { NextResponse } from "next/server";
import { databaseReady,securityReady } from "@/lib/readiness";
export const dynamic="force-dynamic";
export async function GET(){
 const [ok,hardened]=await Promise.all([databaseReady(),securityReady()]);
 return NextResponse.json({status:ok?"ok":"unavailable",release:"v22",security:hardened?"ready":"pending"},{status:ok?200:503,headers:{"Cache-Control":"no-store"}});
}
