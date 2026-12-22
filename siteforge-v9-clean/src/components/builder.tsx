"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { ArrowLeft, ArrowUp, ExternalLink, Globe, LoaderCircle, Monitor, Tablet, Smartphone, Sparkles, CheckCircle2, Plus, Download, Code2 } from "lucide-react";
import { SiteRenderer } from "@/components/site-renderer";
import { Wordmark } from "@/components/wordmark";
import type { SiteDocument } from "@/lib/types";
import { CreditBalance } from "./credit-balance";
import { VisualEditor, type EditMode } from "./visual-editor";
import { DeveloperStudio } from "./developer-studio";
import { WebsiteBrief } from "./website-brief";
import { StudioBlocks } from "./studio-blocks";
import { historyWith } from "@/lib/generation-context";
import { changeSummary } from "@/lib/studio-tools";
import { downloadWebsitePackage } from "@/lib/website-package";
import { staticExport } from "@/lib/static-export";
import { addAlternate, languageSite, updateAlternate } from "@/lib/languages";
import { readDraftHistory, rememberDraft, type DraftVersion } from "@/lib/draft-history";
import { DraftHistory } from "./draft-history";
import { pageOf } from "@/lib/site-navigation";
import { duplicateName,renamedSite } from "@/lib/project-management";
import { readRecovery,saveRecovery,clearRecovery } from "@/lib/draft-recovery";

type Project = { id: string; name: string; site_data: SiteDocument | null; updated_at:string };
type Message = { role: "user" | "assistant"; text: string };

const starters = [
  "Create a modern bakery website with a warm, light design.",
  "Create a construction company website with orange accents.",
  "Create an elegant restaurant website with a dark theme.",
  "Create a next-gen SaaS website with a bento layout and separate pages."
];
const edits = ["Change the primary color to blue.", "Use a dark background.", "Use a next-gen bento design.", "Use an editorial layout.", "Use separate pages."];

export function Builder({ userEmail, initialProject, initialSite, aiMode = false }: { userEmail: string; initialProject?: Project; initialSite?: SiteDocument; aiMode?: boolean }) {
  const [prompt, setPrompt] = useState(initialSite ? "Save this template as my website." : "");
  const [business, setBusiness] = useState(initialProject?.site_data?.siteName || initialSite?.siteName || "");
  const [site, setSite] = useState<SiteDocument | null>(initialProject?.site_data || initialSite || null);
  const [projectId, setProjectId] = useState(initialProject?.id || "");
  const [revision,setRevision]=useState(initialProject?.updated_at);
  const [conflict,setConflict]=useState(false);
  const [device,setDevice] = useState<"desktop"|"tablet"|"mobile">("desktop");
  const [busy, setBusy] = useState(false);
  const [exportBusy,setExportBusy]=useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [successfulInstructions,setSuccessfulInstructions]=useState<string[]>([]);
  const [developerOpen,setDeveloperOpen]=useState(false);
  const [mode,setMode]=useState<"chat"|"plan"|"history"|"structure"|EditMode>("chat");
  const [sectionIndex,setSectionIndex]=useState(0);
  const [dirty,setDirty]=useState(false);
  const [alternate,setAlternate]=useState(false);
  const [creditRefresh,setCreditRefresh]=useState(0);
  const [versions,setVersions]=useState<DraftVersion[]>([]);
  const [historyError,setHistoryError]=useState(false);
  const [recovery,setRecovery]=useState<ReturnType<typeof readRecovery>>(null);
  const [autosaveStatus,setAutosaveStatus]=useState("");
  useEffect(()=>{if(initialProject?.id&&initialProject.site_data){const copy=readRecovery(userEmail,initialProject.id);if(copy&&JSON.stringify(copy.site)!==JSON.stringify(initialProject.site_data))setRecovery(copy);else if(copy)clearRecovery(userEmail,initialProject.id);}},[initialProject,userEmail]);
  useEffect(()=>{if(!dirty||!site||!projectId)return;const timer=window.setTimeout(()=>setAutosaveStatus(saveRecovery(userEmail,projectId,site,conflict?undefined:revision)?"Recovery copy saved locally":"Recovery storage unavailable"),650);const close=(e:BeforeUnloadEvent)=>{saveRecovery(userEmail,projectId,site,conflict?undefined:revision);e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",close);return()=>{window.clearTimeout(timer);window.removeEventListener("beforeunload",close);};},[dirty,site,projectId,userEmail,revision,conflict]);
  useEffect(()=>{if(initialProject?.id&&initialProject.site_data){const ok=rememberDraft(initialProject.id,initialProject.site_data,"Opened saved draft");setHistoryError(!ok);setVersions(readDraftHistory(initialProject.id));}},[initialProject]);
  function capture(id:string,value:SiteDocument,label:string){setHistoryError(!rememberDraft(id,value,label));setVersions(readDraftHistory(id));}
  function restore(version:DraftVersion){if(dirty&&!window.confirm("Replace unsaved changes with this version?"))return;setSite(structuredClone(version.site));setDirty(true);setAlternate(false);setSectionIndex(0);setMode("visual");}
  function downloadSite(){
    if(!site)return;
    try {
      const html=staticExport(site,alternate&&Boolean(site.translation?.enabled));
      const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download=(site.siteName.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"website")+".html";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch{setError("Could not export this draft. Review the website fields and try again.");}
  }
  async function exportPackage(){if(!site||exportBusy)return;setExportBusy(true);setError("");try{const result=await downloadWebsitePackage(site,alternate);if(result.expectedImage&&!result.imageIncluded)setError("The ZIP was downloaded without its illustrative image.");}catch{setError("Could not prepare the website ZIP.");}finally{setExportBusy(false);}}
  function changeSite(value:SiteDocument){if(busy||conflict)return;const changed=site&&(JSON.stringify(site.sections)!==JSON.stringify(value.sections)||site.siteName!==value.siteName||site.description!==value.description||site.businessType!==value.businessType);if(changed&&value.translation?.enabled)value={...value,translation:{...value.translation,enabled:false}};setSite(value);setDirty(true);setRecovery(null);}
  async function saveDraft(asCopy=false){
    if(!site||busy||conflict&&!asCopy)return;
    const draft=asCopy?renamedSite(site,duplicateName(site.siteName)):site;if(!draft)return;
    setBusy(true);setError("");
    try{
      const response=await fetch("/api/projects/save",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({projectId:asCopy?"":projectId,site:draft,expectedUpdatedAt:asCopy?undefined:revision})});
      const data=await response.json();if(data.code==="draft_conflict")setConflict(true);if(!response.ok||!data.projectId)throw new Error(data.error||"Save failed.");
      setSite(data.site);setProjectId(data.projectId);setRevision(data.updatedAt);setConflict(false);setDirty(false);capture(data.projectId,data.site,"Manual save");clearRecovery(userEmail,data.projectId);setRecovery(null);setAutosaveStatus("");
      if(asCopy){clearRecovery(userEmail,projectId);window.location.assign("/builder/"+data.projectId);}
    }catch(e){setError(e instanceof Error?e.message:"Save failed.");}finally{setBusy(false);}
  }
  const log = useRef<HTMLDivElement>(null);
  const unsavedTemplate = Boolean(site?.templateId && !projectId);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy]);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = prompt.trim();
    if (busy || dirty || conflict || request.length < 8) return;
    setBusy(true);
    setError("");
    setMessages(old => [...old, { role: "user", text: request }]);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: request, business, projectId, existingSite: site, expectedUpdatedAt:revision, history:aiMode?successfulInstructions:undefined })
      });
      const data = await response.json();
      if(data.code==="draft_conflict")setConflict(true);
      if (!response.ok || !data.site || !data.projectId) throw new Error(data.error || "Could not save this website.");
      setSite(data.site);
      setProjectId(data.projectId);setRevision(data.updatedAt);setConflict(false);
      setDirty(false);setSectionIndex(0);setAlternate(false);capture(data.projectId,data.site,site?"Generated update":"Created website");clearRecovery(userEmail,data.projectId);setRecovery(null);setAutosaveStatus("");
      setPrompt("");
      setSuccessfulInstructions(old=>historyWith(old,request));
      setMessages(old => [...old, {
        role: "assistant",
        text: changeSummary(site,data.site)+" Saved. Review the information and preview before sharing."
      }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed. Please try again.");
    } finally {
      setBusy(false);setCreditRefresh(n=>n+1);
    }
  }

  if(developerOpen&&site&&projectId)return <DeveloperStudio site={site} projectId={projectId} onExit={()=>setDeveloperOpen(false)}/>;

  return (
    <main className="sf-app sf-studio">
      <header className="sf-studio-header">
        <div className="sf-studio-left"><Link href="/dashboard" className="sf-icon-button" title="Back to dashboard" aria-label="Back to dashboard"><ArrowLeft size={19} /></Link><Wordmark /><span className="sf-studio-divider" /><div className="sf-studio-project"><strong>{site?.siteName || "Untitled website"}</strong><small>{dirty?"Unsaved changes":projectId ? "Draft saved" : "New project"}</small></div></div>
        <div className="sf-studio-actions">
          <Link href="/builder" className="sf-button sf-secondary sf-new-project"><Plus size={15} /> New</Link>
          {site&&<button type="button" className="sf-button sf-secondary sf-code-open" disabled={!projectId||dirty||busy||conflict} title={!projectId||dirty?"Save the visual draft before opening Developer Studio":"Open independent source-code editor"} onClick={()=>setDeveloperOpen(true)}><Code2 size={16}/> Code</button>}
          {site&&<button type="button" className="sf-button sf-secondary sf-export-button" onClick={downloadSite} title="Download a static HTML copy without hosted forms or images"><Download size={15}/> Export HTML</button>}
          {site&&<button type="button" className="sf-button sf-secondary sf-export-button" disabled={exportBusy} onClick={()=>void exportPackage()} title="Download a static multi-page website package"><Download size={15}/> {exportBusy?"Packaging…":"Website ZIP"}</button>}
          {projectId && <Link href={`/preview/${projectId}`} target="_blank" rel="noreferrer" className="sf-button sf-secondary"><ExternalLink size={15} /> Open preview</Link>}
          {projectId&&!dirty&&!conflict&&<Link className="sf-button sf-primary" href={"/publish/"+projectId}><Globe size={15}/> Publish</Link>}
          {dirty&&<button type="button" className="sf-button sf-primary" disabled={busy||conflict} onClick={()=>void saveDraft()}>Save draft</button>}
          <Link className="sf-button sf-secondary sf-usage-link" href="/usage">Usage</Link><span className="sf-avatar" title={userEmail}>{(userEmail || "S")[0].toUpperCase()}</span>
        </div>
      </header>
      <div className="sf-studio-layout">
        <section className="sf-chat" aria-label="Design assistant">
          <div className="sf-chat-header"><span className="sf-chat-symbol"><Sparkles size={19} /></span><div><h1>Forge Studio</h1><p>{aiMode ? "AI design assistant" : "Template assistant"}</p></div><span className="sf-mode">{aiMode ? "Metered beta" : "Template"}</span></div>
          <div className="sf-editor-tabs" aria-label="Studio modes">{(["chat","plan","visual","structure","brand","inspect","history"] as const).map(m=><button type="button" key={m} aria-pressed={mode===m} disabled={busy||(m!=="chat"&&m!=="plan"&&!site)} onClick={()=>{setMode(m);setSectionIndex(0);}}>{({chat:"Forge",plan:"Plan",visual:"Edit",structure:"Blocks",brand:"Brand",inspect:"Inspect",history:"History"})[m]}</button>)}</div>
          <CreditBalance refresh={creditRefresh} compact aiMode={aiMode}/>
          {conflict&&<div className="sf-recovery" role="alert"><strong>Draft version conflict</strong><small>Keep your current preview as a new private project, or reopen the latest saved version.</small><div className="sf-editor-row"><button className="sf-button sf-secondary" disabled={busy||!site} onClick={()=>void saveDraft(true)}>Save a copy</button><button className="sf-button sf-secondary" disabled={busy} onClick={()=>{if(window.confirm("Open the latest saved version? Any unsaved changes will remain in local recovery if available.")){if(dirty&&site)saveRecovery(userEmail,projectId,site,conflict?undefined:revision);window.location.assign("/builder/"+projectId);}}}>Open latest</button></div></div>}
          {recovery&&<div className="sf-recovery"><strong>Unsaved recovery copy found</strong><small>{new Date(recovery.savedAt).toLocaleString()}</small><div className="sf-editor-row"><button className="sf-button sf-secondary" disabled={busy} onClick={()=>{setSite(recovery.site);setDirty(true);if(!recovery.revision||recovery.revision!==revision)setConflict(true);setRecovery(null);setMode("visual");}}>Restore</button><button className="sf-button sf-secondary" disabled={busy} onClick={()=>{clearRecovery(userEmail,projectId);setRecovery(null);}}>Discard</button></div></div>}
          {dirty&&autosaveStatus&&<p className="sf-recovery-status" role="status">{autosaveStatus} · Save draft to sync.</p>}
          {mode==="plan"?<WebsiteBrief business={business} onApply={(name,brief)=>{setBusiness(name);setPrompt(brief);setMode("chat");}}/>:mode==="structure"&&site?<><StudioBlocks site={site} disabled={busy||conflict} onChange={changeSite} onFocus={setSectionIndex} onSelect={i=>{setSectionIndex(i);setAlternate(false);setMode("visual");}}/>{dirty&&<button className="sf-button sf-primary sf-editor-save" disabled={busy||conflict} onClick={()=>void saveDraft()}>Save draft</button>}</>:mode==="history"?<DraftHistory versions={versions} disabled={busy} onRestore={restore} error={historyError}/>:mode!=="chat"&&mode!=="structure"&&site?<>{mode==="visual"&&<div className="sf-language-editor"><label>Primary language <select value={site.language||"en"} disabled={!!site.translation} onChange={e=>changeSite({...site,language:e.target.value as "en"|"fr"})}><option value="en">English</option><option value="fr">Français</option></select></label>{!site.translation?<button type="button" className="sf-button sf-secondary" onClick={()=>{changeSite(addAlternate(site));setAlternate(true);setSectionIndex(0);}}>Add alternate language draft</button>:<><div className="sf-editor-row"><button type="button" className="sf-button sf-secondary" aria-pressed={!alternate} onClick={()=>{setAlternate(false);setSectionIndex(0);}}>Primary</button><button type="button" className="sf-button sf-secondary" aria-pressed={alternate} onClick={()=>{setAlternate(true);setSectionIndex(0);}}>{site.translation.language==="fr"?"French draft":"English draft"}</button></div><label className="sf-editor-checkbox"><input type="checkbox" checked={site.translation.enabled} onChange={e=>changeSite({...site,translation:{...site.translation!,enabled:e.target.checked}})}/> Alternate copy reviewed; show language selector publicly</label><button type="button" className="sf-button sf-secondary" disabled={busy} onClick={()=>{if(window.confirm("Remove the alternate language draft?")){changeSite({...site,translation:undefined});setAlternate(false);setSectionIndex(0);}}}>Remove alternate draft</button><small>Translate the alternate copy manually; automatic translation is not active.</small></>}</div>}
          <VisualEditor site={languageSite(site,alternate&&mode==="visual")} index={sectionIndex} setIndex={setSectionIndex} onChange={updated=>changeSite(alternate&&mode==="visual"?updateAlternate(site,updated):updated)} onSave={()=>void saveDraft()} busy={busy||conflict} dirty={dirty||!projectId} mode={mode}/>{error&&<p className="sf-error" role="alert">{error}</p>}</>:<>
          <div ref={log} className="sf-chat-log" role="log" aria-live="polite">
            <div className="sf-chat-intro"><div className="sf-icon-tile"><Sparkles size={23} /></div><h2>{unsavedTemplate ? "Make this design yours." : site ? "Make it your own." : "What will you create?"}</h2><p>{unsavedTemplate ? "Name your project, then save the selected design. You can request supported color or theme changes." : site ? (aiMode ? "Describe the changes you want to make to your site." : "Try a different color, layout, or light and dark themes.") : "Describe your business, or start with an idea below. For specific content, add separate lines starting with Business:, Headline:, Tagline:, Services:, About:, Contact:, Description: or CTA:."}</p></div>
            {messages.map((message, index) => <div className={`sf-message sf-message-${message.role}`} key={index}><span>{message.role === "user" ? "You" : "Forge Studio"}</span><p>{message.text}</p></div>)}
            {busy && <div className="sf-message sf-message-assistant"><span>Forge Studio</span><p className="sf-working"><LoaderCircle size={15} className="sf-spin" /> Updating your draft…</p></div>}
          </div>
          <form className="sf-composer-form" onSubmit={generate}>
            {aiMode&&successfulInstructions.length>0&&<div className="sf-context-row"><small>{successfulInstructions.length} recent instructions in context</small><button type="button" disabled={busy} onClick={()=>{setSuccessfulInstructions([]);setMessages([]);}}>Clear chat context</button></div>}
            <div className="sf-suggestions">{(unsavedTemplate ? ["Save this template as my website.", ...edits] : site ? edits : starters).map(text => <button type="button" key={text} disabled={busy} onClick={() => setPrompt(text)}>{text}</button>)}</div>
            {(!site || unsavedTemplate) && <div className="sf-business-field"><label htmlFor="sf-business">Business name <span>(optional)</span></label><input className="sf-input" id="sf-business" value={business} maxLength={80} disabled={busy} onChange={e => setBusiness(e.target.value)} placeholder="e.g. Amanah Bakery" /></div>}
            <label className="sf-sr-only" htmlFor="sf-prompt">Describe your website or request a change</label>
            <div className="sf-composer">
              <textarea id="sf-prompt" value={prompt} maxLength={4000} disabled={busy} onChange={e => setPrompt(e.target.value)} placeholder={site ? (aiMode ? "Describe the changes you want..." : "Describe a color, theme or layout change...") : "Describe the website you have in mind..."} />
              <div className="sf-composer-bottom"><span>{prompt.length}/4000</span><button type="submit" className="sf-send" disabled={busy || dirty || conflict || prompt.trim().length < 8} aria-label={unsavedTemplate ? "Save template" : site ? "Apply changes" : "Generate website"}>{busy ? <LoaderCircle size={20} className="sf-spin" /> : <ArrowUp size={21} />}</button></div>
            </div>
            {dirty&&<p className="sf-muted">Save manual changes before requesting a generation.</p>}{error && <p role="alert" className="sf-error">{error}</p>}
            <p className="sf-demo-note">{aiMode ? "Metered beta · request limits apply. Review generated content." : "Template mode · no AI charges. Structured templates, design styles and layout controls."}</p>
          </form></>}
        </section>
        <section className="sf-preview-panel" aria-label="Live website preview">
          <div className="sf-preview-toolbar"><div className="sf-preview-name"><Globe size={16} /><strong>Live preview</strong></div><div className="sf-device-switch" aria-label="Preview screen size"><button type="button" aria-label="Desktop preview" aria-pressed={device==="desktop"} onClick={() => setDevice("desktop")}><Monitor size={17} /></button><button type="button" aria-label="Tablet preview" aria-pressed={device==="tablet"} onClick={()=>setDevice("tablet")}><Tablet size={17}/></button><button type="button" aria-label="Mobile preview" aria-pressed={device==="mobile"} onClick={() => setDevice("mobile")}><Smartphone size={17} /></button></div><span className="sf-save-status">{dirty?"Unsaved":projectId ? <><CheckCircle2 size={15} /> Saved</> : "Draft preview"}</span></div>
          <div className="sf-preview-canvas">
            {site ? <div className={`sf-site-frame ${device} ${mode==="visual"?"sf-editor-preview":""}`} onClick={e=>{if(mode!=="visual")return;const target=e.target as HTMLElement;if(target.closest("a,button"))return;const node=target.closest('[id^="website-section-"]');if(node){const i=Number(node.id.replace("website-section-",""));if(Number.isInteger(i)&&i>=0&&i<languageSite(site,alternate&&mode==="visual").sections.length)setSectionIndex(i);}}}><SiteRenderer site={languageSite(site,alternate&&mode==="visual")} focusIndex={mode==="visual"?sectionIndex:undefined} onNavigate={p=>{if(mode==="visual"){const index=languageSite(site,alternate).sections.findIndex(s=>pageOf(s)===p);if(index>=0)setSectionIndex(index);}}}/></div> : <div className="sf-preview-empty"><div className="sf-preview-illustration" aria-hidden="true"><div className="sf-preview-sketch"><div /><div /><div /></div><Sparkles size={26} /></div><h2>Your vision starts here.</h2><p>Your website will appear in this preview when you create your first draft.</p></div>}
          </div>
        </section>
      </div>
    </main>
  );
}
