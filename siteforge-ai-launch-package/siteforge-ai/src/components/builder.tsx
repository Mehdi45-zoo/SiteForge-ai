"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { ArrowLeft, ArrowUp, ExternalLink, Globe, LoaderCircle, Monitor, Smartphone, Sparkles, CheckCircle2, Plus } from "lucide-react";
import { SiteRenderer } from "@/components/site-renderer";
import { Wordmark } from "@/components/wordmark";
import type { SiteDocument } from "@/lib/types";

type Project = { id: string; name: string; site_data: SiteDocument | null };
type Message = { role: "user" | "assistant"; text: string };

const starters = [
  "Create a modern bakery website with a warm, light design.",
  "Create a construction company website with orange accents.",
  "Create an elegant restaurant website with a dark theme."
];
const edits = ["Change the primary color to blue.", "Use a dark background.", "Use a light background.", "Use an editorial layout."];

export function Builder({ userEmail, initialProject, initialSite, aiMode = false }: { userEmail: string; initialProject?: Project; initialSite?: SiteDocument; aiMode?: boolean }) {
  const [prompt, setPrompt] = useState(initialSite ? "Save this template as my website." : "");
  const [business, setBusiness] = useState(initialProject?.site_data?.siteName || initialSite?.siteName || "");
  const [site, setSite] = useState<SiteDocument | null>(initialProject?.site_data || initialSite || null);
  const [projectId, setProjectId] = useState(initialProject?.id || "");
  const [mobile, setMobile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const log = useRef<HTMLDivElement>(null);
  const unsavedTemplate = Boolean(site?.templateId && !projectId);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy]);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = prompt.trim();
    if (busy || request.length < 8) return;
    setBusy(true);
    setError("");
    setMessages(old => [...old, { role: "user", text: request }]);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: request, business, projectId, existingSite: site })
      });
      const data = await response.json();
      if (!response.ok || !data.site || !data.projectId) throw new Error(data.error || "Could not save this website.");
      setSite(data.site);
      setProjectId(data.projectId);
      setPrompt("");
      setMessages(old => [...old, {
        role: "assistant",
        text: data.engine === "ai" ? "Your AI-generated draft has been validated and saved. Review the information and preview before sharing." : site ? "Your template changes have been saved. Review the preview." : "Your website draft is ready and saved. In template mode, you can change colors, themes and layout."
      }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="sf-app sf-studio">
      <header className="sf-studio-header">
        <div className="sf-studio-left"><Link href="/dashboard" className="sf-icon-button" title="Back to dashboard" aria-label="Back to dashboard"><ArrowLeft size={19} /></Link><Wordmark /><span className="sf-studio-divider" /><div className="sf-studio-project"><strong>{site?.siteName || "Untitled website"}</strong><small>{projectId ? "Draft saved" : "New project"}</small></div></div>
        <div className="sf-studio-actions">
          <Link href="/builder" className="sf-button sf-secondary sf-new-project"><Plus size={15} /> New</Link>
          {projectId && <Link href={`/preview/${projectId}`} target="_blank" rel="noreferrer" className="sf-button sf-secondary"><ExternalLink size={15} /> Open preview</Link>}
          <Link className="sf-button sf-secondary sf-usage-link" href="/usage">Usage</Link><span className="sf-avatar" title={userEmail}>{(userEmail || "S")[0].toUpperCase()}</span>
        </div>
      </header>
      <div className="sf-studio-layout">
        <section className="sf-chat" aria-label="Design assistant">
          <div className="sf-chat-header"><span className="sf-chat-symbol"><Sparkles size={19} /></span><div><h1>Forge Studio</h1><p>{aiMode ? "AI design assistant" : "Template assistant"}</p></div><span className="sf-mode">{aiMode ? "Metered beta" : "Template"}</span></div>
          <div ref={log} className="sf-chat-log" role="log" aria-live="polite">
            <div className="sf-chat-intro"><div className="sf-icon-tile"><Sparkles size={23} /></div><h2>{unsavedTemplate ? "Make this design yours." : site ? "Make it your own." : "What will you create?"}</h2><p>{unsavedTemplate ? "Name your project, then save the selected design. You can request supported color or theme changes." : site ? (aiMode ? "Describe the changes you want to make to your site." : "Try a different color, layout, or light and dark themes.") : "Describe your business, or start with an idea below."}</p></div>
            {messages.map((message, index) => <div className={`sf-message sf-message-${message.role}`} key={index}><span>{message.role === "user" ? "You" : "Forge Studio"}</span><p>{message.text}</p></div>)}
            {busy && <div className="sf-message sf-message-assistant"><span>Forge Studio</span><p className="sf-working"><LoaderCircle size={15} className="sf-spin" /> Updating your draft…</p></div>}
          </div>
          <form className="sf-composer-form" onSubmit={generate}>
            <div className="sf-suggestions">{(unsavedTemplate ? ["Save this template as my website.", ...edits] : site ? edits : starters).map(text => <button type="button" key={text} disabled={busy} onClick={() => setPrompt(text)}>{text}</button>)}</div>
            {(!site || unsavedTemplate) && <div className="sf-business-field"><label htmlFor="sf-business">Business name <span>(optional)</span></label><input className="sf-input" id="sf-business" value={business} maxLength={80} disabled={busy} onChange={e => setBusiness(e.target.value)} placeholder="e.g. Amanah Bakery" /></div>}
            <label className="sf-sr-only" htmlFor="sf-prompt">Describe your website or request a change</label>
            <div className="sf-composer">
              <textarea id="sf-prompt" value={prompt} maxLength={4000} disabled={busy} onChange={e => setPrompt(e.target.value)} placeholder={site ? (aiMode ? "Describe the changes you want..." : "Describe a color, theme or layout change...") : "Describe the website you have in mind..."} />
              <div className="sf-composer-bottom"><span>{prompt.length}/4000</span><button type="submit" className="sf-send" disabled={busy || prompt.trim().length < 8} aria-label={unsavedTemplate ? "Save template" : site ? "Apply changes" : "Generate website"}>{busy ? <LoaderCircle size={20} className="sf-spin" /> : <ArrowUp size={21} />}</button></div>
            </div>
            {error && <p role="alert" className="sf-error">{error}</p>}
            <p className="sf-demo-note">{aiMode ? "Metered beta · request limits apply. Review generated content." : "Template mode · no AI charges. Sample content, color and layout controls."}</p>
          </form>
        </section>
        <section className="sf-preview-panel" aria-label="Live website preview">
          <div className="sf-preview-toolbar"><div className="sf-preview-name"><Globe size={16} /><strong>Live preview</strong></div><div className="sf-device-switch" aria-label="Preview screen size"><button type="button" aria-label="Desktop preview" aria-pressed={!mobile} onClick={() => setMobile(false)}><Monitor size={17} /></button><button type="button" aria-label="Mobile preview" aria-pressed={mobile} onClick={() => setMobile(true)}><Smartphone size={17} /></button></div><span className="sf-save-status">{projectId ? <><CheckCircle2 size={15} /> Saved</> : "Draft preview"}</span></div>
          <div className="sf-preview-canvas">
            {site ? <div className={`sf-site-frame ${mobile ? "mobile" : ""}`}><SiteRenderer site={site} /></div> : <div className="sf-preview-empty"><div className="sf-preview-illustration" aria-hidden="true"><div className="sf-preview-sketch"><div /><div /><div /></div><Sparkles size={26} /></div><h2>Your vision starts here.</h2><p>Your website will appear in this preview when you create your first draft.</p></div>}
          </div>
        </section>
      </div>
    </main>
  );
}
