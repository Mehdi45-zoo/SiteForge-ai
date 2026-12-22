import type {SiteDocument} from "./types";
import {staticExport} from "./static-export";

export const FILE_NAMES=["index.html","styles.css","script.js"] as const;
export type FileName=typeof FILE_NAMES[number];
export type DeveloperFiles=Record<FileName,string>;
export const MAX_FILE_LENGTH=80_000;

export function createDeveloperFiles(site:SiteDocument):DeveloperFiles{
 const document=staticExport(site);
 const css=document.match(/<style>([\s\S]*?)<\/style>/)?.[1]||"";
 const html=document.replace(/<style>[\s\S]*?<\/style>/,'<link rel="stylesheet" href="styles.css">')
   .replace("</body>",'<script src="script.js" defer></script></body>')
   .replace(/></g,">\n<");
 return {"index.html":html,"styles.css":css.replace(/\{/g," {\n  ").replace(/;/g,";\n  ").replace(/\}/g,"\n}\n\n"),"script.js":"// Add your website interactions here.\n// JavaScript runs only when you click Run JS in the preview.\n"};
}
export function validFiles(value:unknown):value is DeveloperFiles{
 if(!value||typeof value!=="object")return false;
 return FILE_NAMES.every(name=>typeof (value as DeveloperFiles)[name]==="string"&&(value as DeveloperFiles)[name].length<=MAX_FILE_LENGTH);
}

/** The parent application never evaluates user code. Preview HTML only goes into an opaque-origin sandbox. */
function dataURL(mime:string,text:string){
 const bytes=new TextEncoder().encode(text);let binary="";
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return "data:"+mime+";charset=utf-8;base64,"+btoa(binary);
}
export function previewDocument(files:DeveloperFiles,runJS:boolean){
 const policy="default-src 'none'; script-src "+(runJS?"'unsafe-inline' data:":"'none'")+"; style-src 'unsafe-inline' data:; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'";
 const cssURL=dataURL("text/css",files["styles.css"]);
 const jsURL=dataURL("text/javascript",files["script.js"]);
 const html=files["index.html"].replace(/^\s*<!doctype html\s*>/i,"")
   .replace(/<link\b[^>]*\bhref\s*=\s*["'](?:\.\/)?styles\.css["'][^>]*>/gi,()=>'<link rel="stylesheet" href="'+cssURL+'">')
   .replace(/<script\b[^>]*\bsrc\s*=\s*["'](?:\.\/)?script\.js["'][^>]*>\s*<\/script>/gi,()=>runJS?'<script src="'+jsURL+'" defer></script>':"");
 // This monitor runs inside the sandbox, not the main app. It sends only bounded display text.
 const monitor=runJS?`<script>(function(){
 let sent=0;
 function send(level,values){if(sent++>=200)return;try{parent.postMessage({kind:"siteforge-preview-log",level:level,text:Array.from(values).map(v=>{try{return typeof v==="string"?v:JSON.stringify(v)??String(v)}catch{return String(v)}}).join(" ").slice(0,1500)},"*")}catch{}}
 for(const level of ["log","info","warn","error"]){const original=console[level].bind(console);console[level]=function(...values){send(level,values);original(...values)}}
 addEventListener("error",e=>send("error",[e.message||"Script or resource error"]));
 addEventListener("unhandledrejection",e=>send("error",[String(e.reason)]));
 })();</script>`:"";
 return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name="referrer" content="no-referrer">'+monitor+'</head>'+html;
}

// Dependency-free ZIP (stored entries, UTF-8 filenames, CRC32).
const encoder=new TextEncoder();
function crc32(data:Uint8Array){
 let crc=0xffffffff;
 for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
 return (crc^0xffffffff)>>>0;
}
export function sourceZip(files:DeveloperFiles):Uint8Array {
 return zipEntries(Object.fromEntries(FILE_NAMES.map(name=>[name,files[name]])));
}
export function zipEntries(files:Record<string,string|Uint8Array>):Uint8Array {
 const names=Object.keys(files);
 if(!names.length||names.length>100||names.some(n=>n.length>180||!n.split("/").every(part=>/^[A-Za-z0-9_.-]+$/.test(part)&&part!=="."&&part!=="..")))throw new Error("Invalid export filenames.");
 const entries=names.map(name=>({name:encoder.encode(name),data:typeof files[name]==="string"?encoder.encode(files[name] as string):files[name] as Uint8Array}));
 if(entries.reduce((sum,entry)=>sum+entry.data.length,0)>10_000_000)throw new Error("Source export is too large.");
 let localSize=0,centralSize=0;
 for(const e of entries){localSize+=30+e.name.length+e.data.length;centralSize+=46+e.name.length;}
 const output=new Uint8Array(localSize+centralSize+22),view=new DataView(output.buffer);
 const u16=(at:number,value:number)=>view.setUint16(at,value,true);
 const u32=(at:number,value:number)=>view.setUint32(at,value,true);
 let local=0,central=localSize;
 for(const e of entries){
  const crc=crc32(e.data),size=e.data.length;
  u32(local,0x04034b50);u16(local+4,20);u16(local+6,0x0800);u16(local+12,0x21);
  u32(local+14,crc);u32(local+18,size);u32(local+22,size);u16(local+26,e.name.length);
  output.set(e.name,local+30);output.set(e.data,local+30+e.name.length);
  u32(central,0x02014b50);u16(central+4,20);u16(central+6,20);u16(central+8,0x0800);u16(central+14,0x21);
  u32(central+16,crc);u32(central+20,size);u32(central+24,size);u16(central+28,e.name.length);u32(central+42,local);
  output.set(e.name,central+46);
  local+=30+e.name.length+size;central+=46+e.name.length;
 }
 u32(central,0x06054b50);u16(central+8,entries.length);u16(central+10,entries.length);u32(central+12,centralSize);u32(central+16,localSize);
 return output;
}
