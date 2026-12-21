/** Restrict data egress without disabling Next hydration or the isolated srcdoc editor.
 * No script-src nonce is claimed; strict script CSP requires a separate preview origin.
 */
export function outboundPolicy(supabaseURL:string|undefined,development=false){
 let authOrigin="";
 try{
  const u=new URL(supabaseURL||"");
  if(u.protocol==="https:"&&!u.username&&!u.password)authOrigin=u.origin;
  else if(development&&u.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(u.hostname))authOrigin=u.origin;
 }catch{/* No invalid origin is added to the policy. */}
 const connect=["'self'",authOrigin,development?"ws:":""].filter(Boolean).join(" ");
 return [
  "frame-ancestors 'none'","object-src 'none'","base-uri 'self'","form-action 'self'",
  "connect-src "+connect,"img-src 'self' data: blob:","font-src 'self' data:",
  "style-src 'self' 'unsafe-inline' data:","media-src 'self' data: blob:","manifest-src 'self'"
 ].join("; ");
}
export const privateHeaders=[
 {key:"Cache-Control",value:"private, no-store, max-age=0"},
 {key:"Referrer-Policy",value:"no-referrer"},
 {key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"}
];
