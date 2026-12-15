"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, KeyRound, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthRecovery } from "../../Components/AuthRecoveryProvider";
import styles from "./Recovery.module.css";

function passwordError(password: string): string {
  if (password.length < 12) return "Utilisez au moins 12 caractères.";
  if (!/[a-z]/.test(password)) return "Ajoutez une lettre minuscule.";
  if (!/[A-Z]/.test(password)) return "Ajoutez une lettre majuscule.";
  if (!/[0-9]/.test(password)) return "Ajoutez un chiffre.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Ajoutez un caractère spécial.";
  return "";
}

export default function NewPasswordPage() {
  const router = useRouter();
  const { resetToken, setResetToken, setPasswordResetDone } = useAuthRecovery();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const strengthError = passwordError(password);
    if (strengthError) { setError(strengthError); return; }
    if (password !== confirmation) { setError("Les deux mots de passe ne correspondent pas."); return; }
    if (!resetToken) { setError("Votre autorisation de réinitialisation a expiré. Recommencez le parcours."); return; }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reset_token: resetToken, new_password: password }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload.detail === "string" ? payload.detail : "Impossible de modifier le mot de passe.");
      setResetToken(null);
      setPasswordResetDone(true);
      router.replace("/login");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "La modification a échoué.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/login"><span className={styles.brandMark}><KeyRound size={18} /></span><span>teknosure<span className={styles.brandDot}>.</span></span></Link>
        <Link className={styles.back} href="/verification-code"><ArrowLeft size={15} /> Retour au code</Link>
      </header>
      <div className={styles.main}>
        <section className={styles.card}>
          <div className={styles.stepIcon}><KeyRound size={20} /></div>
          <span className={styles.step}>ÉTAPE 3 SUR 3</span>
          <h1>Nouveau mot de passe</h1>
          {resetToken ? <>
            <p className={styles.description}>Choisissez un nouveau mot de passe pour votre compte Teknosure.</p>
            <form className={styles.form} onSubmit={submit}>
              <div className={styles.passwordGroup}>
                <label className={styles.label} htmlFor="new-password">Nouveau mot de passe</label>
                <div className={styles.passwordField}><input className={styles.input} id="new-password" type={showPasswords ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={128} /><button className={styles.toggle} type="button" onClick={() => setShowPasswords((show) => !show)} aria-label={showPasswords ? "Masquer les mots de passe" : "Afficher les mots de passe"}>{showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              </div>
              <ul className={styles.passwordHints}>
                <li><Check size={14} /> 12 caractères minimum</li>
                <li><Check size={14} /> Une minuscule, une majuscule et un chiffre</li>
                <li><Check size={14} /> Un caractère spécial</li>
              </ul>
              <div className={styles.passwordGroup}>
                <label className={styles.label} htmlFor="confirm-password">Confirmer le mot de passe</label>
                <input className={styles.input} id="confirm-password" type={showPasswords ? "text" : "password"} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required minLength={12} maxLength={128} />
              </div>
              {error && <p className={styles.error} role="alert">{error}</p>}
              <button className={styles.button} type="submit" disabled={submitting}>{submitting ? <><LoaderCircle className={styles.spinner} size={17} /> Enregistrement…</> : <>Enregistrer le mot de passe <ArrowRight size={17} /></>}</button>
            </form>
          </> : <>
            <p className={styles.description}>Aucun jeton de réinitialisation n’est présent en mémoire. Pour votre sécurité, recommencez la vérification du code.</p>
            <Link className={styles.button} href="/mot-de-passe-oublie">Recommencer <ArrowRight size={17} /></Link>
          </>}
          <div className={styles.footnote}><ShieldCheck size={15} /><span>Après modification, toutes les sessions actives de votre compte seront fermées.</span></div>
        </section>
      </div>
      <footer className={styles.footer}><span>© {year ?? ""} Teknosure</span><span>Récupération de compte sécurisée</span></footer>
    </main>
  );
}
