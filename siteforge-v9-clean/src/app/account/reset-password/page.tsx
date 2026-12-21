import { Wordmark } from "@/components/wordmark";
import { PasswordForm } from "@/components/password-form";
import { requireUser } from "@/lib/require-user";
import Link from "next/link";
export default async function ResetPassword(){await requireUser();return <main className="sf-app sf-simple-page"><header><Wordmark/><Link href="/account" className="sf-button sf-secondary">Account</Link></header><section className="sf-simple-card"><h1>Choose a new password.</h1><p className="sf-muted">Use a unique password that you do not use on other websites.</p><PasswordForm mode="update"/></section></main>;}
