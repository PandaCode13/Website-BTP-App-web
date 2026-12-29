"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, HardHat, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthRecovery } from "../../Components/AuthRecoveryProvider";
import styles from "./Page.module.css";

type SessionUser = {
  id: string;
  email: string;
  role: string;
  organization_id: string;
  organization_name: string;
};

const roleLabels: Record<string, string> = {
  admin: "Administrateur",
  conducteur_travaux: "Conducteur de travaux",
  maitre_oeuvre: "Maître d’œuvre / OPC",
  entreprise: "Entreprise intervenante",
};

function detailFromResponse(payload: unknown): string {
  if (typeof payload === "object" && payload !== null && "detail" in payload) {
    const detail = payload.detail;
    if (typeof detail === "string") return detail;
  }
  return "La connexion a échoué. Vérifiez vos identifiants puis réessayez.";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);
  const { passwordResetDone, setPasswordResetDone } = useAuthRecovery();

  useEffect(() => {
    setYear(new Date().getFullYear());
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as SessionUser;
      })
      .then((session) => {
        if (active && session) {
          setUser(session);
          router.replace("/dashboard");
        }
      })
      .catch(() => { if (active) setError("Impossible de joindre le serveur de connexion."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) throw new Error(detailFromResponse(payload));
      setUser(payload as SessionUser);
      setPassword("");
      setPasswordResetDone(false);
      router.replace("/dashboard");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "La connexion a échoué. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.replace("/login");
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="Teknosure, accueil">
          <span className={styles.brandMark}><HardHat size={20} strokeWidth={2.2} /></span>
          <span>teknosure<span className={styles.brandDot}>.</span></span>
        </a>
        <span className={styles.headerNote}><ShieldCheck size={15} /> Accès sécurisé</span>
      </header>

      <section className={styles.content}>
        <div className={styles.intro}>
          <span className={styles.eyebrow}>LA GESTION DE CHANTIER, SIMPLIFIÉE</span>
          <h1>Vos chantiers avancent.<br /><span>Chaque détail compte.</span></h1>
          <p>Retrouvez vos réserves, vos équipes et le suivi de vos chantiers au même endroit.</p>
          <div className={styles.trustLine}><span className={styles.trustIcon}><ShieldCheck size={17} /></span><span>Vos données sont protégées et réservées à votre organisation.</span></div>
        </div>

        <section className={styles.card} aria-labelledby="login-title">
          {loading ? (
            <div className={styles.loadingState}><LoaderCircle className={styles.spinner} size={24} /><span>Vérification de votre session…</span></div>
          ) : user ? (
            <div className={styles.sessionState}>
              <span className={styles.successIcon}><ShieldCheck size={23} /></span>
              <span className={styles.cardEyebrow}>SESSION ACTIVE</span>
              <h2 id="login-title">Bonjour, vous êtes connecté.</h2>
              <p className={styles.sessionEmail}>{user.email}</p>
              <div className={styles.sessionOrganization}><strong>{user.organization_name}</strong><span>{roleLabels[user.role] ?? user.role}</span></div>
              <button className={styles.submitButton} onClick={handleLogout}>Se déconnecter <ArrowRight size={17} /></button>
            </div>
          ) : (
            <>
              <div className={styles.cardHeader}>
                <span className={styles.cardEyebrow}>BON RETOUR</span>
                <h2 id="login-title">Connectez-vous</h2>
                <p>Accédez à votre espace Teknosure.</p>
              </div>
              {passwordResetDone && <p className={styles.successMessage} role="status">Votre mot de passe a été modifié. Vous pouvez vous connecter.</p>}
              <form className={styles.form} onSubmit={handleSubmit}>
                <label className={styles.fieldLabel} htmlFor="email">Adresse e-mail</label>
                <input
                  className={styles.input}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="vous@entreprise.fr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                <div className={styles.passwordLabelRow}>
                  <label className={styles.fieldLabel} htmlFor="password">Mot de passe</label>
                  <Link className={styles.forgotLink} href="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
                </div>
                <div className={styles.passwordWrap}>
                  <input
                    className={styles.input}
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Votre mot de passe"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                  <button className={styles.passwordToggle} type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {error && <p className={styles.errorMessage} role="alert">{error}</p>}
                <button className={styles.submitButton} type="submit" disabled={submitting}>
                  {submitting ? <><LoaderCircle className={styles.spinner} size={17} /> Connexion en cours…</> : <>Se connecter <ArrowRight size={17} /> </>}
                </button>
              </form>
              <div className={styles.cardFoot}><ShieldCheck size={15} /><span>Session privée et sécurisée</span></div>
            </>
          )}
        </section>
      </section>
      <footer className={styles.footer}><span>© {year ?? ""} Teknosure</span><span>Une plateforme pensée pour le terrain.</span></footer>
    </main>
  );
}
