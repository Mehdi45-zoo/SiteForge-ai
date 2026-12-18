"use client";
import {useEffect,useMemo,useRef,useState,type KeyboardEvent} from "react";
import {ArrowLeft,Code2,Copy,Download,FileCode,Monitor,Smartphone,Play,RotateCcw,Save,Undo2,Redo2,Square,Terminal,ShieldCheck} from "lucide-react";
import type {SiteDocument} from "@/lib/types";
import {createDeveloperFiles,FILE_NAMES,MAX_FILE_LENGTH,previewDocument,sourceZip,validFiles,type DeveloperFiles,type FileName} from "@/lib/developer-files";

type History={past:DeveloperFiles[];present:DeveloperFiles;future:DeveloperFiles[]};
type Log={level:string;text:string};
const snippets:Record<FileName,{name:string;code:string}[]>={
 "index.html":[{name:"Section",code:'<section>\n  <h2>New section</h2>\n  <p>Add your content.</p>\n</section>'},{name:"Button",code:'<button type="button">Learn more</button>'},{name:"Card",code:'<article class="card">\n  <h3>Title</h3>\n  <p>Description</p>\n</article>'}],
 "styles.css":[{name:"Responsive grid",code:'.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}'},{name:"Mobile breakpoint",code:'@media (max-width: 600px) {\n  /* Mobile styles */\n}'},{name:"Focus style",code:'button:focus-visible {\n  outline: 2px solid currentColor;\n  outline-offset: 4px;\n}'}],
 "script.js":[{name:"Click handler",code:'document.querySelector("button")?.addEventListener("click", () => {\n  console.log("Clicked");\n});'},{name:"DOM ready",code:'document.addEventListener("DOMContentLoaded", () => {\n  // Website logic\n});'},{name:"Log message",code:'console.log("Site is ready");'}]
};
function colorize(text:string,file:FileName){
 if(text.length>30_000)return text;
 const rx=file==="index.html"?/(<!--[\s\S]*?-->|<\/?[\w:-]+|"[^"\n]*"|'[^'\n]*'|\/?>)/g:file==="styles.css"?/(\/\*[\s\S]*?\*\/|#[0-9a-fA-F]{3,8}\b|--[\w-]+|[\w-]+(?=\s*:)|@\w+|\b\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh)?\b|[{}:;])/g:/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|true|false|null|new|async|await|document|window)\b|\b\d+(?:\.\d+)?\b)/g;
 return text.split(rx).map((token,i)=>i%2===0?token:<span key={i} className={token.startsWith("//")||token.startsWith("/*")||token.startsWith("<!--")?"sf-code-comment":/^["'`]/.test(token)?"sf-code-string":/^\d|^#[0-9a-f]/i.test(token)?"sf-code-number":"sf-code-keyword"}>{token}</span>);
}
function saveDownload(name:string,body:Blob){
 const url=URL.createObjectURL(body);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function DeveloperStudio({site,projectId,onExit}:{site:SiteDocument;projectId:string;onExit:()=>void}){
 const baseline=useMemo(()=>createDeveloperFiles(site),[site]);
 const storageKey="siteforge-developer-v1:"+projectId;
 const [history,setHistory]=useState<History>(()=>({past:[],present:baseline,future:[]}));
 const [saved,setSaved]=useState<string>(""),[ready,setReady]=useState(false);
 const [file,setFile]=useState<FileName>("index.html");
 const [snapshot,setSnapshot]=useState(baseline),[runJS,setRunJS]=useState(false),[revision,setRevision]=useState(0);
 const [mobile,setMobile]=useState(false),[logs,setLogs]=useState<Log[]>([]),[notice,setNotice]=useState("");
 const frame=useRef<HTMLIFrameElement>(null),editor=useRef<HTMLTextAreaElement>(null),highlight=useRef<HTMLPreElement>(null),gutter=useRef<HTMLPreElement>(null);
 const logBudget=useRef(0);
 useEffect(()=>{
  let next=baseline;
  try{const raw=localStorage.getItem(storageKey);if(raw){const parsed:unknown=JSON.parse(raw);if(validFiles(parsed)){next=parsed;setNotice("Loaded your locally saved code copy.");}else setNotice("Saved code could not be read; showing the generated source.");}}
  catch{setNotice("Local browser storage is unavailable.");}
  setHistory({past:[],present:next,future:[]});setSaved(JSON.stringify(next));setSnapshot(next);setReady(true);
 },[storageKey,baseline]);
 const files=history.present;
 const dirty=JSON.stringify(files)!==saved;
 useEffect(()=>{if(!ready||runJS)return;const timeout=setTimeout(()=>{setSnapshot(files);setRevision(n=>n+1);},350);return()=>clearTimeout(timeout);},[files,ready,runJS]);
 useEffect(()=>{
  if(!runJS)return;
  function receive(e:MessageEvent){
   if(e.source!==frame.current?.contentWindow||e.origin!=="null"||logBudget.current>=200)return;
   const data=e.data;if(!data||data.kind!=="siteforge-preview-log"||typeof data.text!=="string"||!["log","info","warn","error"].includes(data.level))return;
   logBudget.current++;setLogs(old=>[...old.slice(-99),{level:data.level,text:data.text.slice(0,1500)}]);
  }
  window.addEventListener("message",receive);return()=>window.removeEventListener("message",receive);
 },[runJS,revision]);
 useEffect(()=>{
  function warn(e:BeforeUnloadEvent){if(dirty){e.preventDefault();e.returnValue="";}}
  window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
 },[dirty]);
 function change(value:string){
  if(value.length>MAX_FILE_LENGTH){setNotice("File limit: 80,000 characters.");return;}
  setRunJS(false);setHistory(h=>({past:[...h.past.slice(-39),h.present],present:{...h.present,[file]:value},future:[]}));
 }
 function undo(){setRunJS(false);setHistory(h=>h.past.length?{past:h.past.slice(0,-1),present:h.past[h.past.length-1],future:[h.present,...h.future]}:h);}
 function redo(){setRunJS(false);setHistory(h=>h.future.length?{past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)}:h);}
 function saveLocal(){try{localStorage.setItem(storageKey,JSON.stringify(files));setSaved(JSON.stringify(files));setNotice("Code saved on this device. Download a ZIP for a backup.");}catch{setNotice("Could not save locally. Download your source ZIP instead.");}}
 function reset(){if(!window.confirm("Replace your current code copy with the latest visual draft? This does not change your hosted website."))return;setRunJS(false);setHistory(h=>({past:[...h.past.slice(-39),h.present],present:baseline,future:[]}));setNotice("Source regenerated from your visual draft.");}
 function leave(){if(dirty&&!window.confirm("Leave Developer Studio? Unsaved code changes will be lost. Save on this device or download first."))return;onExit();}
 function run(){setLogs([]);logBudget.current=0;setSnapshot(files);setRunJS(true);setRevision(n=>n+1);}
 function stop(){setRunJS(false);setSnapshot(files);setRevision(n=>n+1);}
 function insert(code:string){const el=editor.current;if(!el)return;const start=el.selectionStart,end=el.selectionEnd;change(files[file].slice(0,start)+code+files[file].slice(end));requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start+code.length,start+code.length);});}
 function keyboard(e:KeyboardEvent<HTMLTextAreaElement>){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();if(e.shiftKey)redo();else undo();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault();redo();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();saveLocal();}
 }
 const code=files[file],preview=useMemo(()=>previewDocument(snapshot,runJS),[snapshot,runJS]);
 const highlighted=useMemo(()=>colorize(code,file),[code,file]);
 return <main className="sf-app sf-dev">
  <header className="sf-dev-header"><div><button className="sf-icon-button" type="button" onClick={leave} aria-label="Back to visual studio"><ArrowLeft size={19}/></button><div><h1><Code2 size={22}/> Developer Studio</h1><p>{site.siteName} · Static source copy</p></div></div><div className="sf-dev-actions"><button className="sf-button sf-secondary" type="button" onClick={saveLocal} disabled={!ready}><Save size={15}/> Save on this device</button><button type="button" className="sf-button sf-primary" disabled={!ready} onClick={()=>{const zip=sourceZip(files);saveDownload("siteforge-source.zip",new Blob([zip.buffer as ArrayBuffer],{type:"application/zip"}));}}><Download size={16}/> Download source ZIP</button></div></header>
  <div className="sf-dev-notice"><ShieldCheck size={18}/><div><strong>Isolated preview · no AI credits</strong><p>Code edits are separate from your visual draft and public website. Saved code stays in this browser; external network resources and hosted forms are not supported in preview. Export to host elsewhere. Run only code you understand.</p></div></div>
  <div className="sf-dev-grid">
   <section className="sf-dev-editor" aria-label="Source editor">
    <aside className="sf-dev-explorer"><h2>Files</h2>{FILE_NAMES.map(name=><button type="button" key={name} aria-pressed={file===name} onClick={()=>{setFile(name);if(editor.current)editor.current.scrollTop=0;}}><FileCode size={15}/><span>{name}</span></button>)}<button type="button" className="sf-dev-reset" onClick={reset}><RotateCcw size={13}/> Reset from visual draft</button></aside>
    <div className="sf-dev-work"><header className="sf-dev-toolbar"><strong>{file}</strong><div><button type="button" title="Undo" aria-label="Undo" disabled={!history.past.length} onClick={undo}><Undo2 size={16}/></button><button type="button" title="Redo" aria-label="Redo" disabled={!history.future.length} onClick={redo}><Redo2 size={16}/></button><button type="button" title="Copy file" aria-label="Copy file" onClick={async()=>{try{await navigator.clipboard.writeText(code);setNotice(file+" copied.");}catch{setNotice("Clipboard unavailable; use the download button.");}}}><Copy size={15}/></button><button type="button" title="Download file" aria-label="Download file" onClick={()=>saveDownload(file,new Blob([code],{type:"text/plain;charset=utf-8"}))}><Download size={16}/></button></div></header>
      <div className="sf-dev-snippets"><label htmlFor="sf-code-snippets">Insert snippet</label><select id="sf-code-snippets" value="" onChange={e=>{const s=snippets[file][Number(e.target.value)];if(e.target.value!==""&&s)insert(s.code);}}><option value="">Choose…</option>{snippets[file].map((s,i)=><option key={s.name} value={i}>{s.name}</option>)}</select><span>{dirty?"Unsaved":"Local copy"}</span></div>
      <div className="sf-code-area"><pre ref={gutter} className="sf-code-gutter" aria-hidden="true">{code.split("\n").map((_,i)=>i+1).join("\n")}{"\n"}</pre><div className="sf-code-layer"><pre ref={highlight} className="sf-code-highlight" aria-hidden="true">{highlighted}{"\n"}</pre><textarea ref={editor} aria-label={"Edit "+file} aria-describedby="sf-code-help" value={code} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" maxLength={MAX_FILE_LENGTH} onKeyDown={keyboard} onChange={e=>change(e.target.value)} onScroll={e=>{if(highlight.current){highlight.current.scrollTop=e.currentTarget.scrollTop;highlight.current.scrollLeft=e.currentTarget.scrollLeft;}if(gutter.current)gutter.current.scrollTop=e.currentTarget.scrollTop;}}/></div></div>
      <footer className="sf-dev-status"><span id="sf-code-help">Ctrl+Z undo · Ctrl+S local save</span><span>{code.length.toLocaleString()} / {MAX_FILE_LENGTH.toLocaleString()} chars</span></footer>
    </div>
   </section>
   <section className="sf-dev-preview" aria-label="Sandboxed code preview"><header className="sf-dev-toolbar"><strong>Live preview</strong><div><button type="button" title="Desktop preview" aria-label="Desktop preview" aria-pressed={!mobile} onClick={()=>setMobile(false)}><Monitor size={17}/></button><button type="button" title="Mobile preview" aria-label="Mobile preview" aria-pressed={mobile} onClick={()=>setMobile(true)}><Smartphone size={17}/></button>{runJS?<button type="button" className="sf-dev-run" onClick={stop}><Square size={14}/> Stop JS</button>:<button type="button" className="sf-dev-run" onClick={run}><Play size={14}/> Run JS</button>}</div></header>
    <div className="sf-dev-canvas"><iframe key={revision+":"+runJS} ref={frame} title="Isolated website code preview" className={mobile?"mobile":""} sandbox={runJS?"allow-scripts":""} referrerPolicy="no-referrer" srcDoc={preview}/></div>
    <div className="sf-dev-console"><div><strong><Terminal size={15}/> Console</strong><button type="button" onClick={()=>{setLogs([]);logBudget.current=0;}}>Clear</button></div>{logs.length?logs.map((log,i)=><p key={i} className={"sf-console-"+log.level}>{log.level}: {log.text}</p>):<p>{runJS?"Script running. Console output appears here.":"JavaScript is paused. HTML and CSS update as you edit."}</p>}</div>
   </section>
  </div>
  <p className="sf-dev-message" role="status">{notice||"Code copies do not synchronize with the visual editor. Reset from visual draft to regenerate source."}</p>
 </main>;
}
