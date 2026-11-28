"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpenCheck, CheckCircle2 } from "lucide-react";
import { useState } from "react";

type Props = { mode: "login" | "register" };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [challengeSent, setChallengeSent] = useState(false);
  const [developmentCode, setDevelopmentCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function requestCode(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const normalizedPhone = phone.replace(/[\s()-]/g, "");
      const response = await fetch("/api/v1/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalizedPhone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message ?? "Could not send code.");
      setPhone(normalizedPhone);
      setChallengeSent(true);
      setDevelopmentCode(data.developmentCode ?? "");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send code.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, displayName: isRegister ? name : undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message ?? "Could not verify the code.");
      router.push("/app");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not verify the code.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-page">
    <div className="auth-brand-panel"><Link className="brand brand-light" href="/"><span className="brand-mark"><BookOpenCheck size={21} /></span><span>RANK<span>BOOK</span></span></Link><div><span className="section-kicker">YOUR RANK, OUR MISSION.</span><h2>{isRegister ? "Build a practice routine that works for you." : "Welcome back to your preparation."}</h2><p>Structured practice. Clear feedback. Progress at your pace.</p></div><div className="auth-points"><span><CheckCircle2 size={17} /> English and Hindi experience</span><span><CheckCircle2 size={17} /> Practice aligned to your exam</span></div></div>
    <div className="auth-form-panel"><div className="auth-form-wrap"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{isRegister ? "Create account" : "Sign in"}</span></div><span className="section-kicker">{isRegister ? "GET STARTED" : "STUDENT ACCOUNT"}</span><h1>{isRegister ? "Create your account" : "Sign in to RANKBOOK"}</h1><p>{challengeSent ? `Enter the six-digit code sent to ${phone}.` : "Use your phone number to securely continue."}</p>
      {!challengeSent ? <form onSubmit={requestCode} className="form-stack">
        {isRegister && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your name" required maxLength={120} /></label>}
        <label>Phone number<input type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98765 43210" required pattern="[+][1-9][0-9]{7,14}" title="Use international format, for example +919876543210" /></label>
        <p className="form-hint">Include your country code, for example +91 for India.</p>
        <button className="button button-primary button-full" disabled={busy}>{busy ? "Please wait…" : "Continue with phone"} <ArrowRight size={17} /></button>
      </form> : <form onSubmit={verifyCode} className="form-stack">
        {isRegister && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your name" required maxLength={120} /></label>}
        <label>Six-digit verification code<input autoComplete="one-time-code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" required pattern="[0-9]{6}" maxLength={6} /></label>
        {developmentCode && <div className="dev-code-note" role="status">Local development code: <strong>{developmentCode}</strong><small>Visible only in local development mode.</small></div>}
        <button className="button button-primary button-full" disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Verify and continue"} <ArrowRight size={17} /></button>
        <button className="link-button" type="button" onClick={() => { setChallengeSent(false); setCode(""); setDevelopmentCode(""); }}>Use a different phone number</button>
      </form>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="auth-switch">{isRegister ? "Already have an account?" : "New to RANKBOOK?"} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
      <small className="auth-legal">By continuing, you acknowledge our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy notice</Link>. Legal documents are drafts until reviewed and published.</small>
    </div></div>
  </div>;
}
