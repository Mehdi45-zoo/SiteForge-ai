import type { NextConfig } from "next";
import { outboundPolicy, privateHeaders } from "./src/lib/security-headers";
const nextConfig: NextConfig = {
 poweredByHeader:false,
 async headers(){return [
  {source:"/:path*",headers:[
   {key:"X-Content-Type-Options",value:"nosniff"},
   {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
   {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=()"},
   {key:"X-Frame-Options",value:"DENY"},
   {key:"Cross-Origin-Opener-Policy",value:"same-origin"},
   {key:"Content-Security-Policy",value:outboundPolicy(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NODE_ENV==="development")}
  ]},
  {source:"/:privatePath(account|dashboard|builder|preview|publish|usage|inquiries|pricing|login|signup|forgot-password|auth|api)/:path*",headers:privateHeaders}
 ];}
};
export default nextConfig;
