"use client";

import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent } from "react";
import { ArrowLeft, ArrowRight, KeyRound, LoaderCircle, MailCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthRecovery } from "../../Components/AuthRecoveryProvider";
import styles from "./Recovery.module.css";

type VerifyResponse = { reset_token: string };

export default function VerificationCodePage() {
  const router = useRouter();
  const { email, setResetToken } = useAuthRecovery();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  function applyDigits(index: number, rawValue: string) {
    const entered = rawValue.replace(/\D/g, "");
    if (!entered) {
      setDigits((current) => current.map((digit, position) => position === index ? "" : digit));
      return;
    }
    const values = entered.slice(0, 6 - index).split("");
    setDigits((current) => {
      const next = [...current];
      values.forEach((digit, offset) => { next[index + offset] = digit; });
      return next;
    });
    inputs.current[Math.min(index + values.length, 5)]?.focus();
  }

  function pasteCode(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    setDigits([...pasted, ...Array(6 - pasted.length).fill("")]);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }

  function handleKeyDown(index: number, key: string) {
    if (key === "Backspace" && !digits[index] && index > 0) inputs.current[index - 1]?.focus();
    if (key === "ArrowLeft" && index > 0) inputs.current[index - 1]?.focus();
    if (key === "ArrowRight" && index < 5) inputs.current[index + 1]?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = digits.join("");
    if (code.length !== 6) { setError("Saisissez les six chiffres du code."); return; }
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload.detail === "string" ? payload.detail : "Code invalide ou expiré.");
      setResetToken((payload as VerifyResponse).reset_token);
      router.push("/nouveau-mot-de-passe");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "La vérification a échoué.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resendCode() {
    if (seconds > 0 || resending) return;
    setError("");
    setNotice("");
    setResending(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.status === 429) throw new Error("Limite de demandes atteinte. Réessayez plus tard.");
      if (!response.ok) throw new Error("Impossible de renvoyer le code.");
      setDigits(["", "", "", "", "", ""]);
      setSeconds(60);
      setNotice("Si ce compte existe, un nouveau code a été envoyé. L’ancien code n’est plus valable.");
      inputs.current[0]?.focus();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Le serveur est indisponible.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/login"><span className={styles.brandMark}><KeyRound size={18} /></span><span>teknosure<span className={styles.brandDot}>.</span></span></Link>
        <Link className={styles.back} href="/mot-de-passe-oublie"><ArrowLeft size={15} /> Modifier l’adresse e-mail</Link>
      </header>
      <div className={styles.main}>
        <section className={styles.card}>
          <div className={styles.stepIcon}><MailCheck size={20} /></div>
          <span className={styles.step}>ÉTAPE 2 SUR 3</span>
          <h1>Vérifiez votre e-mail</h1>
          {email ? <p className={styles.description}>Saisissez le code à 6 chiffres envoyé à <span className={styles.emailValue}>{email}</span>.</p> : <p className={styles.description}>Cette étape n’est plus active. Recommencez la demande pour recevoir un nouveau code.</p>}
          {email ? <form className={styles.form} onSubmit={submit}>
            <label className={styles.label}>Code de vérification</label>
            <div className={styles.codeGrid}>
              {digits.map((digit, index) => <input
                key={index}
                ref={(element) => { inputs.current[index] = element; }}
                className={styles.codeInput}
                aria-label={`Chiffre ${index + 1} du code`}
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                pattern="[0-9]*"
                maxLength={6}
                value={digit}
                onChange={(event) => applyDigits(index, event.target.value)}
                onPaste={pasteCode}
                onKeyDown={(event) => handleKeyDown(index, event.key)}
              />)}
            </div>
            {error && <p className={styles.error} role="alert">{error}</p>}
            {notice && <p className={styles.success} role="status">{notice}</p>}
            <button className={styles.button} type="submit" disabled={submitting}>{submitting ? <><LoaderCircle className={styles.spinner} size={17} /> Vérification…</> : <>Vérifier le code <ArrowRight size={17} /></>}</button>
            <div className={styles.resendRow}><span>Vous n’avez rien reçu ?</span><button className={styles.secondaryButton} type="button" disabled={seconds > 0 || resending} onClick={resendCode}>{resending ? "Envoi…" : seconds > 0 ? `Renvoyer dans 00:${String(seconds).padStart(2, "0")}` : "Renvoyer le code"}</button></div>
          </form> : <Link className={styles.button} href="/mot-de-passe-oublie">Recommencer <ArrowRight size={17} /></Link>}
          <div className={styles.footnote}><ShieldCheck size={15} /><span>Le code expire après 10 minutes et se verrouille après cinq erreurs.</span></div>
        </section>
      </div>
      <footer className={styles.footer}><span>© {year ?? ""} Teknosure</span><span>Récupération de compte sécurisée</span></footer>
    </main>
  );
}
