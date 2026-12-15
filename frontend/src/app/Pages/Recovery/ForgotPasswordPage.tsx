"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, KeyRound, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthRecovery } from "../../Components/AuthRecoveryProvider";
import styles from "./Recovery.module.css";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { email, setEmail } = useAuthRecovery();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.status === 429) throw new Error("Trop de demandes. Réessayez dans une heure.");
      if (!response.ok) throw new Error("Impossible de traiter la demande. Réessayez.");
      router.push("/verification-code");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Le serveur est indisponible.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/login"><span className={styles.brandMark}><KeyRound size={18} /></span><span>teknosure<span className={styles.brandDot}>.</span></span></Link>
        <Link className={styles.back} href="/login"><ArrowLeft size={15} /> Retour à la connexion</Link>
      </header>
      <div className={styles.main}>
        <section className={styles.card}>
          <div className={styles.stepIcon}><KeyRound size={20} /></div>
          <span className={styles.step}>ÉTAPE 1 SUR 3</span>
          <h1>Mot de passe oublié ?</h1>
          <p className={styles.description}>Saisissez l’adresse e-mail associée à votre compte. Si elle existe, nous vous enverrons un code à usage unique.</p>
          <form className={styles.form} onSubmit={submit}>
            <label className={styles.label} htmlFor="recovery-email">Adresse e-mail</label>
            <input className={styles.input} id="recovery-email" type="email" autoComplete="email" placeholder="vous@entreprise.fr" value={email} onChange={(event) => setEmail(event.target.value)} required />
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button className={styles.button} type="submit" disabled={submitting}>{submitting ? <><LoaderCircle className={styles.spinner} size={17} /> Envoi en cours…</> : <>Recevoir un code <ArrowRight size={17} /></>}</button>
          </form>
          <div className={styles.footnote}><ShieldCheck size={15} /><span>Pour protéger votre compte, la confirmation sera identique que l’adresse existe ou non.</span></div>
        </section>
      </div>
      <footer className={styles.footer}><span>© {year ?? ""} Teknosure</span><span>Récupération de compte sécurisée</span></footer>
    </main>
  );
}
