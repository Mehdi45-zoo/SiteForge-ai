"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, FileJson, LoaderCircle, Upload } from "lucide-react";
import { MAX_BACKUP_BYTES, readDraftBackup, type ImportEntry } from "@/lib/draft-import";

type Imported = { id: string; name: string };
export function DraftImport() {
  const [entries, setEntries] = useState<ImportEntry[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [imported, setImported] = useState<Record<number, Imported>>({});
  const lock = useRef(false);
  const entry = entries.find(item => item.index === selected);
  const success = selected === null ? undefined : imported[selected];

  async function load(file: File | undefined) {
    if (!file || lock.current) return;
    lock.current = true;
    setBusy(true); setEntries([]); setSelected(null); setImported({}); setError(""); setFileName(file.name);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error("Choose a SiteForge backup under 3 MB.");
      const decoded = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      const records = readDraftBackup(decoded);
      setEntries(records);
      setSelected(records.find(item => item.site)?.index ?? null);
    } catch (cause) {
      setError(cause instanceof TypeError ? "This file is not valid UTF-8 JSON." : cause instanceof Error ? cause.message : "Could not read this backup.");
    } finally { lock.current = false; setBusy(false); }
  }

  async function save() {
    if (!entry?.site || success || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      // Deliberately omit projectId, owner, timestamps, publication state and all other backup metadata.
      const response = await fetch("/api/projects/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: entry.site })
      });
      const result = await response.json().catch(() => null);
      if (!result || response.status >= 500) throw new Error("The result could not be confirmed. Check your dashboard before retrying.");
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Could not import this draft.");
      if (typeof result.projectId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(result.projectId)) throw new Error("The result could not be confirmed. Check your dashboard before retrying.");
      setImported(previous => ({ ...previous, [entry.index]: { id: result.projectId, name: entry.name } }));
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== "Failed to fetch" ? cause.message : "The request may have completed. Check your dashboard before retrying.");
    } finally { lock.current = false; setBusy(false); }
  }

  return <section className="sf-simple-card sf-import-card" aria-labelledby="import-title">
    <h2 id="import-title"><FileJson size={20} className="sf-accent"/> Select a backup</h2>
    <p className="sf-muted">Choose a JSON file downloaded from SiteForge. It stays in this browser until you confirm a draft to import.</p>
    <label className="sf-import-picker">
      <Upload size={22} className="sf-accent"/>
      <span><strong>Choose backup file</strong><small>SiteForge JSON · up to 3 MB</small></span>
      <input type="file" aria-label="Choose SiteForge backup file" accept=".json,application/json" disabled={busy} onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; void load(file); }}/>
    </label>
    {fileName && <p className="sf-muted sf-import-filename">{fileName}</p>}
    {entries.length > 0 && <>
      <p role="status">{entries.filter(item => item.site).length} of {entries.length} drafts can be imported.</p>
      <label className="sf-editor-field">Website to import
        <select className="sf-input" value={selected ?? ""} disabled={busy} onChange={event => {setSelected(Number(event.target.value));setError("");}}>
          <option value="" disabled>Choose a valid draft</option>
          {entries.map(item => <option key={item.index} value={item.index} disabled={!item.site}>{item.index + 1}. {item.name}{imported[item.index] ? " (imported)" : item.problem ? " — unavailable" : ""}</option>)}
        </select>
      </label>
      {!!entries.some(item => item.problem) && <details><summary>Why some drafts cannot be imported</summary><ul>{entries.filter(item => item.problem).map(item => <li key={item.index}>{item.name}: {item.problem}</li>)}</ul></details>}
      {entry?.site && <div className="sf-import-preview">
        <span className="sf-import-colors" aria-hidden="true">{Object.values(entry.site.theme).map((color, i) => <i key={i} style={{background:color}}/>)}</span>
        <div><h3>{entry.name}</h3><p className="sf-muted">{entry.site.businessType} · {entry.site.sections.length} sections</p></div>
      </div>}
      {success ? <div role="status" className="sf-import-success"><strong>{success.name} was imported as a new private draft.</strong><Link className="sf-button sf-primary" href={"/builder/" + success.id}>Open imported draft <ArrowUpRight size={16}/></Link></div> :
        <><p className="sf-muted">This creates a new website draft. Existing projects, public links, inquiries, credit balances and publication history are not changed. You must review and publish the new draft yourself.</p>
        <button type="button" className="sf-button sf-primary" disabled={busy || !entry?.site} onClick={save}>{busy ? <LoaderCircle size={16} className="sf-spin"/> : <Upload size={16}/>} Import as new draft</button></>}
    </>}
    {busy && !entries.length && <p role="status">Reading backup…</p>}
    {error && <p className="sf-error" role="alert">{error}</p>}
  </section>;
}
