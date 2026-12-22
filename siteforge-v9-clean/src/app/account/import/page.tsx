import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { DraftImport } from "@/components/draft-import";
import { requireUser } from "@/lib/require-user";

export default async function ImportDraft() {
  await requireUser();
  return <main className="sf-app sf-simple-page"><header><Wordmark/><Link href="/dashboard" className="sf-button sf-secondary"><ArrowLeft size={16}/> Dashboard</Link></header>
    <div className="sf-settings-content"><h1>Import a website.</h1><p className="sf-muted">Restore a saved website design as a new private draft, without using AI credits.</p><DraftImport/></div>
  </main>;
}
