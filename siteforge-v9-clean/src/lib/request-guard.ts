/** Bound request bodies and reject cross-origin browser mutations. Auth and RLS are still enforced separately. */
export class RequestProblem extends Error { constructor(public status:number,message:string){super(message);this.name="RequestProblem";} }
export function verifyOrigin(request:Request){
 const origin=request.headers.get("origin"),site=request.headers.get("sec-fetch-site");
 if((origin&&origin!==new URL(request.url).origin)||site==="cross-site"||site==="same-site")throw new RequestProblem(403,"Cross-origin requests are not allowed.");
}
export async function readJson(request:Request,maxBytes=60_000):Promise<unknown>{
 verifyOrigin(request);
 if((request.headers.get("content-type")||"").split(";")[0].trim().toLowerCase()!=="application/json")throw new RequestProblem(415,"Use JSON request content.");
 const length=request.headers.get("content-length");
 if(length&&(!/^\d+$/.test(length)||Number(length)>maxBytes))throw new RequestProblem(413,"Request is too large.");
 if(!request.body)throw new RequestProblem(400,"Request body is missing.");
 const reader=request.body.getReader();const parts:Uint8Array[]=[];let total=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw new RequestProblem(413,"Request is too large.");}parts.push(value);}}finally{reader.releaseLock();}
 try{const bytes=new Uint8Array(total);let pos=0;for(const part of parts){bytes.set(part,pos);pos+=part.length;}return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));}catch{throw new RequestProblem(400,"Invalid JSON request.");}
}
export function requestFailure(error:unknown,fallback:string){return error instanceof RequestProblem?{message:error.message,status:error.status}:{message:fallback,status:400};}
// Best-effort per-process burst guard; not a distributed quota or DB security boundary.
const bursts=new Map<string,{count:number;until:number}>();
export function limitBurst(key:string,limit=30,windowMs=60_000,now=Date.now()){
 let record=bursts.get(key);
 if(!record||record.until<=now){if(bursts.size>=2000){for(const [k,v] of bursts)if(v.until<=now)bursts.delete(k);if(bursts.size>=2000)throw new RequestProblem(429,"Service is busy. Try again in a minute.");}record={count:0,until:now+windowMs};bursts.set(key,record);}
 if(record.count>=limit)throw new RequestProblem(429,"Too many requests. Try again in a minute.");
 record.count++;
}
