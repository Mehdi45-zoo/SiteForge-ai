import { Wordmark } from "@/components/wordmark";
import { PasswordForm } from "@/components/password-form";
import Link from "next/link";
export default async function ForgotPassword({searchParams}:{searchParams:Promise<{error?:string}>}){
 const error=(await searchParams).error;
 return <main className="sf-app sf-simple-page"><header><Wordmark/><Link href="/login" className="sf-button sf-secondary">Log in</Link></header><section className="sf-simple-card"><h1>Reset your password.</h1><p className="sf-muted">Request a secure recovery link to your account email.</p>{error&&<p className="sf-error">This recovery link could not be verified. Request a fresh link.</p>}<PasswordForm mode="request"/></section></main>;
}
