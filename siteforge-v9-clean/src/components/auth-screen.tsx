"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, MailCheck, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { authFailure,passwordProblem } from "@/lib/password-policy";
import { Wordmark } from "@/components/wordmark";
import type { authIntent } from "@/lib/auth-intent";

export function AuthScreen({ mode, intent }: { mode: "login" | "signup"; intent: ReturnType<typeof authIntent> }) {
  const signup = mode === "signup";
  const { query, destination: afterAuth, pricing } = intent;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if(signup){const problem=passwordProblem(password,email);if(!acknowledged||problem){setError(problem||"Review the beta notice before creating an account.");return;}}
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback${query}` }
        });
        if(error){setError(authFailure(mode,error.code));return;}
        if (data.session) window.location.assign(afterAuth);
        else setDone(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if(error){setError(authFailure(mode,error.code));return;}
        window.location.assign(afterAuth);
      }
    } catch {
      setError(authFailure(mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="sf-app sf-auth">
      <div className="sf-auth-main">
        <header className="sf-auth-header">
          <Wordmark />
          <Link className="sf-subtle-link" href="/"><ArrowLeft size={15} /> Home</Link>
        </header>
        <div className="sf-auth-content">
          {done ? (
            <div className="sf-auth-success">
              <div className="sf-icon-tile"><MailCheck size={28} /></div>
              <h1>Check your inbox.</h1>
              <p>We sent a confirmation link to <strong>{email}</strong>. Confirm your email, then log in.</p>
              <Link href={"/login" + query} className="sf-button sf-primary">Go to login <ArrowRight size={16} /></Link>
            </div>
          ) : (
            <>
              <div className="sf-icon-tile"><Sparkles size={22} /></div>
              <h1>{signup ? "Start creating." : "Welcome back."}</h1>
              <p className="sf-auth-intro">{signup ? "Create an account and begin your first website." : pricing ? "Log in to compare and review your selected pricing plan." : "Log in to your creative workspace."}</p>
              <form onSubmit={submit} className="sf-auth-form">
                <label htmlFor="auth-email">Email address</label>
                <input id="auth-email" className="sf-input" autoComplete="email" type="email" placeholder="you@example.com" required value={email} onChange={e => setEmail(e.target.value)} />
                <label htmlFor="auth-password">Password</label>
                <div className="sf-password">
                  <input id="auth-password" className="sf-input" autoComplete={signup ? "new-password" : "current-password"} type={visible ? "text" : "password"} minLength={signup ? 12 : undefined} maxLength={signup ? 72 : undefined} placeholder={signup ? "At least 12 characters" : "Enter your password"} required value={password} onChange={e => setPassword(e.target.value)} />
                  <button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(v => !v)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                {signup&&<label className="sf-legal-check"><input type="checkbox" required checked={acknowledged} onChange={e=>setAcknowledged(e.target.checked)}/> <span>I understand this is a limited beta and have reviewed the <Link href="/privacy" target="_blank" rel="noreferrer">privacy notice</Link> and <Link href="/terms" target="_blank" rel="noreferrer">beta terms</Link>.</span></label> }
                {!signup&&<Link className="sf-subtle-link sf-password-help" href="/forgot-password">Forgot password?</Link>}
                {error && <p className="sf-error" role="alert">{error}</p>}
                <button className="sf-button sf-primary sf-auth-submit" disabled={busy||(signup&&!acknowledged)} type="submit">
                  {busy ? <LoaderCircle className="sf-spin" size={17} /> : null}
                  {busy ? (signup ? "Creating account…" : "Logging in…") : (signup ? "Create account" : "Log in")}
                  {!busy && <ArrowRight size={17} />}
                </button>
              </form>
              <p className="sf-auth-alternate">
                {signup ? "Already have an account?" : "New to SiteForge?"}{" "}
                <Link href={(signup ? "/login" : "/signup") + query}>{signup ? "Log in" : "Create an account"}</Link>
              </p>
            </>
          )}
        </div>
        <footer className="sf-auth-footer">© {new Date().getFullYear()} SiteForge AI · <Link href="/privacy">Privacy</Link> · <Link href="/trust">Trust center</Link></footer>
      </div>
      <aside className="sf-auth-art" aria-hidden="true">
        <div className="sf-auth-art-inner">
          <div className="sf-art-window">
            <div className="sf-art-top"><span /><span /><span /><div>siteforge.</div></div>
            <div className="sf-art-body">
              <div className="sf-art-chat"><Sparkles size={16} /><div className="sf-art-line" /><div className="sf-art-line short" /><div className="sf-art-bubble">Create something beautiful.</div></div>
              <div className="sf-art-site"><div className="sf-art-site-nav">FORM &amp; SPACE <span>Studio</span></div><div className="sf-art-architecture" /><h3>Spaces that inspire.</h3><div className="sf-art-link">Explore the studio ↗</div></div>
            </div>
          </div>
          <p>Your imagination.<br /><span>Now online.</span></p>
        </div>
      </aside>
    </main>
  );
}
